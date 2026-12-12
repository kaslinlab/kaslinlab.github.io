#!/usr/bin/env python3
"""Generates the static HTML pages of the Kaslin Lab site (shared header/footer)."""
import sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

ICON = {
 "arrow": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 "menu": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
 "search": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
}

PATHS = {
 "olfactory": ('ellipse', 'cx="58" cy="212" rx="40" ry="28"'),
 "telencephalon": ('path', 'd="M96,214 C92,160 140,136 190,142 C236,148 252,196 246,236 C238,280 180,298 134,284 C108,274 98,246 96,214Z"'),
 "tectum": ('path', 'd="M222,178 C226,100 318,66 392,92 C440,110 456,160 444,202 C428,246 340,262 276,250 C240,242 220,214 222,178Z"'),
 "cerebellum": ('path', 'd="M400,112 C418,70 486,64 512,104 C534,140 520,190 480,204 C450,214 418,200 408,176 C400,158 396,132 400,112Z"'),
 "hindbrain": ('path', 'd="M430,206 C480,204 540,198 628,212 L628,252 C548,258 488,268 432,262 C418,248 418,220 430,206Z"'),
 "hypothalamus": ('path', 'd="M248,258 C286,252 340,256 362,282 C380,306 356,344 310,346 C270,348 244,326 238,300 C234,280 236,264 248,258Z"'),
}
FILL = {"olfactory": "#f19bb0", "telencephalon": "#c8243f", "tectum": "#f3f5f2", "cerebellum": "#f2a531", "hindbrain": "#3f82bf", "hypothalamus": "#5fa86a"}
NAMES = {"olfactory": "Olfactory bulb", "telencephalon": "Telencephalon", "tectum": "Optic tectum", "cerebellum": "Cerebellum", "hindbrain": "Hindbrain", "hypothalamus": "Hypothalamus"}
CELLS = [(118,186),(130,170),(146,159),(164,152),(184,150),(204,153),(222,163),(150,200),(172,226),(128,236),
         (290,243),(309,246),(328,246),(347,243),(366,239),(385,233),(404,225),(421,214),(330,150),(300,190),
         (436,104),(452,94),(470,90),(487,95),(500,108),(462,142),(484,156),(447,166),
         (262,272),(281,268),(300,268),(320,272),(338,282),(300,310),
         (62,206),(500,232),(560,228)]

def shape(region, extra=""):
    tag, attrs = PATHS[region]
    return f'<{tag} {attrs} fill="{FILL[region]}" {extra}/>'

FISH = {
 "body": "M40,250 C52,180 140,128 290,118 C450,108 600,140 720,196 C750,208 776,218 800,226 L800,274 C776,282 750,292 720,304 C600,356 450,384 290,376 C140,368 52,320 40,250Z",
 "tail": "M792,232 C830,200 880,150 940,118 C922,180 914,224 930,250 C914,276 922,320 942,384 C884,352 830,304 792,270Z",
 "dorsal": "M520,128 C548,80 620,66 668,74 C656,104 662,140 672,166 C620,150 566,136 520,128Z",
 "anal": "M520,368 C560,410 630,424 690,418 C672,390 664,360 666,330 C618,350 566,362 520,368Z",
 "pectoral": "M250,318 C266,360 312,392 360,398 C348,366 326,336 302,318Z",
 "pelvic": "M440,368 C456,398 486,414 516,414 C504,392 492,376 480,364Z",
}
SHARK = "M20,120 C60,96 140,84 240,86 L300,30 C310,26 318,30 318,40 L310,88 C380,92 450,100 520,112 L600,60 C610,56 616,62 612,72 L580,130 L612,190 C616,200 608,204 600,200 L520,150 C450,160 380,166 320,168 L330,200 C332,210 324,214 316,208 L280,170 C200,170 100,160 50,146 C30,140 16,130 20,120Z M200,160 C220,200 250,220 280,226 C276,206 268,186 258,168Z"
SPINE = "M352,236 C450,244 600,250 800,250"
GOLD, STRIPE, STRIPE2 = "#f6cf72", "#2e6cab", "#1d4f86"

def stripes(x0=250):
    out = []
    for i, y in enumerate([150, 186, 222, 262, 300, 338, 374]):
        col = STRIPE if i % 2 == 0 else STRIPE2
        out.append(f'<path d="M{x0},{y} C500,{y-6} 760,{y+4} 960,{y}" stroke="{col}" stroke-width="15" fill="none"/>')
    return "".join(out)

