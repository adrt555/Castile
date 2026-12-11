/**
 * Sync the public store catalog with rocatileusa.com (the only allowed photo source).
 *
 *   node scripts/sync_roca_catalog.js            # fetch live pages + rebuild
 *   node scripts/sync_roca_catalog.js --cache D  # parse already-downloaded pages in folder D
 *
 * Outputs
 *   src/app/data/roca_catalog.json   collections, real tile photos per color, room scenes,
 *                                    and price-book variants matched to their exact photo
 *   scripts/output/photo_audit.json  every price-book SKU and how its photo was matched
 *
 * Matching rules (no AI / stock images are ever produced):
 *   1. "sku"   - the SKU printed under the tile on rocatileusa.com  -> that tile's photo
 *   2. "color" - same collection + the tile's color name in the SKU description
 *   3. "none"  - no photo of that exact color exists on rocatileusa.com
 */
const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const BASE = 'https://rocatileusa.com';
const SKIP = new Set(['bath-fixtures']); // sanitary ware, not tile
const OUT_JSON = path.join(ROOT, 'src/app/data/roca_catalog.json');
const AUDIT = path.join(__dirname, 'output/photo_audit.json');
const PRICE_BOOK = path.join(ROOT, 'src/app/data/extracted_products.json');

// Price-book collection names that differ from the website slug
const PRICE_ALIASES = {
    'BAR TILE': 'bartile', 'MAIOLICA': 'maiolica-tile', 'ST. TROPEZ': 'st-tropez', 'ST TROPEZ': 'st-tropez',
    'CC MOSAICS PLUS+': 'cc-porcelain-mosaics-plus', 'CC MOSAICS ++': 'cc-porcelain-mosaics-plus',
    'CC MOSAICS': 'cc-mosaics', 'XL SLABS': 'slabs', 'PAVERS': 'pavers-styles', 'STATUARY WALL': 'statuary',
    'DECORATIVE ACCENTS & TRIMS': 'decorative-accent-wall-tile', 'CALACATTA GOLD': 'calacata-gold',
    'URBAN': 'urban-antracita', 'ROCKART II': 'rockart-ii', 'STONE BASEL': 'stone-basel',
};

const abs = u => !u ? u : (u.startsWith('http') ? u : BASE + (u.startsWith('/') ? '' : '/') + u)
    .replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").replace(/ /g, '%20').replace(/#/g, '%23');
