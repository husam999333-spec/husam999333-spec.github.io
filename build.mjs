// Generates index.html (EN), ar/index.html (AR) and sitemap.xml from src/content.mjs
// Usage: node build.mjs
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { content, SITE } from "./src/content.mjs";

const IMG = "/assets/img/";
const today = new Date().toISOString().slice(0, 10);
const ver = (f) => createHash("md5").update(readFileSync(f)).digest("hex").slice(0, 8);
const cssV = ver("assets/css/style.css");
const jsV = ver("assets/js/main.js");
const cvV = ver(SITE.cv.slice(1));

const ICONS = {
  megaphone: '<path d="M3 11v2a2 2 0 0 0 2 2h1l3 5h2l-1.5-5H12l7 4V5l-7 4H5a2 2 0 0 0-2 2Z"/><path d="M21 10v4"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12Z"/><path d="M8.5 11h7M8.5 14h4"/>',
  camera: '<rect x="2" y="7" width="14" height="11" rx="2"/><path d="m16 11 6-3v9l-6-3"/><circle cx="6" cy="4" r="1.6"/><circle cx="11" cy="4" r="1.6"/>',
  pen: '<path d="M12 19 5 12l4-8h6l4 8-7 7Z"/><circle cx="12" cy="11" r="2"/><path d="M12 4v5M8 22h8"/>',
  code: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 8h20M9.5 12 7 14.5 9.5 17M14.5 12l2.5 2.5-2.5 2.5"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/><path d="m12 12 7-7M16 5h3v3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/>',
  whatsapp: '<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3 3l-4.5 1.5Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1a4 4 0 0 1-2-2l1-1-1-2L9 9.5Z"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
  arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
  play: '<path d="M8 5v14l11-7L8 5Z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  cert: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M7 9h10M7 12h6"/><circle cx="17" cy="17" r="3"/><path d="m15.5 19.5-.5 3 2-1 2 1-.5-3"/>',
  cap: '<path d="m2 9 10-5 10 5-10 5L2 9Z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9S14.6 18.4 12 21c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3Z"/>',
};
const icon = (n, cls = "i") =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const img = (src, alt, w, h, extra = "") =>
  `<img src="${IMG}${src}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy" decoding="async" ${extra}>`;
// Fonts live in assets/fonts, so the first paint never waits for another server. Each page gets only the fonts it uses.
const LATIN = "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD";
const ARABIC = "U+0600-06FF,U+0750-077F,U+0870-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC";
const face = (family, weight, file, range) => `@font-face{font-family:"${family}";font-style:normal;font-weight:${weight};font-display:swap;src:url(/assets/fonts/${file}.woff2) format("woff2");unicode-range:${range}}`;
const ANTON = face("Anton", 400, "anton-latin", LATIN);
const FONTS = {
  en: { css: ANTON + face("Inter", "400 700", "inter-latin", LATIN), preload: ["anton-latin", "inter-latin"] },
  ar: { css: ANTON + face("Cairo", "400 900", "cairo-arabic", ARABIC) + face("Cairo", "400 900", "cairo-latin", LATIN), preload: ["cairo-arabic", "cairo-latin"] }, // both: the spaces between Arabic words come from the Latin file
};
const LOGO_MARK = `<svg class="logo-mark" viewBox="0 0 862 577" aria-hidden="true"><path fill="currentColor" d="M0 0 L145 0 L145 207 L398 207 L523 0 L862 577 L707 577 L658 488 L436 488 L501 368 L595 368 L523 228 L332 577 L177 577 L323 329 L145 329 L145 577 L0 577 Z"/></svg>`;
const head = (k, title) => `<p class="kicker reveal">${k}</p><h2 class="h2 reveal">${title}</h2>`;