BEVEL = 'filter="url(#f-bevel)"'

def fish_svg():
    o = ['<svg viewBox="0 -40 960 500" role="group" aria-labelledby="fish-title"><title id="fish-title">A cut-paper adult zebrafish with its brain and spinal cord showing, and a shark behind it. Each highlighted part links to a research theme.</title>',
         '<defs><linearGradient id="g-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde6a8"/><stop offset=".45" stop-color="#f6cf72"/><stop offset="1" stop-color="#d9a243"/></linearGradient><linearGradient id="g-fin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9db8e"/><stop offset="1" stop-color="#d49a3a"/></linearGradient><linearGradient id="g-round" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#0b2440" stop-opacity="0"/><stop offset="1" stop-color="#0b2440" stop-opacity=".42"/></linearGradient><linearGradient id="g-shark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a6aa6"/><stop offset="1" stop-color="#143a63"/></linearGradient><radialGradient id="g-window" cx=".5" cy=".45" r=".6"><stop offset=".6" stop-color="#0b2440"/><stop offset="1" stop-color="#050f1c"/></radialGradient><filter id="f-paper" x="-10%" y="-10%" width="125%" height="135%"><feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#030b16" flood-opacity=".55"/></filter><filter id="f-paper-soft" x="-10%" y="-20%" width="125%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="14" flood-color="#030b16" flood-opacity=".4"/></filter><filter id="f-bevel" x="-15%" y="-15%" width="130%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="10" result="b"/><feSpecularLighting in="b" surfaceScale="5" specularConstant=".25" specularExponent="16" lighting-color="#ffffff" result="s"><feDistantLight azimuth="235" elevation="50"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="sp"/><feComposite in="SourceGraphic" in2="sp" operator="arithmetic" k1="0" k2="1" k3=".25" k4="0" result="lit"/><feDropShadow in="lit" dx="0" dy="6" stdDeviation="5" flood-color="#000" flood-opacity=".45"/></filter><filter id="f-tube" x="-5%" y="-200%" width="110%" height="500%"><feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="b"/><feSpecularLighting in="b" surfaceScale="3" specularConstant=".8" specularExponent="20" lighting-color="#ffffff" result="s"><feDistantLight azimuth="270" elevation="55"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="sp"/><feComposite in="SourceGraphic" in2="sp" operator="arithmetic" k1="0" k2="1" k3=".6" k4="0"/></filter><clipPath id="fishclip">' + "".join(f'<path d="{FISH[k]}"/>' for k in ("body", "tail", "anal", "dorsal")) + '</clipPath></defs>',
         '<g class="regions">',
         f'<g class="region region-shark" data-region="shark" tabindex="0" role="button" aria-label="Shark"><g class="layer-back"><path transform="translate(380,-36) scale(0.9)" d="{SHARK}" fill="url(#g-shark)" filter="url(#f-paper-soft)"/></g></g>',
         '<g class="fish layer-mid" aria-hidden="true">',
         '<g filter="url(#f-paper)">' + "".join(f'<path d="{FISH[k]}" fill="url(#g-fin)"/>' for k in ("tail", "dorsal", "anal", "pelvic")) + f'<path d="{FISH["body"]}" fill="url(#g-gold)"/></g>',
         f'<g clip-path="url(#fishclip)">{stripes()}</g>',
         f'<path d="M344,124 C396,170 406,300 348,376 L120,376 L120,124Z" fill="url(#g-gold)" clip-path="url(#fishclip)"/>',
         f'<rect x="0" y="100" width="960" height="300" fill="url(#g-round)" clip-path="url(#fishclip)"/>',
         f'<path d="{FISH["pectoral"]}" fill="url(#g-fin)" filter="url(#f-paper-soft)"/>',
         '<path d="M344,124 C396,170 406,300 348,376" stroke="#e3b54f" stroke-width="5" fill="none" clip-path="url(#fishclip)"/>',
         '<ellipse cx="238" cy="226" rx="142" ry="86" fill="url(#g-window)"/><ellipse cx="238" cy="226" rx="142" ry="86" fill="none" stroke="#c9923a" stroke-width="5"/>',
         '<circle cx="76" cy="226" r="14" fill="#f3f5f2"/><circle cx="73" cy="226" r="7" fill="#0b2440"/><circle cx="70.5" cy="222.5" r="2.6" fill="#fff"/>',
         '<path d="M40,262 C50,266 60,266 70,262" stroke="#0b2440" stroke-width="3" fill="none" stroke-linecap="round"/>',
         '</g>',
         f'<g class="region region-spine" data-region="spinalcord" tabindex="0" role="button" aria-label="Spinal cord"><path d="{SPINE}" stroke="transparent" stroke-width="30" fill="none"/><path d="{SPINE}" stroke="#5fa86a" stroke-width="11" fill="none" stroke-linecap="round" filter="url(#f-tube)"/></g>',
         '<g class="layer-brain" transform="translate(92,146) scale(0.42)">']
    for r in ["hindbrain", "cerebellum", "hypothalamus", "olfactory"]:
        o.append(f'<g aria-hidden="true">{shape(r, BEVEL)}</g>')
    for r in ["telencephalon", "tectum"]:
        o.append(f'<g class="region" data-region="{r}" tabindex="0" role="button" aria-label="{NAMES[r]}">{shape(r, BEVEL)}</g>')
    o.append('<g aria-hidden="true">')
    for i, (x, y) in enumerate(CELLS[:34]):
        o.append(f'<circle class="cell" style="--i:{i}" cx="{x}" cy="{y}" r="{7 if i % 3 else 9}"/>')
    o.append('</g></g>')
    o.append('<g aria-hidden="true">' + "".join(f'<circle class="cell" style="--i:{34+i}" cx="{x}" cy="{250 + (i % 2) * 6 - 3}" r="4.5" fill="#f3f5f2"/>' for i, x in enumerate(range(400, 790, 48))) + '</g>')
    o.append('</g></svg>')
    return "".join(o)

