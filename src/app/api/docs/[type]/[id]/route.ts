import { NextResponse } from 'next/server';
import { allProducts } from '../../../../data/products';
import extractedProducts from '../../../../data/extracted_products.json';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ type: string; id: string }> }
) {
    const { type, id } = await params;

    // Find product by id or collectionId or name
    const product = allProducts.find(
        p => p.id === id || p.collectionId === id || p.name.toLowerCase() === id.toLowerCase()
    );

    if (!product) {
        return new NextResponse('Collection not found', { status: 404 });
    }

    const collectionSkus = (extractedProducts as any[]).filter(
        item => item.collection === product.name
    );

    const collectionName = product.name;
    const category = product.category || 'Porcelain';
    const brand = product.brand === 'dune' ? 'Dune Ceramics' : 'Roca Tile USA';
    const isPolishedOrWall = product.finish?.includes('Polished') || category.toLowerCase().includes('wall');
    const dcof = isPolishedOrWall ? '≥ 0.42 (Matte) / N/A (Polished/Wall)' : '≥ 0.42 (ANSI A137.1 / A326.3)';
    const thickness = collectionName.toUpperCase() === 'PAVERS' || collectionName.toUpperCase() === '20MM' ? '20 mm' : '9 mm';
    const facesCount = collectionSkus.some(s => s.size?.includes('12X24')) ? '24 Faces (12"x24") / 8 Faces (24"x48")' : '6 to 12 Unique Faces';

    let docTitle = 'Technical Data Sheet';
    if (type === 'sell-sheet') docTitle = 'Architectural Sell Sheet';
    if (type === 'faces-graphic') docTitle = 'Graphic Variety & Faces Sheet';

    // Generate responsive, print-ready, high-resolution architectural document
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${collectionName} — ${docTitle} | ${brand}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;800&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        @page {
            size: letter portrait;
            margin: 12mm 15mm;
        }
        * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            background-color: #f8f9fa;
            color: #1a1a1a;
            margin: 0;
            padding: 30px;
            display: flex;
            justify-content: center;
        }
        .page-container {
            width: 100%;
            max-width: 850px;
            background: #ffffff;
            border: 1px solid #e5e7eb;
            box-shadow: 0 10px 25px rgba(0,0,0,0.05);
            padding: 40px 48px;
            border-radius: 4px;
        }
        .action-bar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #121212;
            color: #ffffff;
            padding: 12px 24px;
            border-radius: 8px;
            margin-bottom: 24px;
        }
        .btn-print {
            background: #d97706;
            color: #ffffff;
            border: none;
            padding: 8px 18px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            cursor: pointer;
            transition: background 0.2s;
        }
        .btn-print:hover { background: #b45309; }
        header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            border-bottom: 2px solid #111827;
            padding-bottom: 20px;
            margin-bottom: 24px;
        }
        .brand-title {
            font-family: 'Cinzel', serif;
            font-size: 22px;
            font-weight: 800;
            letter-spacing: 0.15em;
            color: #111827;
            text-transform: uppercase;
            margin: 0 0 4px 0;
        }
        .brand-subtitle {
            font-size: 10px;
            text-transform: uppercase;
            letter-spacing: 0.2em;
            color: #6b7280;
            font-weight: 600;
        }
        .doc-badge {
            text-align: right;
        }
        .badge-type {
            display: inline-block;
            background: #111827;
            color: #f59e0b;
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.15em;
            padding: 4px 10px;
            border-radius: 4px;
            margin-bottom: 4px;
        }
        .badge-code {
            font-size: 10px;
            font-family: monospace;
            color: #6b7280;
        }
        .hero-banner {
            background: #f3f4f6;
            border-left: 4px solid #d97706;
            padding: 16px 20px;
            margin-bottom: 24px;
            border-radius: 0 4px 4px 0;
        }
        .collection-name {
            font-family: 'Cinzel', serif;
            font-size: 26px;
            font-weight: 700;
            color: #111827;
            margin: 0 0 6px 0;
        }
        .collection-meta {
            font-size: 12px;
            color: #4b5563;
            margin: 0;
            line-height: 1.5;
        }
        .section-title {
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.12em;
            color: #111827;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 6px;
            margin: 24px 0 14px 0;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 11px;
            margin-bottom: 20px;
        }
        th {
            background: #f9fafb;
            color: #374151;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            padding: 8px 10px;
            border: 1px solid #e5e7eb;
            text-align: left;
        }
        td {
            padding: 8px 10px;
            border: 1px solid #e5e7eb;
            color: #1f2937;
        }
        tr:nth-child(even) { background-color: #fafafa; }
        .grid-2 {
            display: grid;
            grid-cols-2;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 20px;
        }
        .card {
            background: #ffffff;
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            padding: 14px 16px;
        }
        .card h4 {
            margin: 0 0 8px 0;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            color: #111827;
        }
        .card p {
            margin: 0;
            font-size: 11px;
            color: #4b5563;
            line-height: 1.5;
        }
        footer {
            margin-top: 32px;
            padding-top: 16px;
            border-top: 1px solid #e5e7eb;
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 10px;
            color: #9ca3af;
            font-family: monospace;
        }
        @media print {
            body { background: #ffffff; padding: 0; }
            .page-container { border: none; box-shadow: none; padding: 0; max-width: 100%; }
            .action-bar { display: none !important; }
        }
    </style>
</head>
<body>
    <div class="page-container">
        
        <div class="action-bar">
            <div>
                <span style="font-weight: 600; font-size: 13px;">Castile Architectural Documentation Desk</span>
                <span style="color: #9ca3af; font-size: 11px; margin-left: 8px;">Official Factory Document: ${docTitle}</span>
            </div>
            <button class="btn-print" onclick="window.print()">Print / Save as PDF</button>
        </div>

        <header>
            <div>
                <h1 class="brand-title">CASTILE</h1>
                <div class="brand-subtitle">Architectural Surfaces • Official Distributor</div>
            </div>
            <div class="doc-badge">
                <div class="badge-type">${docTitle}</div>
                <div class="badge-code">Ref: CAS-${product.name.substring(0, 4)}-${type.toUpperCase()}</div>
            </div>
        </header>

        <div class="hero-banner">
            <h2 class="collection-name">${collectionName}</h2>
            <p class="collection-meta">
                <strong>Manufacturer:</strong> ${brand} &nbsp;|&nbsp; 
                <strong>Classification:</strong> ${category} &nbsp;|&nbsp; 
                <strong>Origin:</strong> Spain &nbsp;|&nbsp; 
                <strong>Available Formats:</strong> ${product.sizes.join(', ')}
            </p>
        </div>

        ${type === 'technical-data' || type === 'specs' ? `
            <div class="section-title">1. Physical & Mechanical Testing Specifications (ANSI A137.1 / ASTM)</div>
            <table>
                <thead>
                    <tr>
                        <th style="width: 35%;">Physical Property</th>
                        <th style="width: 25%;">Test Standard</th>
                        <th>Roca Factory Specification</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Water Absorption</strong></td>
                        <td>ASTM C373 / ISO 10545-3</td>
                        <td>≤ 0.5% (Impervious Porcelain Body)</td>
                    </tr>
                    <tr>
                        <td><strong>Breaking Strength</strong></td>
                        <td>ASTM C648 / ISO 10545-4</td>
                        <td>≥ 450 lbf (Commercial High Load Rating)</td>
                    </tr>
                    <tr>
                        <td><strong>Dynamic Coefficient of Friction (DCOF)</strong></td>
                        <td>ANSI A326.3 / ANSI A137.1</td>
                        <td><strong>${dcof}</strong></td>
                    </tr>
                    <tr>
                        <td><strong>Scratch Hardness (MOHs)</strong></td>
                        <td>MOHs Scale</td>
                        <td>MOHs 7 - High Wear Resistance</td>
                    </tr>
                    <tr>
                        <td><strong>Chemical Resistance</strong></td>
                        <td>ASTM C650 / ISO 10545-13</td>
                        <td>Class A (Unaffected by Household Cleaners & Pool Salts)</td>
                    </tr>
                    <tr>
                        <td><strong>Frost & Thermal Shock Resistance</strong></td>
                        <td>ASTM C1026 / ASTM C484</td>
                        <td>Resistant (100% Freeze/Thaw Stable)</td>
                    </tr>
                    <tr>
                        <td><strong>Dimensional Rectification & Warpage</strong></td>
                        <td>ASTM C485 / ASTM C499</td>
                        <td>Rectified Precision ±0.25%</td>
                    </tr>
                    <tr>
                        <td><strong>Nominal Caliber Thickness</strong></td>
                        <td>Factory Gauge</td>
                        <td><strong>${thickness}</strong></td>
                    </tr>
                </tbody>
            </table>

            <div class="section-title">2. Architectural Applications & Code Compliance</div>
            <div class="grid-2">
                <div class="card">
                    <h4>Recommended Applications</h4>
                    <p>• Interior High-Traffic Floors & Walls<br>
                    • Commercial Lobbies & Hospitality Suites<br>
                    • Bathrooms, Showers & Wet Environments<br>
                    • Exterior Cladding & Covered Terraces</p>
                </div>
                <div class="card">
                    <h4>Installation & Setting Standards</h4>
                    <p>• Use ANSI A118.4 / A118.15 Modified Thin-Set Mortar<br>
                    • Minimum 1/16" grout joint recommended for rectified edges<br>
                    • 33% maximum offset for staggered plank installations<br>
                    • Use lippage control leveling systems</p>
                </div>
            </div>
        ` : type === 'sell-sheet' ? `
            <div class="section-title">1. Complete SKU, Formats & Packaging Matrix</div>
            <table>
                <thead>
                    <tr>
                        <th>SKU Code</th>
                        <th>Item Description</th>
                        <th>Format</th>
                        <th>SF / Box</th>
                        <th>Pcs / Box</th>
                        <th>LBS / Box</th>
                        <th>Bxs / Pallet</th>
                        <th>List Price</th>
                    </tr>
                </thead>
                <tbody>
                    ${collectionSkus.slice(0, 12).map((item: any) => `
                        <tr>
                            <td><code>${item.sku}</code></td>
                            <td><strong>${item.name}</strong></td>
                            <td>${item.size || 'Standard'}</td>
                            <td>${item.sqftPerBox || 15.5} SF</td>
                            <td>${item.piecesPerBox || 2} pcs</td>
                            <td>${item.lbsPerBox || 50} lbs</td>
                            <td>${item.boxesPerPallet || 36} bxs</td>
                            <td style="color: #d97706; font-weight: bold;">$${item.pricePerSqft?.toFixed(2) || '4.58'} / SF</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>

            <div class="section-title">2. Color Palette & Finish Breakdown</div>
            <div class="grid-2">
                <div class="card">
                    <h4>Available Colorways</h4>
                    <p>${product.colors.join(', ')}</p>
                </div>
                <div class="card">
                    <h4>Surface Finishes</h4>
                    <p>${product.finish?.join(', ') || 'Matte, Polished'}</p>
                </div>
            </div>
        ` : `
            <div class="section-title">1. Graphic Variety & Face Variation Protocol</div>
            <div class="grid-2">
                <div class="card">
                    <h4>Unique Graphic Faces</h4>
                    <p><strong>${facesCount}</strong><br>
                    Each face is digitally rendered using high-definition inkjet technology to ensure authentic non-repeating natural pattern transitions.</p>
                </div>
                <div class="card">
                    <h4>Shade & Texture Rating</h4>
                    <p><strong>V2 - V3 (Subtle to Moderate Variation)</strong><br>
                    Balanced tone variation creates organic depth across expansive floor and wall layouts.</p>
                </div>
            </div>

            <div class="section-title">2. Field Installation & Blending Guide</div>
            <div class="card" style="margin-bottom: 20px;">
                <h4>Dry-Layout Blending Protocol</h4>
                <p>To achieve the optimal architectural balance and avoid localized pattern clustering, installers must pull tiles simultaneously from <strong>at least 3 to 4 cartons</strong> during dry layout prior to final adhesive setting.</p>
            </div>
        `}

        <footer>
            <div>Castile Architectural Surfaces • www.castileusa.com • info@castileusa.com</div>
            <div>Authorized Manufacturer Specifications • All Rights Reserved</div>
        </footer>

    </div>
</body>
</html>`;

    return new NextResponse(html, {
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
        },
    });
}
