/**
 * Prerenders public routes into dist/ as static HTML.
 *
 * Run after:
 *   vite build
 *   vite build --ssr src/entry-server.tsx --outDir dist-ssr
 *
 * For each route it takes the built dist/index.html as template, injects the
 * server-rendered markup into #root, sets route-specific title/description/
 * canonical/OG URL, and writes dist/<route>/index.html (homepage overwrites
 * dist/index.html). Works on any static host (Cloudflare Workers/Pages,
 * Firebase Hosting, Netlify, Vercel) — no server runtime needed.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '../dist-ssr/entry-server.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const distDir = path.join(rootDir, 'dist');
const SITE = 'https://rh-learn.n-edu.workers.dev';

const routes = [
  {
    path: '/',
    title: 'RH Learn — Learn Today. Lead Tomorrow.',
    description:
      'RH Learn — ষষ্ঠ থেকে দ্বাদশ শ্রেণির NCTB বই, SSC ও HSC বোর্ড প্রশ্ন, MCQ অনুশীলন ও অধ্যায়ভিত্তিক রিসোর্স। Learn Today. Lead Tomorrow.',
  },
  {
    path: '/about',
    title: 'RH Learn পরিচিতি ও নির্মাতা — RH Learn',
    description:
      'RH Learn-এর লক্ষ্য, দৃষ্টিভঙ্গি ও নির্মাতা পরিচিতি — ষষ্ঠ থেকে দ্বাদশ শ্রেণির শিক্ষার্থীদের জন্য বিনামূল্যে NCTB-ভিত্তিক ডিজিটাল শিক্ষা প্ল্যাটফর্ম।',
  },
  {
    path: '/privacy',
    title: 'গোপনীয়তা নীতি — RH Learn',
    description:
      'RH Learn গোপনীয়তা নীতি: শিক্ষার্থীদের ব্যক্তিগত তথ্য সংগ্রহ, ব্যবহার ও সুরক্ষা সম্পর্কে বিস্তারিত।',
  },
  {
    path: '/verify',
    title: 'সার্টিফিকেট যাচাই করুন — RH Learn',
    description:
      'RH Learn সার্টিফিকেট যাচাই করুন — সার্টিফিকেট আইডি দিয়ে অর্জনের সত্যতা নিশ্চিত করুন।',
  },
];

const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
if (!template.includes('<div id="root"></div>')) {
  throw new Error('dist/index.html template is missing the empty #root element');
}

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

for (const route of routes) {
  const appHtml = render(route.path);
  if (!appHtml || appHtml.length < 500) {
    throw new Error(`Prerender produced suspiciously little HTML for ${route.path}`);
  }
  const url = SITE + route.path;
  let html = template
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeAttr(route.title)}</title>`)
    .replace(
      /(<meta name="description" content=")[^"]*(")/,
      `$1${escapeAttr(route.description)}$2`
    )
    .replace(
      /(<meta property="og:title" content=")[^"]*(")/,
      `$1${escapeAttr(route.title)}$2`
    )
    .replace(
      /(<meta property="og:description" content=")[^"]*(")/,
      `$1${escapeAttr(route.description)}$2`
    )
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(
      /(<meta name="twitter:title" content=")[^"]*(")/,
      `$1${escapeAttr(route.title)}$2`
    )
    .replace(
      /(<meta name="twitter:description" content=")[^"]*(")/,
      `$1${escapeAttr(route.description)}$2`
    );

  const outFile =
    route.path === '/'
      ? path.join(distDir, 'index.html')
      : path.join(distDir, route.path, 'index.html');
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);
  console.log(`prerendered ${route.path} -> ${path.relative(rootDir, outFile)} (${html.length} bytes)`);
}