function jsonLd(c) {
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${SITE.url}/#person`,
    name: "Husam Abdelfatah",
    alternateName: ["Husam Abd Alfattah", "Husam Awad", "Husam Abdelfatah Awad Alhassan", "حسام عوض", "حسام عبدالفتاح عوض"],
    jobTitle: c.role,
    description: c.description,
    url: SITE.url + c.path,
    image: `${SITE.url}${IMG}husam-hero-dark.webp`,
    email: `mailto:${SITE.email}`,
    telephone: SITE.phone,
    address: { "@type": "PostalAddress", addressLocality: "Dammam", addressCountry: "SA" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "Sudan Academy for Banking & Financial Sciences" },
    award: "Employee of the Year 2025 — Festival Land Ajman",
    knowsAbout: c.knowsAbout,
    knowsLanguage: ["ar", "en"],
    sameAs: [SITE.linkedin],
    hasCredential: c.education.certs.filter((x) => x.url).map((x) => ({ "@type": "EducationalOccupationalCredential", name: x.t, credentialCategory: "certificate", url: x.url, recognizedBy: { "@type": "Organization", name: x.org.split(" · ")[0] } })),
  };
  const page = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: SITE.url + c.path,
    name: c.title,
    inLanguage: c.lang,
    dateModified: new Date().toISOString().slice(0, 19) + "+00:00",
    mainEntity: { "@id": `${SITE.url}/#person` },
  };
  return `<script type="application/ld+json">${JSON.stringify([person, page])}</script>`;
}

