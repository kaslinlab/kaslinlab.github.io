#!/usr/bin/env python3
"""Refresh data/publications.json from PubMed (NCBI E-utilities).

Runs weekly in GitHub Actions (.github/workflows/update-publications.yml),
and can be run by hand:  python3 scripts/update_publications.py
Settings live in data/publications-config.json. Standard library only.
"""
import json, os, sys, time, datetime, urllib.parse, urllib.request
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CFG = os.path.join(ROOT, "data", "publications-config.json")
OUT = os.path.join(ROOT, "data", "publications.json")
EUTILS = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/"
MONTHS = {m: i for i, m in enumerate(
    ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], 1)}


def get(endpoint, **params):
    params.update(tool="kaslinlab-website", retmode=params.get("retmode", "xml"))
    key = os.environ.get("NCBI_API_KEY")
    if key:
        params["api_key"] = key
    url = EUTILS + endpoint + "?" + urllib.parse.urlencode(params)
    for attempt in range(4):
        try:
            with urllib.request.urlopen(url, timeout=60) as r:
                return r.read()
        except Exception as e:  # NCBI rate limits now and then; retry gently
            if attempt == 3:
                raise
            time.sleep(2 + attempt * 3)


def search(term):
    return json.loads(get("esearch.fcgi", db="pubmed", term=term, retmax=2000,
                          sort="pub_date", retmode="json"))["esearchresult"]["idlist"]


def text(el, path, default=""):
    node = el.find(path)
    return "".join(node.itertext()).strip() if node is not None else default


def parse_article(art):
    cit = art.find("MedlineCitation")
    a = cit.find("Article")
    pmid = text(cit, "PMID")
    ids = {i.get("IdType"): (i.text or "").strip() for i in art.findall("PubmedData/ArticleIdList/ArticleId")}
    ji = a.find("Journal/JournalIssue")
    year = text(ji, "PubDate/Year") or text(ji, "PubDate/MedlineDate")[:4]
    month = text(ji, "PubDate/Month")
    if not year:
        year = text(a, "ArticleDate/Year")
        month = text(a, "ArticleDate/Month")
    m = MONTHS.get(month[:3], None) if month and not month.isdigit() else (int(month) if month else 1)
    authors = []
    for au in a.findall("AuthorList/Author"):
        if au.find("LastName") is not None:
            authors.append((text(au, "LastName") + " " + text(au, "Initials")).strip())
        elif au.find("CollectiveName") is not None:
            authors.append(text(au, "CollectiveName"))
    abstract = " ".join(
        ((p.get("Label") + ": ") if p.get("Label") else "") + "".join(p.itertext()).strip()
        for p in a.findall("Abstract/AbstractText"))
    return {
        "pmid": pmid,
        "doi": ids.get("doi"),
        "pmcid": ids.get("pmc"),
        "title": text(a, "ArticleTitle").rstrip("."),
        "journal": text(a, "Journal/ISOAbbreviation") or text(a, "Journal/Title"),
        "year": int(year) if year.isdigit() else 0,
        "month": m or 1,
        "volume": text(ji, "Volume") or None,
        "issue": text(ji, "Issue") or None,
        "pages": text(a, "Pagination/MedlinePgn") or None,
        "authors": authors,
        "types": [t.text for t in a.findall("PublicationTypeList/PublicationType")],
        "keywords": [k.text for k in cit.findall("KeywordList/Keyword") if k.text][:8],
        "abstract": abstract,
    }


def main():
    cfg = json.load(open(CFG))
    ids = search(cfg.get("piQuery") or cfg["query"])
    team_file = os.path.join(ROOT, "data", "team.json")
    team = json.load(open(team_file)) if os.path.exists(team_file) else {}
    # current members, plus alumni (alumni need 'until' so later papers from elsewhere are skipped)
    members = team.get("members", []) + [a for a in team.get("alumni", []) if a.get("until")]
    for m in members:
        if not m.get("pubmed"):
            continue
        names = " OR ".join(f"{n.strip()}[Author]" for n in m["pubmed"].split(" OR "))
        term = f"({names}) AND ({cfg.get('memberFilter', 'Turku[Affiliation]')})"
        if m.get("since") or m.get("until"):
            term += f' AND ("{m.get("since", 1900)}"[Date - Publication] : "{m.get("until", 3000)}"[Date - Publication])'
        for i in search(term):
            if i not in ids:
                ids.append(i)
        time.sleep(0.4)
    ids += [i for i in cfg.get("include", []) if i not in ids]
    exclude = set(cfg.get("exclude", []))
    ids = [i for i in ids if i not in exclude]
    pubs = []
    for start in range(0, len(ids), 100):
        root = ET.fromstring(get("efetch.fcgi", db="pubmed", id=",".join(ids[start:start + 100])))
        pubs += [parse_article(x) for x in root.findall("PubmedArticle")]
        time.sleep(0.4)
    bad = set(cfg.get("excludeTypes", []))
    pubs = [p for p in pubs if not bad.intersection(p["types"])]
    if not pubs:
        sys.exit("PubMed returned no records; keeping the old file.")
    pubs.sort(key=lambda p: (p["year"], p["month"], int(p["pmid"])), reverse=True)
    lab_authors = ["Kaslin J"] + [n.strip() for m in members for n in (m.get("pubmed") or "").split(" OR ") if n.strip()]
    out = {"source": "PubMed (NCBI E-utilities)", "query": "PI papers plus lab members' Turku papers", "labAuthors": lab_authors,
           "updated": datetime.date.today().isoformat(), "count": len(pubs), "publications": pubs}
    old = json.load(open(OUT)) if os.path.exists(OUT) else {}
    if old.get("publications") == pubs:
        print("No new publications.")
        return
    json.dump(out, open(OUT, "w"), ensure_ascii=False, indent=1)
    print(f"Wrote {len(pubs)} publications.")


if __name__ == "__main__":
    main()