SPRITE = ('<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
  '<linearGradient id="g-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#0b2440" stop-opacity="0"/><stop offset="1" stop-color="#0b2440" stop-opacity=".4"/></linearGradient>'
  '<linearGradient id="g-finshade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#0b2440" stop-opacity=".32"/></linearGradient>'
  '<radialGradient id="g-blob" cx=".38" cy=".32" r=".78"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".78" stop-color="#0b2440" stop-opacity=".06"/><stop offset="1" stop-color="#0b2440" stop-opacity=".34"/></radialGradient>'
  '</defs></svg>')

def shaded(d, fill, grad="g-shade"):
    return f'<path d="{d}" fill="{fill}"/><path d="{d}" fill="url(#{grad})"/>'

def fish_mark(fill, cls="cut", stripes_on=True):
    body = "".join(shaded(FISH[k], fill, "g-finshade") for k in ("tail", "dorsal", "anal", "pelvic")) + shaded(FISH["body"], fill) + shaded(FISH["pectoral"], fill, "g-finshade")
    return f'<svg class="{cls}" viewBox="30 60 920 370" aria-hidden="true">{body}</svg>'

def shark_mark(fill, cls="cut"):
    return f'<svg class="{cls}" viewBox="0 20 640 210" aria-hidden="true">{shaded(SHARK, fill)}</svg>'

def cut(region, cls="cut", viewbox=None):
    vb = {"telencephalon": "86 132 170 170", "tectum": "212 70 250 200", "cerebellum": "390 60 145 160", "hypothalamus": "228 248 150 104"}[region]
    return f'<svg class="{cls}" viewBox="{vb}" aria-hidden="true">{shape(region)}{shape(region).replace(f'fill="{FILL[region]}"', 'fill="url(#g-blob)"')}</svg>'

LOGO = ('<svg viewBox="30 60 920 370" aria-hidden="true"><defs><linearGradient id="g-logo" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="#fff" stop-opacity=".4"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#0b2440" stop-opacity="0"/><stop offset=".85" stop-color="#0b2440" stop-opacity=".45"/></linearGradient><clipPath id="logoclip"><path d="' + FISH["body"] + '"/><path d="' + FISH["tail"] + '"/></clipPath></defs>' + "".join(f'<path d="{FISH[k]}" fill="{GOLD}"/>' for k in ("tail", "dorsal", "anal", "body")) + '<g clip-path="url(#logoclip)"><path d="M200,190 C500,184 760,194 960,190 M200,262 C500,256 760,266 960,262 M200,334 C500,328 760,338 960,334" stroke="#3f82bf" stroke-width="30" fill="none"/><rect x="30" y="60" width="920" height="370" fill="url(#g-logo)"/></g><circle cx="94" cy="246" r="22" fill="#0b2440"/></svg>')

