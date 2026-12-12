/* Page structure for the alternative styles chosen in the Style menu.
   The default Paper style does not use this file. */
(function () {
  "use strict";
  const root = document.documentElement;
  const theme = root.dataset.theme;
  const CFG = {
    institute: { util: 1, tile: 1, search: 1, crumbs: 1 },
    portal: { util: 1, tile: 1, search: 1, crumbs: 1, side: 1 },
    microscopy: { tile: 1, crumbs: 1, scope: 1 },
    journal: { util: 1, crumbs: 1, figure: 1 },
    nordic: { kicker: 1 },
    story: { story: 1 },
  };
  const cfg = CFG[theme];
  if (!cfg) return;

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const header = $(".site-header");
  const main = $("main");
  if (!header || !main) return;

  const ICON = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const MARK = `<svg class="mark" ${ICON}><path d="M2.5 12c3.2-5.2 10.5-6.2 15.5 0-5 6.2-12.3 5.2-15.5 0z"/><path d="M18 12l3.5-3.6v7.2z"/><circle cx="6.6" cy="11.2" r=".6" fill="currentColor"/></svg>`;
  const SEARCH = `<svg ${ICON}><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>`;
  const brand = $(".brand", header);
  const cur = $(".nav a[aria-current]");

  /* brand */
  if (brand && cfg.tile) {
    const old = $("svg", brand);
    if (old) old.outerHTML = `<span class="brand-tile">${MARK}</span>`;
  }
  if (brand && (cfg.tile || cfg.util)) {
    const small = $("small", brand);
    if (small) small.textContent = "Institute of Biomedicine, University of Turku";
  }

  /* utility bar with organisation, language and style */
  if (cfg.util) {
    const util = document.createElement("div");
    util.className = "utilbar";
    util.innerHTML = `<div class="wrap"><a class="util-org" href="https://www.utu.fi/en">University of Turku</a><span class="util-sep" aria-hidden="true">/</span><span class="util-unit">Faculty of Medicine</span><span class="util-sep" aria-hidden="true">/</span><span class="util-unit">Institute of Biomedicine</span><div class="util-tools"></div></div>`;
    header.prepend(util);
    const tools = $(".util-tools", util);
    const sw = $(".site-header .wrap > .style-switch");
    const lang = $(".site-header .lang");
    if (sw) tools.append(sw);
    if (lang) tools.append(lang);
  }

  /* header search: goes to the publication search */
  if (cfg.search) {
    const form = document.createElement("form");
    form.className = "hsearch";
    form.action = "publications.html";
    form.setAttribute("role", "search");
    form.innerHTML = `<label class="visually-hidden" for="hsearch-q">Search publications</label><input id="hsearch-q" name="q" type="search" placeholder="Search publications" autocomplete="off"><button type="submit">${SEARCH}<span>Search</span></button>`;
    const q = new URLSearchParams(location.search).get("q");
    if (q) $("input", form).value = q;
    brand?.after(form);
  }

  /* breadcrumbs (or a section label) on inner pages */
  const mast = $(".masthead .wrap");
  const label = cur ? cur.textContent.trim() : ($("h1", mast || document)?.textContent.trim() || "");
  if (mast && cfg.crumbs) {
    const nav = document.createElement("nav");
    nav.className = "crumbs";
    nav.setAttribute("aria-label", "Breadcrumb");
    nav.innerHTML = `<ol><li><a href="index.html">Home</a></li><li><span aria-current="page"></span></li></ol>`;
    $("span", nav).textContent = label;
    mast.prepend(nav);
  }

  /* Nordic: a big page number above the title */
  if (mast && cfg.kicker) {
    const links = $$(".nav > ul > li > a");
    const i = cur ? links.indexOf(cur) : -1;
    const k = document.createElement("p");
    k.className = "kicker";
    k.setAttribute("aria-hidden", "true");
    k.innerHTML = `<b>${String(i >= 0 ? i + 1 : links.length + 1).padStart(2, "0")}</b><span></span>`;
    $("span", k).textContent = label;
    mast.prepend(k);
  }

  /* Microscopy: channel legend and a scale bar on the home image */
  if (cfg.scope) {
    const map = $(".hero .brainmap");
    if (map) {
      const leg = document.createElement("div");
      leg.className = "scope-meta";
      leg.setAttribute("aria-hidden", "true");
      leg.setAttribute("translate", "no");
      leg.innerHTML = `<span class="ch ch-dapi">DAPI</span><span class="ch ch-gfp">GFP</span><span class="ch ch-mch">mCherry</span><span class="scalebar"><i></i>500 µm</span>`;
      map.prepend(leg);
    }
  }

  /* Journal: the home picture becomes Figure 1 */
  if (cfg.figure) {
    const card = $(".hero .region-card");
    if (card) {
      const f = document.createElement("span");
      f.className = "fig-label";
      f.textContent = "Figure 1";
      card.prepend(f);
    }
  }

  /* Portal: left column with site menu and "On this page" */
  if (cfg.side) {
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
      const ul = $("ul", toc);
      if (ul.dataset.n === String(hs.length)) return;
      ul.dataset.n = String(hs.length);
      ul.innerHTML = hs.map((h) => `<li><a href="#${h.id}"></a></li>`).join("");
      $$("a", ul).forEach((a, i) => (a.textContent = hs[i].textContent));
      toc.hidden = hs.length < 2;
    };
    let t;
    new MutationObserver(() => { clearTimeout(t); t = setTimeout(build, 120); }).observe(body, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", build);
    build();
  }

  /* Story: the home page tells how a fish brain repairs itself, step by step */
  if (cfg.story) {
    const hero = $(".hero");
    if (hero) {
      const STEPS = [
        ["Injury", "A small injury damages part of the adult fish brain. In mammals, similar damage usually leaves a lasting scar instead of new tissue.", "research.html#regeneration", "Brain and spinal cord regeneration"],
        ["The alarm", "Damaged cells release warning signals, including double-stranded RNA, and a short burst of inflammation follows. We showed that this inflammation is needed to start regeneration.", "research.html#rna-signals", "RNA as a damage and repair signal"],
        ["Stem cells wake up", "Radial glia, the stem cells that line the brain's fluid spaces, start dividing and make new progenitor cells.", "research.html#regeneration", "Brain and spinal cord regeneration"],
        ["New neurons", "The progenitors turn into new neurons. They move into the damaged area and connect to the circuits that are already there.", "research.html#tools", "Tools for seeing the brain"],
        ["What we learn", "We compare this with sharks to see how regeneration evolved, and study Sanfilippo syndrome to learn what happens when a brain cannot cope.", "research.html#evolution", "Evolution of regeneration"],
      ];
      const sec = document.createElement("section");
      sec.className = "story";
      sec.setAttribute("aria-labelledby", "story-title");
      sec.innerHTML = `
        <div class="wrap">
          <div class="story-visual" aria-hidden="true">
            <svg viewBox="0 0 420 280" data-step="1">
              <ellipse class="sv-ob" cx="34" cy="150" rx="16" ry="12"/>
              <path class="sv-cord" d="M340 162 C360 164 390 166 414 168"/>
              <path class="sv-hind" d="M266 136 C290 132 320 134 340 146 C350 154 350 170 336 176 C310 186 280 184 262 176Z"/>
              <path class="sv-cb" d="M262 96 C272 72 306 70 318 92 C328 112 312 130 290 130 C272 130 258 116 262 96Z"/>
              <path class="sv-tect" d="M128 150 C128 88 170 62 210 66 C248 70 268 100 266 140 C264 162 240 172 200 172 C160 172 128 168 128 150Z"/>
              <path class="sv-tel" d="M44 146 C44 122 64 110 86 110 C110 110 128 126 128 146 C128 166 110 180 86 180 C62 180 44 168 44 146Z"/>
              <path class="sv-hyp" d="M150 178 C170 172 205 176 210 194 C214 212 186 222 166 214 C150 206 142 186 150 178Z"/>
              <path class="sv-vent" d="M52 146 C90 140 120 138 150 140 C200 142 240 140 300 150 C320 154 340 158 360 162"/>
              <g class="sv-injury"><path d="M84 122 l6 12 13 -2 -8 10 7 11 -13 -3 -7 11 -2 -13 -13 -4 12 -6z"/></g>
              <g class="sv-rings"><circle cx="90" cy="140" r="22"/><circle cx="90" cy="140" r="38"/><circle cx="90" cy="140" r="56"/></g>
              <g class="sv-stem">${[[52, 138], [66, 133], [80, 130], [96, 128], [112, 127], [128, 127], [146, 128], [164, 129], [182, 129]].map(([x, y], i) => `<circle style="--i:${i}" cx="${x}" cy="${y}" r="4.5"/>`).join("")}</g>
              <g class="sv-new">${[[118, 130, 0], [132, 136, 1], [104, 146, 2], [124, 150, 3], [140, 124, 4]].map(([x, y, i]) => `<g style="--i:${i}" transform="translate(${x} ${y})"><circle r="4"/><path d="M0 0 l-12 5"/></g>`).join("")}</g>
              <g class="sv-done"><circle cx="90" cy="140" r="30"/><path d="M78 140 l9 9 17 -18"/></g>
            </svg>
            <ol class="story-dots">${STEPS.map((_, i) => `<li data-dot="${i + 1}"></li>`).join("")}</ol>
          </div>
          <div class="story-steps">
            <h2 id="story-title" class="story-title">How a fish brain repairs itself</h2>
            ${STEPS.map((s, i) => `<article class="story-step" data-step="${i + 1}"><p class="step-no">${String(i + 1).padStart(2, "0")}</p><h3></h3><p></p><a></a></article>`).join("")}
          </div>
        </div>`;
      $$(".story-step", sec).forEach((el, i) => {
        $("h3", el).textContent = STEPS[i][0];
        $("p:not(.step-no)", el).textContent = STEPS[i][1];
        const a = $("a", el); a.href = STEPS[i][2]; a.textContent = STEPS[i][3];
      });
      hero.after(sec);
      const hint = document.createElement("p");
      hint.className = "story-hint";
      hint.innerHTML = `<a href="#story-title">Follow the story</a>`;
      $(".hero .btn-row")?.after(hint);
      const svg = $(".story-visual svg", sec);
      const dots = $$(".story-dots li", sec);
      const setStep = (n) => { svg.dataset.step = n; dots.forEach((d) => d.classList.toggle("on", +d.dataset.dot <= n)); $$(".story-step", sec).forEach((s) => s.classList.toggle("is-on", s.dataset.step === String(n))); };
      setStep(1);
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setStep(+e.target.dataset.step); }), { rootMargin: "-45% 0px -45% 0px" });
        $$(".story-step", sec).forEach((s) => io.observe(s));
      }
    }
  }
})();
