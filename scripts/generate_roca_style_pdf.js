const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Complete 21 Architectural Collections in Strict Alphabetical Order (A to Z)
const collections = [
    // 1. ABACO (A)
    {
        name: "ABACO",
        category: "CONTEMPORARY CONCRETE",
        subtitle: "Architectural Basalt & Micro-Cement Surface",
        salesMessage: "Engineered with Castile In&Out slip-resistant technology. Transitions seamlessly from open-concept interior lofts to rain-swept pool terraces with velvety touch and zero maintenance.",
        ambientSetting: "Modernist Villa & Terrace Transition",
        heroImage: "https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg.webp",
        detailImages: [
            { label: "In&Out Micro-Texture", img: "https://rocatileusa.com/uploads/2024/08/Abaco/web-ABACO_ARENA_60X120_PZ01_HD.jpg" },
            { label: "Seamless Terrace Transition", img: "https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoGrafito60x60-1-768x543.jpeg.webp" }
        ],
        origin: "Castellón, Spain",
        materials: "Glazed Porcelain • In&Out Surface Tech",
        shadeVariation: "V2 SLIGHT",
        colors: [
            { name: "Arena", hex: "#cfc4b4", sku: "FWM7M57371", finish: "In&Out Matte", img: "https://rocatileusa.com/uploads/2024/08/Abaco/web-ABACO_ARENA_60X120_PZ01_HD.jpg" },
            { name: "Gris", hex: "#b4b3ae", sku: "FWM7M57021", finish: "In&Out Matte", img: "https://rocatileusa.com/uploads/2024/08/Abaco/web-ABACO_GRIS_60X120_PZ01_HD.jpg" },
            { name: "Grafito", hex: "#5a5957", sku: "FWM7M57101", finish: "In&Out Matte", img: "https://rocatileusa.com/uploads/2024/08/Abaco/web-ABACO_GRIS_60X120_PZ01_HD.jpg" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format In&Out", thickness: "9 mm", pcsBox: "3", sqftBox: "23.25 sqft", lbsBox: "78.4 lbs", boxesPallet: "28" },
            { size: "12\" x 24\"", type: "Standard Field In&Out", thickness: "9 mm", pcsBox: "8", sqftBox: "19.38 sqft", lbsBox: "72.0 lbs", boxesPallet: "32" }
        ],
        techSpecs: { dcof: "≥ 0.50 (In&Out)", waterAbsorption: "≤ 0.08%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2200 N", stainResistance: "Class 5" },
        applications: ["Indoor Living", "Outdoor Terraces", "Heavy Commercial", "Pool Surrounds", "Commercial Lobbies"]
    },
    // 2. ABBEY (A)
    {
        name: "ABBEY",
        category: "WOOD PORCELAIN",
        subtitle: "Reclaimed European Oak Natural Grain",
        salesMessage: "Authentic French oak wood grain without the maintenance. Completely immune to water, scratching, and fading—delivering timber warmth into master baths, kitchens, and sun decks.",
        ambientSetting: "Alpine Chalet Living Pavilion & Spa",
        heroImage: "https://rocatileusa.com/uploads/2019/08/Abbey.jpg.webp",
        detailImages: [
            { label: "Synchronized Wood Grain", img: "https://rocatileusa.com/uploads/2021/06/Abbey-Roble-ABS_HD_195x120-R_FN86TFP741.png.webp" },
            { label: "Sculpted 3D Wall Relief", img: "https://rocatileusa.com/uploads/2021/06/Abbey-Fresno-ABS_HD_195x120-R_FN86TFP831.png.webp" }
        ],
        origin: "Castellón, Spain",
        materials: "Glazed Color Body Porcelain • Embossed Grain",
        shadeVariation: "V3 MODERATE",
        colors: [
            { name: "Fresno", hex: "#e2d7c5", sku: "FN87UFP831", finish: "Matte Natural", img: "https://rocatileusa.com/uploads/2021/06/Abbey-Fresno-ABS_HD_195x120-R_FN86TFP831.png.webp" },
            { name: "Gris", hex: "#b9b4a9", sku: "FN87UFP021", finish: "Matte Natural", img: "https://rocatileusa.com/uploads/2021/06/Abbey-Gris-ABS_HD_195x120-R_FN86TFP021.png.webp" },
            { name: "Vison", hex: "#9b8d7e", sku: "FN87UFP141", finish: "Matte Natural", img: "https://rocatileusa.com/uploads/2021/06/Abbey-Vison-ABS_HD_195x120-R_FN86TFP141.png.webp" },
            { name: "Roble", hex: "#a1784f", sku: "FN80A6O741", finish: "Matte Natural", img: "https://rocatileusa.com/uploads/2021/06/Abbey-Roble-ABS_HD_195x120-R_FN86TFP741.png.webp" }
        ],
        formats: [
            { size: "8\" x 48\"", type: "Architectural Wood Plank", thickness: "9.5 mm", pcsBox: "7", sqftBox: "20.13 sqft", lbsBox: "74.2 lbs", boxesPallet: "36" },
            { size: "12\" x 36\" 3D", type: "Sculpted 3D Relief Wall", thickness: "10 mm", pcsBox: "5", sqftBox: "14.53 sqft", lbsBox: "51.0 lbs", boxesPallet: "40" }
        ],
        techSpecs: { dcof: "≥ 0.42 / ≥ 0.60 (ABS)", waterAbsorption: "≤ 0.1%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2100 N", stainResistance: "Class 5" },
        applications: ["Residential Floor & Wall", "Pool Terraces", "High Traffic Commercial", "Radiant Heating"]
    },
    // 3. ARTESANO (A)
    {
        name: "ARTESANO",
        category: "ARTISAN WALL & DECO",
        subtitle: "Micro-Beveled Architectural Subway Tile",
        salesMessage: "Refined 3\"x12\" subway format with micro-beveled edges and silky satin glaze. Unlocks versatile herringbone, stacked, and vertical chevron layouts for modern culinary and bath spaces.",
        ambientSetting: "Bespoke Chef's Kitchen & Master En-Suite",
        heroImage: "https://rocatileusa.com/uploads/2023/01/artesano.jpg.webp",
        detailImages: [
            { label: "Micro-Beveled Edge Profile", img: "https://rocatileusa.com/uploads/2023/01/artesano-400x400.jpg.webp" },
            { label: "Herringbone Wall Pattern", img: "https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg" }
        ],
        origin: "Valencia, Spain",
        materials: "White Body Ceramic Wall Tile",
        shadeVariation: "V1 UNIFORM",
        colors: [
            { name: "White Ice Bright", hex: "#fcfcfa", sku: "UARWHIBG312", finish: "Bright Gloss", img: "https://rocatileusa.com/uploads/2023/01/artesano-400x400.jpg.webp" },
            { name: "White Ice Matte", hex: "#f5f4ef", sku: "UARWHIMG312", finish: "Satin Velvet", img: "https://rocatileusa.com/uploads/2023/01/artesano-400x400.jpg.webp" },
            { name: "Neu Gray", hex: "#bfbebb", sku: "UARNEUBG312", finish: "Bright Gloss", img: "https://rocatileusa.com/uploads/2023/01/artesano-400x400.jpg.webp" },
            { name: "Black Noir", hex: "#1c1c1c", sku: "UARBLABG312", finish: "Bright Gloss", img: "https://rocatileusa.com/uploads/2023/01/artesano-400x400.jpg.webp" }
        ],
        formats: [
            { size: "3\" x 12\" Field", type: "Beveled Subway Field", thickness: "8.5 mm", pcsBox: "44", sqftBox: "12.64 sqft", lbsBox: "36.8 lbs", boxesPallet: "48" },
            { size: "3\" x 12\" Bullnose", type: "Finished Edge Trim", thickness: "8.5 mm", pcsBox: "24", sqftBox: "Trim Unit", lbsBox: "18.0 lbs", boxesPallet: "60" }
        ],
        techSpecs: { dcof: "Wall Grade", waterAbsorption: "≤ 3.0%", frostResistance: "Indoor Wall", chemicalResistance: "Class GA", breakingStrength: "≥ 600 N", stainResistance: "Class 5" },
        applications: ["Master Bath Walls", "Kitchen Backsplashes", "Shower Enclosures", "Boutique Hospitality"]
    },
    // 4. AURA (A)
    {
        name: "AURA",
        category: "ARTISAN WALL & DECO",
        subtitle: "Luminescent Coastal Ceramic Wall Tiles",
        salesMessage: "Mediterranean coastal tranquility with soft pastels and lustrous glaze that catches morning daylight. Elongates bathroom walls with effortless boutique elegance.",
        ambientSetting: "Coastal Spa Bathroom & Freestanding Tub Nook",
        heroImage: "https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg",
        detailImages: [
            { label: "Lustrous Coastal Glaze", img: "https://rocatileusa.com/uploads/2024/01/AURA%20SEASHELL%20LOW.jpg" },
            { label: "Vertical Wall Layout", img: "https://rocatileusa.com/uploads/2024/01/AURA%20OCEAN_BLUE%20LOW.jpg" }
        ],
        origin: "Valencia, Spain",
        materials: "Ceramic Wall Tile • Luminous Glaze",
        shadeVariation: "V2 SLIGHT",
        colors: [
            { name: "Seashell", hex: "#f0ece4", sku: "UAURABG312V", finish: "Luminous Gloss", img: "https://rocatileusa.com/uploads/2024/01/AURA%20SEASHELL%20LOW.jpg" },
            { name: "Ocean Blue", hex: "#7d9bb1", sku: "UAURABG312C", finish: "Luminous Gloss", img: "https://rocatileusa.com/uploads/2024/01/AURA%20OCEAN_BLUE%20LOW.jpg" },
            { name: "Aquamarine", hex: "#8ea49c", sku: "UAURABG312S", finish: "Luminous Gloss", img: "https://rocatileusa.com/uploads/2024/01/AURA%20AQUAMARINE%20LOW.jpg" }
        ],
        formats: [
            { size: "4\" x 12\"", type: "Coastal Subway Wall", thickness: "8.5 mm", pcsBox: "34", sqftBox: "11.51 sqft", lbsBox: "33.2 lbs", boxesPallet: "54" }
        ],
        techSpecs: { dcof: "Wall Only", waterAbsorption: "≤ 3.0%", frostResistance: "Indoor Wall", chemicalResistance: "Class GA", breakingStrength: "≥ 600 N", stainResistance: "Class 5" },
        applications: ["Shower Walls", "Powder Rooms", "Kitchen Backsplashes", "Boutique Spas"]
    },
    // 5. AVALON (A)
    {
        name: "AVALON",
        category: "NATURAL STONE",
        subtitle: "Limestone & Warm Calcite Porcelain",
        salesMessage: "Understated serenity of French limestone with authentic fossil veining across full modular sizes up to grand 48\"x48\" architectural slabs.",
        ambientSetting: "Contemporary Stone Living Room & Gallery Hall",
        heroImage: "https://rocatileusa.com/uploads/2024/01/amb-04-AVALON-ARENA-web-thumbnail.jpg",
        detailImages: [
            { label: "Honed Limestone Texture", img: "https://rocatileusa.com/uploads/2024/01/amb-04-AVALON-ARENA-web-thumbnail.jpg" },
            { label: "Grand 48\"x48\" Floor Grid", img: "https://rocatileusa.com/uploads/2021/07/ehz3-NTv-1-400x400.jpeg.webp" }
        ],
        origin: "Castellón, Spain",
        materials: "Color Body Porcelain • Rectified Edge",
        shadeVariation: "V2 SLIGHT",
        colors: [
            { name: "Blanco", hex: "#e9e4db", sku: "F1O6B57011", finish: "Honed Natural", img: "https://rocatileusa.com/uploads/2024/01/amb-04-AVALON-ARENA-web-thumbnail.jpg" },
            { name: "Arena", hex: "#d8cca8", sku: "F1O6A57371", finish: "Honed Natural", img: "https://rocatileusa.com/uploads/2024/08/Abaco/web-ABACO_ARENA_60X120_PZ01_HD.jpg" }
        ],
        formats: [
            { size: "48\" x 48\"", type: "Monumental Large Format", thickness: "9.5 mm", pcsBox: "2", sqftBox: "31.00 sqft", lbsBox: "116 lbs", boxesPallet: "20" },
            { size: "24\" x 48\"", type: "Large Format Field", thickness: "9 mm", pcsBox: "2", sqftBox: "15.50 sqft", lbsBox: "64.5 lbs", boxesPallet: "32" },
            { size: "24\" x 24\"", type: "Standard Field", thickness: "9 mm", pcsBox: "3", sqftBox: "11.63 sqft", lbsBox: "48.2 lbs", boxesPallet: "40" },
            { size: "12\" x 24\"", type: "Standard Field", thickness: "9 mm", pcsBox: "7", sqftBox: "17.44 sqft", lbsBox: "65.0 lbs", boxesPallet: "36" }
        ],
        techSpecs: { dcof: "≥ 0.42", waterAbsorption: "≤ 0.1%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2200 N", stainResistance: "Class 5" },
        applications: ["All Residential", "Commercial Hospitality", "Bathrooms & Spas", "Exterior Cladding"]
    },
    // 6. BALTIC (B)
    {
        name: "BALTIC",
        category: "NATURAL STONE",
        subtitle: "Nordic Quartzite & Flamed Granite Porcelain",
        salesMessage: "Monolithic architectural strength inspired by Baltic bedrock. Micro-crystalline textures provide heavy-duty commercial durability while maintaining sleek minimalist elegance.",
        ambientSetting: "Nordic Minimalist Villa & Spa Terrace",
        heroImage: "https://rocatileusa.com/uploads/2025/Roca%20Collections/Baltic/thumbnail-amb-08-BLATIC-GRANITE.png",
        detailImages: [
            { label: "Flamed Quartzite Relief", img: "https://rocatileusa.com/uploads/2025/Roca%20Collections/Baltic/web-BALTIC-GRANITE-12X24_01.png" },
            { label: "Modular Field Installation", img: "https://rocatileusa.com/uploads/2025/Roca%20Collections/Baltic/web-BALTIC-SAND-12X24-F_01.png" }
        ],
        origin: "Castellón, Spain",
        materials: "Technical Color Body Porcelain • Flamed Texture",
        shadeVariation: "V3 MODERATE",
        colors: [
            { name: "Granite", hex: "#61605d", sku: "UBALTIMT6HI", finish: "Flamed Matte", img: "https://rocatileusa.com/uploads/2025/Roca%20Collections/Baltic/web-BALTIC-GRANITE-12X24_01.png" },
            { name: "Sand", hex: "#cac3b5", sku: "UBALTIMT6HU", finish: "Flamed Matte", img: "https://rocatileusa.com/uploads/2025/Roca%20Collections/Baltic/web-BALTIC-SAND-12X24-F_01.png" },
            { name: "Tan", hex: "#b5a38f", sku: "UBALTIMT6HE", finish: "Flamed Matte", img: "https://rocatileusa.com/uploads/2025/Roca%20Collections/Baltic/web-BALTIC-TAN-12X24R_01.png" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format Architectural", thickness: "9 mm", pcsBox: "2", sqftBox: "15.38 sqft", lbsBox: "65.0 lbs", boxesPallet: "32" },
            { size: "12\" x 24\"", type: "Standard Modular Field", thickness: "9 mm", pcsBox: "7", sqftBox: "13.37 sqft", lbsBox: "54.2 lbs", boxesPallet: "40" }
        ],
        techSpecs: { dcof: "≥ 0.42", waterAbsorption: "≤ 0.05%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2400 N", stainResistance: "Class 5" },
        applications: ["Heavy Commercial", "Residential Master En-Suite", "Exterior Cladding", "High Traffic Plazas"]
    },
    // 7. BIANCO VENATINO (B)
    {
        name: "BIANCO VENATINO",
        category: "MARBLE LOOKS",
        subtitle: "Classic Carrara White Marble Interpretation",
        salesMessage: "Timeless Carrara marble elegance woven with subtle grey feathering. Delivers understated purity and light into expansive luxury master suites and culinary countertops.",
        ambientSetting: "Palatial Master Bathroom & Walk-In Dressing Gallery",
        heroImage: "https://rocatileusa.com/uploads/2021/06/amb-01-bianco-venatino-400x400.jpg.webp",
        detailImages: [
            { label: "Feathered Carrara Grain", img: "https://rocatileusa.com/uploads/2021/06/amb-01-bianco-venatino-400x400.jpg.webp" },
            { label: "Polished Mirror Reflection", img: "https://rocatileusa.com/uploads/2021/06/Statuary-400x400.png.webp" }
        ],
        origin: "Castellón & Sassuolo",
        materials: "Glazed Color Body Porcelain • Rectified Edge",
        shadeVariation: "V2 SLIGHT",
        colors: [
            { name: "Bianco Polished", hex: "#f7f7f5", sku: "BV-2448-PO", finish: "Mirror Polished", img: "https://rocatileusa.com/uploads/2021/06/amb-01-bianco-venatino-400x400.jpg.webp" },
            { name: "Bianco Matte", hex: "#efefec", sku: "BV-2448-MT", finish: "Velvet Satin", img: "https://rocatileusa.com/uploads/2021/06/amb-01-bianco-venatino-400x400.jpg.webp" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", thickness: "9 mm", pcsBox: "2", sqftBox: "15.50 sqft", lbsBox: "64.5 lbs", boxesPallet: "32" },
            { size: "24\" x 24\"", type: "Standard Field", thickness: "9 mm", pcsBox: "3", sqftBox: "11.63 sqft", lbsBox: "48.2 lbs", boxesPallet: "40" },
            { size: "12\" x 24\"", type: "Standard Field", thickness: "9 mm", pcsBox: "8", sqftBox: "19.38 sqft", lbsBox: "72.0 lbs", boxesPallet: "32" }
        ],
        techSpecs: { dcof: "≥ 0.42 (Matte)", waterAbsorption: "≤ 0.1%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2000 N", stainResistance: "Class 5" },
        applications: ["Residential Floor & Wall", "Bathrooms & Spas", "Commercial Lobbies", "Feature Fireplaces"]
    },
    // 8. BOHEME (B)
    {
        name: "BOHEME",
        category: "WOOD PORCELAIN",
        subtitle: "Scandi Natural Oak & Walnut Chevron",
        salesMessage: "Harmonious Parisian parquet charm and Scandinavian clarity. Silken natural touch engineered specifically for continuous flooring and underfloor heating systems.",
        ambientSetting: "Sunlit Living Loft & Designer Dressing Gallery",
        heroImage: "https://rocatileusa.com/uploads/2024/01/amb-03-BOHEME-WALNUT-web-thumbnail.jpg",
        detailImages: [
            { label: "Nordic Oak Timber Grain", img: "https://rocatileusa.com/uploads/2024/01/amb-03-BOHEME-WALNUT-web-thumbnail.jpg" },
            { label: "Continuous Living Room Layout", img: "https://rocatileusa.com/uploads/2024/04/Lagom/AMB_LAGOM-NATURAL-26x160-R-thumbnail.jpg" }
        ],
        origin: "Castellón, Spain",
        materials: "Glazed Porcelain • Ultra-HD Micro Texture",
        shadeVariation: "V2 SLIGHT",
        colors: [
            { name: "White Oak", hex: "#e7ded2", sku: "BOH-WHI-835", finish: "Natural Silken", img: "https://rocatileusa.com/uploads/2024/01/amb-03-BOHEME-WALNUT-web-thumbnail.jpg" },
            { name: "Natural", hex: "#cfbfa6", sku: "BOH-NAT-835", finish: "Natural Silken", img: "https://rocatileusa.com/uploads/2024/01/amb-03-BOHEME-WALNUT-web-thumbnail.jpg" },
            { name: "Walnut", hex: "#6c533e", sku: "BOH-WAL-835", finish: "Natural Silken", img: "https://rocatileusa.com/uploads/2024/01/amb-03-BOHEME-WALNUT-web-thumbnail.jpg" }
        ],
        formats: [
            { size: "8\" x 35\"", type: "Architectural Plank", thickness: "9 mm", pcsBox: "6", sqftBox: "14.53 sqft", lbsBox: "58.0 lbs", boxesPallet: "42" }
        ],
        techSpecs: { dcof: "≥ 0.45", waterAbsorption: "≤ 0.1%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2000 N", stainResistance: "Class 5" },
        applications: ["Open Plan Living", "Bedrooms & Suites", "Boutique Commercial", "Underfloor Heating"]
    },
    // 9. BRICKELL (B)
    {
        name: "BRICKELL",
        category: "ARTISAN WALL & DECO",
        subtitle: "Urban Architectural Glazed Brick Tiles",
        salesMessage: "Brings industrial loft character and rich tactile shading into contemporary residences. Ideal for fireplace surrounds, kitchen splashbacks, and wine cellar alcoves.",
        ambientSetting: "Architectural Loft Atrium & Culinary Bar",
        heroImage: "https://rocatileusa.com/uploads/2024/01/amb-12-BRICKELL-BURN-thumbnail.jpg",
        detailImages: [
            { label: "Raked Masonry Texture", img: "https://rocatileusa.com/uploads/2024/01/amb-12-BRICKELL-BURN-thumbnail.jpg" },
            { label: "Bespoke Culinary Splashback", img: "https://rocatileusa.com/uploads/2023/03/amb-20-BARTILE-400x400.jpg.webp" }
        ],
        origin: "Valencia, Spain",
        materials: "Raked Relief Ceramic Wall Tile",
        shadeVariation: "V3 MODERATE",
        colors: [
            { name: "Blanco", hex: "#eae7e1", sku: "BRK-BLA-312", finish: "Raked Matte", img: "https://rocatileusa.com/uploads/2024/01/amb-12-BRICKELL-BURN-thumbnail.jpg" },
            { name: "Gris", hex: "#bab8b3", sku: "BRK-GRI-312", finish: "Raked Matte", img: "https://rocatileusa.com/uploads/2024/01/amb-12-BRICKELL-BURN-thumbnail.jpg" },
            { name: "Burnt", hex: "#8c5643", sku: "BRK-BRN-312", finish: "Raked Matte", img: "https://rocatileusa.com/uploads/2024/01/amb-12-BRICKELL-BURN-thumbnail.jpg" },
            { name: "Antracita", hex: "#3f4044", sku: "BRK-ANT-312", finish: "Raked Matte", img: "https://rocatileusa.com/uploads/2024/01/amb-12-BRICKELL-BURN-thumbnail.jpg" }
        ],
        formats: [
            { size: "3\" x 12\"", type: "Urban Brick Field", thickness: "8.5 mm", pcsBox: "44", sqftBox: "12.64 sqft", lbsBox: "36.8 lbs", boxesPallet: "48" }
        ],
        techSpecs: { dcof: "Wall Grade", waterAbsorption: "≤ 3.0%", frostResistance: "Indoor Wall", chemicalResistance: "Class GA", breakingStrength: "≥ 600 N", stainResistance: "Class 5" },
        applications: ["Fireplace Surrounds", "Bar Fronts", "Kitchen Splashes", "Wine Cellars"]
    },
    // 10. CALACATA GOLD (C)
    {
        name: "CALACATA GOLD",
        category: "MARBLE LOOKS",
        subtitle: "Precious Italian Apuan Marble Interpretation",
        salesMessage: "The pinnacle of Apuan marble luxury. Captures pure crystalline light with warm golden and smoky veins to impart prestige into grand living spaces, master spas, and commercial lobbies.",
        ambientSetting: "Penthouse Master Suite & Spa Sanctuary",
        heroImage: "https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg",
        detailImages: [
            { label: "Vein Continuity & Polish", img: "https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1-400x400.jpg" },
            { label: "Bookmatched Spa Wall", img: "https://rocatileusa.com/uploads/2021/06/amb-01-bianco-venatino-400x400.jpg.webp" }
        ],
        origin: "Castellón, Spain & Sassuolo, Italy",
        materials: "Glazed Color Body Porcelain • Rectified Edge",
        shadeVariation: "V3 MODERATE",
        colors: [
            { name: "Gold Polished", hex: "#f3efe8", sku: "CG-2448-PO", finish: "Polished Mirror", img: "https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1-400x400.jpg" },
            { name: "Gold Satin Matte", hex: "#eae6de", sku: "CG-2448-MT", finish: "Satin Velvet", img: "https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1-400x400.jpg" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format Floor & Wall", thickness: "9 mm", pcsBox: "2", sqftBox: "15.50 sqft", lbsBox: "64.5 lbs", boxesPallet: "32" },
            { size: "24\" x 24\"", type: "Standard Field Tile", thickness: "9 mm", pcsBox: "3", sqftBox: "11.63 sqft", lbsBox: "48.2 lbs", boxesPallet: "40" },
            { size: "12\" x 24\"", type: "Standard Field Tile", thickness: "9 mm", pcsBox: "8", sqftBox: "19.38 sqft", lbsBox: "72.0 lbs", boxesPallet: "32" },
            { size: "3\" x 12\"", type: "Subway Wall Tile", thickness: "8.5 mm", pcsBox: "44", sqftBox: "12.64 sqft", lbsBox: "38.0 lbs", boxesPallet: "48" }
        ],
        techSpecs: { dcof: "≥ 0.42 (Matte)", waterAbsorption: "≤ 0.1%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2000 N", stainResistance: "Class 5" },
        applications: ["Residential Floor", "Commercial Floor", "Interior Wall", "Shower & Wet Areas", "Fireplaces"]
    },
    // 11. HAVANA (H)
    {
        name: "HAVANA",
        category: "ARTISAN WALL & DECO",
        subtitle: "Retro Cementine & Geometric Pattern Deco",
        salesMessage: "Colonial Caribbean heritage and European geometric cementine artistry. Introduces captivating graphic rhythm into sunrooms, boutique cafes, and foyer entryways.",
        ambientSetting: "Colonial Courtyard & Bistro Terrace",
        heroImage: "https://rocatileusa.com/uploads/2021/07/CASABLANCA-SPICE-ROOMSCENE-400x400.jpg",
        detailImages: [
            { label: "Geometric Cementine Pattern", img: "https://rocatileusa.com/uploads/2021/07/CASABLANCA-SPICE-ROOMSCENE-400x400.jpg" },
            { label: "Matte Enamel Tile Detail", img: "https://rocatileusa.com/uploads/2021/07/CC-MOSAICS-LANTERN-1-1-400x400.jpg" }
        ],
        origin: "Valencia, Spain",
        materials: "Glazed Porcelain Deco • High Traffic Enamel",
        shadeVariation: "V3 MODERATE",
        colors: [
            { name: "Retro Mix", hex: "#dfd6c5", sku: "HAV-MIX-88", finish: "Cementine Matte", img: "https://rocatileusa.com/uploads/2021/07/CASABLANCA-SPICE-ROOMSCENE-400x400.jpg" },
            { name: "Spice Terra", hex: "#c27453", sku: "HAV-SPI-88", finish: "Cementine Matte", img: "https://rocatileusa.com/uploads/2021/07/CASABLANCA-SPICE-ROOMSCENE-400x400.jpg" }
        ],
        formats: [
            { size: "8\" x 8\"", type: "Artisan Square Field", thickness: "8.5 mm", pcsBox: "25", sqftBox: "11.10 sqft", lbsBox: "38.5 lbs", boxesPallet: "60" }
        ],
        techSpecs: { dcof: "≥ 0.42", waterAbsorption: "≤ 0.5%", frostResistance: "Immune", chemicalResistance: "Class GA", breakingStrength: "≥ 1200 N", stainResistance: "Class 5" },
        applications: ["Decorative Floors", "Kitchen Floors", "Commercial Cafe Zones", "Powder Rooms"]
    },
    // 12. JEWELS (J)
    {
        name: "JEWELS",
        category: "MARBLE LOOKS",
        subtitle: "Dramatic Onyx & Exotic Dark Marbles",
        salesMessage: "Exotic, high-contrast dark marble and onyx veining for theatrical interior statements. Creates unforgettable powder rooms, executive cocktail lounges, and fireplace surrounds.",
        ambientSetting: "Executive Cocktail Lounge & Master Suite",
        heroImage: "https://rocatileusa.com/uploads/2023/04/amb-15-MAURICE-BLACK-24x48-1-400x400.jpg",
        detailImages: [
            { label: "Maurice Black Mirror Polish", img: "https://rocatileusa.com/uploads/2023/04/amb-15-MAURICE-BLACK-24x48-1-400x400.jpg" },
            { label: "Bookmatched Onyx Inset", img: "https://rocatileusa.com/uploads/2021/07/ZiCGIJWp-1-400x400.jpeg.webp" }
        ],
        origin: "Castellón & Sassuolo",
        materials: "Full Body Porcelain • Rectified Mirror Polish",
        shadeVariation: "V4 SUBSTANTIAL",
        colors: [
            { name: "Maurice Black", hex: "#1e1e20", sku: "JWL-MAU-2448", finish: "Mirror Polished", img: "https://rocatileusa.com/uploads/2023/04/amb-15-MAURICE-BLACK-24x48-1-400x400.jpg" },
            { name: "Ray Onyx", hex: "#3b3935", sku: "JWL-ONY-2448", finish: "Silk Touch Matte", img: "https://rocatileusa.com/uploads/2023/04/amb-15-MAURICE-BLACK-24x48-1-400x400.jpg" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format Luxury", thickness: "9 mm", pcsBox: "2", sqftBox: "15.50 sqft", lbsBox: "64.5 lbs", boxesPallet: "32" },
            { size: "48\" x 48\"", type: "Grand Square Format", thickness: "9 mm", pcsBox: "2", sqftBox: "31.00 sqft", lbsBox: "116 lbs", boxesPallet: "20" }
        ],
        techSpecs: { dcof: "≥ 0.42 (Matte)", waterAbsorption: "≤ 0.05%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2400 N", stainResistance: "Class 5" },
        applications: ["Feature Walls", "Luxury Bathrooms", "Boutique Hospitality", "Fireplace Accents"]
    },
    // 13. JUNE (J)
    {
        name: "JUNE",
        category: "CONTEMPORARY CONCRETE",
        subtitle: "Subtle Architectural Micro-Terrazzo & Cement",
        salesMessage: "Minimalist concrete with delicate micro-aggregate mineral flecks. Offers understated architectural depth across wide-format floor plans and modern commercial envelopes.",
        ambientSetting: "Minimalist Gallery Atrium & Living Suite",
        heroImage: "https://rocatileusa.com/uploads/2025/June/thumbnail-AMBIENTE_HD_Suite-June-Grafito-30x90,2-R_Block-Flower-Acero-20x20.png",
        detailImages: [
            { label: "Micro-Terrazzo Mineral Flecks", img: "https://rocatileusa.com/uploads/2025/June/thumbnail-AMBIENTE_HD_Suite-June-Grafito-30x90,2-R_Block-Flower-Acero-20x20.png" },
            { label: "Suite 3D Wall Relief", img: "https://rocatileusa.com/uploads/2021/07/block-1-400x400.jpg.webp" }
        ],
        origin: "Castellón, Spain",
        materials: "Color Body Porcelain • Rectified Edge",
        shadeVariation: "V2 SLIGHT",
        colors: [
            { name: "Blanco", hex: "#eceae5", sku: "JUN-BLA-2448", finish: "Velvet Matte", img: "https://rocatileusa.com/uploads/2025/June/thumbnail-AMBIENTE_HD_Suite-June-Grafito-30x90,2-R_Block-Flower-Acero-20x20.png" },
            { name: "Acero", hex: "#b7b6b1", sku: "JUN-ACE-2448", finish: "Velvet Matte", img: "https://rocatileusa.com/uploads/2025/June/thumbnail-AMBIENTE_HD_Suite-June-Grafito-30x90,2-R_Block-Flower-Acero-20x20.png" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format Field", thickness: "9 mm", pcsBox: "2", sqftBox: "15.50 sqft", lbsBox: "64.5 lbs", boxesPallet: "32" },
            { size: "24\" x 24\"", type: "Standard Field Tile", thickness: "9 mm", pcsBox: "3", sqftBox: "11.63 sqft", lbsBox: "48.2 lbs", boxesPallet: "40" }
        ],
        techSpecs: { dcof: "≥ 0.45", waterAbsorption: "≤ 0.1%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2100 N", stainResistance: "Class 5" },
        applications: ["Commercial Plazas", "Residential Living", "Modern Bathrooms", "Kitchens"]
    },
    // 14. LAGOM (L)
    {
        name: "LAGOM",
        category: "WOOD PORCELAIN",
        subtitle: "Extra-Long 63\" Scandinavian Timber Planks",
        salesMessage: "Grand 10\" x 63\" architectural timber planks capturing the Swedish philosophy of balanced living. Creates serene continuous grain flow across expansive living areas.",
        ambientSetting: "Nordic Living Pavilion & Master Bedroom",
        heroImage: "https://rocatileusa.com/uploads/2024/04/Lagom/AMB_LAGOM-NATURAL-26x160-R-thumbnail.jpg",
        detailImages: [
            { label: "Grand 63\" Timber Scale", img: "https://rocatileusa.com/uploads/2024/04/Lagom/AMB_LAGOM-NATURAL-26x160-R-thumbnail.jpg" },
            { label: "Silken Wood Relief", img: "https://rocatileusa.com/uploads/2023/04/amb-17-ESSENCE-MAPLE-400x400.jpg" }
        ],
        origin: "Castellón, Spain",
        materials: "Glazed Porcelain • Ultra-HD Print",
        shadeVariation: "V2 SLIGHT",
        colors: [
            { name: "Natural", hex: "#cfbe9f", sku: "LAG-NAT-1063", finish: "Silken Natural", img: "https://rocatileusa.com/uploads/2024/04/Lagom/AMB_LAGOM-NATURAL-26x160-R-thumbnail.jpg" },
            { name: "Roble", hex: "#9b7952", sku: "LAG-ROB-1063", finish: "Silken Natural", img: "https://rocatileusa.com/uploads/2024/04/Lagom/AMB_LAGOM-NATURAL-26x160-R-thumbnail.jpg" }
        ],
        formats: [
            { size: "10\" x 63\"", type: "Grand Architectural Plank", thickness: "9.5 mm", pcsBox: "4", sqftBox: "17.44 sqft", lbsBox: "68.0 lbs", boxesPallet: "36" },
            { size: "8\" x 48\"", type: "Standard Architectural Plank", thickness: "9.5 mm", pcsBox: "7", sqftBox: "20.13 sqft", lbsBox: "74.2 lbs", boxesPallet: "36" }
        ],
        techSpecs: { dcof: "≥ 0.45", waterAbsorption: "≤ 0.1%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2200 N", stainResistance: "Class 5" },
        applications: ["Continuous Living Floors", "Master Suites", "Commercial Boutiques", "Heated Floors"]
    },
    // 15. LASSA (L)
    {
        name: "LASSA",
        category: "MARBLE LOOKS",
        subtitle: "Linear Crystalline Greek White Marble",
        salesMessage: "Pristine Greek Thassos marble character with subtle linear grey crystalline bands. Imparts serene light and neoclassical sophistication into spa bathrooms and modern villas.",
        ambientSetting: "Light-Filled Master Spa & Walk-In Wet Room",
        heroImage: "https://rocatileusa.com/uploads/2021/09/amb-03-MARBLE-LASS-A-400x400.jpg.webp",
        detailImages: [
            { label: "Linear Crystalline Strata", img: "https://rocatileusa.com/uploads/2021/09/amb-03-MARBLE-LASS-A-400x400.jpg.webp" },
            { label: "Mirror Polish Spa Wall", img: "https://rocatileusa.com/uploads/2021/07/PLAN-WHITE-4-400x400.jpg.webp" }
        ],
        origin: "Castellón & Sassuolo",
        materials: "Color Body Porcelain • Rectified Edge",
        shadeVariation: "V2 SLIGHT",
        colors: [
            { name: "Lassa Polished", hex: "#f9f8f4", sku: "LAS-2448-PO", finish: "Mirror Polished", img: "https://rocatileusa.com/uploads/2021/09/amb-03-MARBLE-LASS-A-400x400.jpg.webp" },
            { name: "Lassa Matte", hex: "#eeebe2", sku: "LAS-2448-MT", finish: "Velvet Satin", img: "https://rocatileusa.com/uploads/2021/09/amb-03-MARBLE-LASS-A-400x400.jpg.webp" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", thickness: "9 mm", pcsBox: "2", sqftBox: "15.50 sqft", lbsBox: "64.5 lbs", boxesPallet: "32" },
            { size: "24\" x 24\"", type: "Standard Field", thickness: "9 mm", pcsBox: "3", sqftBox: "11.63 sqft", lbsBox: "48.2 lbs", boxesPallet: "40" }
        ],
        techSpecs: { dcof: "≥ 0.42 (Matte)", waterAbsorption: "≤ 0.05%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2000 N", stainResistance: "Class 5" },
        applications: ["Luxury Master Baths", "Living Suites", "Commercial Foyers", "Vanity Walls"]
    },
    // 16. NOLITA (N)
    {
        name: "NOLITA",
        category: "CONTEMPORARY CONCRETE",
        subtitle: "Manhattan Industrial Concrete & Plaster",
        salesMessage: "Raw urban plaster character inspired by New York's historic industrial districts. Offers tactile warmth, soft mottling, and commercial durability.",
        ambientSetting: "Open Concept Urban Loft & Culinary Island",
        heroImage: "https://rocatileusa.com/uploads/2021/06/NOLITA-400x400.jpg",
        detailImages: [
            { label: "Urban Plaster Trowel Relief", img: "https://rocatileusa.com/uploads/2021/06/NOLITA-400x400.jpg" },
            { label: "Continuous Loft Floor", img: "https://rocatileusa.com/uploads/2021/07/ROCA_Downtown-living-min-400x400.jpg" }
        ],
        origin: "Castellón, Spain",
        materials: "Glazed Porcelain • Rectified Edge",
        shadeVariation: "V2 SLIGHT",
        colors: [
            { name: "White", hex: "#eae8e2", sku: "NOL-WHI-2448", finish: "Plaster Matte", img: "https://rocatileusa.com/uploads/2021/06/NOLITA-400x400.jpg" },
            { name: "Gray", hex: "#b2b1ac", sku: "NOL-GRA-2448", finish: "Plaster Matte", img: "https://rocatileusa.com/uploads/2021/06/NOLITA-400x400.jpg" },
            { name: "Anthracite", hex: "#464543", sku: "NOL-ANT-2448", finish: "Plaster Matte", img: "https://rocatileusa.com/uploads/2021/06/NOLITA-400x400.jpg" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", thickness: "9 mm", pcsBox: "2", sqftBox: "15.50 sqft", lbsBox: "64.5 lbs", boxesPallet: "32" },
            { size: "12\" x 24\"", type: "Standard Field", thickness: "9 mm", pcsBox: "8", sqftBox: "19.38 sqft", lbsBox: "72.0 lbs", boxesPallet: "32" }
        ],
        techSpecs: { dcof: "≥ 0.45", waterAbsorption: "≤ 0.1%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2000 N", stainResistance: "Class 5" },
        applications: ["Lofts & Residences", "Commercial Dining", "Boutique Retail", "Feature Kitchens"]
    },
    // 17. PAVERS 20MM (P)
    {
        name: "PAVERS 20MM",
        category: "XL SLABS & 20MM PAVERS",
        subtitle: "Monolithic Exterior Porcelain Paver Systems",
        salesMessage: "Extra-thick 20mm structural porcelain engineered for dry-lay on grass, gravel, and elevated rooftop pedestals. Immune to salt, chlorine, frost, and vehicular weights.",
        ambientSetting: "Luxury Infinity Pool Deck & Rooftop Terrace",
        heroImage: "https://rocatileusa.com/uploads/2023/01/amb-14-EVOLVE-60x60-1-400x400.jpg.webp",
        detailImages: [
            { label: "Grip ABS R11 Traction", img: "https://rocatileusa.com/uploads/2023/01/amb-14-EVOLVE-60x60-1-400x400.jpg.webp" },
            { label: "Dry-Lay Pedestal System", img: "https://rocatileusa.com/uploads/2023/04/amb-19-ZEN-STONE-SILVER-400x400.jpg.webp" }
        ],
        origin: "Castellón, Spain",
        materials: "20mm Monolithic Heavy-Duty Porcelain",
        shadeVariation: "V3 MODERATE",
        colors: [
            { name: "Evolve Gray", hex: "#7a7a77", sku: "PAV-EVO-2424", finish: "Grip ABS R11", img: "https://rocatileusa.com/uploads/2023/01/amb-14-EVOLVE-60x60-1-400x400.jpg.webp" },
            { name: "Cortona Beige", hex: "#cfc1ad", sku: "PAV-COR-2424", finish: "Grip ABS R11", img: "https://rocatileusa.com/uploads/2023/01/amb-14-EVOLVE-60x60-1-400x400.jpg.webp" }
        ],
        formats: [
            { size: "24\" x 24\" x 20mm", type: "Square Outdoor Paver", thickness: "20 mm (0.78\")", pcsBox: "2", sqftBox: "7.75 sqft", lbsBox: "72.0 lbs", boxesPallet: "30" },
            { size: "24\" x 36\" x 20mm", type: "Rectangle Outdoor Paver", thickness: "20 mm (0.78\")", pcsBox: "2", sqftBox: "11.63 sqft", lbsBox: "108 lbs", boxesPallet: "20" }
        ],
        techSpecs: { dcof: "≥ 0.65 (Wet High Grip)", waterAbsorption: "≤ 0.05%", frostResistance: "Immune (-50°C to +80°C)", chemicalResistance: "Class A", breakingStrength: "≥ 10,000 N", stainResistance: "Class 5" },
        applications: ["Pool Decks", "Pedestal Rooftops", "Driveways & Patios", "Commercial Plazas"]
    },
    // 18. PRO (P)
    {
        name: "PRO",
        category: "CONTEMPORARY CONCRETE",
        subtitle: "Heavy-Duty Technical Commercial Porcelain",
        salesMessage: "High-performance technical color-body porcelain engineered for extreme commercial foot traffic, airport concourses, and minimalist residential flooring.",
        ambientSetting: "Architectural Commercial Concourse & Gallery",
        heroImage: "https://rocatileusa.com/uploads/2021/06/Pro-400x400.png.webp",
        detailImages: [
            { label: "Technical Full Mass Body", img: "https://rocatileusa.com/uploads/2021/06/Pro-400x400.png.webp" },
            { label: "High-Traffic Grid Installation", img: "https://rocatileusa.com/uploads/2021/07/pro-max-400x400.jpg" }
        ],
        origin: "Castellón, Spain",
        materials: "Full Mass Technical Porcelain • Through-Body",
        shadeVariation: "V1 UNIFORM",
        colors: [
            { name: "Off White", hex: "#ecebe6", sku: "PRO-WHI-2448", finish: "Technical Matte", img: "https://rocatileusa.com/uploads/2021/06/Pro-400x400.png.webp" },
            { name: "Light Gray", hex: "#c7c6c1", sku: "PRO-LGR-2448", finish: "Technical Matte", img: "https://rocatileusa.com/uploads/2021/06/Pro-400x400.png.webp" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", thickness: "9.5 mm", pcsBox: "2", sqftBox: "15.50 sqft", lbsBox: "64.5 lbs", boxesPallet: "32" },
            { size: "24\" x 24\"", type: "Standard Field", thickness: "9.5 mm", pcsBox: "3", sqftBox: "11.63 sqft", lbsBox: "48.2 lbs", boxesPallet: "40" }
        ],
        techSpecs: { dcof: "≥ 0.50", waterAbsorption: "≤ 0.05%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2500 N", stainResistance: "Class 5" },
        applications: ["High-Traffic Commercial", "Corporate Lobbies", "Modern Homes", "Airports & Rail"]
    },
    // 19. XL SLABS (X)
    {
        name: "XL SLABS",
        category: "XL SLABS & 20MM PAVERS",
        subtitle: "Monumental Sintered Continuous Porcelain Surfaces",
        salesMessage: "Monumental continuous surfaces up to 63\" x 126\" that eliminate grout lines entirely across shower walls, kitchen waterfall islands, and architectural feature elements.",
        ambientSetting: "Grand Architectural Villa & Monumental Kitchen Island",
        heroImage: "https://rocatileusa.com/uploads/xlslabs.jpg",
        detailImages: [
            { label: "Bookmatched Slab Island", img: "https://rocatileusa.com/uploads/2024/02/amb-06-BLOCK+-Lassa+-Abbey-Vison-web-thumbnail.jpg" },
            { label: "Monolithic Shower Envelope", img: "https://rocatileusa.com/uploads/2021/09/amb-03-MARBLE-LASS-A-400x400.jpg.webp" }
        ],
        origin: "Castellón, Spain & Sassuolo, Italy",
        materials: "Continuous Sintered Compact Porcelain",
        shadeVariation: "V3 MODERATE",
        colors: [
            { name: "Carrara Statuario", hex: "#f5f3ef", sku: "SLAB-CAR-63126", finish: "Polished Mirror", img: "https://rocatileusa.com/uploads/xlslabs.jpg" },
            { name: "Sahara Noir", hex: "#222123", sku: "SLAB-SAH-63126", finish: "Silk Touch Matte", img: "https://rocatileusa.com/uploads/xlslabs.jpg" },
            { name: "Calacata Oro", hex: "#faf6ed", sku: "SLAB-CAL-63126", finish: "Polished Mirror", img: "https://rocatileusa.com/uploads/xlslabs.jpg" }
        ],
        formats: [
            { size: "63\" x 126\"", type: "Monumental Grand Slab", thickness: "6 mm & 12 mm", pcsBox: "1 Slab", sqftBox: "55.12 sqft", lbsBox: "165 lbs", boxesPallet: "A-Frame Crate" },
            { size: "48\" x 110\"", type: "Grand Slab Wall Height", thickness: "6 mm", pcsBox: "1 Slab", sqftBox: "36.16 sqft", lbsBox: "110 lbs", boxesPallet: "A-Frame Crate" },
            { size: "48\" x 48\"", type: "Large Format Floor/Wall", thickness: "9 mm", pcsBox: "2", sqftBox: "31.00 sqft", lbsBox: "118 lbs", boxesPallet: "20" }
        ],
        techSpecs: { dcof: "≥ 0.42 (Matte)", waterAbsorption: "≤ 0.05%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 3500 N", stainResistance: "Class 5" },
        applications: ["Continuous Wall Slabs", "Kitchen Waterfall Islands", "Vanity Envelopes", "Fireplace Accents"]
    },
    // 20. ZELLIGE (Z)
    {
        name: "ZELLIGE",
        category: "ARTISAN WALL & DECO",
        subtitle: "Handcrafted Vitreous Ceramic Wall Tiles",
        salesMessage: "Authentic undulating relief and rich vitreous glazes that reflect daylight with organic warmth. Adds unmistakable soul to designer backsplashes, wet bars, and bespoke shower sanctuaries.",
        ambientSetting: "Boutique Hotel Cocktail Lounge & Culinary Suite",
        heroImage: "https://rocatileusa.com/uploads/2021/10/amb-01-ZELLIGE-LIGHT-GRAY.jpg.webp",
        detailImages: [
            { label: "Undulating Surface Glaze", img: "https://rocatileusa.com/uploads/2021/10/amb-01-ZELLIGE-LIGHT-GRAY-400x400.jpg.webp" },
            { label: "Vertical Stack Installation", img: "https://rocatileusa.com/uploads/2023/01/amb-05-CC-COSMOS-3X12-400x400.jpg.webp" }
        ],
        origin: "Valencia, Spain",
        materials: "Artisan White Body Ceramic Wall Tile",
        shadeVariation: "V4 SUBSTANTIAL",
        colors: [
            { name: "White Glaze", hex: "#f9f8f4", sku: "ZEL-WHI-216", finish: "Vitreous Gloss", img: "https://rocatileusa.com/uploads/2021/10/amb-01-ZELLIGE-LIGHT-GRAY-400x400.jpg.webp" },
            { name: "Tender Gray", hex: "#c9cacf", sku: "ZEL-TGR-216", finish: "Vitreous Gloss", img: "https://rocatileusa.com/uploads/2021/10/amb-01-ZELLIGE-LIGHT-GRAY-400x400.jpg.webp" },
            { name: "Emerald Green", hex: "#1d4438", sku: "ZEL-EMR-216", finish: "Lustre Gloss", img: "https://rocatileusa.com/uploads/2021/10/amb-01-ZELLIGE-LIGHT-GRAY-400x400.jpg.webp" }
        ],
        formats: [
            { size: "2\" x 16\"", type: "Artisan Subway Plank", thickness: "8 mm", pcsBox: "34", sqftBox: "10.76 sqft", lbsBox: "26.4 lbs", boxesPallet: "64" },
            { size: "3/4\" x 16\"", type: "Quarter Round Liner", thickness: "8 mm", pcsBox: "20", sqftBox: "5.40 sqft", lbsBox: "12.0 lbs", boxesPallet: "80" }
        ],
        techSpecs: { dcof: "Wall Only", waterAbsorption: "≤ 3.0%", frostResistance: "Indoor Wall", chemicalResistance: "Class GA", breakingStrength: "≥ 600 N", stainResistance: "Class 5" },
        applications: ["Kitchen Backsplashes", "Shower Enclosures", "Hospitality Accent Walls", "Powder Rooms"]
    },
    // 21. ZEN (Z)
    {
        name: "ZEN",
        category: "NATURAL STONE",
        subtitle: "Calming Minimalist Quartzite & Basalt",
        salesMessage: "Organic split-face stone textures and serene earthy tones inspired by Japanese rock gardens. Perfect for meditation pavilions, master shower feature walls, and spa baths.",
        ambientSetting: "Minimalist Zen Bathroom & Freestanding Tub Nook",
        heroImage: "https://rocatileusa.com/uploads/2021/07/zen-1-400x400.jpg.webp",
        detailImages: [
            { label: "Zen Silver Split-Face", img: "https://rocatileusa.com/uploads/2023/04/amb-19-ZEN-STONE-SILVER-400x400.jpg.webp" },
            { label: "Organic Stone Texture", img: "https://rocatileusa.com/uploads/2021/07/zen-1-400x400.jpg.webp" }
        ],
        origin: "Castellón, Spain",
        materials: "Color Body Porcelain • Micro-Relief",
        shadeVariation: "V3 MODERATE",
        colors: [
            { name: "Zen White", hex: "#f3f0e8", sku: "ZEN-WHI-2448", finish: "Split-Face", img: "https://rocatileusa.com/uploads/2021/07/zen-1-400x400.jpg.webp" },
            { name: "Zen Silver", hex: "#bab8b2", sku: "ZEN-SIL-2448", finish: "Honed Velvet", img: "https://rocatileusa.com/uploads/2023/04/amb-19-ZEN-STONE-SILVER-400x400.jpg.webp" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", thickness: "9 mm", pcsBox: "2", sqftBox: "15.50 sqft", lbsBox: "64.5 lbs", boxesPallet: "32" },
            { size: "12\" x 24\"", type: "Standard Field", thickness: "9 mm", pcsBox: "8", sqftBox: "19.38 sqft", lbsBox: "72.0 lbs", boxesPallet: "32" }
        ],
        techSpecs: { dcof: "≥ 0.45", waterAbsorption: "≤ 0.05%", frostResistance: "Immune", chemicalResistance: "Class A", breakingStrength: "≥ 2200 N", stainResistance: "Class 5" },
        applications: ["Spa En-Suites", "Outdoor Showers", "Commercial Wellness Centers", "Feature Walls"]
    }
];

function generateHtml() {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Castile Tile Book 2026 - Architectural Specifier Catalog</title>
<style>
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700;800&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap');

    @page {
        size: A4 landscape;
        margin: 0;
    }

    * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
    }

    body {
        font-family: 'Inter', sans-serif;
        color: #1a1a1a;
        background: #ffffff;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
    }

    .page {
        width: 297mm;
        height: 210mm;
        page-break-after: always;
        position: relative;
        overflow: hidden;
        background: #ffffff;
    }

    /* COVER PAGE */
    .cover-page {
        background: #0a0a0a;
        color: #ffffff;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        padding: 22mm 24mm 18mm 24mm;
        position: relative;
    }

    .cover-bg-image {
        position: absolute;
        top: 0;
        right: 0;
        width: 62%;
        height: 100%;
        object-fit: cover;
        opacity: 0.5;
        filter: contrast(1.15) brightness(0.85);
    }

    .cover-gradient-overlay {
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, #0a0a0a 0%, #0a0a0a 45%, rgba(10,10,10,0.85) 62%, rgba(10,10,10,0.2) 100%);
    }

    .cover-content {
        position: relative;
        z-index: 10;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        max-width: 145mm;
    }

    .cover-brand-title {
        font-family: 'Cinzel', serif;
        font-size: 28pt;
        letter-spacing: 0.25em;
        font-weight: 700;
        color: #ffffff;
    }

    .cover-badge {
        display: inline-block;
        background: #d4af37;
        color: #000000;
        font-size: 7.5pt;
        font-weight: 800;
        letter-spacing: 0.25em;
        padding: 4px 10px;
        text-transform: uppercase;
        margin-top: 6px;
    }

    .cover-main-title h1 {
        font-family: 'Cinzel', serif;
        font-size: 40pt;
        font-weight: 700;
        line-height: 1.05;
        letter-spacing: 0.05em;
        color: #ffffff;
        margin-bottom: 7mm;
    }

    .cover-main-title h1 span {
        color: #d4af37;
        font-weight: 400;
        display: block;
        font-size: 26pt;
        letter-spacing: 0.1em;
    }

    .cover-subtitle {
        font-size: 10pt;
        color: #cccccc;
        line-height: 1.6;
        font-weight: 300;
        border-left: 2px solid #d4af37;
        padding-left: 12px;
    }

    .cover-footer {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        border-top: 1px solid rgba(255,255,255,0.2);
        padding-top: 5mm;
    }

    .cover-footer-text {
        font-size: 8pt;
        color: #999999;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        line-height: 1.5;
    }

    .cover-edition {
        font-family: 'Cinzel', serif;
        font-size: 14pt;
        color: #d4af37;
        letter-spacing: 0.2em;
    }

    /* TABLE OF CONTENTS PAGE (A to Z Index) */
    .toc-page {
        padding: 14mm 20mm 12mm 20mm;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background: #faf9f6;
    }

    .toc-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        border-bottom: 2px solid #1a1a1a;
        padding-bottom: 3.5mm;
        margin-bottom: 5mm;
    }

    .toc-title {
        font-family: 'Cinzel', serif;
        font-size: 20pt;
        font-weight: 700;
        letter-spacing: 0.1em;
    }

    .toc-subtitle {
        font-size: 8pt;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: #666;
    }

    .toc-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 3.5mm 8mm;
        flex-grow: 1;
    }

    .toc-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 2.5mm 0;
        border-bottom: 1px dotted #bbb;
    }

    .toc-item-left {
        display: flex;
        flex-direction: column;
    }

    .toc-item-name {
        font-family: 'Cinzel', serif;
        font-size: 9.5pt;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: #111;
    }

    .toc-item-cat {
        font-size: 6.5pt;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.15em;
        color: #c09028;
    }

    .toc-item-page {
        font-size: 9.5pt;
        font-weight: 700;
        font-family: 'JetBrains Mono', monospace;
        color: #333;
    }

    .page-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-top: 1px solid #e0e0e0;
        padding-top: 2.5mm;
        font-size: 7pt;
        color: #888;
        letter-spacing: 0.15em;
        text-transform: uppercase;
    }

    /* SPREAD LAYOUT (FULL-BLEED 2-COLUMN BALANCED) */
    .spread-page {
        display: grid;
        grid-template-columns: 135mm 162mm;
        height: 100%;
        background: #ffffff;
    }

    .spread-left-gallery {
        display: flex;
        flex-direction: column;
        height: 100%;
        background: #111111;
        border-right: 1px solid #e0e0e0;
    }

    .spread-hero-main {
        position: relative;
        height: 140mm;
        overflow: hidden;
        background: #181818;
    }

    .spread-hero-img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .spread-hero-gradient {
        position: absolute;
        inset: 0;
        background: linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.85) 100%);
    }

    .spread-hero-top {
        position: absolute;
        top: 6mm;
        left: 6mm;
        right: 6mm;
        z-index: 10;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
    }

    .spread-hero-badge {
        background: rgba(0,0,0,0.8);
        color: #ffffff;
        border: 1px solid rgba(255,255,255,0.3);
        font-size: 7pt;
        font-weight: 700;
        letter-spacing: 0.25em;
        text-transform: uppercase;
        padding: 4px 9px;
        backdrop-filter: blur(4px);
    }

    .spread-hero-shade {
        background: #d4af37;
        color: #000;
        font-size: 7pt;
        font-weight: 800;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        padding: 4px 9px;
    }

    .spread-hero-bottom {
        position: absolute;
        bottom: 6mm;
        left: 6mm;
        right: 6mm;
        z-index: 10;
        color: #ffffff;
    }

    .spread-hero-setting-label {
        font-size: 7pt;
        color: #d4af37;
        text-transform: uppercase;
        letter-spacing: 0.2em;
        font-weight: 700;
        margin-bottom: 2px;
    }

    .spread-hero-setting {
        font-family: 'Cinzel', serif;
        font-size: 12pt;
        font-weight: 600;
        color: #ffffff;
        text-shadow: 0 1px 4px rgba(0,0,0,0.9);
    }

    .spread-insets-row {
        height: 70mm;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1.5mm;
        background: #000000;
        padding: 1.5mm;
    }

    .inset-box {
        position: relative;
        overflow: hidden;
        height: 100%;
        background: #222;
    }

    .inset-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .inset-label {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: rgba(0,0,0,0.85);
        color: #ffffff;
        font-size: 6pt;
        font-weight: 700;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        padding: 3px 6px;
        border-top: 1px solid rgba(255,255,255,0.15);
    }

    /* RIGHT SPEC SPREAD */
    .spread-spec {
        padding: 8mm 12mm 6mm 12mm;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 100%;
        background: #ffffff;
    }

    .spec-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        border-bottom: 2px solid #1a1a1a;
        padding-bottom: 2.5mm;
    }

    .spec-title-group h2 {
        font-family: 'Cinzel', serif;
        font-size: 20pt;
        font-weight: 700;
        letter-spacing: 0.05em;
        color: #111111;
        line-height: 1;
        margin-bottom: 1.5mm;
    }

    .spec-title-group p {
        font-size: 8pt;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.15em;
        color: #b8860b;
    }

    .spec-origin-group {
        text-align: right;
    }

    .spec-origin-group .origin {
        font-size: 7.5pt;
        font-weight: 700;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: #222;
    }

    .spec-origin-group .material {
        font-size: 7pt;
        color: #666;
        text-transform: uppercase;
        letter-spacing: 0.1em;
    }

    .spec-sales-pitch {
        background: #fdfbf7;
        border-left: 3px solid #d4af37;
        padding: 3mm 5mm;
        margin: 2mm 0;
    }

    .spec-sales-pitch p {
        font-size: 8pt;
        font-weight: 400;
        line-height: 1.5;
        color: #2b2b2b;
        font-style: italic;
    }

    .spec-section-title {
        font-size: 7pt;
        font-weight: 800;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: #111111;
        margin-bottom: 2mm;
        display: flex;
        align-items: center;
        gap: 6px;
    }

    .spec-section-title::after {
        content: '';
        flex-grow: 1;
        height: 1px;
        background: #e5e5e5;
    }

    .swatches-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(32mm, 1fr));
        gap: 3mm;
        margin-bottom: 2.5mm;
    }

    .swatch-card {
        display: flex;
        align-items: center;
        gap: 3mm;
        background: #faf9f6;
        border: 1px solid #e2ded8;
        padding: 2mm 3.5mm;
    }

    .swatch-chip {
        width: 8mm;
        height: 8mm;
        border: 1px solid rgba(0,0,0,0.2);
        flex-shrink: 0;
    }

    .swatch-info {
        display: flex;
        flex-direction: column;
    }

    .swatch-name {
        font-size: 7.5pt;
        font-weight: 700;
        text-transform: uppercase;
        color: #111;
        letter-spacing: 0.05em;
    }

    .swatch-finish {
        font-size: 6.5pt;
        color: #b8860b;
        font-weight: 600;
        text-transform: uppercase;
    }

    .swatch-sku {
        font-size: 6pt;
        font-family: 'JetBrains Mono', monospace;
        color: #888;
    }

    .format-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 2.5mm;
    }

    .format-table th {
        background: #f0eee9;
        font-size: 6.5pt;
        font-weight: 700;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: #333;
        padding: 2.2mm 2.5mm;
        text-align: left;
        border: 1px solid #dfdbd3;
    }

    .format-table td {
        font-size: 7.5pt;
        padding: 2.2mm 2.5mm;
        border: 1px solid #eae6de;
        color: #222;
    }

    .format-table tr:nth-child(even) td {
        background: #faf9f6;
    }

    .format-table .size-cell {
        font-family: 'JetBrains Mono', monospace;
        font-weight: 700;
        color: #000;
        font-size: 8pt;
    }

    .format-table .type-cell {
        font-size: 6.5pt;
        text-transform: uppercase;
        color: #555;
        font-weight: 500;
    }

    .tech-grid {
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 1.5mm;
        background: #111111;
        color: #ffffff;
        padding: 2.5mm 3.5mm;
        margin-bottom: 2.5mm;
    }

    .tech-item {
        text-align: center;
        border-right: 1px solid rgba(255,255,255,0.15);
        padding-right: 1mm;
    }

    .tech-item:last-child {
        border-right: none;
    }

    .tech-label {
        font-size: 5.5pt;
        font-weight: 700;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: #d4af37;
        display: block;
        margin-bottom: 0.8mm;
    }

    .tech-value {
        font-size: 7pt;
        font-weight: 600;
        font-family: 'Inter', sans-serif;
    }

    .app-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 2mm;
        align-items: center;
        margin-bottom: 2mm;
    }

    .app-pill {
        font-size: 6pt;
        font-weight: 700;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        background: #f4f3ef;
        color: #333;
        border: 1px solid #dedad2;
        padding: 1.2mm 3mm;
    }

    .spec-notes-box {
        background: #fbfaf8;
        border: 1px solid #eae7e1;
        padding: 2mm 3.5mm;
        font-size: 6.5pt;
        color: #666;
        line-height: 1.4;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .spread-spec-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-top: 1px solid #e0e0e0;
        padding-top: 2.5mm;
        font-size: 7pt;
        color: #888;
        letter-spacing: 0.15em;
        text-transform: uppercase;
    }

    .spread-spec-footer .page-num {
        font-weight: 700;
        color: #111;
        font-size: 8pt;
        font-family: 'JetBrains Mono', monospace;
    }