NAV = [("index.html", "Home"), ("research.html", "Research"), ("team.html", "Team"), ("publications.html", "Publications"), ("gallery.html", "Gallery"), ("join.html", "Join us")]

SITE = "https://kaslinlab.github.io/"
JSONLD = """<script type="application/ld+json">
{"@context":"https://schema.org","@graph":[
 {"@type":"ResearchOrganization","@id":"https://kaslinlab.github.io/#lab","name":"Kaslin Lab","alternateName":"Kaslin Lab, University of Turku","url":"https://kaslinlab.github.io/","logo":"https://kaslinlab.github.io/assets/img/favicon.svg","image":"https://kaslinlab.github.io/assets/img/og-image.png","description":"Zebrafish brain and spinal cord regeneration, neural stem cells, Sanfilippo syndrome, RNA damage signals and the evolution of regeneration.","parentOrganization":{"@type":"CollegeOrUniversity","name":"University of Turku","url":"https://www.utu.fi/en"},"address":{"@type":"PostalAddress","streetAddress":"Kiinamyllynkatu 10","postalCode":"20520","addressLocality":"Turku","addressCountry":"FI"},"geo":{"@type":"GeoCoordinates","latitude":60.451944,"longitude":22.292833},"sameAs":["https://github.com/kaslinlab"],"founder":{"@id":"https://kaslinlab.github.io/#pi"},"knowsAbout":["Zebrafish","Neural regeneration","Neural stem cells","Sanfilippo syndrome","Double-stranded RNA","Evolution of regeneration"]},
 {"@type":"Person","@id":"https://kaslinlab.github.io/#pi","name":"Jan Kaslin","jobTitle":"Group leader","worksFor":{"@id":"https://kaslinlab.github.io/#lab"},"affiliation":[{"@type":"Organization","name":"Institute of Biomedicine, University of Turku"},{"@type":"Organization","name":"Australian Regenerative Medicine Institute, Monash University"}],"sameAs":["https://orcid.org/0000-0002-9501-8208"]}
]}
</script>"""

