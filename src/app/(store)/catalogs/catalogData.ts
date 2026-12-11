// Castile Architectural Surfaces — 2026 Edition Catalog Data
// Alphabetically Organized from A to Z with Comprehensive Architectural Specifications

export interface CatalogColor {
    name: string;
    hex: string;
    image?: string;
    sku?: string;
}

export interface CatalogFormat {
    size: string; // Inches only
    type: "Grand Slab" | "Large Format" | "Plank" | "Standard Field" | "Subway Wall" | "Mosaic" | "Paver 20mm";
    aspectClass: string;
    sqftPerBox?: string;
    thickness?: string;
}

export interface CatalogTechSpecs {
    dcof: string;
    thickness: string;
    waterAbsorption: string;
    frostResistance: string;
    shadeVariation: "V1 Uniform" | "V2 Slight" | "V3 Moderate" | "V4 Substantial";
    applications: string[];
    finishes: string[];
    rectified: boolean;
}

export interface CatalogCollectionPage {
    pageNumber: number;
    id: string;
    name: string;
    slug: string;
    categoryGroup: "Marble Looks" | "Natural Stone" | "Contemporary Concrete" | "Wood Porcelain" | "Artisan Wall & Deco" | "XL Slabs & 20mm Pavers";
    subtitle: string;
    salesMessage: string;
    ambientSetting: string;
    heroImage: string;
    detailImages?: string[];
    colors: CatalogColor[];
    formats: CatalogFormat[];
    techSpecs: CatalogTechSpecs;
    materials: string[];
    productId: string;
    isNovelty?: boolean;
}