</style>
</head>
<body>

    <!-- COVER PAGE -->
    <div class="page cover-page">
        <img src="https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg" alt="Cover Texture" class="cover-bg-image" />
        <div class="cover-gradient-overlay"></div>

        <div class="cover-content">
            <div class="cover-top-brand">
                <div>
                    <div class="cover-brand-title">CASTILE</div>
                    <div class="cover-badge">ARCHITECTURAL SURFACES</div>
                </div>
            </div>

            <div class="cover-main-title">
                <h1>
                    TILE BOOK
                    <span>EDITION 2026</span>
                </h1>
                <div class="cover-subtitle">
                    Official Specifier Catalog & Technical Architectural Guide. Curated porcelain, large format slabs, and artisan ceramic surfaces manufactured in Spain and Italy.
                </div>
            </div>

            <div class="cover-footer">
                <div class="cover-footer-text">
                    CASTILE USA SPECIFIER ARCHIVE<br>
                    COMMERCIAL & RESIDENTIAL SURFACES
                </div>
                <div class="cover-edition">VOL. 2026 // US</div>
            </div>
        </div>
    </div>

    <!-- TABLE OF CONTENTS (A to Z) -->
    <div class="page toc-page">
        <div class="toc-header">
            <div>
                <div class="toc-title">COLLECTION INDEX (A–Z)</div>
                <div class="toc-subtitle">Castile Architectural Tile Book 2026</div>
            </div>
            <div style="font-size: 9pt; font-family: 'Cinzel', serif; color: #b8860b;">
                ${collections.length} ARCHITECTURAL COLLECTIONS
            </div>
        </div>

        <div class="toc-grid">
            ${collections.map((c, i) => `
                <div class="toc-item">
                    <div class="toc-item-left">
                        <span class="toc-item-name">${c.name}</span>
                        <span class="toc-item-cat">${c.category}</span>
                    </div>
                    <span class="toc-item-page">P. ${String(i + 3).padStart(2, '0')}</span>
                </div>
            `).join('')}
        </div>

        <div class="page-footer">
            <span>Castile Architectural Surfaces • Official Specifier Catalog</span>
            <span>Index • Page 02</span>
        </div>
    </div>

    <!-- COLLECTION SPREADS (A to Z) -->
    ${collections.map((col, idx) => `
        <div class="page spread-page">
            
            <!-- LEFT SPREAD: HERO AMBIENT SCENE + 2 INSET DETAIL VIGNETTES -->
            <div class="spread-left-gallery">
                
                <!-- Main Ambient Scene -->
                <div class="spread-hero-main">
                    <img src="${col.heroImage}" alt="${col.name}" class="spread-hero-img" />
                    <div class="spread-hero-gradient"></div>

                    <div class="spread-hero-top">
                        <span class="spread-hero-badge">${col.category}</span>
                        <span class="spread-hero-shade">${col.shadeVariation}</span>
                    </div>

                    <div class="spread-hero-bottom">
                        <div class="spread-hero-setting-label">Spatial Atmosphere Setting</div>
                        <div class="spread-hero-setting">${col.ambientSetting}</div>
                    </div>
                </div>

                <!-- 2 Inset Detail Photographs -->
                <div class="spread-insets-row">
                    <div class="inset-box">
                        <img src="${col.detailImages[0].img}" alt="${col.detailImages[0].label}" class="inset-img" />
                        <div class="inset-label">${col.detailImages[0].label}</div>
                    </div>
                    <div class="inset-box">
                        <img src="${col.detailImages[1].img}" alt="${col.detailImages[1].label}" class="inset-img" />
                        <div class="inset-label">${col.detailImages[1].label}</div>
                    </div>
                </div>

            </div>

            <!-- RIGHT SPREAD: RICH EXPANDED ARCHITECTURAL SPECIFICATION -->
            <div class="spread-spec">
                
                <!-- Collection Header -->
                <div class="spec-header">
                    <div class="spec-title-group">
                        <h2>${col.name}</h2>
                        <p>${col.subtitle}</p>
                    </div>
                    <div class="spec-origin-group">
                        <div class="origin">${col.origin}</div>
                        <div class="material">${col.materials}</div>
                    </div>
                </div>

                <!-- Editorial Sales Pitch -->
                <div class="spec-sales-pitch">
                    <p>"${col.salesMessage}"</p>
                </div>

                <!-- Color Palette (Swatches with SKUs & Finishes) -->
                <div>
                    <div class="spec-section-title">Color Palette & Available Finishes</div>
                    <div class="swatches-grid">
                        ${col.colors.map(color => `
                            <div class="swatch-card">
                                <div class="swatch-chip" style="background-color: ${color.hex};"></div>
                                <div class="swatch-info">
                                    <span class="swatch-name">${color.name}</span>
                                    <span class="swatch-finish">${color.finish}</span>
                                    <span class="swatch-sku">${color.sku}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Formats & Packaging Specifications Table (Inches Only) -->
                <div>
                    <div class="spec-section-title">Modular Formats (Inches) & Packaging Specifications</div>
                    <table class="format-table">
                        <thead>
                            <tr>
                                <th>Size (Inches)</th>
                                <th>Format Type</th>
                                <th>Thickness</th>
                                <th>Pcs / Box</th>
                                <th>Coverage / Box</th>
                                <th>Weight / Box</th>
                                <th>Boxes / Pallet</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${col.formats.map(fmt => `
                                <tr>
                                    <td class="size-cell">${fmt.size}</td>
                                    <td class="type-cell">${fmt.type}</td>
                                    <td>${fmt.thickness}</td>
                                    <td>${fmt.pcsBox}</td>
                                    <td style="font-weight: 700; color: #000;">${fmt.sqftBox}</td>
                                    <td>${fmt.lbsBox}</td>
                                    <td>${fmt.boxesPallet}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>

                <!-- Physical & Mechanical Performance Standards -->
                <div>
                    <div class="spec-section-title">Physical & Mechanical Performance Standards</div>
                    <div class="tech-grid">
                        <div class="tech-item">
                            <span class="tech-label">DCOF SLIP</span>
                            <span class="tech-value">${col.techSpecs.dcof}</span>
                        </div>
                        <div class="tech-item">
                            <span class="tech-label">WATER ABSORP.</span>
                            <span class="tech-value">${col.techSpecs.waterAbsorption}</span>
                        </div>
                        <div class="tech-item">
                            <span class="tech-label">FROST RESIST.</span>
                            <span class="tech-value">${col.techSpecs.frostResistance}</span>
                        </div>
                        <div class="tech-item">
                            <span class="tech-label">CHEMICAL RES.</span>
                            <span class="tech-value">${col.techSpecs.chemicalResistance}</span>
                        </div>
                        <div class="tech-item">
                            <span class="tech-label">BREAK STRENGTH</span>
                            <span class="tech-value">${col.techSpecs.breakingStrength}</span>
                        </div>
                        <div class="tech-item">
                            <span class="tech-label">STAIN RESIST.</span>
                            <span class="tech-value">${col.techSpecs.stainResistance}</span>
                        </div>
                    </div>
                </div>

                <!-- Recommended Application Zones -->
                <div>
                    <div class="spec-section-title">Recommended Architectural Applications</div>
                    <div class="app-pills">
                        ${col.applications.map(app => `
                            <span class="app-pill">${app}</span>
                        `).join('')}
                    </div>
                </div>

                <!-- Architectural Notes Callout -->
                <div class="spec-notes-box">
                    <span><strong>Specification Note:</strong> Rectified porcelain allows 1/16" (1.5mm) grout joint spacing. In&Out tech provides DCOF ≥ 0.50 wet traction.</span>
                    <span style="font-family: 'JetBrains Mono', monospace; font-weight: 600; color: #b8860b;">ANSI A137.1 / A326.3</span>
                </div>

                <!-- Spread Footer -->
                <div class="spread-spec-footer">
                    <span>CASTILE ARCHITECTURAL TILE BOOK // EDITION 2026</span>
                    <span class="page-num">PAGE ${String(idx + 3).padStart(2, '0')}</span>
                </div>

            </div>

        </div>
    `).join('')}

</body>
</html>`;
}

async function renderPdf() {
    console.log(`Generating complete 21-collection A-Z Roca Tile Book 2026 PDF...`);
    const catalogDir = path.join(__dirname, '..', 'public', 'catalogs');
    if (!fs.existsSync(catalogDir)) {
        fs.mkdirSync(catalogDir, { recursive: true });
    }

    const outputPath = path.join(catalogDir, 'Castile_Architectural_Catalog_2026.pdf');
    const htmlContent = generateHtml();
    const tempHtmlPath = path.join(catalogDir, 'temp_catalog.html');
    fs.writeFileSync(tempHtmlPath, htmlContent);

    let browser;
    try {
        browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
        });

        const page = await browser.newPage();
        await page.setViewport({ width: 1920, height: 1080 });

        console.log('Loading A-Z template into browser...');
        await page.goto(`file://${tempHtmlPath}`, {
            waitUntil: 'networkidle0',
            timeout: 90000
        });

        console.log('Rendering print-perfect A4 Landscape PDF for all 21 collections...');
        await page.pdf({
            path: outputPath,
            format: 'A4',
            landscape: true,
            printBackground: true,
            preferCSSPageSize: true
        });

        console.log(`21-Collection A-Z PDF generated successfully at: ${outputPath}`);
    } catch (err) {
        console.error('Error rendering PDF:', err);
    } finally {
        if (browser) await browser.close();
        if (fs.existsSync(tempHtmlPath)) fs.unlinkSync(tempHtmlPath);
    }
}

renderPdf();