function render(c) {
  const isAr = c.lang === "ar";
  const fonts = FONTS[c.lang];
  const og = `${SITE.url}/assets/og-${c.lang}.jpg?v=6`;
  const N = c.nav;

  const stats = c.stats
    .map(
      (s) => `<li class="stat reveal"><b class="stat-n" dir="ltr"><span>${s.pre}</span><span data-count="${s.n}"${s.dec ? ` data-dec="${s.dec}"` : ""}>${s.n}</span><span>${s.suf}</span></b><span class="stat-l">${s.label}</span></li>`
    )
    .join("");

  const marqueeItems = ["Meta Ads", "Google Ads", "TikTok", "Snapchat", "Instagram", "YouTube", "WordPress", "Photoshop", "Premiere Pro", "Illustrator", "Google Analytics", "SEO", "AI Marketing"];
  const BRANDS = [["Misk Fashion", "misk-fashion", "مسك للأزياء"], ["Festival Land Ajman", "festival-land", "فيستيفال لاند عجمان"], ["Happy Lands", "happy-lands", "هابي لاندز"], ["Bariq", "bariq", "البريق"], ["Kayla Medical Center", "kayla", "مركز كايلا الطبي"], ["Anatomi", "anatomi", "أناتومي"]];
  const marquee = marqueeItems.map((m) => `<span>${m}</span><i aria-hidden="true">✦</i>`).join("");

  const services = c.services.items
    .map(
      (s, i) => `<article class="svc reveal" style="--d:${i * 60}ms">
        <div class="svc-top"><span class="svc-ic">${icon(s.icon)}</span><span class="svc-n">0${i + 1}</span></div>
        <h3>${s.t}</h3><p>${s.d}</p>
      </article>`
    )
    .join("");

  const cs = c.caseStudy;
  const csBlocks = cs.blocks
    .map(
      (b) => `<div class="cs-block reveal"><h3>${b.t}</h3>${b.d ? `<p>${b.d}</p>` : `<ul class="ticks">${b.list.map((l) => `<li>${icon("check")}${l}</li>`).join("")}</ul>`}</div>`
    )
    .join("");
  const csResults = cs.results
    .map((r) => `<div class="cs-res reveal"><b dir="ltr">${r.big}</b><span>${r.label}</span></div>`)
    .join("");
  const csImpact = cs.impact.map(([t, d]) => `<li class="reveal"><h4>${t}</h4><p>${d}</p></li>`).join("");
  const proofDims = { "proof/ig-followers.webp": [277, 155], "proof/gbp-performance.webp": [1100, 768], "proof/fb-insights.webp": [1100, 514] };
  const csProof = cs.proof
    .map((p) => {
      const [w, h] = proofDims[p.src];
      return `<figure class="shot reveal"><button type="button" class="zoom" data-full="${IMG}${p.src}" data-cap="${esc(p.cap)}">${img(p.src, p.cap, w, h)}</button><figcaption>${p.cap}</figcaption></figure>`;
    })
    .join("");

  const adDims = { "proof/meta-overview.webp": [755, 334], "proof/top-campaign.webp": [900, 100], "proof/conversations.webp": [900, 92], "proof/audience.webp": [1100, 598] };
  const adsKpis = c.ads.kpis.map((k) => `<div class="kpi reveal"><b dir="ltr">${k.big}</b><span>${k.label}</span></div>`).join("");
  const adsShots = c.ads.shots
    .map((p) => {
      const [w, h] = adDims[p.src];
      const strip = w / h > 5; // very wide KPI strips: keep readable on phones
      return `<figure class="shot reveal${strip ? " strip" : ""}"><button type="button" class="zoom"${strip ? ' dir="ltr"' : ""} data-full="${IMG}${p.src}" data-cap="${esc(p.cap)}">${img(p.src.replace(".webp", "-c.webp"), p.cap, w, h)}</button><figcaption>${p.cap}</figcaption></figure>`;
    })
    .join("");

  const posters = c.creative.posters
    .map((p, i) => `<button type="button" class="poster reveal zoom" style="--d:${(i % 3) * 70}ms" data-full="${IMG}${p.src}" data-cap="${esc(p.alt)}">${img(p.src, p.alt, 680, 850)}</button>`)
    .join("");
  const reels = c.creative.reels
    .map((r, i) => `<figure class="reel-item reveal" style="--d:${i * 70}ms"><button type="button" class="reel zoom" data-video="/assets/video/${r.src}.mp4" data-cap="${esc(r.t)}" aria-label="${esc(c.creative.reelPlay)}: ${esc(r.t)}">${img("work/" + r.src + ".webp", r.t, 540, 960)}<span class="play">${icon("play")}</span></button><figcaption><b>${r.t}</b><small>${r.c || c.creative.reelClient}</small></figcaption></figure>`)
    .join("");
  const videos = c.creative.videos
    .map((v) => `<button type="button" class="vid reveal zoom" data-full="${IMG}${v.src}" data-cap="${esc(v.alt)}">${img(v.src, v.alt, 435, 242)}<span class="play">${icon("play")}</span></button>`)
    .join("");

  const sites = c.sites.items
    .map(
      (s, i) => `<article class="site reveal" style="--d:${i * 80}ms">
        ${s.paused ? '<div class="browser">' : `<a class="browser" href="${s.url}" target="_blank" rel="noopener" aria-label="${esc(c.sites.visit + ": " + s.n)}">`}
          <span class="bar" dir="ltr"><i></i><i></i><i></i><span class="addr">${s.host}</span></span>
          ${img(s.img, s.n, 1200, 750)}
        ${s.paused ? "</div>" : "</a>"}
        <div class="site-body">
          <h3>${s.n}</h3><p>${s.d}</p>
          <dl>
            <div><dt>${c.sites.features}</dt><dd>${s.f}</dd></div>
            <div><dt>${c.sites.role}</dt><dd>${c.sites.roleVal}</dd></div>
            <div><dt>${c.sites.platform}</dt><dd>WordPress</dd></div>
          </dl>
          ${s.paused ? "" : `<a class="link" href="${s.url}" target="_blank" rel="noopener">${c.sites.visit} ${icon("arrow")}</a>`}
        </div>
      </article>`
    )
    .join("");

  const jobs = c.experience.jobs
    .map(
      (j) => `<article class="job reveal">
        <div class="job-when">${j.when}</div>
        <div class="job-main">
          <h3>${j.role}</h3>
          <p class="job-org">${j.org} <span>· ${j.where}</span></p>
          <div class="job-tags">
          ${j.badge ? `<p class="badge-award">${icon("award")}${j.badge}</p>` : ""}
          ${j.link ? `<a class="ig-chip" href="${j.link.href}" target="_blank" rel="noopener" dir="ltr">${icon("instagram")}${j.link.label}</a>` : ""}
          ${(j.links || []).map((l) => `<a class="ig-chip" href="${l.href}"${l.href.startsWith("#") ? "" : ' target="_blank" rel="noopener"'}${l.label ? ' dir="ltr"' : ""}>${icon(l.icon)}${l.label || l.text}</a>`).join("")}
          ${(j.clients || []).map((cl) => `<a class="ig-chip" href="${cl.href}" target="_blank" rel="noopener"><span class="ig-k">${j.clientsLabel}:</span> <b>${cl.name}</b> <span dir="ltr">${icon(cl.icon || "instagram")}${cl.handle || ""}</span></a>`).join("")}
          </div>
          <ul>${j.points.map((p) => `<li>${p}</li>`).join("")}</ul>
        </div>
      </article>`
    )
    .join("");

  const skills = c.skills.groups
    .map((g) => `<div class="sk reveal"><h3>${g.t}</h3><ul>${g.items.map((x) => `<li>${x}</li>`).join("")}</ul></div>`)
    .join("");

  const e = c.education;
  const certThumb = (k, cap, w, h) => `<button type="button" class="cert-pic zoom" data-full="${IMG}certs/${k}.webp" data-cap="${esc(cap)}" aria-label="${esc(e.view)}: ${esc(cap)}"><img src="${IMG}certs/${k}-t.webp" alt="${esc(cap)}" width="${w}" height="${h}" loading="lazy" decoding="async"></button>`;
  const certs = e.certs
    .map(
      (x) => `<li class="cert reveal${x.img ? " has-img" : ""}">${x.img ? certThumb(x.img, x.t, 640, 494) : `<span class="cert-ic">${icon("cert")}</span>`}<div class="cert-body">${x.kind ? `<span class="cert-kind">${x.kind}</span>` : ""}<h3 dir="ltr">${x.t}</h3><p><bdi dir="ltr">${x.org}</bdi> · <bdi>${x.when}</bdi></p>${x.id ? `<p class="cid">${e.idLabel}: <code>${x.id}</code></p>` : ""}</div>${x.url ? `<a class="cert-go" href="${x.url}" target="_blank" rel="noopener" aria-label="${e.verify}: ${esc(x.t)}">${e.verify} ${icon("arrow")}</a>` : ""}</li>`
    )
    .join("");

  const k = c.contact;
  const contacts = [
    ["mail", k.email, SITE.email, `mailto:${SITE.email}`],
    ["phone", k.phone, SITE.phoneDisplay.replace(/ /g, "&nbsp;"), `tel:${SITE.phone}`],
    ["whatsapp", k.whatsapp, SITE.whatsappDisplay.replace(/ /g, "&nbsp;"), `https://wa.me/${SITE.whatsapp}`],
    ["linkedin", k.linkedin, k.linkedinVal, SITE.linkedin],
  ]
    .map(
      ([ic, l, v, href]) => `<li class="reveal"><a href="${href}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}><span class="c-ic">${icon(ic)}</span><span><small>${l}</small><b dir="ltr">${v}</b></span>${icon("arrow", "i c-go")}</a></li>`
    )
    .join("");

  return `<!doctype html>
<html lang="${c.lang}" dir="${c.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${c.title}</title>
<meta name="description" content="${esc(c.description)}">
<meta name="author" content="Husam Abdelfatah">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#0a0a0b">
<link rel="canonical" href="${SITE.url}${c.path}">
<link rel="alternate" hreflang="en" href="${SITE.url}/">
<link rel="alternate" hreflang="ar" href="${SITE.url}/ar/">
<link rel="alternate" hreflang="x-default" href="${SITE.url}/">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="Husam Abdelfatah">
<meta property="og:title" content="${esc(c.title)}">
<meta property="og:description" content="${esc(c.description)}">
<meta property="og:url" content="${SITE.url}${c.path}">
<meta property="og:image" content="${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${c.ogLocale}">
<meta property="profile:first_name" content="Husam">
<meta property="profile:last_name" content="Abdelfatah">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(c.title)}">
<meta name="twitter:description" content="${esc(c.description)}">
<meta name="twitter:image" content="${og}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
${fonts.preload.map((f) => `<link rel="preload" as="font" type="font/woff2" href="/assets/fonts/${f}.woff2" crossorigin>`).join("\n")}
<link rel="preload" as="image" href="${IMG}husam-hero-dark.webp" fetchpriority="high">
<style>${fonts.css}</style>
<link rel="stylesheet" href="/assets/css/style.css?v=${cssV}">
${jsonLd(c)}
</head>
<body>
<a class="skip" href="#main">${c.skip}</a>
<div class="progress" aria-hidden="true"></div>
<header class="nav">
  <div class="wrap nav-in">
    <a class="logo" href="${c.path}" aria-label="${c.name}">${LOGO_MARK}<span class="logo-name"><b>${c.first.toUpperCase()}</b><b>${c.last.toUpperCase()}</b></span></a>
    <nav class="links" id="menu" aria-label="${c.a11y.mainNav}">
      <a href="#about">${N.about}</a><a href="#services">${N.services}</a><a href="#work">${N.work}</a><a href="#experience">${N.experience}</a><a href="#contact">${N.contact}</a>
    </nav>
    <div class="nav-act">
      <a class="lang" href="${c.other}" hreflang="${isAr ? "en" : "ar"}" lang="${isAr ? "en" : "ar"}">${c.otherLabel}</a>
      <a class="btn btn-sm" href="#contact">${c.hire}</a>
      <button type="button" class="burger" aria-label="${c.a11y.menu}" aria-expanded="false" aria-controls="menu">${icon("menu")}</button>
    </div>
  </div>
</header>

<main id="main">
<section class="hero">
  <div class="hero-bg" aria-hidden="true">${isAr ? "" : `<span class="ghost">MARKETING</span>`}</div>
  <div class="wrap hero-in">
    <div class="hero-txt">
      <p class="avail"><span class="dot"></span>${c.hero.badge}</p>
      <p class="eyebrow">${c.hero.eyebrow}</p>
      <h1 class="h1">${c.hero.title.map((l) => `<span class="ln"><span>${l}</span></span>`).join("")}</h1>
      <p class="lead">${c.hero.sub}</p>
      <div class="ctas">
        <a class="btn" href="#work">${c.hero.cta1} ${icon("arrow")}</a>
        <a class="btn btn-ghost" href="${SITE.cv}?v=${cvV}" download="${SITE.cv.split("/").pop()}">${icon("download")} ${c.hero.cta2}</a>
      </div>
    </div>
    <figure class="hero-pic print">
      <div class="print-box"><span class="print-frame" aria-hidden="true"></span>
      <div class="print-photo"><img src="${IMG}husam-hero-dark.webp" alt="${esc(c.hero.photoAlt)}" width="690" height="862" fetchpriority="high"></div></div>
      <div class="award-chip">${icon("award")}<span><b>${c.hero.award}</b><small>${c.hero.awardOrg} · ${c.hero.awardYear}</small></span></div>
      <figcaption class="print-cap"><span>${c.hero.capLoc}</span><span class="on">${c.hero.capRole}</span></figcaption>
    </figure>
  </div>
  <div class="wrap"><ul class="stats">${stats}</ul></div>
</section>

<div class="brands"><div class="wrap brands-in"><p class="brands-k">${c.brandsLabel}</p><ul>${BRANDS.map(([en, f, ar], i) => { const n = c.lang === "ar" ? ar : en; return `<li class="reveal" style="--d:${i * 60}ms"><img src="${IMG}brands/${f}.webp" alt="${n}" width="480" height="300" loading="lazy" decoding="async"><span>${n}</span></li>`; }).join("")}</ul></div></div>

<section class="sec" id="about">
  <div class="wrap about">
    <div>${head(c.about.kicker, c.about.title)}</div>
    <div class="about-txt">
      ${c.about.p.map((p) => `<p class="reveal">${p}</p>`).join("")}
      <dl class="facts reveal">${c.about.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
    </div>
  </div>
</section>

<section class="sec sec-alt" id="videos">
  <div class="wrap">
    <div class="sec-head">${head(c.creative.reelKicker, c.creative.reelTitle)}<p class="sec-sub reveal">${c.creative.reelSub}</p></div>
    <div class="reels">${reels}</div>
  </div>
</section>

<section class="sec" id="services">
  <div class="wrap">
    <div class="sec-head">${head(c.services.kicker, c.services.title)}</div>
    <div class="svc-grid">${services}</div>
  </div>
</section>

<section class="sec sec-alt" id="work">
  <div class="wrap">
    <div class="cs-head">
      <div>${head(cs.kicker + " — " + cs.client, cs.title)}</div>
      <p class="sec-sub reveal">${cs.intro}</p>
    </div>
    <div class="cs-results">${csResults}</div>
    <div class="cs-grid">${csBlocks}</div>
    <h3 class="h3 reveal">${cs.proofTitle}</h3>
    <div class="proof">${csProof}</div>
    <p class="note reveal">${cs.proofNote}</p>
  </div>
</section>

<section class="sec" id="ads">
  <div class="wrap">
    <div class="sec-head">${head(c.ads.kicker, c.ads.title)}<p class="sec-sub reveal">${c.ads.sub}</p></div>
    <div class="kpis">${adsKpis}</div>
    <div class="shots">${adsShots}</div>
  </div>
</section>

<section class="sec sec-alt" id="creative">
  <div class="wrap">
    <div class="sec-head">${head(c.creative.kicker, c.creative.title)}<p class="sec-sub reveal">${c.creative.sub}</p></div>
    <div class="ig-head reveal">
      <div><h3 class="h3">${c.creative.igTitle}</h3><p class="sec-sub">${c.creative.igSub}</p><p class="views">${icon("eye")}${c.creative.views}</p></div>
      <a class="btn btn-ghost" href="${SITE.festivalIg}" target="_blank" rel="noopener">${icon("instagram")} ${c.creative.igCta}</a>
    </div>
    <div class="ig-grid" dir="ltr">
      ${SITE.igPosts
        .map(
          (id, i) => `<a class="ig-tile reveal" style="--d:${(i % 4) * 60}ms" href="https://www.instagram.com/p/${id}/" target="_blank" rel="noopener" aria-label="${esc(c.creative.igOpen)}"><img src="${IMG}ig/${id}.webp" alt="" width="432" height="540" loading="lazy" decoding="async"><span class="ig-ov">${icon("instagram")}<span>${c.creative.igOpen}</span></span></a>`
        )
        .join("")}
      <a class="ig-tile ig-more reveal" dir="${c.dir}" href="${SITE.festivalIg}" target="_blank" rel="noopener">${icon("instagram")}<b dir="ltr">@ajman_festivalland</b><span>${c.creative.igMore}</span></a>
    </div>
  </div>
</section>

<section class="sec" id="websites">
  <div class="wrap">
    <div class="sec-head">${head(c.sites.kicker, c.sites.title)}<p class="sec-sub reveal">${c.sites.sub}</p></div>
    <div class="sites">${sites}</div>
  </div>
</section>

<section class="sec sec-alt" id="experience">
  <div class="wrap two">
    <div>${head(c.experience.kicker, c.experience.title)}</div>
    <div class="jobs">${jobs}</div>
  </div>
</section>

<section class="sec" id="skills">
  <div class="wrap">
    <div class="sec-head">${head(c.skills.kicker, c.skills.title)}</div>
    <div class="skills">${skills}</div>
  </div>
</section>

<section class="sec sec-alt" id="education">
  <div class="wrap two">
    <div>${head(e.kicker, e.title)}
      <div class="degree reveal"><span class="cert-ic">${icon("cap")}</span><div><h3>${e.degree.t}</h3><p>${e.degree.org}</p><p class="cid">${e.degree.when}</p></div></div>
      <div class="degree-pic reveal">${certThumb(e.degree.img, e.degree.t, 449, 640)}</div>
    </div>
    <ul class="certs">${certs}</ul>
  </div>
</section>

<section class="sec contact" id="contact">
  <div class="wrap contact-in">
    <div class="contact-txt">
      <p class="kicker reveal">${k.kicker}</p>
      <h2 class="h-xl reveal">${k.title.map((t, i) => `<span${i === 1 ? ' class="red"' : ""}>${t}</span>`).join(" ")}</h2>
      <p class="lead reveal">${k.sub}</p>
      <ul class="clist">${contacts}</ul>
    </div>
    <figure class="contact-pic print reveal"><div class="print-box"><span class="print-frame" aria-hidden="true"></span><div class="print-photo"><img src="${IMG}husam-profile.webp" alt="${esc(k.photoAlt)}" width="795" height="900" loading="lazy"></div></div><figcaption class="print-cap"><span>${c.hero.capName}</span><span class="on">${c.hero.capRole}</span></figcaption></figure>
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap foot-in">
    <p class="motto">${c.footer.motto.map((m) => `<span>${m}</span>`).join("<i>•</i>")}</p>
    <p class="copy">© <span id="yr">${new Date().getFullYear()}</span> ${c.name}. ${c.footer.rights}</p>
    <a class="totop" href="#top">${c.footer.top} ↑</a>
  </div>
</footer>

<div class="lb" id="lb" role="dialog" aria-modal="true" aria-label="${c.a11y.viewer}" hidden>
  <button type="button" class="lb-x" aria-label="${c.lightboxClose}">${icon("close")}</button>
  <figure><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt=""><video controls playsinline preload="none" hidden></video><figcaption></figcaption></figure>
</div>
<script src="/assets/js/main.js?v=${jsV}" defer></script>
</body>
</html>
`;
}

writeFileSync("index.html", render(content.en));
mkdirSync("ar", { recursive: true });
writeFileSync("ar/index.html", render(content.ar));

const alt = `<xhtml:link rel="alternate" hreflang="en" href="${SITE.url}/"/><xhtml:link rel="alternate" hreflang="ar" href="${SITE.url}/ar/"/><xhtml:link rel="alternate" hreflang="x-default" href="${SITE.url}/"/>`;
writeFileSync(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url><loc>${SITE.url}/</loc><lastmod>${today}</lastmod>${alt}</url>
  <url><loc>${SITE.url}/ar/</loc><lastmod>${today}</lastmod>${alt}</url>
</urlset>
`
);
console.log("Built index.html, ar/index.html, sitemap.xml");
