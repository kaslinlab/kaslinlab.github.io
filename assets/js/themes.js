/* Page structure for the alternative styles (Institute, Portal).
   The default Paper style does not use this file. */
(function () {
  "use strict";
  const root = document.documentElement;
  const theme = root.dataset.theme;
  if (theme !== "institute" && theme !== "portal") return;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const header = $(".site-header");
  const main = $("main");
  if (!header || !main) return;

  const ICON = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const MARK = `<svg class="mark" ${ICON}><path d="M2.5 12c3.2-5.2 10.5-6.2 15.5 0-5 6.2-12.3 5.2-15.5 0z"/><path d="M18 12l3.5-3.6v7.2z"/><circle cx="6.6" cy="11.2" r=".6" fill="currentColor"/></svg>`;
  const SEARCH = `<svg ${ICON}><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>`;

  /* brand: a plain tile mark instead of the paper fish */
  const brand = $(".brand", header);
  if (brand) {
    const old = $("svg", brand);
    if (old) old.outerHTML = `<span class="brand-tile">${MARK}</span>`;
    const small = $("small", brand);
    if (small) small.textContent = "Institute of Biomedicine, University of Turku";
  }

  /* utility bar with organisation, language and style */
  const util = document.createElement("div");
  util.className = "utilbar";
  util.innerHTML = `<div class="wrap"><a class="util-org" href="https://www.utu.fi/en">University of Turku</a><span class="util-sep" aria-hidden="true">/</span><span class="util-unit">Faculty of Medicine</span><span class="util-sep" aria-hidden="true">/</span><span class="util-unit">Institute of Biomedicine</span><div class="util-tools"></div></div>`;
  header.prepend(util);
  const tools = $(".util-tools", util);
  const sw = $(".site-header .wrap > .style-switch");
  const lang = $(".site-header .lang");
  if (sw) tools.append(sw);
  if (lang) tools.append(lang);

  /* header search: goes to the publication search */
  const form = document.createElement("form");
  form.className = "hsearch";
  form.action = "publications.html";
  form.setAttribute("role", "search");
  form.innerHTML = `<label class="visually-hidden" for="hsearch-q">Search publications</label><input id="hsearch-q" name="q" type="search" placeholder="Search publications" autocomplete="off"><button type="submit">${SEARCH}<span>Search</span></button>`;
  const q = new URLSearchParams(location.search).get("q");
  if (q) $("input", form).value = q;
  brand?.after(form);

  /* breadcrumbs on inner pages */
  const mast = $(".masthead .wrap");
  if (mast) {
    const cur = $(".nav a[aria-current]");
    const label = cur ? cur.textContent.trim() : ($("h1", mast)?.textContent.trim() || "");
    const nav = document.createElement("nav");
    nav.className = "crumbs";
    nav.setAttribute("aria-label", "Breadcrumb");
    nav.innerHTML = `<ol><li><a href="index.html">Home</a></li><li><span aria-current="page"></span></li></ol>`;
    $("span", nav).textContent = label;
    mast.prepend(nav);
  }

  /* Portal: left column with site menu and "On this page" */
  if (theme === "portal") {
    const body = document.createElement("div");
    body.className = "portal-body";
    while (main.firstChild) body.append(main.firstChild);
    const side = document.createElement("aside");
    side.className = "sidenav";
    side.setAttribute("aria-label", "Sections");
    const links = $$(".nav > ul > li > a").map((a) => `<li><a href="${a.getAttribute("href")}"${a.hasAttribute("aria-current") ? ' aria-current="page"' : ""}>${a.textContent}</a></li>`).join("");
    side.innerHTML = `<details class="side-box" open><summary>Kaslin Lab</summary><ul>${links}</ul></details><details class="side-box side-toc" open hidden><summary>On this page</summary><ul></ul></details>`;
    main.append(side, body);
    if (matchMedia("(max-width: 900px)").matches) $$("details", side).forEach((d) => d.removeAttribute("open"));

    const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "section";
    const toc = $(".side-toc", side);
    const build = () => {
      const hs = $$("h2", body).filter((h) => !h.closest(".region-card, .hero, [hidden], .role-panel, .composer, .pi, .site-footer") && h.offsetParent !== null);
      hs.forEach((h) => { if (!h.id) h.id = "s-" + slug(h.textContent); });
      const html = hs.map((h) => `<li><a href="#${h.id}"></a></li>`).join("");
      const ul = $("ul", toc);
      if (ul.dataset.n === String(hs.length)) return;
      ul.dataset.n = String(hs.length);
      ul.innerHTML = html;
      $$("a", ul).forEach((a, i) => (a.textContent = hs[i].textContent));
      toc.hidden = hs.length < 2;
    };
    let t;
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(build, 120); }).observe(body, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", build);
    build();
  }
})();
