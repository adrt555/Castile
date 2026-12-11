const fs = require('fs');
const path = require('path');

const templatePath = path.join(__dirname, '..', 'src', 'app', 'admin', 'orders', 'QuotePrintTemplate.tsx');

try {
  let content = fs.readFileSync(templatePath, 'utf8');
  
  // 1. Replace the static QTY (SQFT) table header with a dynamic evaluation
  const targetHeader = `<th className="right" style={{ width: 100 }}>QTY (SQFT)</th>`;
  const replacementHeader = `{(() => {
                                                    const roomItems = items.filter(i => (i.room || 'General') === roomName);
                                                    const hasPieces = roomItems.some(i => i.unit && i.unit.toLowerCase() === 'pc');
                                                    const hasSqft = roomItems.some(i => !i.unit || i.unit.toLowerCase() === 'sqft');
                                                    let qtyHeader = 'QTY';
                                                    if (hasPieces && hasSqft) {
                                                        qtyHeader = 'QTY (SQFT / pieces)';
                                                    } else if (hasSqft) {
                                                        qtyHeader = 'QTY (SQFT)';
                                                    } else if (hasPieces) {
                                                        qtyHeader = 'QTY (pieces)';
                                                    }
                                                    return <th className="right" style={{ width: 100 }}>{qtyHeader}</th>;
                                                })()}`;
                                                
  if (content.includes(targetHeader)) {
    content = content.replace(targetHeader, replacementHeader);
    console.log("✅ Successfully replaced the QTY table header with the dynamic version!");
  } else {
    console.log("⚠️ Could not find target QTY table header in QuotePrintTemplate.tsx.");
  }
  
  // 2. Replace {item.unit || 'sqft'} globally to render 'pieces' for PC items
  const targetUnit = `{item.unit || 'sqft'}`;
  const replacementUnit = `{item.unit && item.unit.toLowerCase() === 'pc' ? 'pieces' : (item.unit || 'sqft')}`;
  
  if (content.includes(targetUnit)) {
    // Replace all occurrences
    content = content.split(targetUnit).join(replacementUnit);
    console.log("✅ Successfully updated all item unit displays to show 'pieces' for PC items!");
  } else {
    console.log("⚠️ Could not find target item.unit render string in QuotePrintTemplate.tsx.");
  }
  
  fs.writeFileSync(templatePath, content, 'utf8');
  console.log("QuotePrintTemplate.tsx updated successfully!");
  
} catch (err) {
  console.error("Error patching QuotePrintTemplate.tsx:", err.message);
}
