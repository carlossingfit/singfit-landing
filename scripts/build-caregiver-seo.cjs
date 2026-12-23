const fs = require("node:fs");
const path = require("node:path");
const hero = require("../src/caregiverHero.json");

const output = path.resolve(process.env.BUILD_PATH || "build");
const file = name => path.join(output, name);
const html = fs.readFileSync(file("index.html"), "utf8");
const origin = "https://musicismedicine.singfit.com";
const canonical = origin + "/caregiver-free-trial";
const preview = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";

// Keep the original SPA shell intact, including checkout handling and GTM.
const robots = /<meta\b[^>]*\bname=["']?robots\b[^>]*>/gi;
const title = /<title>[^<]*<\/title>/i;
if (!html.match(robots)?.every(tag => /noindex/i.test(tag)) || !title.test(html)) {
  throw new Error("Expected a restricted React shell with a title");
}
const caregiver = html.replace(robots, "").replace(title, `<title>Dementia Caregiver App &amp; Singing Activities | SingFit</title>
<meta name="description" content="Discover meaningful activities for loved ones living with dementia or Alzheimer’s. Connect through guided singing with SingFit. Explore the demo or try 30 days free.">
<link rel="canonical" href="${canonical}">`);
// No href fallback: browsers without responsive preload support should
// wait for the image instead of downloading a second, mismatched size.
const shell = (preview ? html : caregiver)
  .replace(/<link\b[^>]*href="\/jessiewithgroup-optimized\.webp"[^>]*>/,
    `<link rel="preload" as="image" type="image/webp" media="not all and (pointer: coarse)" imagesrcset="${hero.srcSet}" imagesizes="${hero.sizes}" fetchpriority="high">`)
  .replace(/<link\b[^>]*href="https:\/\/fonts\.googleapis\.com\/css2[^"]*"[^>]*>/, link =>
    link.replace('rel="stylesheet"', 'rel="stylesheet" media="print" onload="this.onload=null;this.media=\'all\'"') +
    `<noscript>${link}</noscript>`);
fs.writeFileSync(file("caregiver-free-trial.html"), shell);

// Vercel selects the robots policy by host. Avoid a static /robots.txt
// taking precedence over those rewrites.
const restricted = fs.readFileSync(file("robots.txt"), "utf8");
fs.renameSync(file("robots.txt"), file("restricted-robots.txt"));
fs.writeFileSync(file("caregiver-robots.txt"), preview ? restricted : `User-agent: *
Disallow: /
Allow: /caregiver-free-trial$
Allow: /caregiver-free-trial?
Allow: /caregiver-redesign$
Allow: /caregiver-redesign?
Allow: /static/
Allow: /asset-01.png$
Allow: /asset-03.webp$
${hero.srcSet.split(", ").map(candidate => "Allow: " + candidate.split(" ")[0] + "$").join("\n")}
Allow: /caregiver-laina.webp$
Allow: /favicon.ico$
Allow: /jessiewithgroup-optimized.webp$
Allow: /sitemap.xml$

Sitemap: ${origin}/sitemap.xml
`);
fs.writeFileSync(file("sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${canonical}</loc></url>
</urlset>
`);