def page(fname, title, desc, body, page_id, scripts=("app.js",)):
    nav = "".join(
        f'<li><a href="{h}"{" class=\"nav-join\"" if h == "join.html" else ""}{" aria-current=\"page\"" if h == fname else ""}>{t}</a></li>'
        for h, t in NAV)
    full_title = "Kaslin Lab · University of Turku" if fname == "index.html" else f"{title} · Kaslin Lab"
    js = "".join(f'<script src="assets/js/{s}?v=202612121233" defer></script>' for s in ("config.js", "i18n.js", "themes.js") + tuple(scripts))
    url = SITE if fname == "index.html" else SITE + fname
    ld = JSONLD if fname == "index.html" else ""
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{full_title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{full_title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:site_name" content="Kaslin Lab">
<meta property="og:image" content="{SITE}assets/img/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A cut-paper zebrafish with its brain showing, the Kaslin Lab emblem">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{url}">
<link rel="alternate" type="application/rss+xml" title="Kaslin Lab news" href="feed.xml">
<meta name="theme-color" content="#0f2e4d">
<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/familjengrotesk-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/css/site.css?v=202612121233">
<link rel="stylesheet" href="assets/css/themes.css?v=202612121233">
<link rel="stylesheet" href="assets/css/style-microscopy.css?v=202612121233">
<link rel="stylesheet" href="assets/css/style-journal.css?v=202612121233">
<link rel="stylesheet" href="assets/css/style-nordic.css?v=202612121233">
<link rel="stylesheet" href="assets/css/style-story.css?v=202612121233">
<script>(function(d){{d.classList.add("js");try{{var st=new URLSearchParams(location.search).get("style")||localStorage.getItem("kaslinlab-style");var T={{institute:1,portal:1,microscopy:1,journal:1,nordic:1,story:1}};if(st==="atlas"){{d.dataset.theme="institute";d.dataset.style="atlas";d.classList.add("alt")}}else if(T[st]===1){{d.dataset.theme=st;d.classList.add("alt")}}}}catch(e){{}}try{{var l=new URLSearchParams(location.search).get("lang")||localStorage.getItem("kaslinlab-lang");if(l==="fi"||l==="sv"){{d.classList.add("i18n-wait");setTimeout(function(){{d.classList.remove("i18n-wait")}},1500)}}}}catch(e){{}}}})(document.documentElement)</script>
{js}
{ld}
</head>
<body data-page="{page_id}">
{SPRITE}
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="index.html">{LOGO}<span>Kaslin Lab<small>University of Turku</small></span></a>
    <div class="style-switch"><span class="test-badge" title="This is a test version of the website">Test website</span><select aria-label="Style" data-style-select><option value="paper">Style: Paper</option><option value="institute">Style: Institute</option><option value="atlas">Style: Atlas</option><option value="portal">Style: Portal</option><option value="microscopy">Style: Microscopy</option><option value="journal">Style: Journal</option><option value="nordic">Style: Nordic</option><option value="story">Style: Story</option></select></div>
    <div class="lang" role="group" aria-label="Language" translate="no"><button type="button" data-lang="en" lang="en" title="English">EN</button><button type="button" data-lang="fi" lang="fi" title="Suomi">FI</button><button type="button" data-lang="sv" lang="sv" title="Svenska">SV</button></div>
    <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav"><span class="visually-hidden">Menu</span>{ICON["menu"]}</button>
    <nav class="nav" id="site-nav" aria-label="Main"><ul>{nav}<li class="style-switch"><select aria-label="Style" data-style-select><option value="paper">Style: Paper</option><option value="institute">Style: Institute</option><option value="atlas">Style: Atlas</option><option value="portal">Style: Portal</option><option value="microscopy">Style: Microscopy</option><option value="journal">Style: Journal</option><option value="nordic">Style: Nordic</option><option value="story">Style: Story</option></select></li></ul></nav>
  </div>
</header>
<main id="main">
{body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div>
        <h2>Kaslin Lab</h2>
        <address data-address>Institute of Biomedicine<br>University of Turku<br>Turku, Finland</address>
        <p class="footer-links"><a data-email href="join.html">Get in touch</a> <a href="join.html#find-us">Map and directions</a> <a href="news.html#follow">Follow our news</a></p>
      </div>
      <div>
        <h2>Explore</h2>
        <ul>{"".join(f'<li><a href="{h}">{t}</a></li>' for h, t in NAV[1:4] + [("news.html", "News")] + NAV[4:])}</ul>
      </div>
      <div>
        <h2>Elsewhere</h2>
        <ul data-profiles><li><a href="https://pubmed.ncbi.nlm.nih.gov/?term=Kaslin+J%5BAuthor%5D&amp;sort=date">PubMed</a></li><li><a href="https://www.utu.fi/en">University of Turku</a></li><li><a href="https://github.com/kaslinlab">GitHub</a></li></ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span data-year>2026</span> Kaslin Lab, University of Turku</span>
      <span>Publications update automatically from PubMed.</span>
    </div>
  </div>
</footer>
</body>
</html>
'''

A = ICON["arrow"]

home = f'''
<section class="hero">
  <div class="wrap">
    <div>
      <h1>Kaslin Lab <span>Neuroregeneration</span></h1>
      <p class="lede">Zebrafish rebuild their brain and spinal cord after injury, and keep making new neurons all their lives. We find the cells and signals behind this repair, compare it with sharks to learn how it evolved, and study why it fails in childhood brain disease. The aim is ideas that could one day help the human nervous system heal.</p>
      <div class="btn-row">
        <a class="btn btn-light" href="research.html">Explore our research {A}</a>
        <a class="btn btn-ghost" href="join.html">Join the lab</a>
      </div>
      <p class="affil">Institute of Biomedicine, University of Turku, Finland</p>
    </div>
    <div class="brainmap" data-brainmap>
      {fish_svg()}
      <div class="region-card" aria-live="polite">
        <span class="swatch" data-swatch></span>
        <div>
          <h2 data-region-title>Explore the fish</h2>
          <p data-region-text>Hover, tap or tab through the forebrain, the midbrain, the spinal cord and the shark. Each one opens a research theme. The green dots mark where new neurons are born.</p>
          <a data-region-link href="research.html" hidden>Read about this theme</a>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head">
      <div><h2>What we work on</h2><p>Four connected questions about how a vertebrate brain stays plastic, and how we can see it happen.</p></div>
      <a class="more-link" href="research.html">All research</a>
    </div>
    <div class="themes" data-themes></div>
  </div>
</section>

<section class="section section-deep">
  <div class="wrap">
    <div class="section-head">
      <div><h2>Recent publications</h2><p data-pub-updated>Pulled automatically from PubMed.</p></div>
      <a class="more-link" href="publications.html">All publications</a>
    </div>
    <ol class="pub-list" data-recent-pubs data-limit="5"></ol>
  </div>
</section>

<section class="section section-water" id="events">
  <div class="wrap">
    <div class="section-head"><div><h2>Upcoming events</h2><p>Seminars, defences, courses and conferences where you can meet the lab.</p></div></div>
    <ol class="events" data-events></ol>
    <details class="past-events" data-past-events hidden><summary>Past events</summary><ol class="events"></ol></details>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><div><h2>News</h2></div><a class="more-link" href="news.html">All news</a></div>
    <ul class="news" data-news data-limit="3"></ul>
  </div>
</section>

<section class="section section-lingon join-band">
  <div class="wrap">
    <div>
      <h2>Want to work with us?</h2>
      <p>Tell us who you are and what you want to do. Our Join page helps you write an email that gets a quick, useful answer.</p>
    </div>
    <ul class="join-paths">
      <li><a href="join.html#postdoc">Postdocs {A}</a></li>
      <li><a href="join.html#phd">PhD students {A}</a></li>
      <li><a href="join.html#masters">Master's students and interns {A}</a></li>
      <li><a href="join.html#collaborator">Collaborators {A}</a></li>
    </ul>
  </div>
</section>
'''

research = f'''
<section class="masthead">
  <div class="wrap">
    <h1>How the brain rebuilds itself</h1>
    <p>We use zebrafish, which make new neurons throughout life and repair injuries to the brain and spinal cord, to find the cells and signals that make regeneration possible, and to learn what breaks in disease.</p>
  </div>
  {fish_mark("#f6cf72")}
</section>
<div class="wrap" data-research></div>
<section class="section section-deep">
  <div class="wrap">
    <div class="section-head"><div><h2>Current projects</h2><p>What people in the lab are working on right now.</p></div></div>
    <div class="projects" data-projects></div>
  </div>
</section>
'''

team = f'''
<section class="masthead">
  <div class="wrap">
    <h1>The people</h1>
    <p>Cell biologists, neuroscientists and a bioinformatician at the Institute of Biomedicine in Turku.</p>
  </div>
  {fish_mark("#5fa86a")}
</section>
<section class="section"><div class="wrap" data-pi></div></section>
<section class="section" style="padding-top:0">
  <div class="wrap">
    <div class="section-head"><div><h2>Lab members</h2></div><a class="more-link" href="join.html">Join us</a></div>
    <div class="people" data-people></div>
  </div>
</section>
<section class="section" style="padding-top:0" data-alumni-section hidden>
  <div class="wrap">
    <div class="section-head"><div><h2>Alumni</h2></div></div>
    <ul class="alumni" data-alumni></ul>
  </div>
</section>
'''

pubs = f'''
<section class="masthead">
  <div class="wrap">
    <h1>Publications</h1>
    <p data-pub-summary>Papers from PubMed, updated automatically every week.</p>
  </div>
  {cut("telencephalon")}
</section>
<section class="section">
  <div class="wrap">
    <div class="pub-tools">
      <label class="search"><span class="visually-hidden">Search publications</span>{ICON["search"]}<input type="search" data-pub-search placeholder="Search titles, authors, journals"></label>
      <div class="chips" data-pub-themes role="group" aria-label="Filter by topic"></div>
      <div>
        <div class="timeline" data-timeline role="group" aria-label="Filter by year"></div>
        <div class="timeline-axis" data-timeline-axis></div>
      </div>
      <div class="profiles" data-profile-links></div>
    </div>
    <h2 class="visually-hidden">Paper list</h2>
    <div class="result-meta"><span data-result-count aria-live="polite"></span><button class="linkbtn" data-clear hidden>Clear filters</button></div>
    <ol class="pub-list" data-all-pubs></ol>
    <div class="tooltip" data-tooltip role="presentation"></div>
  </div>
</section>
'''

gallery = f'''
<section class="masthead">
  <div class="wrap">
    <h1>Gallery</h1>
    <p>Brains, fish, microscopes and the people behind them.</p>
  </div>
  {shark_mark("#3f82bf")}
</section>
<section class="section">
  <div class="wrap">
    <div class="gallery" data-gallery></div>
  </div>
</section>
<dialog class="lightbox" data-lightbox aria-label="Image viewer">
  <img src="assets/img/placeholder-1.svg" alt="" data-lb-img>
  <div class="lb-bar">
    <p><span data-lb-cap></span><small data-lb-credit></small></p>
    <div class="lb-nav">
      <button class="iconbtn" data-lb-prev aria-label="Previous image"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>
      <button class="iconbtn" data-lb-next aria-label="Next image">{A}</button>
      <button class="iconbtn" data-lb-close aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    </div>
  </div>
</dialog>
'''

news = f'''
<section class="masthead">
  <div class="wrap">
    <h1>News and lab life</h1>
    <p>Papers, people, prizes and everyday moments from the lab. <a class="rss-link" href="#follow">Follow our news</a></p>
  </div>
  {fish_mark("#f6cf72")}
</section>
<section class="section">
  <div class="wrap">
    <h2 class="visually-hidden">All news</h2>
    <ul class="news news-archive" data-news data-limit="999"></ul>
  </div>
</section>
<section class="section section-water" id="follow">
  <div class="wrap follow">
    <div>
      <h2>Follow our news</h2>
      <p>Get new posts automatically in a news reader app such as Feedly, Inoreader or NetNewsWire. Copy the address below and add it in the app as a new feed.</p>
    </div>
    <div class="follow-box">
      <code translate="no">https://kaslinlab.github.io/feed.xml</code>
      <button class="btn btn-ink" type="button" data-copy-feed>Copy feed address</button>
      <p class="status-msg" data-feed-status aria-live="polite"></p>
    </div>
  </div>
</section>
'''

MAP_Q = "60.451944,22.292833"
findus = f'''
<section class="section section-water" id="find-us">
  <div class="wrap find-us">
    <div>
      <h2>Find us</h2>
      <address data-address>Institute of Biomedicine<br>Faculty of Medicine, University of Turku<br>Medisiina A–C<br>Kiinamyllynkatu 10<br>20520 Turku, Finland</address>
      <p>The building is a short walk from Kupittaa railway station and about 20 minutes on foot from the city centre.</p>
      <p><a class="btn btn-ink" href="https://www.google.com/maps/search/?api=1&amp;query={MAP_Q}">Open in Google Maps {A}</a></p>
    </div>
    <div class="map">
      <iframe src="https://www.openstreetmap.org/export/embed.html?bbox=22.286833%2C60.449144%2C22.298833%2C60.454744&amp;layer=mapnik&amp;marker=60.451944%2C22.292833" title="Map: Medisiina A–C, University of Turku" loading="lazy"></iframe>
      <a class="map-credit" href="https://www.openstreetmap.org/?mlat=60.451944&amp;mlon=22.292833#map=17/60.451944/22.292833">© OpenStreetMap</a>
    </div>
  </div>
</section>
'''

join = f'''
<section class="masthead">
  <div class="wrap">
    <h1>Join the lab</h1>
    <p>We are always glad to hear from curious people. Pick what describes you, see what we look for, and write to us in a way that gets a fast answer.</p>
  </div>
  {fish_mark("#c8243f")}
</section>

<section class="section">
  <div class="wrap">
    <div class="roles" role="tablist" aria-label="I am a…" data-role-tabs></div>
    <div data-role-panel></div>
  </div>
</section>

<section class="section section-deep" id="positions">
  <div class="wrap">
    <div class="section-head"><div><h2>Open positions</h2><p>Advertised roles with funding attached.</p></div></div>
    <ul class="positions" data-positions></ul>
  </div>
</section>

<section class="section section-deep" id="write" style="padding-top:0">
  <div class="wrap">
    <div class="section-head"><div><h2>Write to us</h2><p>Fill this in and we build a clear email for you. You can send it from your own email app or copy it. Nothing is stored on this site.</p></div></div>
    <div class="composer">
      <form data-composer novalidate>
        <fieldset class="radio-row" data-composer-roles><legend>I'm writing as a</legend></fieldset>
        <div class="field-row">
          <div class="field"><label for="c-name">Your name</label><input id="c-name" name="name" autocomplete="name" required><p class="err" hidden>Please add your name.</p></div>
          <div class="field"><label for="c-email">Your email</label><input id="c-email" name="email" type="email" autocomplete="email" required><p class="err" hidden>Please add an email we can reply to.</p></div>
        </div>
        <div class="field"><label for="c-now">Where you are now</label><input id="c-now" name="now" placeholder="e.g. MSc Biomedicine, University of Helsinki"></div>
        <div class="field"><label for="c-interest">Which of our topics interests you most?</label><select id="c-interest" name="interest" data-interest></select></div>
        <div class="field" data-funding-field><label for="c-funding">Funding</label><select id="c-funding" name="funding" data-funding></select><p class="hint" data-funding-hint></p></div>
        <div class="field-row">
          <div class="field"><label for="c-start">Earliest start</label><input id="c-start" name="start" placeholder="e.g. September 2027"></div>
          <div class="field"><label for="c-link">CV, ORCID or LinkedIn link</label><input id="c-link" name="link" type="url" placeholder="https://"></div>
        </div>
        <div class="field"><label for="c-msg">In a few sentences: what do you want to work on, and why here?</label><textarea id="c-msg" name="message" required></textarea><p class="err" hidden>Please write a few sentences about your idea.</p></div>
      </form>
      <div class="preview" aria-live="polite">
        <div class="strength" data-strength aria-label="How complete your email is"><i></i><i></i><i></i><i></i><i></i><span data-strength-text></span></div>
        <div class="mail-head">
          <div><b>To</b><span data-to translate="no"></span></div>
          <div><b>Subject</b><span data-subject translate="no"></span></div>
        </div>
        <pre data-body translate="no"></pre>
        <div class="btn-row">
          <button class="btn btn-primary" type="button" data-send>Open in my email app {A}</button>
          <button class="btn btn-ink" type="button" data-copy>Copy text</button>
          <button class="btn btn-ink" type="button" data-submit hidden>Send from this site</button>
        </div>
        <p class="status-msg" data-status></p>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="section-head"><div><h2>Questions people ask</h2></div></div>
    <div class="faq measure">
      <details><summary>Do I need my own funding?</summary><p>For PhD and postdoc positions, it helps a lot. If there is no advertised position, the usual route is to apply for a fellowship or a doctoral programme place together with us. We are happy to support strong applications, so write early, ideally several months before a deadline.</p></details>
      <details><summary>Do I need zebrafish experience?</summary><p>No. Curiosity, care at the bench, and some experience in molecular biology, imaging, neuroscience or computation matter more. We will teach you fish work.</p></details>
      <details><summary>How soon will I hear back?</summary><p>We read every message. Emails that follow the format on this page are easiest to answer, usually within two weeks. If you have not heard back in three weeks, a short reminder is welcome.</p></details>
      <details><summary>Can I visit or do a short project?</summary><p>Yes, short visits and internships are possible when there is space and a good fit. Use the form above and choose "Master's student or intern" or "Collaborator".</p></details>
      <details><summary>What is it like to work in Turku?</summary><p>The lab is part of the Institute of Biomedicine at the University of Turku, with core facilities for imaging, sequencing and zebrafish. Turku is a compact, international university city on the south-west coast of Finland, and working language in the lab is English.</p></details>
    </div>
  </div>
</section>
'''

pages = [
 ("index.html", "Home", "The Kaslin Lab at the University of Turku studies neuroregeneration: how zebrafish rebuild their brain and spinal cord, how this ability evolved, and why it fails in childhood brain disease.", home, "home"),
 ("research.html", "Research", "Research themes and current projects of the Kaslin Lab: neural stem cells, brain regeneration, disease models and imaging tools.", research, "research"),
 ("team.html", "Team", "People in the Kaslin Lab at the University of Turku.", team, "team"),
 ("publications.html", "Publications", "All publications of the Kaslin Lab, updated automatically from PubMed.", pubs, "publications"),
 ("gallery.html", "Gallery", "Images from the Kaslin Lab.", gallery, "gallery"),
 ("join.html", "Join us", "How to join or collaborate with the Kaslin Lab: postdocs, PhD students, Master's students and collaborators.", join + findus, "join"),
 ("news.html", "News", "News and lab life from the Kaslin Lab at the University of Turku.", news, "news"),
]
for fn, t, d, b, pid in pages:
    open(os.path.join(ROOT, fn), "w").write(page(fn, t, d, b, pid))

open(os.path.join(ROOT, "assets/img/favicon.svg"), "w").write(LOGO.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"'))
import subprocess, sys
subprocess.run([sys.executable, "-I", os.path.join(ROOT, "scripts/build_feeds.py")], check=True)
print("built", len(pages))
