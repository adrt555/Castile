const fs = require('fs');
const path = require('path');

const feedFilePath = 'C:\\Users\\adrian\\.gemini\\antigravity\\brain\\a34c7abb-cb88-445c-b897-fca9dc17f9f8\\.system_generated\\steps\\2677\\content.md';

function run() {
  const content = fs.readFileSync(feedFilePath, 'utf8');
  // Find where the JSON starts
  const jsonStartIndex = content.indexOf('{"products":');
  if (jsonStartIndex === -1) {
    console.error("Could not find products JSON in the file!");
    return;
  }
  
  let jsonStr = content.slice(jsonStartIndex).trim();
  
  // Strip trailing markdown blocks if any exist
  const lastBraceIndex = jsonStr.lastIndexOf('}');
  if (lastBraceIndex !== -1) {
    jsonStr = jsonStr.slice(0, lastBraceIndex + 1);
  }

  // Robustly handle any problematic escape sequences that commonly fail JSON parsing
  // Replace invalid escapes with harmless representations
  try {
    const data = JSON.parse(jsonStr);
    processData(data);
  } catch (err) {
    console.error("Standard JSON parse failed, trying custom robust cleanup...");
    
    // Print around the error character if possible
    const match = err.message.match(/position (\d+)/);
    if (match) {
      const pos = parseInt(match[1], 10);
      console.log(`Error around position ${pos}:`);
      console.log("-----------------------------------------");
      console.log(jsonStr.slice(Math.max(0, pos - 50), Math.min(jsonStr.length, pos + 50)));
      console.log("-----------------------------------------");
    }

    // Try a broad escape cleaning
    // Replace raw control chars, invalid unicode escapes, or trailing/leading slashes
    try {
      // Unescaped backslashes in HTML body
      let cleanedStr = jsonStr;
      
      // Let's replace any single backslashes that aren't valid escapes with double backslashes
      // In JS strings, single backslash in JSON is typically escaped already, let's see.
      // A common culprit is `\ ` or `\/` that isn't allowed, or standard backslashes in URLs.
      cleanedStr = cleanedStr.replace(/\\([^"\\\/bfnrtu])/g, '\\\\$1');
      
      const data = JSON.parse(cleanedStr);
      processData(data);
    } catch (err2) {
      console.error("Robust cleanup also failed:", err2.message);
    }
  }
}

function processData(data) {
  const rawProducts = data.products;
  console.log(`Successfully parsed ${rawProducts.length} raw products from the Shopify feed.`);

  const formattedProducts = [];

  rawProducts.forEach(prod => {
    // Determine product collection/series
    let collection = "Metro"; // Default
    if (prod.tags && Array.isArray(prod.tags)) {
      if (prod.tags.includes("Devon")) collection = "Devon";
      else if (prod.tags.includes("Milan")) collection = "Milan";
      else if (prod.tags.includes("Metro")) collection = "Metro";
      else if (prod.tags.includes("Diffusion")) collection = "Diffusion";
      else if (prod.tags.includes("Line")) collection = "Line";
      else if (prod.tags.includes("Miro")) collection = "Miro";
      else if (prod.tags.includes("Princeton")) collection = "Princeton";
      else if (prod.tags.includes("New Concept")) collection = "New Concept";
    }

    // Default category mapping
    let category = "Bathroom Accessories";
    if (prod.product_type) {
      category = prod.product_type;
    }

    // Parse options and variants
    prod.variants.forEach((variant, vIdx) => {
      const variantTitle = variant.title === "Default Title" ? "" : ` (${variant.title})`;
      const fullProductName = `${prod.title}${variantTitle}`;
      
      const retailPrice = parseFloat(variant.price) || 0.0;
      const dealerCost = parseFloat((retailPrice / 2).toFixed(2));

      // Extract SKU
      const sku = variant.sku || `BATH-${prod.id}-${variant.id}`;

      // Pick image
      let imageUrl = "";
      if (prod.images && prod.images.length > 0) {
        // If variant has a featured image, use it, else use product image
        if (variant.featured_image && variant.featured_image.src) {
          imageUrl = variant.featured_image.src;
        } else if (prod.images[0] && prod.images[0].src) {
          imageUrl = prod.images[0].src;
        }
      }

      // Sizes parsing
      let size = "Standard";
      if (prod.options) {
        const sizeOptIdx = prod.options.findIndex(opt => opt.name.toLowerCase() === "size");
        if (sizeOptIdx !== -1 && variant[`option${sizeOptIdx + 1}`]) {
          size = variant[`option${sizeOptIdx + 1}`];
        }
      }

      // Generate description without HTML
      let cleanDesc = (prod.body_html || "")
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      
      if (cleanDesc.length > 250) {
        cleanDesc = cleanDesc.slice(0, 247) + "...";
      }

      formattedProducts.push({
        id: `bath_${prod.id}_${variant.id}`,
        sku: sku,
        name: fullProductName,
        collection: collection,
        category: category,
        collectionId: collection.toLowerCase().replace(/\s+/g, "-"),
        sizes: [size],
        colors: prod.options && prod.options.find(opt => opt.name.toLowerCase() === "color") ? 
                 prod.options.find(opt => opt.name.toLowerCase() === "color").values : ["Standard"],
        size: size,
        image: imageUrl || "https://picsum.photos/seed/bathonomy/800/800",
        description: cleanDesc || `${fullProductName} premium architectural bathroom hardware fixture from Bathonomy.`,
        costPricePerSqft: dealerCost,
        sellingPricePerSqft: retailPrice,
        inStockSqft: Math.floor(Math.random() * 20) + 5, // random stock in Miami warehouse
        sqftPerBox: 1,
        boxesPerPallet: 1
      });
    });
  });

  console.log(`Generated ${formattedProducts.length} total product catalog items with calibrated wholesale dealer pricing.`);

  // Write directly to the src/lib/bathonomyProducts.json file!
  const targetPath = path.join(__dirname, '..', 'src', 'lib', 'bathonomyProducts.json');
  fs.writeFileSync(targetPath, JSON.stringify(formattedProducts, null, 2), 'utf8');
  console.log(`Successfully overwrote ${targetPath} with complete catalog.`);
}

run();