const txt = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&times;/g, 'x').replace(/&gt;/g, '>').replace(/&lt;/g, '<')
    .replace(/&quot;/g, '"').replace(/&#0?39;|&rsquo;/g, "'").replace(/[​]/g, '').replace(/\s+/g, ' ').trim();
const norm = s => s.toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
const titleCase = s => s.toLowerCase().replace(/(^|[\s\-/(])([a-z])/g, (m, a, b) => a + b.toUpperCase());

async function fetchText(url) {
    for (let i = 0; i < 3; i++) {
        try {
            const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (CastileCatalogSync)' } });
            if (r.ok) return await r.text();
        } catch { /* retry */ }
        await new Promise(r => setTimeout(r, 1000 * (i + 1)));
    }
    throw new Error('Failed to fetch ' + url);
}

function parseCollection(slug, h) {
    const bc = h.match(/<ul class="breadcrumb[^"]*">([\s\S]*?)<\/ul>/);
    const lis = bc ? [...bc[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => txt(m[1])) : [];
    const name = lis[lis.length - 1] || titleCase(slug.replace(/-/g, ' '));
    const afterBc = bc ? h.slice(h.indexOf(bc[0]) + bc[0].length) : h;
    const material = txt((afterBc.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [, ''])[1]);
    const descM = afterBc.match(/<div class="container dfs-mb-40">\s*([\s\S]*?)<\/div>/);
    const description = descM ? txt(descM[1]) : '';
    const slides = [...new Set([...h.matchAll(/swiper-slide"[^>]*background-image:\s*url\('([^']+)'\)/g)].map(m => abs(m[1])))];

    const tiles = [];
    const listStart = h.indexOf('tiles_list');
    if (listStart > 0) {
        const end = h.indexOf('Technical Specifications', listStart);
        const listHtml = h.slice(listStart, end > 0 ? end : h.length);
        for (const card of listHtml.split('dfs-card-shadow').slice(1)) {
            const img = (card.match(/<img src="([^"]+)"/) || [])[1];
            const title = txt((card.match(/<h3[^>]*>([\s\S]*?)<\/h3>/) || [, ''])[1]);
            const pRaw = (card.match(/<p[^>]*>([\s\S]*?)<\/p>/) || [, ''])[1];
            const lines = pRaw.split(/<br\s*\/?>/i).map(txt).filter(Boolean);
            const isSize = l => /\d+(\.\d+)?\s*["″”']?\s*[x×X]\s*\d/.test(l) || /mosaic|octagon|hexagon|penny|bullnose|trim/i.test(l);
            const sizes = [], skus = [];
            for (const l of lines) {
                if (isSize(l)) {
                    const tail = l.match(/\b([A-Z][A-Z0-9-]{7,})\s*$/);
                    if (tail) skus.push(tail[1]);
                    sizes.push(l.replace(/\s*\b[A-Z][A-Z0-9-]{7,}\s*$/, '').trim());
                } else {
                    const clean = l.replace(/^(PO|UP|ABS|NAT|MT|GL)\s*:+\s*/i, '');
                    const toks = clean.match(/\b[A-Z0-9][A-Z0-9-]{4,}[A-Z0-9]\b/g) || [];
                    skus.push(...toks.filter(t => /\d/.test(t)));
                }
            }
            if (img) tiles.push({ title: title || name, image: abs(img), sizes, skus: [...new Set(skus)] });
        }
    }
    const projects = [...h.matchAll(/<div class="galery-container">[\s\S]*?<img src="([^"]+)" alt="([^"]*)"/g)]
        .map(m => ({ image: abs(m[1]), caption: txt(m[2]).replace(/^Image\s*/, '') }));
    const pdfs = [...h.matchAll(/<a href="([^"]+\.pdf)"[^>]*>[\s\S]*?<span[^>]*>([\s\S]*?)<\/span>/g)]
        .map(m => ({ url: abs(m[1]), label: txt(m[2]) }));
    const techSheet = (h.match(/href="([^"]+TECH[^"]*\.pdf)"/i) || [])[1];
    if (techSheet && !pdfs.some(p => p.url === abs(techSheet))) pdfs.unshift({ url: abs(techSheet), label: `${name} Technical Sheet` });
    // Spec table: read columns by header name (Roca varies the column order)
    let dcof = '', thickness = '';
    const table = h.match(/<table class="specs-table">([\s\S]*?)<\/table>/);
    if (table) {
        const head = [...((table[1].match(/<thead>([\s\S]*?)<\/thead>/) || [, ''])[1]).matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(m => txt(m[1]).toLowerCase());
        const rows = [...((table[1].match(/<tbody>([\s\S]*?)<\/tbody>/) || [, ''])[1]).matchAll(/<tr>([\s\S]*?)<\/tr>/g)]
            .map(r => [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(m => txt(m[1])));
        const di = head.findIndex(x => x.includes('dcof')), ti = head.findIndex(x => x.includes('thick'));
        const vals = i => [...new Set(rows.map(r => r[i]).filter(v => v && v !== '-'))].join(' / ');
        if (di >= 0) dcof = vals(di);
        if (ti >= 0) thickness = vals(ti);
    }
    return { slug, name, material, description, url: `${BASE}/collections/${slug}`, slides, tiles, projects, pdfs, dcof, thickness };
}

function deriveLook(c) {
    const t = `${c.name} ${c.material} ${c.description}`.toLowerCase();
    if (/marble|calacat|statuar|onyx|onice|venatino|lassa|carrara|dolomit|lincoln|nordico/.test(t)) return 'Marble';
    if (/wood|oak|walnut|roble|plank|pine|timber|boheme|everglade|northwood|colonial|panama/.test(t)) return 'Wood';
    if (/concrete|cement|industrial/.test(t)) return 'Concrete';
    if (/stone|limestone|travert|basalt|slate|sandstone|quarry|pebble|paver/.test(t)) return 'Stone';
    return 'Decorative';
}
function deriveUsage(c) {
    const t = `${c.name} ${c.material} ${c.description}`.toLowerCase();
    const u = new Set();
    // Large formats (both sides >= 12", one side >= 24") are floor-rated porcelain at Roca
    const dims = c.tiles.flatMap(x => x.sizes).map(s => s.match(/(\d+(?:\.\d+)?)\s*["″”']?\s*[x×X]\s*(\d+(?:\.\d+)?)/)).filter(Boolean)
        .map(m => [parseFloat(m[1]), parseFloat(m[2])].sort((a, b) => a - b));
    const isWallOnly = /ceramic wall|wall tile|recycled glass|trim/.test(c.material.toLowerCase()) && !/porcelain/.test(c.material.toLowerCase());
    if (!isWallOnly && (/porcelain|paver|quarry|stoneware|gres|slab|natural stone/.test(t) || dims.some(([a, b]) => a >= 12 && b >= 24))) { u.add('Floor'); u.add('Wall'); }
    if (/wall|mosaic|glass|zellige|trim|decorative/.test(t)) u.add('Wall');
    const assets = decodeURIComponent([...c.slides, ...c.tiles.map(x => x.image), ...c.tiles.map(x => `${x.title} ${x.sizes.join(' ')}`)].join(' ')).toLowerCase();
    if (/outdoor|exterior|in&out|in & out|20 ?mm|paver|pool|patio|terrace/.test(t) || /inout|in&out|in-out|exterior|outdoor|20 ?mm|\babs\b|anti-?slip|piscina|pool/.test(assets)) u.add('Outdoor');
    if (!u.size) u.add('Wall');
    return [...u];
}

// Abbreviations used in the Roca price book -> words used on the website
const SYN = { BG: 'BRIGHT', MG: 'MATTE', GREY: 'GRAY', GRIS: 'GRAY', GR: 'GRAY', WH: 'WHITE', BL: 'BLANCO', AR: 'ARENA', MT: 'MATTE' };
const canonWords = s => norm(s.replace(/([A-Za-z])(\d)/g, '$1 $2').replace(/\bT\.\s*GRAY/gi, 'TENDER GRAY'))
    .split(' ').filter(Boolean).map(w => SYN[w] || w);

function colorOf(tileTitle, collectionName) {
    const words = norm(collectionName).split(' ');
    let w = norm(tileTitle).split(' ');
    if (words.every((x, i) => w[i] === x) && w.length > words.length) w = w.slice(words.length);
    return w.join(' ');
}


// Very heavy originals (some are 10-20 MB) time out in the image optimizer. Keep a
// compressed copy of the SAME Roca photo in /public/roca-cache and point to it.
const CACHE_DIR = path.join(ROOT, 'public/roca-cache');
const HEAVY = 300 * 1024;  // Vercel image optimization is off (quota), so ship light copies
async function localizeHeavy(urls, wide = new Set()) {
    const sharp = require(path.join(ROOT, 'node_modules/sharp'));
    fs.mkdirSync(CACHE_DIR, { recursive: true });
    const map = {};
    const list = [...urls].filter(u => u && u.startsWith('http'));
    let i = 0;
    async function worker() {
        while (i < list.length) {
            const u = list[i++];
            const W = wide.has(u) ? 2000 : 1400;
            const name = crypto.createHash('sha1').update(u + '@' + W).digest('hex').slice(0, 16) + '.webp';
            const file = path.join(CACHE_DIR, name);
            if (fs.existsSync(file)) { map[u] = '/roca-cache/' + name; continue; }
            try {
                const head = await fetch(u, { method: 'HEAD', headers: { 'User-Agent': 'Mozilla/5.0' } });
                if (+(head.headers.get('content-length') || 0) <= HEAVY) continue;
                const buf = Buffer.from(await (await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0' } })).arrayBuffer());
                await sharp(buf).rotate().resize({ width: W, height: W, fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toFile(file);
                map[u] = '/roca-cache/' + name;
            } catch (e) { console.warn('  could not localize', u, e.message); }
        }
    }
    await Promise.all(Array.from({ length: 8 }, worker));
    return map;
}

async function main() {
    const cacheIdx = process.argv.indexOf('--cache');
    const cacheDir = cacheIdx > 0 ? process.argv[cacheIdx + 1] : null;
    let slugs;
    if (cacheDir) slugs = fs.readdirSync(cacheDir).filter(f => f.endsWith('.html')).map(f => f.slice(0, -5));
    else {
        const all = await fetchText(`${BASE}/category/all`);
        slugs = [...new Set([...all.matchAll(/href="\/collections\/([^"/?#]+)"/g)].map(m => m[1]))];
    }
    slugs = slugs.filter(s => !SKIP.has(s)).sort();

    const collections = [];
    for (const slug of slugs) {
        const html = cacheDir ? fs.readFileSync(path.join(cacheDir, slug + '.html'), 'utf8') : await fetchText(`${BASE}/collections/${slug}`);
        const c = parseCollection(slug, html);
        if (!c.tiles.length) { console.warn('  no tiles on', slug); continue; }
        collections.push(c);
        if (!cacheDir) await new Promise(r => setTimeout(r, 250));
    }

    // ---- match the price book --------------------------------------------------------------
    const priceBook = JSON.parse(fs.readFileSync(PRICE_BOOK, 'utf8'));
    const bySlug = Object.fromEntries(collections.map(c => [c.slug, c]));
    const byNorm = Object.fromEntries(collections.map(c => [norm(c.name), c.slug]));
    const tileBySku = {};
    for (const c of collections) for (const t of c.tiles) for (const s of t.skus) tileBySku[s.toUpperCase()] = { c, t };

    const audit = [];
    const variantsBySlug = {};
    for (const p of priceBook) {
        const pc = norm(p.collection);
        let slug = PRICE_ALIASES[p.collection.toUpperCase()] || byNorm[pc] || (bySlug[pc.toLowerCase().replace(/ /g, '-')] && pc.toLowerCase().replace(/ /g, '-'));
        let match = 'none', image = null, color = null;
        const hit = tileBySku[p.sku.toUpperCase()];
        if (hit) { slug = hit.c.slug; match = 'sku'; image = hit.t.image; color = colorOf(hit.t.title, hit.c.name); }
        else if (slug && bySlug[slug]) {
            const c = bySlug[slug];
            const nameWords = new Set(canonWords(p.name));
            let best = null;
            for (const t of c.tiles) {
                const key = canonWords(colorOf(t.title, c.name)).filter(w => w !== 'R');
                if (key.length && key.every(w => nameWords.has(w)) && (!best || key.length > best.len)) best = { t, len: key.length };
            }
            if (best) { match = 'color'; image = best.t.image; color = colorOf(best.t.title, c.name); }
        }
        audit.push({ sku: p.sku, name: p.name, priceCollection: p.collection, slug: slug || null, onWebsite: !!(slug && bySlug[slug]), match, image });
        if (slug && bySlug[slug]) {
            (variantsBySlug[slug] ||= []).push({
                sku: p.sku, name: p.name, color: color ? titleCase(color) : null, size: p.size, uom: p.uom,
                pricePerSqft: p.pricePerSqft || null, pricePerBox: p.pricePerBox || null, sqftPerBox: p.sqftPerBox || null,
                piecesPerBox: p.piecesPerBox || null, lbsPerBox: p.lbsPerBox || null, image, imageMatch: match,
            });
        }
        // keep the CRM price book pointing at the exact photo when we know it
        if (image) p.image = image;
    }

    const out = collections.map(c => ({
        slug: c.slug,
        name: c.name,
        material: c.material,
        description: c.description,
        url: c.url,
        look: deriveLook(c),
        usage: deriveUsage(c),
        dcof: c.dcof || null,
        thickness: c.thickness || null,
        heroImage: c.slides[0] || c.projects[0]?.image || c.tiles[0].image,
        slides: c.slides,
        projects: c.projects,
        pdfs: c.pdfs,
        priceCollections: [...new Set(priceBook.filter(p => audit.find(a => a.sku === p.sku && a.slug === c.slug)).map(p => p.collection))],
        tiles: c.tiles.map(t => ({ color: titleCase(colorOf(t.title, c.name)) || c.name, title: t.title, image: t.image, sizes: t.sizes, skus: t.skus })),
        variants: variantsBySlug[c.slug] || [],
    }));

    if (!process.argv.includes('--no-localize')) {
        const all = new Set(out.flatMap(c => [c.heroImage, ...c.slides, ...c.projects.map(p => p.image), ...c.tiles.map(t => t.image)]));
        const wide = new Set(out.flatMap(c => [c.heroImage, ...c.slides]));
        const map = await localizeHeavy(all, wide);
        const sw = u => map[u] || u;
        for (const c of out) {
            c.heroImage = sw(c.heroImage); c.slides = c.slides.map(sw);
            c.projects.forEach(p => { p.image = sw(p.image); });
            c.tiles.forEach(t => { t.originalImage = t.image; t.image = sw(t.image); });
            c.variants.forEach(v => { if (v.image) v.image = sw(v.image); });
        }
        console.log(`localized ${Object.keys(map).length} heavy images into public/roca-cache`);
    }
    fs.mkdirSync(path.dirname(AUDIT), { recursive: true });
    fs.writeFileSync(OUT_JSON, JSON.stringify({ source: BASE, syncedAt: new Date().toISOString(), collections: out }, null, 1));
    fs.writeFileSync(PRICE_BOOK, JSON.stringify(priceBook, null, 2));
    fs.writeFileSync(AUDIT, JSON.stringify(audit, null, 1));

    const count = k => audit.filter(a => a.match === k).length;
    console.log(`collections ${out.length} | tiles ${out.reduce((a, c) => a + c.tiles.length, 0)}`);
    console.log(`price book ${audit.length}: sku ${count('sku')} | color ${count('color')} | none ${count('none')} (not on website: ${audit.filter(a => !a.onWebsite).length})`);
}

main().catch(e => { console.error(e); process.exit(1); });