export const CATALOG_COLLECTIONS: CatalogCollectionPage[] = [
    // 1. ABACO (A)
    {
        pageNumber: 1,
        id: "1",
        name: "ABACO",
        slug: "abaco",
        categoryGroup: "Contemporary Concrete",
        subtitle: "Architectural Concrete & Basalt Fusion",
        salesMessage: "Engineered with Castile In&Out slip-resistant technology. Transitions seamlessly from open-concept interior lofts to rain-swept pool terraces with velvety touch and zero maintenance.",
        ambientSetting: "Modernist Villa & Terrace Transition",
        heroImage: "https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg.webp",
        colors: [
            { name: "Arena", hex: "#cfc4b4", image: "https://rocatileusa.com/uploads/2024/08/Abaco/web-ABACO_ARENA_60X120_PZ01_HD.jpg", sku: "FWM7M57371" },
            { name: "Gris", hex: "#b4b3ae", image: "https://rocatileusa.com/uploads/2024/08/Abaco/web-ABACO_GRIS_60X120_PZ01_HD.jpg", sku: "FWM7M57021" },
            { name: "Grafito", hex: "#5a5957", image: "https://rocatileusa.com/uploads/2024/08/Abaco/web-ABACO_GRIS_60X120_PZ01_HD.jpg", sku: "FWM7M57101" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", aspectClass: "aspect-[2/1]", sqftPerBox: "23.25 sqft", thickness: "9 mm" },
            { size: "12\" x 24\"", type: "Standard Field", aspectClass: "aspect-[2/1]", sqftPerBox: "19.38 sqft", thickness: "9 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.50 (In&Out)",
            thickness: "9 mm",
            waterAbsorption: "< 0.1%",
            frostResistance: "Immune",
            shadeVariation: "V2 Slight",
            applications: ["Indoor Living", "Outdoor Terraces", "Heavy Commercial", "High Traffic"],
            finishes: ["In&Out Matte", "Natural Soft"],
            rectified: true
        },
        materials: ["Glazed Porcelain", "In&Out Tech"],
        productId: "1"
    },
    // 2. ABBEY (A)
    {
        pageNumber: 2,
        id: "2",
        name: "ABBEY",
        slug: "abbey",
        categoryGroup: "Wood Porcelain",
        subtitle: "Reclaimed European Oak Interpretation",
        salesMessage: "Authentic French oak wood grain without the maintenance. Completely immune to water, scratching, and fading—delivering timber warmth into master baths, kitchens, and sun decks.",
        ambientSetting: "Alpine Chalet Living Pavilion & Spa",
        heroImage: "https://rocatileusa.com/uploads/2019/08/Abbey.jpg.webp",
        colors: [
            { name: "Fresno", hex: "#e2d7c5", image: "https://rocatileusa.com/uploads/2021/06/Abbey-Fresno-ABS_HD_195x120-R_FN86TFP831.png.webp", sku: "FN87UFP831" },
            { name: "Gris", hex: "#b9b4a9", image: "https://rocatileusa.com/uploads/2021/06/Abbey-Gris-ABS_HD_195x120-R_FN86TFP021.png.webp", sku: "FN87UFP021" },
            { name: "Vison", hex: "#9b8d7e", image: "https://rocatileusa.com/uploads/2021/06/Abbey-Vison-ABS_HD_195x120-R_FN86TFP141.png.webp", sku: "FN87UFP141" },
            { name: "Roble", hex: "#a1784f", image: "https://rocatileusa.com/uploads/2021/06/Abbey-Roble-ABS_HD_195x120-R_FN86TFP741.png.webp", sku: "FN80A6O741" }
        ],
        formats: [
            { size: "8\" x 48\"", type: "Plank", aspectClass: "aspect-[6/1]", sqftPerBox: "20.13 sqft", thickness: "9.5 mm" },
            { size: "12\" x 36\" 3D", type: "Subway Wall", aspectClass: "aspect-[3/1]", sqftPerBox: "14.53 sqft", thickness: "10 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.42 (Natural) / ≥ 0.60 (ABS)",
            thickness: "9.5 mm",
            waterAbsorption: "< 0.1%",
            frostResistance: "Immune",
            shadeVariation: "V3 Moderate",
            applications: ["Residential Floor & Wall", "Pool Terraces", "High Traffic Retail"],
            finishes: ["Matte Natural", "ABS Anti-Slip", "3D Wall Relief"],
            rectified: true
        },
        materials: ["Glazed Color Body Porcelain", "Embossed Grain"],
        productId: "2"
    },
    // 3. ARTESANO (A)
    {
        pageNumber: 3,
        id: "4",
        name: "ARTESANO",
        slug: "artesano",
        categoryGroup: "Artisan Wall & Deco",
        subtitle: "Architectural Ceramic Brick & Subway",
        salesMessage: "Refined 3\"x12\" subway format with micro-beveled edges and silky satin glaze. Unlocks versatile herringbone, stacked, and vertical chevron layouts for modern culinary and bath spaces.",
        ambientSetting: "Bespoke Chef's Kitchen & Master En-Suite",
        heroImage: "https://rocatileusa.com/uploads/2023/01/artesano.jpg.webp",
        colors: [
            { name: "White Ice Bright", hex: "#fcfcfa", sku: "UARWHIBG312" },
            { name: "White Ice Matte", hex: "#f5f4ef", sku: "UARWHIMG312" },
            { name: "Neu Gray", hex: "#bfbebb", sku: "UARNEUBG312" },
            { name: "Biscuit", hex: "#ded2bf", sku: "UARBISBG312" },
            { name: "Black Noir", hex: "#1c1c1c", sku: "UARBLABG312" }
        ],
        formats: [
            { size: "3\" x 12\" Field", type: "Subway Wall", aspectClass: "aspect-[4/1]", sqftPerBox: "12.64 sqft", thickness: "8.5 mm" },
            { size: "3\" x 12\" Bullnose", type: "Subway Wall", aspectClass: "aspect-[4/1]", sqftPerBox: "Trim Piece", thickness: "8.5 mm" }
        ],
        techSpecs: {
            dcof: "Wall Spec",
            thickness: "8.5 mm",
            waterAbsorption: "< 3.0%",
            frostResistance: "Indoor Wall",
            shadeVariation: "V1 Uniform",
            applications: ["Master Bath Walls", "Backsplashes", "Commercial Accent Zones"],
            finishes: ["Bright Glossy", "Velvet Matte"],
            rectified: false
        },
        materials: ["White Body Ceramic Wall"],
        productId: "4"
    },
    // 4. AURA (A)
    {
        pageNumber: 4,
        id: "6",
        name: "AURA",
        slug: "aura",
        categoryGroup: "Artisan Wall & Deco",
        subtitle: "Luminescent Coastal Ceramic Wall Tiles",
        salesMessage: "Mediterranean coastal tranquility with soft pastels and lustrous glaze that catches morning daylight. Elongates bathroom walls with effortless boutique elegance.",
        ambientSetting: "Coastal Spa Bathroom & Freestanding Tub Nook",
        heroImage: "https://rocatileusa.com/uploads/2024/01/amb-08-AURA-SEASHELL-4x12.jpg-web-thumbnail.jpg",
        colors: [
            { name: "Seashell", hex: "#f0ece4", image: "https://rocatileusa.com/uploads/2024/01/AURA%20SEASHELL%20LOW.jpg", sku: "UAURABG312V" },
            { name: "Ocean Blue", hex: "#7d9bb1", image: "https://rocatileusa.com/uploads/2024/01/AURA%20OCEAN_BLUE%20LOW.jpg", sku: "UAURABG312C" },
            { name: "Aquamarine", hex: "#8ea49c", image: "https://rocatileusa.com/uploads/2024/01/AURA%20AQUAMARINE%20LOW.jpg", sku: "UAURABG312S" }
        ],
        formats: [
            { size: "4\" x 12\"", type: "Subway Wall", aspectClass: "aspect-[3/1]", sqftPerBox: "11.51 sqft", thickness: "8.5 mm" }
        ],
        techSpecs: {
            dcof: "Wall Only",
            thickness: "8.5 mm",
            waterAbsorption: "< 3.0%",
            frostResistance: "Indoor Wall",
            shadeVariation: "V2 Slight",
            applications: ["Shower Walls", "Powder Rooms", "Backsplashes"],
            finishes: ["Luminous Glossy"],
            rectified: false
        },
        materials: ["Ceramic Wall"],
        productId: "6"
    },
    // 5. AVALON (A)
    {
        pageNumber: 5,
        id: "7",
        name: "AVALON",
        slug: "avalon",
        categoryGroup: "Natural Stone",
        subtitle: "Limestone & Warm Calcite Porcelain",
        salesMessage: "Understated serenity of French limestone with authentic fossil veining across full modular sizes up to grand 48\"x48\" architectural slabs.",
        ambientSetting: "Contemporary Stone Living Room & Gallery Hall",
        heroImage: "https://rocatileusa.com/uploads/2024/01/amb-04-AVALON-ARENA-web-thumbnail.jpg",
        colors: [
            { name: "Blanco", hex: "#e9e4db", sku: "F1O6B57011" },
            { name: "Arena", hex: "#d8cca8", sku: "F1O6A57371" }
        ],
        formats: [
            { size: "48\" x 48\"", type: "Large Format", aspectClass: "aspect-square", sqftPerBox: "31.00 sqft", thickness: "9.5 mm" },
            { size: "24\" x 48\"", type: "Large Format", aspectClass: "aspect-[2/1]", sqftPerBox: "15.50 sqft", thickness: "9 mm" },
            { size: "24\" x 24\"", type: "Standard Field", aspectClass: "aspect-square", sqftPerBox: "11.63 sqft", thickness: "9 mm" },
            { size: "12\" x 24\"", type: "Standard Field", aspectClass: "aspect-[2/1]", sqftPerBox: "17.44 sqft", thickness: "9 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.42",
            thickness: "9.0 - 9.5 mm",
            waterAbsorption: "< 0.1%",
            frostResistance: "Immune",
            shadeVariation: "V2 Slight",
            applications: ["All Residential", "Commercial Hospitality", "Bathrooms & Spas"],
            finishes: ["Honed Natural", "3D Textured Wall"],
            rectified: true
        },
        materials: ["Color Body Porcelain", "Rectified"],
        productId: "7"
    },
    // 6. BALTIC (B)
    {
        pageNumber: 6,
        id: "9",
        name: "BALTIC",
        slug: "baltic",
        categoryGroup: "Natural Stone",
        subtitle: "Nordic Quartzite & Flamed Granite",
        salesMessage: "Monolithic architectural strength inspired by Baltic bedrock. Micro-crystalline textures provide heavy-duty commercial durability while maintaining sleek minimalist elegance.",
        ambientSetting: "Nordic Minimalist Villa & Spa Terrace",
        heroImage: "https://rocatileusa.com/uploads/2025/Roca%20Collections/Baltic/thumbnail-amb-08-BLATIC-GRANITE.png",
        colors: [
            { name: "Granite", hex: "#61605d", image: "https://rocatileusa.com/uploads/2025/Roca%20Collections/Baltic/web-BALTIC-GRANITE-12X24_01.png", sku: "UBALTIMT6HI" },
            { name: "Sand", hex: "#cac3b5", image: "https://rocatileusa.com/uploads/2025/Roca%20Collections/Baltic/web-BALTIC-SAND-12X24-F_01.png", sku: "UBALTIMT6HU" },
            { name: "Tan", hex: "#b5a38f", image: "https://rocatileusa.com/uploads/2025/Roca%20Collections/Baltic/web-BALTIC-TAN-12X24R_01.png", sku: "UBALTIMT6HE" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", aspectClass: "aspect-[2/1]", sqftPerBox: "15.38 sqft", thickness: "9 mm" },
            { size: "12\" x 24\"", type: "Standard Field", aspectClass: "aspect-[2/1]", sqftPerBox: "13.37 sqft", thickness: "9 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.42",
            thickness: "9 mm",
            waterAbsorption: "< 0.05%",
            frostResistance: "Immune",
            shadeVariation: "V3 Moderate",
            applications: ["Heavy Commercial Flooring", "Residential Master En-Suite", "Exterior Cladding"],
            finishes: ["Flamed Matte", "Honed Velvet"],
            rectified: true
        },
        materials: ["Technical Porcelain", "Full Mass Body"],
        productId: "9",
        isNovelty: true
    },
    // 7. BIANCO VENATINO (B)
    {
        pageNumber: 7,
        id: "12",
        name: "BIANCO VENATINO",
        slug: "bianco-venatino",
        categoryGroup: "Marble Looks",
        subtitle: "Classic Carrara White Marble Interpretation",
        salesMessage: "Timeless Carrara marble elegance woven with subtle grey feathering. Delivers understated purity and light into expansive luxury master suites and culinary countertops.",
        ambientSetting: "Palatial Master Bathroom & Walk-In Dressing Gallery",
        heroImage: "https://rocatileusa.com/uploads/2021/06/amb-01-bianco-venatino-400x400.jpg.webp",
        colors: [
            { name: "Bianco Polished", hex: "#f7f7f5", sku: "BV-2448-PO" },
            { name: "Bianco Matte", hex: "#efefec", sku: "BV-2448-MT" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", aspectClass: "aspect-[2/1]", sqftPerBox: "15.50 sqft", thickness: "9 mm" },
            { size: "24\" x 24\"", type: "Standard Field", aspectClass: "aspect-square", sqftPerBox: "11.63 sqft", thickness: "9 mm" },
            { size: "12\" x 24\"", type: "Standard Field", aspectClass: "aspect-[2/1]", sqftPerBox: "19.38 sqft", thickness: "9 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.42 (Matte)",
            thickness: "9 mm",
            waterAbsorption: "< 0.1%",
            frostResistance: "Immune",
            shadeVariation: "V2 Slight",
            applications: ["Residential Floor & Wall", "Bathrooms & Spas", "Commercial Lobbies"],
            finishes: ["Polished Mirror", "Satin Matte"],
            rectified: true
        },
        materials: ["Color Body Porcelain", "Rectified"],
        productId: "12"
    },
    // 8. BOHEME (B)
    {
        pageNumber: 8,
        id: "13",
        name: "BOHEME",
        slug: "boheme",
        categoryGroup: "Wood Porcelain",
        subtitle: "Scandi Natural Oak & Walnut Chevron",
        salesMessage: "Harmonious Parisian parquet charm and Scandinavian clarity. Silken natural touch engineered specifically for continuous flooring and underfloor heating systems.",
        ambientSetting: "Sunlit Living Loft & Designer Dressing Gallery",
        heroImage: "https://rocatileusa.com/uploads/2024/01/amb-03-BOHEME-WALNUT-web-thumbnail.jpg",
        colors: [
            { name: "White Oak", hex: "#e7ded2", sku: "BOH-WHI-835" },
            { name: "Natural", hex: "#cfbfa6", sku: "BOH-NAT-835" },
            { name: "Ivory", hex: "#e2d9ca", sku: "BOH-IVO-835" },
            { name: "Walnut", hex: "#6c533e", sku: "BOH-WAL-835" }
        ],
        formats: [
            { size: "8\" x 35\"", type: "Plank", aspectClass: "aspect-[4/1]", sqftPerBox: "14.53 sqft", thickness: "9 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.45",
            thickness: "9 mm",
            waterAbsorption: "< 0.1%",
            frostResistance: "Immune",
            shadeVariation: "V2 Slight",
            applications: ["Open Plan Living", "Bedrooms", "Boutique Commercial"],
            finishes: ["Silken Natural Matte"],
            rectified: true
        },
        materials: ["Glazed Porcelain", "Ultra-High Def Print"],
        productId: "13"
    },
    // 9. BRICKELL (B)
    {
        pageNumber: 9,
        id: "14",
        name: "BRICKELL",
        slug: "brickell",
        categoryGroup: "Artisan Wall & Deco",
        subtitle: "Urban Architectural Brick Tiles",
        salesMessage: "Brings industrial loft character and rich tactile shading into contemporary residences. Ideal for fireplace surrounds, kitchen splashbacks, and wine cellar alcoves.",
        ambientSetting: "Architectural Loft Atrium & Culinary Bar",
        heroImage: "https://rocatileusa.com/uploads/2024/01/amb-12-BRICKELL-BURN-thumbnail.jpg",
        colors: [
            { name: "Blanco", hex: "#eae7e1", sku: "BRK-BLA-312" },
            { name: "Gris", hex: "#bab8b3", sku: "BRK-GRI-312" },
            { name: "Taupe", hex: "#9b8d80", sku: "BRK-TAU-312" },
            { name: "Burnt", hex: "#8c5643", sku: "BRK-BRN-312" },
            { name: "Antracita", hex: "#3f4044", sku: "BRK-ANT-312" }
        ],
        formats: [
            { size: "3\" x 12\"", type: "Subway Wall", aspectClass: "aspect-[4/1]", sqftPerBox: "12.64 sqft", thickness: "8.5 mm" }
        ],
        techSpecs: {
            dcof: "Wall Grade",
            thickness: "8.5 mm",
            waterAbsorption: "< 3.0%",
            frostResistance: "Indoor Wall",
            shadeVariation: "V3 Moderate",
            applications: ["Accent Walls", "Bar Fronts", "Kitchen Splashes"],
            finishes: ["Matte Textured", "Raked Relief"],
            rectified: false
        },
        materials: ["Ceramic Wall Tile"],
        productId: "14"
    },
    // 10. CALACATA GOLD (C)
    {
        pageNumber: 10,
        id: "15",
        name: "CALACATA GOLD",
        slug: "calacata-gold",
        categoryGroup: "Marble Looks",
        subtitle: "Precious Italian Marble Interpretation",
        salesMessage: "The pinnacle of Apuan marble luxury. Captures pure crystalline light with warm golden and smoky veins to impart prestige into grand living spaces and master spa retreats.",
        ambientSetting: "Penthouse Master Suite & Spa Sanctuary",
        heroImage: "https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg",
        colors: [
            { name: "Gold Polished", hex: "#f3efe8", image: "https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1-400x400.jpg", sku: "CG-2448-PO" },
            { name: "Gold Satin Matte", hex: "#eae6de", image: "https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1-400x400.jpg", sku: "CG-2448-MT" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", aspectClass: "aspect-[2/1]", sqftPerBox: "15.50 sqft", thickness: "9 mm" },
            { size: "24\" x 24\"", type: "Standard Field", aspectClass: "aspect-square", sqftPerBox: "11.63 sqft", thickness: "9 mm" },
            { size: "12\" x 24\"", type: "Standard Field", aspectClass: "aspect-[2/1]", sqftPerBox: "19.38 sqft", thickness: "9 mm" },
            { size: "3\" x 12\"", type: "Subway Wall", aspectClass: "aspect-[4/1]", sqftPerBox: "12.64 sqft", thickness: "8.5 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.42 (Matte)",
            thickness: "9 mm",
            waterAbsorption: "< 0.5% (Impervious)",
            frostResistance: "Immune (ISO 10545-12)",
            shadeVariation: "V3 Moderate",
            applications: ["Interior Floor", "Feature Wall", "Bathroom & Spa", "Commercial Reception"],
            finishes: ["Polished Mirror", "Satin Matte"],
            rectified: true
        },
        materials: ["Color Body Porcelain", "Rectified Edge"],
        productId: "15",
        isNovelty: true
    },
    // 11. HAVANA (H)
    {
        pageNumber: 11,
        id: "22",
        name: "HAVANA",
        slug: "havana",
        categoryGroup: "Artisan Wall & Deco",
        subtitle: "Retro Cementine & Geometric Pattern Deco",
        salesMessage: "Colonial Caribbean heritage and European geometric cementine artistry. Introduces captivating graphic rhythm into sunrooms, boutique cafes, and foyer entryways.",
        ambientSetting: "Colonial Courtyard & Bistro Terrace",
        heroImage: "https://rocatileusa.com/uploads/2021/07/CASABLANCA-SPICE-ROOMSCENE-400x400.jpg",
        colors: [
            { name: "Retro Mix", hex: "#dfd6c5", sku: "HAV-MIX-88" },
            { name: "Spice Terra", hex: "#c27453", sku: "HAV-SPI-88" },
            { name: "Blue Deco", hex: "#466b82", sku: "HAV-BLU-88" }
        ],
        formats: [
            { size: "8\" x 8\"", type: "Standard Field", aspectClass: "aspect-square", sqftPerBox: "11.10 sqft", thickness: "8.5 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.42",
            thickness: "8.5 mm",
            waterAbsorption: "< 0.5%",
            frostResistance: "Immune",
            shadeVariation: "V3 Moderate",
            applications: ["Decorative Floors", "Kitchens", "Commercial Accent Zones"],
            finishes: ["Matte Cementine"],
            rectified: false
        },
        materials: ["Glazed Porcelain Deco"],
        productId: "22"
    },
    // 12. JEWELS (J)
    {
        pageNumber: 12,
        id: "23",
        name: "JEWELS",
        slug: "jewels",
        categoryGroup: "Marble Looks",
        subtitle: "Dramatic Onyx & Exotic Dark Marbles",
        salesMessage: "Exotic, high-contrast dark marble and onyx veining for theatrical interior statements. Creates unforgettable powder rooms, executive cocktail lounges, and fireplace surrounds.",
        ambientSetting: "Executive Cocktail Lounge & Master Suite",
        heroImage: "https://rocatileusa.com/uploads/2023/04/amb-15-MAURICE-BLACK-24x48-1-400x400.jpg",
        colors: [
            { name: "Maurice Black", hex: "#1e1e20", sku: "JWL-MAU-2448" },
            { name: "Ray Onyx", hex: "#3b3935", sku: "JWL-ONY-2448" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", aspectClass: "aspect-[2/1]", sqftPerBox: "15.50 sqft", thickness: "9 mm" },
            { size: "48\" x 48\"", type: "Large Format", aspectClass: "aspect-square", sqftPerBox: "31.00 sqft", thickness: "9 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.42 (Matte)",
            thickness: "9 mm",
            waterAbsorption: "< 0.05%",
            frostResistance: "Immune",
            shadeVariation: "V4 Substantial",
            applications: ["Feature Walls", "Luxury Bathrooms", "Boutique Hospitality"],
            finishes: ["Mirror Polished", "Silk Matte"],
            rectified: true
        },
        materials: ["Full Body Porcelain", "Rectified"],
        productId: "23",
        isNovelty: true
    },
    // 13. JUNE (J)
    {
        pageNumber: 13,
        id: "24",
        name: "JUNE",
        slug: "june",
        categoryGroup: "Contemporary Concrete",
        subtitle: "Subtle Architectural Micro-Terrazzo & Cement",
        salesMessage: "Minimalist concrete with delicate micro-aggregate mineral flecks. Offers understated architectural depth across wide-format floor plans and modern commercial envelopes.",
        ambientSetting: "Minimalist Gallery Atrium & Living Suite",
        heroImage: "https://rocatileusa.com/uploads/2025/June/thumbnail-AMBIENTE_HD_Suite-June-Grafito-30x90,2-R_Block-Flower-Acero-20x20.png",
        colors: [
            { name: "Blanco", hex: "#eceae5", sku: "JUN-BLA-2448" },
            { name: "Acero", hex: "#b7b6b1", sku: "JUN-ACE-2448" },
            { name: "Grafito", hex: "#4d4c4a", sku: "JUN-GRA-2448" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", aspectClass: "aspect-[2/1]", sqftPerBox: "15.50 sqft", thickness: "9 mm" },
            { size: "24\" x 24\"", type: "Standard Field", aspectClass: "aspect-square", sqftPerBox: "11.63 sqft", thickness: "9 mm" },
            { size: "12\" x 36\" Suite", type: "Subway Wall", aspectClass: "aspect-[3/1]", sqftPerBox: "14.53 sqft", thickness: "9.5 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.45",
            thickness: "9 mm",
            waterAbsorption: "< 0.1%",
            frostResistance: "Immune",
            shadeVariation: "V2 Slight",
            applications: ["Commercial Plazas", "Residential Living", "Modern Bathrooms"],
            finishes: ["Soft Matte", "3D Wall Relief"],
            rectified: true
        },
        materials: ["Color Body Porcelain", "Rectified"],
        productId: "24"
    },
    // 14. LAGOM (L)
    {
        pageNumber: 14,
        id: "25",
        name: "LAGOM",
        slug: "lagom",
        categoryGroup: "Wood Porcelain",
        subtitle: "Extra-Long 63\" Scandinavian Timber Planks",
        salesMessage: "Grand 10\" x 63\" architectural timber planks capturing the Swedish philosophy of balanced living. Creates serene continuous grain flow across expansive living areas.",
        ambientSetting: "Nordic Living Pavilion & Master Bedroom",
        heroImage: "https://rocatileusa.com/uploads/2024/04/Lagom/AMB_LAGOM-NATURAL-26x160-R-thumbnail.jpg",
        colors: [
            { name: "Natural", hex: "#cfbe9f", sku: "LAG-NAT-1063" },
            { name: "Roble", hex: "#9b7952", sku: "LAG-ROB-1063" },
            { name: "Vison", hex: "#998975", sku: "LAG-VIS-1063" }
        ],
        formats: [
            { size: "10\" x 63\"", type: "Plank", aspectClass: "aspect-[6/1]", sqftPerBox: "17.44 sqft", thickness: "9.5 mm" },
            { size: "8\" x 48\"", type: "Plank", aspectClass: "aspect-[6/1]", sqftPerBox: "20.13 sqft", thickness: "9.5 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.45",
            thickness: "9.5 mm",
            waterAbsorption: "< 0.1%",
            frostResistance: "Immune",
            shadeVariation: "V2 Slight",
            applications: ["Continuous Living Floors", "Master Suites", "Commercial Boutiques"],
            finishes: ["Silken Natural Matte", "ABS Grip"],
            rectified: true
        },
        materials: ["Glazed Porcelain", "Ultra-HD Print"],
        productId: "25",
        isNovelty: true
    },
    // 15. LASSA (L)
    {
        pageNumber: 15,
        id: "26",
        name: "LASSA",
        slug: "lassa",
        categoryGroup: "Marble Looks",
        subtitle: "Linear Crystalline Greek White Marble",
        salesMessage: "Pristine Greek Thassos marble character with subtle linear grey crystalline bands. Imparts serene light and neoclassical sophistication into spa bathrooms and modern villas.",
        ambientSetting: "Light-Filled Master Spa & Walk-In Wet Room",
        heroImage: "https://rocatileusa.com/uploads/2021/09/amb-03-MARBLE-LASS-A-400x400.jpg.webp",
        colors: [
            { name: "Lassa Polished", hex: "#f9f8f4", sku: "LAS-2448-PO" },
            { name: "Lassa Matte", hex: "#eeebe2", sku: "LAS-2448-MT" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", aspectClass: "aspect-[2/1]", sqftPerBox: "15.50 sqft", thickness: "9 mm" },
            { size: "24\" x 24\"", type: "Standard Field", aspectClass: "aspect-square", sqftPerBox: "11.63 sqft", thickness: "9 mm" },
            { size: "12\" x 24\"", type: "Standard Field", aspectClass: "aspect-[2/1]", sqftPerBox: "19.38 sqft", thickness: "9 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.42 (Matte)",
            thickness: "9 mm",
            waterAbsorption: "< 0.05%",
            frostResistance: "Immune",
            shadeVariation: "V2 Slight",
            applications: ["Luxury Master Baths", "Living Suites", "Commercial Foyers"],
            finishes: ["Mirror Polished", "Velvet Matte"],
            rectified: true
        },
        materials: ["Color Body Porcelain", "Rectified"],
        productId: "26"
    },
    // 16. NOLITA (N)
    {
        pageNumber: 16,
        id: "30",
        name: "NOLITA",
        slug: "nolita",
        categoryGroup: "Contemporary Concrete",
        subtitle: "Manhattan Industrial Concrete & Plaster",
        salesMessage: "Raw urban plaster character inspired by New York's historic industrial districts. Offers tactile warmth, soft mottling, and commercial durability.",
        ambientSetting: "Open Concept Urban Loft & Culinary Island",
        heroImage: "https://rocatileusa.com/uploads/2021/06/NOLITA-400x400.jpg",
        colors: [
            { name: "White", hex: "#eae8e2", sku: "NOL-WHI-2448" },
            { name: "Gray", hex: "#b2b1ac", sku: "NOL-GRA-2448" },
            { name: "Anthracite", hex: "#464543", sku: "NOL-ANT-2448" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", aspectClass: "aspect-[2/1]", sqftPerBox: "15.50 sqft", thickness: "9 mm" },
            { size: "12\" x 24\"", type: "Standard Field", aspectClass: "aspect-[2/1]", sqftPerBox: "19.38 sqft", thickness: "9 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.45",
            thickness: "9 mm",
            waterAbsorption: "< 0.1%",
            frostResistance: "Immune",
            shadeVariation: "V2 Slight",
            applications: ["Lofts & Residences", "Commercial Dining", "Boutique Retail"],
            finishes: ["Honed Plaster Matte"],
            rectified: true
        },
        materials: ["Glazed Porcelain", "Rectified"],
        productId: "30"
    },
    // 17. PAVERS 20MM (P)
    {
        pageNumber: 17,
        id: "33-2",
        name: "PAVERS 20MM",
        slug: "20mm",
        categoryGroup: "XL Slabs & 20mm Pavers",
        subtitle: "Monolithic Outdoor Porcelain Pavers",
        salesMessage: "Extra-thick 20mm structural porcelain engineered for dry-lay on grass, gravel, and elevated rooftop pedestals. Immune to salt, chlorine, frost, and vehicular weights.",
        ambientSetting: "Luxury Infinity Pool Deck & Rooftop Terrace",
        heroImage: "https://rocatileusa.com/uploads/2023/01/amb-14-EVOLVE-60x60-1-400x400.jpg.webp",
        colors: [
            { name: "Evolve Gray", hex: "#7a7a77", sku: "PAV-EVO-2424" },
            { name: "Cortona Beige", hex: "#cfc1ad", sku: "PAV-COR-2424" },
            { name: "Piamonte Stone", hex: "#5b5853", sku: "PAV-PIA-2436" },
            { name: "Avalon Arena", hex: "#c4b59f", sku: "PAV-AVA-2436" }
        ],
        formats: [
            { size: "24\" x 24\" x 20mm", type: "Paver 20mm", aspectClass: "aspect-square", sqftPerBox: "7.75 sqft", thickness: "20 mm" },
            { size: "24\" x 36\" x 20mm", type: "Paver 20mm", aspectClass: "aspect-[1.5/1]", sqftPerBox: "11.63 sqft", thickness: "20 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.65 (Wet High Grip)",
            thickness: "20 mm (0.78 in)",
            waterAbsorption: "< 0.05%",
            frostResistance: "Immune (-50°C to +80°C)",
            shadeVariation: "V3 Moderate",
            applications: ["Pool Decks", "Pedestal Rooftops", "Driveways & Walkways", "Commercial Plazas"],
            finishes: ["Grip ABS Anti-Slip R11"],
            rectified: true
        },
        materials: ["20mm Solid Porcelain Paver"],
        productId: "33-2"
    },
    // 18. PRO (P)
    {
        pageNumber: 18,
        id: "33",
        name: "PRO",
        slug: "pro",
        categoryGroup: "Contemporary Concrete",
        subtitle: "Heavy-Duty Technical Commercial Porcelain",
        salesMessage: "High-performance technical color-body porcelain engineered for extreme commercial foot traffic, airport concourses, and minimalist residential flooring.",
        ambientSetting: "Architectural Commercial Concourse & Gallery",
        heroImage: "https://rocatileusa.com/uploads/2021/06/Pro-400x400.png.webp",
        colors: [
            { name: "Off White", hex: "#ecebe6", sku: "PRO-WHI-2448" },
            { name: "Light Gray", hex: "#c7c6c1", sku: "PRO-LGR-2448" },
            { name: "Dark Gray", hex: "#5d5c5a", sku: "PRO-DGR-2448" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", aspectClass: "aspect-[2/1]", sqftPerBox: "15.50 sqft", thickness: "9.5 mm" },
            { size: "24\" x 24\"", type: "Standard Field", aspectClass: "aspect-square", sqftPerBox: "11.63 sqft", thickness: "9.5 mm" },
            { size: "12\" x 24\"", type: "Standard Field", aspectClass: "aspect-[2/1]", sqftPerBox: "19.38 sqft", thickness: "9.5 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.50",
            thickness: "9.5 mm",
            waterAbsorption: "< 0.05%",
            frostResistance: "Immune",
            shadeVariation: "V1 Uniform",
            applications: ["High-Traffic Commercial", "Corporate Lobbies", "Modern Homes"],
            finishes: ["Technical Matte", "Polished"],
            rectified: true
        },
        materials: ["Full Mass Technical Porcelain", "Through-Body"],
        productId: "33"
    },
    // 19. XL SLABS (X)
    {
        pageNumber: 19,
        id: "35",
        name: "XL SLABS",
        slug: "xl-slabs",
        categoryGroup: "XL Slabs & 20mm Pavers",
        subtitle: "Monumental Continuous Porcelain Surfaces",
        salesMessage: "Monumental continuous surfaces up to 63\" x 126\" that eliminate grout lines entirely across shower walls, kitchen waterfall islands, and architectural feature elements.",
        ambientSetting: "Grand Architectural Villa & Monumental Kitchen Island",
        heroImage: "https://rocatileusa.com/uploads/xlslabs.jpg",
        colors: [
            { name: "Carrara Statuario", hex: "#f5f3ef", sku: "SLAB-CAR-63126" },
            { name: "Sahara Noir", hex: "#222123", sku: "SLAB-SAH-63126" },
            { name: "Calacata Oro", hex: "#faf6ed", sku: "SLAB-CAL-63126" },
            { name: "Sorrento Travertino", hex: "#ded5c3", sku: "SLAB-SOR-63126" }
        ],
        formats: [
            { size: "63\" x 126\"", type: "Grand Slab", aspectClass: "aspect-[2/1]", sqftPerBox: "55.12 sqft", thickness: "6 mm & 12 mm" },
            { size: "48\" x 110\"", type: "Grand Slab", aspectClass: "aspect-[2.3/1]", sqftPerBox: "36.16 sqft", thickness: "6 mm" },
            { size: "48\" x 48\"", type: "Large Format", aspectClass: "aspect-square", sqftPerBox: "31.00 sqft", thickness: "9 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.42 (Matte)",
            thickness: "6 mm / 12 mm / 20 mm",
            waterAbsorption: "< 0.05%",
            frostResistance: "Immune",
            shadeVariation: "V3 Moderate",
            applications: ["Continuous Wall Slabs", "Kitchen Countertops", "Vanity Envelopes", "Fireplace Accents"],
            finishes: ["Polished Mirror", "Silk Touch Matte"],
            rectified: true
        },
        materials: ["Sintered Compact Porcelain", "Mesh Backed Available"],
        productId: "35",
        isNovelty: true
    },
    // 20. ZELLIGE (Z)
    {
        pageNumber: 20,
        id: "36",
        name: "ZELLIGE",
        slug: "zellige",
        categoryGroup: "Artisan Wall & Deco",
        subtitle: "Handcrafted Moroccan Ceramic Tradition",
        salesMessage: "Authentic undulating relief and rich vitreous glazes that reflect daylight with organic warmth. Adds unmistakable soul to designer backsplashes, wet bars, and bespoke shower sanctuaries.",
        ambientSetting: "Boutique Hotel Cocktail Lounge & Culinary Suite",
        heroImage: "https://rocatileusa.com/uploads/2021/10/amb-01-ZELLIGE-LIGHT-GRAY.jpg.webp",
        colors: [
            { name: "White Glaze", hex: "#f9f8f4", sku: "ZEL-WHI-216" },
            { name: "Tender Gray", hex: "#c9cacf", sku: "ZEL-TGR-216" },
            { name: "Dark Gray", hex: "#4b4c50", sku: "ZEL-DGR-216" },
            { name: "Emerald Green", hex: "#1d4438", sku: "ZEL-EMR-216" },
            { name: "Deep Blue", hex: "#162846", sku: "ZEL-DBL-216" }
        ],
        formats: [
            { size: "2\" x 16\"", type: "Subway Wall", aspectClass: "aspect-[8/1]", sqftPerBox: "10.76 sqft", thickness: "8 mm" },
            { size: "3/4\" x 16\"", type: "Mosaic", aspectClass: "aspect-[16/1]", sqftPerBox: "5.40 sqft", thickness: "8 mm" }
        ],
        techSpecs: {
            dcof: "Wall Only",
            thickness: "8 mm",
            waterAbsorption: "< 3.0%",
            frostResistance: "Indoor Wall",
            shadeVariation: "V4 Substantial",
            applications: ["Kitchen Backsplashes", "Shower Enclosures", "Hospitality Accent Walls"],
            finishes: ["Glossy Artisan", "Lustre Iridescent"],
            rectified: false
        },
        materials: ["Artisan Ceramic Wall", "Handcrafted Relief"],
        productId: "36",
        isNovelty: true
    },
    // 21. ZEN (Z)
    {
        pageNumber: 21,
        id: "37",
        name: "ZEN",
        slug: "zen",
        categoryGroup: "Natural Stone",
        subtitle: "Calming Minimalist Quartzite & Basalt",
        salesMessage: "Organic split-face stone textures and serene earthy tones inspired by Japanese rock gardens. Perfect for meditation pavilions, master shower feature walls, and spa baths.",
        ambientSetting: "Minimalist Zen Bathroom & Freestanding Tub Nook",
        heroImage: "https://rocatileusa.com/uploads/2021/07/zen-1-400x400.jpg.webp",
        colors: [
            { name: "Zen White", hex: "#f3f0e8", sku: "ZEN-WHI-2448" },
            { name: "Zen Silver", hex: "#bab8b2", image: "https://rocatileusa.com/uploads/2023/04/amb-19-ZEN-STONE-SILVER-400x400.jpg.webp", sku: "ZEN-SIL-2448" },
            { name: "Zen Sand", hex: "#cfc2ad", sku: "ZEN-SND-2448" },
            { name: "Zen Black", hex: "#353432", sku: "ZEN-BLK-2448" }
        ],
        formats: [
            { size: "24\" x 48\"", type: "Large Format", aspectClass: "aspect-[2/1]", sqftPerBox: "15.50 sqft", thickness: "9 mm" },
            { size: "12\" x 24\"", type: "Standard Field", aspectClass: "aspect-[2/1]", sqftPerBox: "19.38 sqft", thickness: "9 mm" }
        ],
        techSpecs: {
            dcof: "≥ 0.45",
            thickness: "9 mm",
            waterAbsorption: "< 0.05%",
            frostResistance: "Immune",
            shadeVariation: "V3 Moderate",
            applications: ["Spa En-Suites", "Outdoor Showers", "Commercial Wellness Centers"],
            finishes: ["Split-Face Natural", "Honed Velvet"],
            rectified: true
        },
        materials: ["Color Body Porcelain", "Micro-Relief"],
        productId: "37"
    }
];

export const CATALOG_CATEGORIES = [
    { name: "All Collections (21)", count: 21, group: "ALL" },
    { name: "Marble Looks", count: 4, group: "Marble Looks" },
    { name: "Natural Stone", count: 3, group: "Natural Stone" },
    { name: "Contemporary Concrete", count: 4, group: "Contemporary Concrete" },
    { name: "Wood Porcelain", count: 3, group: "Wood Porcelain" },
    { name: "Artisan Wall & Deco", count: 5, group: "Artisan Wall & Deco" },
    { name: "XL Slabs & 20mm Pavers", count: 2, group: "XL Slabs & 20mm Pavers" }
] as const;
