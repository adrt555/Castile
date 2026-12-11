const fs = require('fs');
const path = require('path');

const templatePath = path.join(__dirname, '..', 'src', 'app', 'admin', 'orders', 'QuotePrintTemplate.tsx');

try {
  let content = fs.readFileSync(templatePath, 'utf8');
  
  // 1. Rename 'items,' parameter in QuotePrintTemplate to 'items: rawItems,'
  const targetParam = '    items,\n    subtotal,';
  const replacementParam = '    items: rawItems,\n    subtotal,';
  
  if (content.includes(targetParam)) {
    content = content.replace(targetParam, replacementParam);
    console.log("✅ Successfully renamed items parameter to rawItems!");
  } else {
    // try fallback spacing
    const targetParamAlt = '    items,';
    const replacementParamAlt = '    items: rawItems,';
    if (content.includes(targetParamAlt)) {
      content = content.replace(targetParamAlt, replacementParamAlt);
      console.log("✅ Successfully renamed items parameter to rawItems (fallback space)!");
    } else {
      console.log("⚠️ Could not find target parameter block in QuotePrintTemplate.tsx.");
    }
  }
  
  // 2. Define const items = React.useMemo(...) inside the function body
  const targetInit = '    const [stripeUrl, setStripeUrl] = React.useState<string>("");';
  const replacementInit = `    const [stripeUrl, setStripeUrl] = React.useState<string>("");

    // Auto-correct loaded item units from SQFT to PC if they are pieces products
    const items = React.useMemo(() => {
        return rawItems.map(item => {
            let resolvedUnit = item.unit || 'sqft';
            const codeUpper = (item.productName || item.description || '').toUpperCase();
            const skuUpper = (item.productId || item.sku || '').toUpperCase();
            
            if (
                skuUpper.startsWith('H') || 
                skuUpper.startsWith('COF') || 
                skuUpper.startsWith('JUM') || 
                skuUpper.startsWith('BAT') || 
                skuUpper.startsWith('A3') || 
                skuUpper.startsWith('A2') || 
                skuUpper.startsWith('A8') ||
                codeUpper.includes('TOILET') ||
                codeUpper.includes('SINK') ||
                codeUpper.includes('FAUCET') ||
                codeUpper.includes('VANITY') ||
                codeUpper.includes('DRAIN') ||
                codeUpper.includes('BATHTUB') ||
                codeUpper.includes('SHOWER')
            ) {
                resolvedUnit = 'PC';
            }
            return {
                ...item,
                unit: resolvedUnit
            };
        });
    }, [rawItems]);`;
    
  if (content.includes(targetInit)) {
    content = content.replace(targetInit, replacementInit);
    console.log("✅ Successfully injected self-healing useMemo loop inside QuotePrintTemplate!");
  } else {
    console.log("⚠️ Could not find target state initialization in QuotePrintTemplate.tsx.");
  }
  
  fs.writeFileSync(templatePath, content, 'utf8');
  console.log("QuotePrintTemplate.tsx self-healing patch completed successfully!");
  
} catch (err) {
  console.error("Error patching QuotePrintTemplate.tsx:", err.message);
}
