"""Writes feed.xml (RSS of data/news.json), sitemap.xml and robots.txt. Stdlib only.
Run after editing news: python3 scripts/build_feeds.py (the GitHub Action does it for you)."""
import json, os, re, datetime
from email.utils import format_datetime
from xml.sax.saxutils import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://kaslinlab.github.io/"
PAGES = ["", "research.html", "team.html", "publications.html", "news.html", "gallery.html", "join.html"]

def when(d):
    parts = (str(d).split("-") + ["1", "1"])[:3]
    y, m, day = (int(x or 1) for x in parts)
    return datetime.datetime(y, m, day, 9, 0, tzinfo=datetime.timezone.utc)

def main():
    news = json.load(open(os.path.join(ROOT, "data/news.json"), encoding="utf-8"))["news"]
    items = []
    for n in news:
        link = n.get("link") or "news.html"
        if not link.startswith("http"):
            link = SITE + link
        slug = re.sub(r"[^a-z0-9]", "", n["title"].lower())[:40]
        guid = f'{SITE}news.html#{n["date"]}-{slug}'
        items.append(f"""  <item>
    <title>{escape(n["title"])}</title>
    <link>{escape(link)}</link>
    <guid isPermaLink="false">{escape(guid)}</guid>
    <pubDate>{format_datetime(when(n["date"]))}</pubDate>
    <description>{escape(n.get("text", ""))}</description>
  </item>""")
    latest = format_datetime(when(news[0]["date"])) if news else format_datetime(datetime.datetime.now(datetime.timezone.utc))
    rss = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Kaslin Lab news</title>
  <link>{SITE}news.html</link>
  <atom:link href="{SITE}feed.xml" rel="self" type="application/rss+xml"/>
  <description>News from the Kaslin Lab, zebrafish brain repair at the University of Turku.</description>
  <language>en</language>
  <lastBuildDate>{latest}</lastBuildDate>
{chr(10).join(items)}
</channel>
</rss>
"""
    today = datetime.date.today().isoformat()
    urls = "\n".join(f"  <url><loc>{SITE}{p}</loc><lastmod>{today}</lastmod></url>" for p in PAGES)
    sitemap = f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n'
    robots = f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n"
    for name, text in (("feed.xml", rss), ("robots.txt", robots)):
        open(os.path.join(ROOT, name), "w", encoding="utf-8").write(text)
    # keep the sitemap's dates stable unless the page list changes
    sp = os.path.join(ROOT, "sitemap.xml")
    old = open(sp, encoding="utf-8").read() if os.path.exists(sp) else ""
    if old.count("<loc>") != len(PAGES):
        open(sp, "w", encoding="utf-8").write(sitemap)
    print("feeds written:", len(items), "news items")

if __name__ == "__main__":
    main()
