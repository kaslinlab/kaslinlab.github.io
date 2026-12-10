/* Language switch: English (source), Finnish, Swedish.
   Translations live in assets/js/i18n-dict.js as { fi: { "English text": "Finnish" }, sv: {...} }.
   Any visible text that exactly matches an English key is swapped; anything else (paper titles,
   names, news) stays as written. Mark an element translate="no" to leave it alone. */
(() => {
  "use strict";
  const LANGS = ["en", "fi", "sv"];
  const KEY = "kaslinlab-lang";
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const ATTRS = ["placeholder", "aria-label", "title", "content"];
  const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const MON = {
    fi: { long: ["tammikuuta", "helmikuuta", "maaliskuuta", "huhtikuuta", "toukokuuta", "kesäkuuta", "heinäkuuta", "elokuuta", "syyskuuta", "lokakuuta", "marraskuuta", "joulukuuta"], short: ["tammi", "helmi", "maalis", "huhti", "touko", "kesä", "heinä", "elo", "syys", "loka", "marras", "joulu"] },
    sv: { long: ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"], short: ["jan", "feb", "mars", "apr", "maj", "juni", "juli", "aug", "sep", "okt", "nov", "dec"] },
  };
  const SHORT_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const longDate = (l, d, m, y) => (l === "fi" ? `${d}. ${MON.fi.long[m]} ${y}` : `${d} ${MON.sv.long[m]} ${y}`);
  const plural = (l, n, fiOne, fiMany, svOne, svMany) => (l === "fi" ? (n === 1 ? fiOne : fiMany) : n === 1 ? svOne : svMany);

  let lang = "en";
  let dict = {};
  const T = (s) => (lang === "en" ? s : dict[norm(s)] ?? s);

  /* sentences built by app.js with numbers or names inside */
  const PATTERNS = [
    [/^(\d+) papers from PubMed, updated automatically every week\. Last checked (\d+) (\w+) (\d{4})\.$/, (m, l) => l === "fi"
      ? `${m[1]} julkaisua PubMedista, päivittyy automaattisesti viikoittain. Tarkistettu viimeksi ${longDate(l, m[2], MONTHS_EN.indexOf(m[3]), m[4])}.`
      : `${m[1]} publikationer från PubMed, uppdateras automatiskt varje vecka. Senast kontrollerat ${longDate(l, m[2], MONTHS_EN.indexOf(m[3]), m[4])}.`],
    [/^Pulled automatically from PubMed\. Last checked (\d+) (\w+) (\d{4})\.$/, (m, l) => l === "fi"
      ? `Haettu automaattisesti PubMedista. Tarkistettu viimeksi ${longDate(l, m[1], MONTHS_EN.indexOf(m[2]), m[3])}.`
      : `Hämtat automatiskt från PubMed. Senast kontrollerat ${longDate(l, m[1], MONTHS_EN.indexOf(m[2]), m[3])}.`],
    [/^(\d{4}): (\d+) papers?$/, (m, l) => `${m[1]}: ${m[2]} ${plural(l, +m[2], "julkaisu", "julkaisua", "publikation", "publikationer")}`],
    [/^(\d+) of (\d+) papers$/, (m, l) => (l === "fi" ? `${m[1]} / ${m[2]} julkaisua` : `${m[1]} av ${m[2]} publikationer`)],
    [/^(\d+) papers$/, (m, l) => `${m[1]} ${plural(l, +m[1], "julkaisu", "julkaisua", "publikation", "publikationer")}`],
    [/^Lab members' other papers \((\d+)\)$/, (m, l) => (l === "fi" ? `Jäsenten muut julkaisut (${m[1]})` : `Medlemmarnas övriga publikationer (${m[1]})`)],
    [/^(Forebrain|Midbrain|Spinal cord|Shark): (.+)\. Press Enter to read more\.$/, (m, l) => `${T(m[1])}: ${T(m[2])}. ${l === "fi" ? "Lue lisää painamalla Enter." : "Tryck Enter för att läsa mer."}`],
    [/^(Forebrain|Midbrain|Spinal cord|Shark): (.+)$/, (m) => `${T(m[1])}: ${T(m[2])}`],
    [/^Open image: (.+)$/, (m, l) => `${l === "fi" ? "Avaa kuva" : "Öppna bild"}: ${T(m[1])}`],
    [/^Placeholder: (.+)$/, (m, l) => `${l === "fi" ? "Paikkamerkki" : "Platshållare"}: ${T(m[1])}`],
    [/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})$/, (m, l) => `${MON[l].short[SHORT_EN.indexOf(m[1])]} ${m[2]}`],
    [/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)$/, (m, l) => MON[l].short[SHORT_EN.indexOf(m[1])]],
    [/^(.+) · Kaslin Lab$/, (m) => `${T(m[1])} · Kaslin Lab`],
    [/^Kaslin Lab · University of Turku$/, (m, l) => `Kaslin Lab · ${l === "fi" ? "Turun yliopisto" : "Åbo universitet"}`],
  ];

  function tr(en) {
    if (lang === "en") return en;
    const k = norm(en);
    if (!k || !/[A-Za-z]/.test(k)) return en;
    let out = dict[k];
    if (out == null) {
      for (const [re, fn] of PATTERNS) { const m = k.match(re); if (m) { out = fn(m, lang); break; } }
    }
    if (out == null) return en;
    const lead = en.match(/^\s*/)[0], trail = en.match(/\s*$/)[0];
    return lead + out + trail;
  }

  const textOrig = new WeakMap();   // text node -> English
  const textSet = new WeakMap();    // text node -> value we wrote
  const attrOrig = new WeakMap();   // element -> { attr: English }
  const attrSet = new WeakMap();    // element -> { attr: value we wrote }
  const skip = (el) => !el || el.closest("script,style,[translate=no]");

  function doText(n) {
    if (skip(n.parentElement)) return;
    const cur = n.nodeValue;
    if (!textOrig.has(n) || textSet.get(n) !== cur) textOrig.set(n, cur); // new English from app.js
    const out = tr(textOrig.get(n));
    textSet.set(n, out);
    if (out !== cur) n.nodeValue = out;
  }
  function doAttrs(el) {
    if (skip(el)) return;
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      if (a === "content" && !(el.tagName === "META" && /description|og:title|og:description/.test(el.getAttribute("name") || el.getAttribute("property") || ""))) continue;
      const cur = el.getAttribute(a);
      const o = attrOrig.get(el) || {}, s = attrSet.get(el) || {};
      if (!(a in o) || s[a] !== cur) o[a] = cur;
      const out = tr(o[a]); s[a] = out;
      attrOrig.set(el, o); attrSet.set(el, s);
      if (out !== cur) el.setAttribute(a, out);
    }
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = w.nextNode())) n.nodeType === 3 ? doText(n) : doAttrs(n);
  }
  let busy = false;
  function apply() {
    busy = true;
    dict = (window.I18N_DICT || {})[lang] || {};
    document.documentElement.lang = lang;
    walk(document.head); walk(document.body);
    document.title = tr(titleEn);
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    busy = false;
    document.documentElement.classList.remove("i18n-wait");
  }
  let titleEn = "";
  let dictLoading = null;
  function loadDict() {
    if (window.I18N_DICT) return Promise.resolve();
    const me = document.querySelector('script[src*="i18n.js"]');
    const v = me ? (me.src.split("?")[1] || "") : "";
    return (dictLoading ||= new Promise((ok) => {
      const s = document.createElement("script");
      s.src = `assets/js/i18n-dict.js${v ? "?" + v : ""}`;
      s.onload = s.onerror = () => ok();
      document.head.append(s);
    }));
  }
  async function set(l, save) {
    l = LANGS.includes(l) ? l : "en";
    if (l !== "en") await loadDict();
    lang = l;
    if (save) { try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode */ } }
    const u = new URL(location.href);
    if (lang === "en") u.searchParams.delete("lang"); else u.searchParams.set("lang", lang);
    history.replaceState(history.state, "", u);
    apply();
  }
  window.LAB_I18N = { t: (s) => tr(s), get lang() { return lang; } };

  function boot() {
    titleEn = document.title;
    let l = new URLSearchParams(location.search).get("lang");
    if (!l) { try { l = localStorage.getItem(KEY); } catch (e) { /* ignore */ } }
    document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => set(b.dataset.lang, true)));
    set(l, false);
    new MutationObserver((muts) => {
      if (busy || lang === "en") return;
      busy = true;
      for (const m of muts) {
        if (m.type === "childList") m.addedNodes.forEach(walk);
        else if (m.type === "attributes") doAttrs(m.target);
        else if (m.type === "characterData") doText(m.target);
      }
      busy = false;
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
