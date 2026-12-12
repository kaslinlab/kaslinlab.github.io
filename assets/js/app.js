/* Kaslin Lab website. Plain JavaScript, no build step.
   Content lives in /data/*.json and /assets/js/config.js. */
(() => {
  "use strict";
  const LAB = window.LAB || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const COLORS = { lingon: "#c8243f", cloud: "#f2a531", moss: "#5fa86a", birch: "#f3f5f2", lake: "#3f82bf" };
  const ON_LIGHT = { birch: "#0f2e4d" }; // a birch shape on a birch page needs ink

  const cache = {};
  const load = (name) => (cache[name] ||= fetch(`data/${name}.json`, { cache: "no-cache" }).then((r) => {
    if (!r.ok) throw new Error(`${name}.json: ${r.status}`);
    return r.json();
  }));
  const failed = (el, what) => { if (el) el.innerHTML = `<p class="empty">Could not load ${what}. If you opened the file directly, run a local web server (see README).</p>`; };

  /* ---------- shared chrome ---------- */
  function styleSwitch() {
    const root = document.documentElement;
    const sels = $$("[data-style-select]");
    sels.forEach((sel) => {
      sel.value = root.dataset.style || root.dataset.theme || "paper";
      sel.addEventListener("change", () => {
        const v = sel.value;
        try { localStorage.setItem("kaslinlab-style", v); } catch (e) { /* private mode */ }
        const u = new URL(location.href);
        if (v === "paper") u.searchParams.delete("style"); else u.searchParams.set("style", v);
        location.replace(u); // each style has its own page structure, so reload
        sels.forEach((o) => (o.value = v));
      });
    });
  }
  function chrome() {
    styleSwitch();
    const btn = $(".nav-toggle"), nav = $("#site-nav");
    btn?.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
    if (LAB.address) $$("[data-address]").forEach((addr) => (addr.innerHTML = LAB.address.map(esc).join("<br>")));
    const map = $("[data-map]");
    map?.querySelector("[data-map-load]")?.addEventListener("click", () => {
      const f = document.createElement("iframe");
      f.src = map.dataset.src; f.title = "Map: Institute of Biomedicine, University of Turku"; f.loading = "lazy";
      f.referrerPolicy = "no-referrer-when-downgrade"; f.allowFullscreen = true;
      map.replaceChildren(f); map.classList.add("is-loaded");
    });
    const pl = $("[data-profiles]");
    if (pl) pl.innerHTML = profileLinks().map(([u, t]) => `<li><a href="${esc(u)}">${t}</a></li>`).join("") + `<li><a href="https://www.utu.fi/en">University of Turku</a></li>` + (LAB.profiles?.github ? `<li><a href="${esc(LAB.profiles.github)}">GitHub</a></li>` : "");
  }
  function profileLinks() {
    const p = LAB.profiles || {};
    return [[p.pubmed, "PubMed"], [p.orcid, "ORCID"], [p.scholar, "Google Scholar"], [p.researchgate, "ResearchGate"], [p.university, "University profile"], [p.bluesky, "Bluesky"], [p.linkedin, "LinkedIn"]].filter(([u]) => u);
  }

  /* ---------- publications helpers ---------- */
  const TOPICS = [
    { id: "regeneration", label: "Regeneration", re: /regenerat|injur|lesion|repair|ablation|stem cell|progenitor|neurogenesis|radial glia|niche/i },
    { id: "sanfilippo", label: "Sanfilippo & brain disease", re: /sanfilippo|mucopolysacchar|mps iii|sgsh|disease|syndrome|disorder|parkinson|alzheimer|deficien|presenilin|lrrk2/i },
    { id: "rna-signals", label: "RNA signalling", re: /\brna\b|dsrna|non-?coding|epitranscript|rna modification|transcriptom/i },
    { id: "evolution", label: "Evolution", re: /evolution|evo-devo|eco-evo|convergent|cross-species|comparative|teleost|fishes/i },
    { id: "tools", label: "Tools & methods", re: /method|imaging|tomography|clearing|millifluidic|3d-printed|printed|tracking|open-source|chamber|protocol|workflow|device|lab-on-a-chip|fabricat|interface|array|cre line|recombination|microinjection|resolution/i },
    { id: "neurochemistry", label: "Neurochemistry & behaviour", re: /histamin|orexin|aminergic|dopamin|serotonin|adreno|behavio|neurotox|locomot/i },
  ];
  const topicsOf = (p) => {
    const hay = `${p.title} ${(p.keywords || []).join(" ")} ${p.abstract || ""}`;
    return TOPICS.filter((t) => t.re.test(hay)).map((t) => t.id);
  };
  const isLabLed = (p) => /^Kaslin J/.test(p.authors[p.authors.length - 1] || "");
  let LAB_AUTHORS = ["Kaslin J"];
  const isLabAuthor = (n) => LAB_AUTHORS.some((a) => n === a || n.startsWith(a + " ") || (a === "Kaslin J" && /^Kaslin J/.test(n)));
  const hasKaslin = (p) => p.authors.some((n) => /^Kaslin J/.test(n));
  function authorLine(a) {
    const bold = (n) => (isLabAuthor(n) ? `<b>${esc(n)}</b>` : esc(n));
    if (a.length <= 10) return a.map(bold).join(", ");
    const k = a.findIndex((n) => isLabAuthor(n));
    const head = a.slice(0, 6).map(bold);
    const tail = a.slice(-2).map(bold);
    const mid = k >= 6 && k < a.length - 2 ? [`…`, bold(a[k]), `…`] : [`…`];
    return [...head, ...mid, ...tail].join(", ");
  }
  const venue = (p) => `<i>${esc(p.journal)}</i> ${p.year}${p.volume ? `;${esc(p.volume)}` : ""}${p.issue ? `(${esc(p.issue)})` : ""}${p.pages ? `:${esc(p.pages)}` : ""}`;
  const citation = (p) => `${p.authors.join(", ")}. ${p.title}. ${p.journal}. ${p.year}${p.volume ? `;${p.volume}` : ""}${p.issue ? `(${p.issue})` : ""}${p.pages ? `:${p.pages}` : ""}.${p.doi ? ` doi:${p.doi}` : ""} PMID: ${p.pmid}.`;
  const mainLink = (p) => (p.doi ? `https://doi.org/${p.doi}` : `https://pubmed.ncbi.nlm.nih.gov/${p.pmid}/`);

  function pubItem(p, opts = {}) {
    const links = [
      p.doi && `<a href="https://doi.org/${esc(p.doi)}">DOI</a>`,
      `<a href="https://pubmed.ncbi.nlm.nih.gov/${esc(p.pmid)}/">PubMed</a>`,
      p.pmcid && `<a href="https://www.ncbi.nlm.nih.gov/pmc/articles/${esc(p.pmcid)}/">Free full text</a>`,
      opts.cite && `<button class="linkbtn" type="button" data-cite="${esc(p.pmid)}">Copy citation</button>`,
      isLabLed(p) && `<span class="tag tag-lab">Lab-led</span>`,
      !hasKaslin(p) && `<span class="tag">Lab member paper</span>`,
      (p.types || []).includes("Review") && `<span class="tag">Review</span>`,
    ].filter(Boolean).join("");
    const abs = opts.abstract && p.abstract ? `<details><summary>Abstract</summary><p>${esc(p.abstract)}</p></details>` : "";
    return `<li class="pub">
      <div class="pub-year">${p.year}</div>
      <div>
        <h3><a href="${esc(mainLink(p))}">${esc(p.title)}</a></h3>
        <p class="authors">${authorLine(p.authors)}</p>
        <p class="venue">${venue(p)}</p>
        <div class="links">${abs}${links}</div>
      </div>
    </li>`;
  }
  const updatedText = (d) => {
    if (!d.updated) return "Pulled automatically from PubMed.";
    const dt = new Date(d.updated);
    return `Pulled automatically from PubMed. Last checked ${dt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.`;
  };
  function copy(text, statusEl, ok = "Copied.") {
    const done = () => statusEl && (statusEl.textContent = ok);
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text) && done());
    fallbackCopy(text); done();
  }
  function fallbackCopy(text) {
    const t = document.createElement("textarea");
    t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    t.remove(); return true;
  }

  /* ---------- home ---------- */
  const REGION_INFO = {
    telencephalon: "Forebrain",
    tectum: "Midbrain",
    spinalcord: "Spinal cord",
    shark: "Shark",
  };
  async function home() {
    const map = $("[data-brainmap]");
    if (map && matchMedia("(pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let raf = 0;
      map.addEventListener("pointermove", (e) => {
        const r = map.getBoundingClientRect();
        const px = ((e.clientX - r.left) / r.width) * 2 - 1, py = ((e.clientY - r.top) / r.height) * 2 - 1;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => { map.style.setProperty("--px", px.toFixed(3)); map.style.setProperty("--py", py.toFixed(3)); });
      });
      map.addEventListener("pointerleave", () => { map.style.setProperty("--px", 0); map.style.setProperty("--py", 0); });
    }
    let research;
    try { research = await load("research"); } catch (e) { research = { themes: [] }; }
    const byRegion = Object.fromEntries(research.themes.map((t) => [t.region, t]));

    if (map) {
      const title = $("[data-region-title]", map), text = $("[data-region-text]", map), link = $("[data-region-link]", map), sw = $("[data-swatch]", map);
      const group = $(".regions", map);
      const select = (el) => {
        $$(".region", map).forEach((r) => r.classList.toggle("is-active", r === el));
        group.classList.toggle("has-active", !!el);
        if (!el) return;
        const t = byRegion[el.dataset.region];
        if (!t) return;
        title.textContent = t.title;
        text.textContent = t.short;
        link.href = `research.html#${t.id}`;
        link.hidden = false;
        sw.style.background = COLORS[t.color];
      };
      $$(".region", map).forEach((el) => {
        const t = byRegion[el.dataset.region];
        if (t) el.setAttribute("aria-label", `${REGION_INFO[el.dataset.region]}: ${t.title}. Press Enter to read more.`);
        if (t) { const tt = document.createElementNS("http://www.w3.org/2000/svg", "title"); tt.textContent = `${REGION_INFO[el.dataset.region]}: ${t.title}`; el.prepend(tt); }
        el.addEventListener("mouseenter", () => select(el));
        el.addEventListener("focus", () => select(el));
        el.addEventListener("click", (e) => {
          if (el.classList.contains("is-active") && t && (e.detail === 0 || window.matchMedia("(hover: hover)").matches)) location.href = `research.html#${t.id}`;
          else select(el);
        });
        el.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && t) { e.preventDefault(); location.href = `research.html#${t.id}`; } });
      });
    }

    const themes = $("[data-themes]");
    if (themes) themes.innerHTML = research.themes.filter((t) => t.region).map((t) => `
      <a class="theme" href="research.html#${esc(t.id)}">
        ${regionShape(t.region, ON_LIGHT[t.color] || COLORS[t.color], "dot")}
        <h3>${esc(t.title)}</h3>
        <p>${esc(t.short)}</p>
      </a>`).join("");

    const recent = $("[data-recent-pubs]");
    if (recent) {
      try {
        const d = await load("publications");
        recent.innerHTML = d.publications.filter(hasKaslin).slice(0, +recent.dataset.limit || 5).map((p) => pubItem(p)).join("");
        const u = $("[data-pub-updated]"); if (u) u.textContent = updatedText(d);
      } catch (e) { failed(recent, "publications"); }
    }

    const ev = $("[data-events]");
    if (ev) {
      try {
        const all = (await load("events")).events.filter((e) => e.public !== false);
        const today = new Date().toISOString().slice(0, 10);
        const up = all.filter((e) => (e.end || e.date) >= today).sort((a, b) => a.date.localeCompare(b.date));
        const past = all.filter((e) => (e.end || e.date) < today).sort((a, b) => b.date.localeCompare(a.date));
        ev.innerHTML = (up.length ? up.map(eventItem).join("") : `<li class="event empty-event"><p>No upcoming events right now. Check back soon.</p></li>`);
        const pa = $("[data-past-events]");
        if (pa && past.length) { pa.hidden = false; $("ol", pa).innerHTML = past.map(eventItem).join(""); }
      } catch (e) { failed(ev, "events"); }
    }

    await renderNews();
  }
  function eventItem(e) {
    const d = new Date(e.date + "T12:00:00");
    const day = d.getDate(), mon = MONTHS[d.getMonth()], yr = d.getFullYear();
    const title = e.link ? `<a href="${esc(e.link)}">${esc(e.title)}</a>` : esc(e.title);
    const endTxt = e.end ? ` to ${new Date(e.end + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : "";
    return `<li class="event">
      <time datetime="${esc(e.date)}"><span class="ev-day">${day}</span><span class="ev-mon">${mon} ${yr}</span></time>
      <div>
        <span class="tag">${esc(e.type || "Event")}</span>${e.placeholder ? ` <span class="placeholder-note">Example</span>` : ""}
        <h3>${title}</h3>
        <p class="ev-meta">${[e.time, endTxt.trim(), e.place].filter(Boolean).map(esc).join(" · ")}</p>
        ${e.text ? `<p>${esc(e.text)}</p>` : ""}
      </div>
    </li>`;
  }
  async function renderNews() {
    const news = $("[data-news]");
    if (news) {
      try {
        const d = await load("news");
        news.innerHTML = d.news.slice(0, +news.dataset.limit || 3).map(newsItem).join("");
      } catch (e) { failed(news, "news"); }
    }
  }
  async function news() {
    $("[data-copy-feed]")?.addEventListener("click", () => copy("https://kaslinlab.github.io/feed.xml", $("[data-feed-status]"), "Copied. Paste it into your news reader."));
    await renderNews();
  }

  function newsItem(n) {
    const [y, m] = String(n.date).split("-");
    const label = m ? `${MONTHS[+m - 1]} ${y}` : y;
    const title = n.link ? `<a href="${esc(n.link)}">${esc(n.title)}</a>` : esc(n.title);
    const slug = String(n.title).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 40);
    return `<li id="${esc(n.date)}-${slug}"><time datetime="${esc(n.date)}">${label}</time><h3>${title}</h3><p>${esc(n.text)}</p></li>`;
  }

  /* region shapes reused as theme marks (same paths as the home-page brain) */
  const SHAPES = {
    brain: ["4 12 198 92", "M9,64 A13,9 0 1,1 35,64 A13,9 0 1,1 9,64Z M26,60 A26,23 0 1,1 78,60 A26,23 0 1,1 26,60Z M65,48 A33,31 0 1,1 131,48 A33,31 0 1,1 65,48Z M121,44 A19,21 0 1,1 159,44 A19,21 0 1,1 121,44Z M75,84 A21,14 0 1,1 117,84 A21,14 0 1,1 75,84Z M126,52 C150,50 176,54 196,62 C199,66 199,72 195,75 C172,80 148,80 126,78 Z"],
    neuron: ["0 2 202 134", "M38,70 A26,24 0 1,1 90,70 A26,24 0 1,1 38,70Z M50,56 L12,22 L22,12 L62,50 Z M44,64 L4,58 L4,74 L44,80 Z M50,84 L14,116 L24,126 L62,92 Z M62,50 L56,8 L70,6 L76,50 Z M72,90 L84,130 L70,133 L60,92 Z M84,62 L174,56 L175,70 L84,80 Z M166,58 L190,36 L199,45 L176,66 Z M168,62 L198,62 L198,74 L170,72 Z M166,66 L188,94 L178,101 L160,72 Z"],
    telencephalon: ["86 132 170 170", "M96,214 C92,160 140,136 190,142 C236,148 252,196 246,236 C238,280 180,298 134,284 C108,274 98,246 96,214Z"],
    tectum: ["212 70 250 200", "M222,178 C226,100 318,66 392,92 C440,110 456,160 444,202 C428,246 340,262 276,250 C240,242 220,214 222,178Z"],
    cerebellum: ["390 60 145 160", "M400,112 C418,70 486,64 512,104 C534,140 520,190 480,204 C450,214 418,200 408,176 C400,158 396,132 400,112Z"],
    hypothalamus: ["228 248 150 104", "M248,258 C286,252 340,256 362,282 C380,306 356,344 310,346 C270,348 244,326 238,300 C234,280 236,264 248,258Z"],
    spinalcord: ["0 0 200 80", "M8,44 C50,22 120,18 192,30 C196,34 196,42 192,46 C120,58 50,62 8,52 C4,50 4,46 8,44Z"],
    shark: ["0 20 640 210", "M20,120 C60,96 140,84 240,86 L300,30 C310,26 318,30 318,40 L310,88 C380,92 450,100 520,112 L600,60 C610,56 616,62 612,72 L580,130 L612,190 C616,200 608,204 600,200 L520,150 C450,160 380,166 320,168 L330,200 C332,210 324,214 316,208 L280,170 C200,170 100,160 50,146 C30,140 16,130 20,120Z M200,160 C220,200 250,220 280,226 C276,206 268,186 258,168Z"],
    fish: ["30 60 920 370", "M40,250 C52,180 140,128 290,118 C450,108 600,140 720,196 C750,208 776,218 800,226 L800,274 C776,282 750,292 720,304 C600,356 450,384 290,376 C140,368 52,320 40,250Z M792,232 C830,200 880,150 940,118 C922,180 914,224 930,250 C914,276 922,320 942,384 C884,352 830,304 792,270Z M520,128 C548,80 620,66 668,74 C656,104 662,140 672,166 C620,150 566,136 520,128Z M520,368 C560,410 630,424 690,418 C672,390 664,360 666,330 C618,350 566,362 520,368Z"],
  };
  const THEME_ICON = { telencephalon: "brain", tectum: "neuron" }; // theme icons; the home-page fish keeps the anatomical regions
  const themedSrc = (src) => { // placeholder images follow the chosen style
    const th = document.documentElement.dataset.theme;
    return th === "institute" || th === "portal" ? String(src).replace(/placeholder-(\d)\.svg$/, `placeholder-${th}-$1.svg`) : src;
  };
  const LINE = {
    brain: '<ellipse cx="6.2" cy="13.2" rx="3.6" ry="3.2"/><circle cx="12.6" cy="10.6" r="4.1"/><path d="M16.4 9c2.2-.6 4.1.6 4.1 2.6s-1.9 3-4.3 2.3"/><path d="M8.6 16.4c1.6 1.9 4.6 2.2 6.9 1.3h5"/><path d="M11 9.2c.9-.9 2.3-1 3.3-.3"/>',
    neuron: '<circle cx="9" cy="10" r="3.2"/><path d="M11.4 12.2 20 19.5m0 0 1.6-.3m-1.6.3.2 1.6M7.2 7.4 4.6 3.6m0 0-1.4.6m1.4-.6.1-1.5M6.4 12.3 3 14.6M10.2 6.9l.9-3.6"/><path d="M14.6 15.2l1.4-.6m.8 2.4.3-1.5"/>',
    rna: '<path d="M7 2.5c0 5 10 4.5 10 9.5s-10 4.5-10 9.5"/><path d="M17 2.5c0 5-10 4.5-10 9.5s10 4.5 10 9.5"/><path d="M8.6 6h6.8M8.6 18h6.8M10.3 9h3.4M10.3 15h3.4"/>',
    tree: '<path d="M2.5 12H6m0-6.5v13M6 5.5h5.5M6 18.5h14.5m-9-13v-3m0 3v3m0-6H20.5m-9 6H20.5"/><circle cx="20.5" cy="2.5" r=".4" fill="currentColor"/><circle cx="20.5" cy="8.5" r=".4" fill="currentColor"/><circle cx="20.5" cy="18.5" r=".4" fill="currentColor"/>',
    microscope: '<path d="M5 21h14M8.5 21v-2.5h7.5"/><path d="M14.5 18.5a5.5 5.5 0 0 0-2.2-9.6"/><path d="m8.8 2.8 3.4 1.4-3 7.3-3.4-1.4z"/><path d="M6.2 13.4l2.6 1.1M3.5 17h6"/>',
    fish: '<path d="M2.5 12c3.2-5.2 10.5-6.2 15.5 0-5 6.2-12.3 5.2-15.5 0z"/><path d="M18 12l3.5-3.6v7.2z"/><circle cx="6.6" cy="11.2" r=".6" fill="currentColor"/>',
  };
  const LINE_FOR = { telencephalon: "brain", tectum: "neuron", spinalcord: "rna", shark: "tree" };
  const lineIcon = (region, cls) => `<span class="${cls} licon" data-icon="${LINE_FOR[region] || "microscope"}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE[LINE_FOR[region] || "microscope"]}</svg></span>`;
  const regionShape = (region, fill, cls) => {
    const th = document.documentElement.dataset.theme;
    if (th === "institute" || th === "portal") return lineIcon(region, cls);
    const r = THEME_ICON[region] || region;
    const s = SHAPES[r] || SHAPES.fish;
    const grad = r === "shark" || r === "spinalcord" || !SHAPES[r] ? "g-shade" : "g-blob";
    return `<svg class="${cls}" data-shape="${SHAPES[r] ? r : "fish"}" viewBox="${s[0]}" aria-hidden="true"><path d="${s[1]}" fill="${fill}"/><path d="${s[1]}" fill="url(#${grad})"/></svg>`;
  };

  /* ---------- research ---------- */
  async function research() {
    const host = $("[data-research]");
    try {
      const [r, d] = await Promise.all([load("research"), load("publications").catch(() => ({ publications: [] }))]);
      const byId = Object.fromEntries(d.publications.map((p) => [p.pmid, p]));
      host.innerHTML = r.themes.map((t) => `
        <section class="theme-block" id="${esc(t.id)}" aria-labelledby="h-${esc(t.id)}">
          <div>
            ${regionShape(t.region, ON_LIGHT[t.color] || COLORS[t.color], "shape")}
            <h2 id="h-${esc(t.id)}">${esc(t.title)}</h2>
          </div>
          <div class="measure">
            <p class="lead">${esc(t.lead)}</p>
            <p>${esc(t.body)}</p>
            ${t.people && t.people.length ? `<p class="theme-people"><b>Who:</b> ${t.people.map(esc).join(", ")}</p>` : ""}
            <h3>How we approach it</h3>
            <ul class="methods">${t.methods.map((m) => `<li class="tag">${esc(m)}</li>`).join("")}</ul>
            <h3>Key papers</h3>
            <ul class="mini-pubs">${t.papers.map((id) => byId[id]).filter(Boolean).map((p) => `
              <li><a href="${esc(mainLink(p))}">${esc(p.title)}</a><span><i>${esc(p.journal)}</i> ${p.year}</span></li>`).join("")}</ul>
            <p style="margin-top:1rem"><a href="publications.html?topic=${esc(t.id)}">All papers on this topic</a></p>
          </div>
        </section>`).join("");
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } catch (e) { failed(host, "research themes"); }

    const pr = $("[data-projects]");
    try {
      const p = await load("projects");
      pr.innerHTML = p.projects.map((x) => `
        <article class="project">
          <figure>${x.image ? `<img src="${esc(themedSrc(x.image))}" alt="${x.placeholder ? "" : esc(x.title)}" loading="lazy">` : ""}</figure>
          <h3>${esc(x.title)}</h3>
          <p>${esc(x.summary)}</p>
          ${x.people ? `<p class="project-people">${esc(x.people)}</p>` : ""}
          <span class="status">${esc(x.status || "")}</span>
        </article>`).join("");
    } catch (e) { failed(pr, "projects"); }
  }

  /* ---------- team ---------- */
  const PERSON_SVG = (fill) => `<svg viewBox="0 0 200 250" aria-hidden="true" style="width:100%;height:100%"><rect width="200" height="250" fill="#163c62"/><circle cx="100" cy="98" r="44" fill="${fill}"/><path d="M22,250 C30,180 70,160 100,160 C130,160 170,180 178,250Z" fill="${fill}"/></svg>`;
  async function team() {
    try {
      const t = await load("team");
      const pi = t.pi;
      $("[data-pi]").innerHTML = `
        <div class="pi">
          <div class="portrait">${pi.photo ? `<img src="${esc(pi.photo)}" alt="${esc(pi.name)}">` : PERSON_SVG("#f2a531")}</div>
          <div class="measure">
            ${pi.bioDraft ? `<span class="placeholder-note">Draft bio, to be confirmed</span>` : ""}
            <h2>${esc(pi.name)}</h2>
            <p class="role">${esc(pi.title)}, ${esc(pi.affiliation)}</p>
            ${pi.bio.map((b) => `<p>${esc(b)}</p>`).join("")}
            <ul class="cv">${pi.cv.map(([k, v]) => `<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join("")}</ul>
            <div class="btn-row"><a class="btn btn-primary" href="join.html#write">Contact ${esc(pi.name.split(" ")[0])} ${ARROW}</a><a class="btn btn-ghost" href="publications.html">Publications</a></div>
          </div>
        </div>`;
      const fills = ["#c8243f", "#9be36d", "#f3f5f2", "#5fa86a", "#3f82bf"];
      $("[data-people]").innerHTML = t.members.map((m, i) => `
        <article class="person">
          <div class="portrait">${m.photo ? `<img src="${esc(m.photo)}" alt="${esc(m.name)}" loading="lazy">` : PERSON_SVG(fills[i % fills.length])}</div>
          ${m.placeholder ? `<span class="placeholder-note">Placeholder</span>` : ""}
          <h3>${esc(m.name)}</h3>
          <p class="role">${esc(m.role)}</p>
          ${m.focus ? `<p>${esc(m.focus)}</p>` : ""}
          <div class="links">${m.email ? `<a href="mailto:${esc(m.email)}">Email</a>` : ""}${m.orcid ? `<a href="${esc(m.orcid)}">ORCID</a>` : ""}</div>
        </article>`).join("") || `<p class="empty">Team profiles are coming soon.</p>`;
      if (t.alumni?.length) {
        $("[data-alumni-section]").hidden = false;
        $("[data-alumni]").innerHTML = t.alumni.map((a) => `<li><b>${esc(a.name)}</b>, ${esc(a.role || "")}${a.now ? `, now ${esc(a.now)}` : ""}</li>`).join("");
      }
    } catch (e) { failed($("[data-pi]"), "the team"); }
  }

  /* ---------- publications ---------- */
  async function publications() {
    const list = $("[data-all-pubs]");
    let d;
    try { d = await load("publications"); } catch (e) { return failed(list, "publications"); }
    const pubs = d.publications.map((p) => ({ ...p, _topics: topicsOf(p), _hay: `${p.title} ${p.authors.join(" ")} ${p.journal} ${(p.keywords || []).join(" ")} ${p.year}`.toLowerCase() }));
    const params = new URLSearchParams(location.search);
    const state = { q: params.get("q") || "", topic: params.get("topic") || "", year: params.get("year") ? +params.get("year") : null, lab: params.get("lab") === "1", members: params.get("members") === "1" };
    const core = pubs.filter(hasKaslin), extra = pubs.length - core.length;

    $("[data-pub-summary]").textContent = `${core.length} papers from PubMed, updated automatically every week. ${updatedText(d).replace("Pulled automatically from PubMed. ", "")}`;
    const search = $("[data-pub-search]");
    search.value = state.q;

    const chipsEl = $("[data-pub-themes]");
    chipsEl.innerHTML = [`<button class="chip" type="button" data-topic="">All</button>`, ...TOPICS.map((t) => `<button class="chip" type="button" data-topic="${t.id}">${esc(t.label)}</button>`), `<button class="chip" type="button" data-lab>Lab-led only</button>`, extra ? `<button class="chip" type="button" data-members>Lab members' other papers (${extra})</button>` : ""].join("");

    const tl = $("[data-timeline]");
    const tip = $("[data-tooltip]");
    const allYears = pubs.map((p) => p.year).filter(Boolean);
    const minY = Math.min(...allYears), maxY = Math.max(new Date().getFullYear(), ...allYears);
    function drawTimeline(set) {
      const counts = {}; set.forEach((p) => p.year && (counts[p.year] = (counts[p.year] || 0) + 1));
      const peak = Math.max(1, ...Object.values(counts));
      let html = "";
      for (let y = minY; y <= maxY; y++) {
        const c = counts[y] || 0;
        html += `<button type="button" data-year="${y}" class="${c ? "" : "is-empty"}" ${c ? "" : "disabled"} style="height:${c ? Math.max(8, (c / peak) * 100) : 3}%" aria-label="${y}: ${c} paper${c === 1 ? "" : "s"}"></button>`;
      }
      tl.innerHTML = html;
      $("[data-timeline-axis]").innerHTML = `<span>${minY}</span><span>${Math.round((minY + maxY) / 2)}</span><span>${maxY}</span>`;
    }
    let drawnFor = null;
    const showTip = (b) => {
      const r = b.getBoundingClientRect();
      tip.textContent = b.getAttribute("aria-label");
      tip.style.left = `${Math.min(window.innerWidth - 140, Math.max(8, r.left + r.width / 2 - 50))}px`;
      tip.style.top = `${r.top - 34}px`;
      tip.style.opacity = 1;
    };
    tl.addEventListener("mouseover", (e) => { const b = e.target.closest("button:not([disabled])"); if (b) showTip(b); });
    tl.addEventListener("focusin", (e) => { const b = e.target.closest("button"); if (b) showTip(b); });
    tl.addEventListener("mouseleave", () => (tip.style.opacity = 0));
    tl.addEventListener("focusout", () => (tip.style.opacity = 0));
    tl.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-year]"); if (!b) return;
      state.year = state.year === +b.dataset.year ? null : +b.dataset.year; render();
    });
    chipsEl.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-lab")) state.lab = !state.lab;
      else if (b.hasAttribute("data-members")) state.members = !state.members;
      else state.topic = b.dataset.topic;
      render();
    });
    let t;
    search.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { state.q = search.value.trim(); render(); }, 120); });
    $("[data-clear]").addEventListener("click", () => { Object.assign(state, { q: "", topic: "", year: null, lab: false, members: false }); search.value = ""; render(); });

    const prof = $("[data-profile-links]");
    const pl = profileLinks();
    prof.innerHTML = pl.length ? `<span style="font-weight:400;color:var(--ink-soft)">Also on</span>` + pl.map(([u, n]) => `<a href="${esc(u)}">${n}</a>`).join("") : "";

    list.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cite]"); if (!b) return;
      const p = pubs.find((x) => x.pmid === b.dataset.cite);
      copy(citation(p), null);
      const old = b.textContent; b.textContent = "Citation copied"; setTimeout(() => (b.textContent = old), 1800);
    });

    function render() {
      const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      const base = state.members ? pubs : core;
      if (drawnFor !== state.members) { drawTimeline(base); drawnFor = state.members; }
      const out = base.filter((p) =>
        (!state.topic || p._topics.includes(state.topic)) &&
        (!state.year || p.year === state.year) &&
        (!state.lab || isLabLed(p)) &&
        words.every((w) => p._hay.includes(w)));
      list.innerHTML = out.map((p) => pubItem(p, { abstract: true, cite: true })).join("") || `<li class="empty">No papers match these filters.</li>`;
      $$(".chip[data-topic]", chipsEl).forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.topic === state.topic)));
      $(".chip[data-lab]", chipsEl).setAttribute("aria-pressed", String(state.lab));
      $(".chip[data-members]", chipsEl)?.setAttribute("aria-pressed", String(state.members));
      $$("button[data-year]", tl).forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.year === state.year)));
      const filtered = state.q || state.topic || state.year || state.lab;
      $("[data-result-count]").textContent = filtered ? `${out.length} of ${base.length} papers` : `${base.length} papers`;
      $("[data-clear]").hidden = !filtered;
      const qs = new URLSearchParams();
      if (state.q) qs.set("q", state.q); if (state.topic) qs.set("topic", state.topic); if (state.year) qs.set("year", state.year); if (state.lab) qs.set("lab", "1"); if (state.members) qs.set("members", "1");
      history.replaceState(null, "", `${location.pathname}${qs.toString() ? `?${qs}` : ""}`);
    }
    render();
  }

  /* ---------- gallery ---------- */
  async function gallery() {
    const host = $("[data-gallery]"), dlg = $("[data-lightbox]");
    let imgs;
    try { imgs = (await load("gallery")).images; } catch (e) { return failed(host, "the gallery"); }
    host.innerHTML = imgs.map((im, i) => `
      <button type="button" data-i="${i}" aria-label="Open image: ${esc(im.caption)}">
        <img src="${esc(themedSrc(im.src))}" width="${im.w || ""}" height="${im.h || ""}" alt="" loading="lazy">
        <span class="cap">${esc(im.caption)}</span>
      </button>`).join("") || `<p class="empty">Images coming soon.</p>`;
    let cur = 0;
    const show = (i) => {
      cur = (i + imgs.length) % imgs.length;
      const im = imgs[cur];
      $("[data-lb-img]").src = themedSrc(im.src); $("[data-lb-img]").alt = im.caption;
      $("[data-lb-cap]").textContent = im.caption;
      $("[data-lb-credit]").textContent = im.credit ? `Image: ${im.credit}` : "";
    };
    host.addEventListener("click", (e) => { const b = e.target.closest("button[data-i]"); if (!b) return; show(+b.dataset.i); dlg.showModal(); });
    $("[data-lb-prev]").addEventListener("click", () => show(cur - 1));
    $("[data-lb-next]").addEventListener("click", () => show(cur + 1));
    $("[data-lb-close]").addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(cur - 1); if (e.key === "ArrowRight") show(cur + 1); });
  }

  /* ---------- join ---------- */
  const ROLES = {
    postdoc: {
      tab: "Postdoc", label: "Postdoctoral researcher", subject: "Postdoc inquiry",
      title: "Postdoctoral researchers",
      intro: "We look for postdocs who want to lead their own question within the lab's themes. A background in neuroscience, developmental or stem cell biology, imaging, or computational biology all fit.",
      include: ["Two or three sentences on your PhD work and your strongest result", "The question you would like to pursue here, and which of our papers or themes it connects to", "Your funding situation, or the fellowship you want to apply for", "When you could start", "A link to your CV and publications (ORCID or Google Scholar)"],
      funding: [
        ["Marie Skłodowska-Curie Postdoctoral Fellowships", "https://marie-sklodowska-curie-actions.ec.europa.eu/actions/postdoctoral-fellowships", "For researchers moving to Finland; the call usually closes in September."],
        ["EMBO Postdoctoral Fellowships", "https://www.embo.org/funding/fellowships-grants-and-career-support/postdoctoral-fellowships/", "International mobility for life scientists, open all year."],
        ["Research Council of Finland", "https://www.aka.fi/en/", "Postdoctoral researcher funding, with calls usually in spring and autumn."],
        ["Finnish foundations", "https://www.sigridjuselius.fi/en/", "For example the Sigrid Jusélius Foundation for medical research."],
      ],
      fundingOptions: ["I already have funding or a fellowship", "I want to apply for a fellowship with the lab", "I am applying for an advertised position", "Not sure yet"],
    },
    phd: {
      tab: "PhD", label: "PhD applicant", subject: "PhD inquiry",
      title: "Doctoral researchers",
      intro: "PhD students in the lab learn zebrafish genetics, imaging and analysis, and own a project from the first experiment to the paper. You will join a doctoral programme at the University of Turku.",
      include: ["Your Master's degree, university and thesis topic", "Lab methods you have used and anything you have built or coded", "Which of our themes excites you, in your own words", "Your funding situation", "Your CV and transcript (as a link)"],
      funding: [
        ["University of Turku Graduate School (UTUGS)", "https://www.utu.fi/en", "Funded doctoral researcher positions through the university's doctoral programmes."],
        ["Advertised positions", "https://euraxess.ec.europa.eu/jobs", "We post funded PhD positions on this page and on EURAXESS."],
        ["Finnish foundations", "https://skr.fi/en", "Several foundations fund doctoral researchers, for example the Finnish Cultural Foundation."],
        ["Erasmus+ for doctoral candidates", "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/students/studying-abroad", "Short research stays or traineeships for PhD students at European universities, funded through your home university."],
      ],
      fundingOptions: ["I have a scholarship or funding", "I want to apply to a doctoral programme", "I am applying for an advertised position", "Erasmus+ research stay or traineeship", "Not sure yet"],
    },
    masters: {
      tab: "Master's & interns", label: "Master's student or intern", subject: "Master's / internship inquiry",
      title: "Master's students and interns",
      intro: "We host thesis projects and internships when we can give you real supervision. Projects are usually part of an ongoing PhD or postdoc project, so you will learn by doing real experiments.",
      include: ["Your degree programme, university and year", "How long you can stay, and the dates", "Whether the project must count for credits or a thesis", "What you want to learn (methods, questions)", "Your CV (as a link)"],
      funding: [
        ["Thesis project at the University of Turku", "https://www.utu.fi/en", "If you study in Turku, contact us at least two months before you want to start."],
        ["Erasmus+ traineeships", "https://erasmus-plus.ec.europa.eu/", "For students at European universities; your home university handles the grant."],
      ],
      fundingOptions: ["Thesis project at University of Turku", "Erasmus+ or exchange traineeship", "Other internship", "Not sure yet"],
    },
    collaborator: {
      tab: "Collaborator", label: "Collaborator", subject: "Collaboration",
      title: "Collaborators",
      intro: "We work with clinicians, geneticists, engineers and other labs who need a living vertebrate brain to test an idea. Typical collaborations use our zebrafish disease models, imaging pipelines or behaviour tools.",
      include: ["Who you are and your lab or company", "The question or gene you want to test", "What you bring (data, patients, reagents, expertise) and what you need from us", "Timeline and any grant call you are aiming for"],
      funding: [
        ["Joint grant applications", "https://www.aka.fi/en/", "Research Council of Finland and EU calls often reward collaborative projects."],
        ["Erasmus+ staff mobility", "https://erasmus-plus.ec.europa.eu/opportunities/opportunities-for-individuals/staff-teaching", "Short teaching or training visits between European universities, a simple way to start working together."],
        ["Our methods papers", "publications.html?topic=tools", "See which of our tools and models may help."],
      ],
      fundingOptions: ["Joint project or grant", "Using one of your zebrafish models or tools", "Methods or data exchange", "Something else"],
      fundingLabel: "Type of collaboration",
    },
  };
  async function join() {
    const tabs = $("[data-role-tabs]"), panel = $("[data-role-panel]");
    const keys = Object.keys(ROLES);
    tabs.innerHTML = keys.map((k) => `<button class="role-tab" role="tab" id="tab-${k}" aria-controls="role-panel" data-role="${k}">${esc(ROLES[k].tab)}</button>`).join("");
    panel.id = "role-panel"; panel.setAttribute("role", "tabpanel");

    let research = { themes: [] };
    try { research = await load("research"); } catch (e) { /* composer still works */ }

    const form = $("[data-composer]");
    const rolesFs = $("[data-composer-roles]");
    rolesFs.insertAdjacentHTML("beforeend", keys.map((k) => `<label><input type="radio" name="role" value="${k}"> ${esc(ROLES[k].label)}</label>`).join(""));
    const interest = $("[data-interest]");
    interest.innerHTML = `<option value="">Choose a topic</option>` + research.themes.map((t) => `<option value="${esc(t.title)}">${esc(t.title)}</option>`).join("") + `<option value="Something else (I explain below)">Something else (I explain below)</option>`;

    function setRole(k, { focus = false, fromComposer = false } = {}) {
      if (!ROLES[k]) k = "postdoc";
      const r = ROLES[k];
      $$(".role-tab", tabs).forEach((b) => { const on = b.dataset.role === k; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
      panel.setAttribute("aria-labelledby", `tab-${k}`);
      panel.innerHTML = `
        <div class="role-panel">
          <div>
            <h2>${esc(r.title)}</h2>
            <p class="measure" style="font-size:var(--step-1);line-height:1.5">${esc(r.intro)}</p>
            <h3>What to put in your email</h3>
            <ol class="checklist">${r.include.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
            <p style="margin-top:1.6rem"><a class="btn btn-primary" href="#write" data-goto-write>Write your email ${ARROW}</a></p>
          </div>
          <aside class="aside-box">
            <h3>${k === "collaborator" ? "Ways to work together" : "Funding routes"}</h3>
            <ul class="funding">${r.funding.map(([n, u, d]) => `<li><a href="${esc(u)}">${esc(n)}</a><span>${esc(d)}</span></li>`).join("")}</ul>
          </aside>
        </div>`;
      if (!fromComposer) { const radio = $(`input[name=role][value=${k}]`, form); if (radio) radio.checked = true; }
      const fund = $("[data-funding]");
      fund.innerHTML = `<option value="">Choose one</option>` + r.fundingOptions.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join("");
      $("label[for=c-funding]").textContent = r.fundingLabel || "Funding";
      $("[data-funding-hint]").textContent = k === "collaborator" ? "" : "No funding yet is fine. It just helps us answer you properly.";
      if (location.hash.slice(1) !== k && !fromComposer && keys.includes(location.hash.slice(1)) === false && location.hash !== "#write" && location.hash !== "#positions") history.replaceState(null, "", `#${k}`);
      update();
    }
    tabs.addEventListener("click", (e) => { const b = e.target.closest(".role-tab"); if (b) { setRole(b.dataset.role); history.replaceState(null, "", `#${b.dataset.role}`); } });
    tabs.addEventListener("keydown", (e) => {
      const i = keys.indexOf($(".role-tab[aria-selected=true]", tabs).dataset.role);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const k = keys[(i + (e.key === "ArrowRight" ? 1 : keys.length - 1)) % keys.length];
        setRole(k, { focus: true }); history.replaceState(null, "", `#${k}`);
      }
    });
    rolesFs.addEventListener("change", (e) => { if (e.target.name === "role") setRole(e.target.value, { fromComposer: true }); });

    const to = LAB.email || "";
    const val = (n) => (form.elements[n]?.value || "").trim();
    function compose() {
      const k = form.elements.role.value || "postdoc";
      const r = ROLES[k];
      const name = val("name") || "[your name]";
      const topic = val("interest");
      const subject = `[Kaslin Lab · ${r.subject}] ${name}${topic && !/^Something/.test(topic) ? ` · ${topic}` : ""}`;
      const lines = [
        `Dear Prof. Kaslin,`,
        ``,
        `I am writing as a ${r.label.toLowerCase()}${val("now") ? `, currently at ${val("now")}` : ""}.`,
        ``,
        val("message") || "[A few sentences: what you want to work on, and why in this lab]",
        ``,
        `Topic: ${topic || "[choose a topic]"}`,
        `${r.fundingLabel || "Funding"}: ${val("funding") || "[choose one]"}`,
        `Earliest start: ${val("start") || "[when]"}`,
        `CV / profile: ${val("link") || "[link]"}`,
        `Reply to: ${val("email") || "[your email]"}`,
        ``,
        `Best regards,`,
        name,
      ];
      return { subject, body: lines.join("\n") };
    }
    function update() {
      const { subject, body } = compose();
      $("[data-to]").textContent = to;
      $("[data-subject]").textContent = subject;
      $("[data-body]").textContent = body;
      const checks = [val("now"), val("interest"), val("funding"), val("start"), val("link"), val("message").length > 120];
      const n = checks.filter(Boolean).length;
      const score = Math.round((n / checks.length) * 5);
      $$("[data-strength] i").forEach((el, i) => el.classList.toggle("on", i < score));
      $("[data-strength-text]").textContent = score >= 5 ? "Ready to send" : score >= 3 ? "Nearly there" : "Add a few more details";
    }
    form.addEventListener("input", update);
    form.addEventListener("change", update);

    function validate() {
      let ok = true, first;
      [["name", (v) => v], ["email", (v) => /.+@.+\..+/.test(v)], ["message", (v) => v.length > 20]].forEach(([n, test]) => {
        const el = form.elements[n], good = !!test(el.value.trim());
        el.setAttribute("aria-invalid", String(!good));
        el.nextElementSibling.hidden = good;
        if (!good) { ok = false; first ||= el; }
      });
      if (first) first.focus();
      return ok;
    }
    const status = $("[data-status]");
    $("[data-send]").addEventListener("click", () => {
      if (!validate()) { status.textContent = "Please fill in the highlighted fields first."; return; }
      const { subject, body } = compose();
      location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = "Your email app should open with the message ready. If nothing happens, use Copy text and paste it into an email.";
    });
    $("[data-copy]").addEventListener("click", () => {
      const { subject, body } = compose();
      copy(`To: ${to}\nSubject: ${subject}\n\n${body}`, status, "Copied. Paste it into a new email.");
    });
    if (LAB.formEndpoint) {
      const sb = $("[data-submit]"); sb.hidden = false;
      sb.addEventListener("click", async () => {
        if (!validate()) { status.textContent = "Please fill in the highlighted fields first."; return; }
        const { subject, body } = compose();
        sb.disabled = true; status.textContent = "Sending…";
        try {
          const r = await fetch(LAB.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ _subject: subject, email: val("email"), name: val("name"), message: body }) });
          if (!r.ok) throw new Error(r.status);
          status.textContent = "Sent. Thank you, we will reply to the email you gave.";
          form.reset(); update();
        } catch (e) {
          status.textContent = "Sending did not work. Please use Open in my email app or Copy text instead.";
        } finally { sb.disabled = false; }
      });
    }
    panel.addEventListener("click", (e) => { if (e.target.closest("[data-goto-write]")) { e.preventDefault(); $("#write").scrollIntoView(); setTimeout(() => form.elements.name.focus({ preventScroll: true }), 400); } });

    const h = location.hash.slice(1);
    setRole(keys.includes(h) ? h : "postdoc");

    const pos = $("[data-positions]");
    try {
      const p = (await load("positions")).positions;
      pos.innerHTML = p.length ? p.map((x) => `
        <li class="position"><div><h3>${esc(x.title)}</h3><p>${esc(x.summary || "")}${x.deadline ? ` · Apply by ${esc(x.deadline)}` : ""}</p></div>
        <a class="btn btn-light" href="${esc(x.link || "#write")}">Details ${ARROW}</a></li>`).join("")
        : `<li class="position"><div><h3>No advertised positions right now</h3><p>We still welcome motivated people who want to apply for a fellowship or a doctoral programme with us. Use the form below.</p></div><a class="btn btn-light" href="#write">Write to us ${ARROW}</a></li>`;
    } catch (e) { failed(pos, "positions"); }
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", async () => {
    chrome();
    try { LAB_AUTHORS = (await load("publications")).labAuthors || LAB_AUTHORS; } catch (e) { /* defaults */ }
    const page = document.body.dataset.page;
    ({ home, research, team, publications, gallery, join, news }[page] || (() => {}))();
  });
})();
