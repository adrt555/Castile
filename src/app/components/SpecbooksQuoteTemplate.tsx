"use client";

import React, { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Plus, Trash2, Folder, Layers, DollarSign, Image as ImageIcon, MapPin, Calendar, FileText, Hash, Printer, Search } from "lucide-react";
import { crmProducts } from "@/lib/crmProducts";
import laufenProducts from "@/lib/laufenProducts.json";
import bathonomyProducts from "@/lib/bathonomyProducts.json";

const allProducts = [
  ...crmProducts.map(p => ({ ...p, unit: "SQFT" as const })),
  ...(laufenProducts as any[]).map(p => ({ ...p, unit: "PC" as const })),
  ...(bathonomyProducts as any[]).map(p => ({ ...p, unit: "PC" as const }))
];

type Item = {
  id: string;
  code: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  discount?: number | string;
  discountType?: "$" | "%";
  imageUrl?: string;
};

type Area = {
  id: string;
  name: string;
  phase: string;
  items: Item[];
};

interface Props {
  initialData?: any;
  clients?: any[];
  onSave?: (data: any, redirectToProjects?: boolean) => Promise<void> | void;
}

export default function SpecbooksQuoteTemplate({ initialData, clients = [], onSave }: Props = {}) {
  const [isSaving, setIsSaving] = useState(false);
  const [productSearch, setProductSearch] = useState<{ areaId: string, itemId: string, query: string, results: typeof allProducts } | null>(null);
  const [stripeUrl, setStripeUrl] = useState<string>("");

  const [areas, setAreas] = useState<Area[]>(() => {
    if (!initialData?.areas) {
      return [
        {
          id: "area-1",
          name: "Master Bathroom",
          phase: "Phase 1: Wet Areas",
          items: [
            { id: "item-1", code: "RPMARCR2448PO", description: "Marmoris Cream 24x48 Polished", quantity: 310, unit: "SQFT", unitPrice: 2.98 },
            { id: "item-2", code: "DUNE-188464", description: "Theia Satin 35x35", quantity: 150, unit: "SQFT", unitPrice: 7.73 },
          ],
        },
      ];
    }

    return initialData.areas.map((area: any) => ({
      ...area,
      items: (area.items || []).map((item: any) => {
        // If code matches a Laufen, Roca sanitaryware, or Bathonomy product (which are PC products), auto-correct unit
        const matchingProduct = allProducts.find(p => p.sku === item.code || (p as any).id === item.code);
        let resolvedUnit = item.unit || "SQFT";
        let resolvedImageUrl = item.imageUrl;

        if (matchingProduct) {
          resolvedUnit = matchingProduct.unit;
          if (!resolvedImageUrl || resolvedImageUrl.startsWith('/api/product-image/')) {
            if ((matchingProduct as any).image) {
              resolvedImageUrl = (matchingProduct as any).image;
            }
          }
        } else {
          // Fallback: check SKU pattern prefixes
          const codeUpper = (item.code || '').toUpperCase();
          if (
            codeUpper.startsWith('H') || // Laufen SKUs start with H
            codeUpper.startsWith('COF') || // Bathonomy shower/drain set SKUs
            codeUpper.startsWith('JUM') || // Bathonomy faucet/sink SKUs
            codeUpper.startsWith('BAT') || // Bathonomy vanity SKUs
            codeUpper.startsWith('KRE') || // Bathonomy vanities
            codeUpper.startsWith('VAR') || // Bathonomy vanities
            codeUpper.startsWith('A3') || // Roca sanitaryware sinks/toilets
            codeUpper.startsWith('A2') || // Roca sanitaryware top washbasins
            codeUpper.startsWith('A8')    // Roca sanitaryware seats/accessories
          ) {
            resolvedUnit = "PC";
          }
        }
        return {
          ...item,
          unit: resolvedUnit,
          imageUrl: resolvedImageUrl,
          discount: item.discount ?? 0,
          discountType: item.discountType || "%"
        };
      })
    }));
  });

  const [metadata, setMetadata] = useState({
    clientId: initialData?.clientId || "",
    clientName: initialData?.client?.name || "John Doe Architecture",
    projectName: initialData?.name || "New Project Spec",
    projectAddress: initialData?.address || "123 Ocean Drive, Miami FL",
    date: initialData ? new Date(initialData.createdAt).toLocaleDateString() : new Date().toLocaleDateString(),
    quoteNumber: initialData?.projectNumber ? `PRJ-${initialData.projectNumber}` : "Draft",
    revision: "Rev 1",
  });

  const [status, setStatus] = useState(initialData?.status || "Draft");

  const handleMetadataChange = (field: keyof typeof metadata, value: string) => {
    setMetadata({ ...metadata, [field]: value });
  };

  const handleAreaChange = (areaId: string, field: keyof Area, value: string) => {
    setAreas((prev) => prev.map((a) => (a.id === areaId ? { ...a, [field]: value } : a)));
  };

  const handleItemChange = (areaId: string, itemId: string, field: keyof Item, value: any) => {
    setAreas((prev) =>
      prev.map((a) => {
        if (a.id === areaId) {
          return {
            ...a,
            items: a.items.map((i) => (i.id === itemId ? { ...i, [field]: value } : i)),
          };
        }
        return a;
      })
    );
  };

  const addItem = (areaId: string) => {
    const newItem: Item = {
      id: `item-${Date.now()}`,
      code: "",
      description: "",
      quantity: 0,
      unit: "SQFT",
      unitPrice: 0,
      discount: 0,
      discountType: "%",
    };
    setAreas((prev) => prev.map((a) => (a.id === areaId ? { ...a, items: [...a.items, newItem] } : a)));
  };

  const removeItem = (areaId: string, itemId: string) => {
    setAreas((prev) => prev.map((a) => (a.id === areaId ? { ...a, items: a.items.filter((i) => i.id !== itemId) } : a)));
  };

  const addArea = () => {
    const newArea: Area = {
      id: `area-${Date.now()}`,
      name: "New Area",
      phase: "Phase / Scope",
      items: [],
    };
    setAreas((prev) => [...prev, newArea]);
  };

  const removeArea = (areaId: string) => {
    setAreas((prev) => prev.filter((a) => a.id !== areaId));
  };

  const getItemTotal = (item: Item) => {
    const gross = (item.quantity || 0) * (item.unitPrice || 0);
    const discVal = parseFloat(String(item.discount || 0)) || 0;
    const discType = item.discountType || "%";
    const discountAmount = discType === "%" ? gross * (discVal / 100) : discVal;
    return Math.max(0, gross - discountAmount);
  };

  const getAreaTotal = (area: Area) => {
    return area.items.reduce((sum, item) => sum + getItemTotal(item), 0);
  };

  const subtotal = areas.reduce((sum, area) => sum + getAreaTotal(area), 0);
  const tax = subtotal * 0.07;
  const grandTotal = subtotal + tax;

  useEffect(() => {
    if (initialData?.id && grandTotal > 0 && status !== 'Paid') {
      fetch("/api/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quoteId: initialData.id,
          displayId: metadata.quoteNumber || `PRJ-${initialData.projectNumber || initialData.id}`,
          amount: grandTotal,
          clientName: metadata.clientName,
          documentType: 'PROJECT'
        })
      })
      .then(res => res.json())
      .then(data => {
        if (data.url) {
          setStripeUrl(data.url);
        }
      })
      .catch(err => console.error("Stripe URL fetch error:", err));
    }
  }, [initialData?.id, initialData?.projectNumber, grandTotal, status, metadata.quoteNumber, metadata.clientName]);

  const effectivePaymentUrl = stripeUrl || (typeof window !== 'undefined' ? `${window.location.origin}/invoice/${initialData?.id || 'project'}` : 'https://www.castileusa.com');

  const handlePrint = () => {
    const printContent = document.getElementById("specbooks-template");
    if (!printContent) return;

    const iframe = document.createElement("iframe");
    iframe.style.position = "absolute";
    iframe.style.width = "0px";
    iframe.style.height = "0px";
    iframe.style.border = "none";
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentWindow?.document;
    if (!iframeDoc) return;

    // Grab the existing styles from the main document to keep Tailwind working
    const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
      .map(s => s.outerHTML)
      .join('\n');

    iframeDoc.open();
    iframeDoc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Specbooks Presentation</title>
          ${styles}
          <style>
            @page { margin: 0.35in; size: letter; }
            body { background: white !important; margin: 0; padding: 0; }
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            
            /* Prevent awkward breaks */
            section, footer { break-inside: avoid; page-break-inside: avoid; }
            
            /* Inputs look like text in print */
            input, textarea, select { border: none !important; background: transparent !important; box-shadow: none !important; outline: none !important; }
            
            /* Ensure the layout fits within the page */
            #specbooks-template { width: 100% !important; max-width: none !important; border: none !important; box-shadow: none !important; margin: 0 !important; padding: 0 !important; }
            
            /* Hide print controls */
            .print-hide, .print\\:hidden { display: none !important; }
          </style>
        </head>
        <body>
          ${printContent.outerHTML}
        </body>
      </html>
    `);
    iframeDoc.close();

    // Small delay to ensure CSS is parsed inside iframe before printing
    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      
      // Cleanup after print dialog closes (safeguard)
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1000);
    }, 250);
  };

  const handleImageUpload = async (areaId: string, itemId: string, code: string, file?: File) => {
    if (!file) return;
    if (!code) {
      alert("Please enter an Item Code first so the image can be saved to the product.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("sku", code);

    try {
      const res = await fetch("/api/upload-product-image", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        // Append timestamp to bypass browser cache
        handleItemChange(areaId, itemId, "imageUrl", `${data.url}?t=${Date.now()}`);
      }
    } catch (e) {
      console.error(e);
      alert("Failed to upload image.");
    }
  };

  const handleItemSearch = (areaId: string, itemId: string, query: string) => {
    handleItemChange(areaId, itemId, "code", query);

    if (query.length < 2) {
      setProductSearch(null);
      // Optimistically guess the image path if they just typed a code
      const matchingProduct = allProducts.find(p => p.sku === query);
      const safeSku = query.replace(/[^a-zA-Z0-9_-]/g, "");
      const img = (matchingProduct as any)?.image || (query ? `/api/product-image/${safeSku}` : "");
      handleItemChange(areaId, itemId, "imageUrl", img);
      return;
    }

    const lowerQuery = query.toLowerCase();
    const words = lowerQuery.split(/\s+/).filter(Boolean);
    const results = words.length === 0 ? [] : allProducts.filter(p => {
      const searchStr = `${p.sku || ''} ${p.name || ''} ${p.collection || ''} ${p.category || ''} ${p.size || ''} ${p.description || ''}`.toLowerCase();
      return words.every(word => searchStr.includes(word));
    }).slice(0, 8); // top 8 results

    setProductSearch({ areaId, itemId, query, results });
  };

  const selectProduct = (areaId: string, itemId: string, product: typeof allProducts[0]) => {
    handleItemChange(areaId, itemId, "code", product.sku);
    handleItemChange(areaId, itemId, "description", product.name);
    handleItemChange(areaId, itemId, "unitPrice", product.sellingPricePerSqft);
    handleItemChange(areaId, itemId, "unit", product.unit);
    
    // Set product image URL from catalog or API fallback
    const safeSku = (product.sku || "").replace(/[^a-zA-Z0-9_-]/g, "");
    const img = (product as any).image || (safeSku ? `/api/product-image/${safeSku}` : "");
    handleItemChange(areaId, itemId, "imageUrl", img);
    
    setProductSearch(null);
  };

  const handleSaveData = async (redirectToProjects = false) => {
    if (!onSave) return;
    setIsSaving(true);
    const data = {
      clientId: metadata.clientId,
      clientName: metadata.clientName,
      name: metadata.projectName,
      address: metadata.projectAddress,
      total: grandTotal,
      status: status,
      areas: areas.map(a => ({
        ...a,
      })),
    };
    try {
      await onSave(data, redirectToProjects);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9fafb] p-8 text-slate-800 font-sans print:hidden">
      <div id="specbooks-template" className="max-w-6xl mx-auto bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        
        {/* BRAND HEADER */}
        <header className="border-b border-slate-200 p-8 lg:p-12 print:p-4 print:pb-3 bg-white">
          <div className="flex flex-col lg:flex-row justify-between items-start gap-8 print:flex-row">
            <div className="space-y-6 flex-1">
              {/* Logo Header */}
              <div className="flex items-center gap-4">
                <img src="/castile_logo_new.png" alt="Castile Logo" className="h-12 w-auto object-contain print:h-10 shrink-0" />
                <div>
                  <h1 className="text-2xl print:text-xl font-black tracking-tight text-slate-900 uppercase">Castile Studio Inc.</h1>
                  <p className="text-xs print:text-[10px] font-semibold tracking-widest text-slate-400 uppercase">Architectural Surfaces</p>
                </div>
              </div>

              {/* Project Meta Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:gap-4">
                <div className="group border-b border-transparent hover:border-slate-200 focus-within:border-slate-400 transition-colors">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                    <Folder className="w-3.5 h-3.5" /> Client Name
                  </div>
                  {/* Client Info Textarea + CRM Select */}
                  <div className="flex flex-col gap-2">
                    <span className="hidden print:inline text-sm font-semibold text-slate-800 whitespace-pre-wrap">
                      {metadata.clientName}
                    </span>
                    <textarea
                      value={metadata.clientName}
                      onChange={(e) => handleMetadataChange("clientName", e.target.value)}
                      rows={3}
                      className="w-full bg-transparent text-sm print:hidden font-semibold text-slate-800 outline-none placeholder:text-slate-300 resize-none overflow-hidden"
                      placeholder="Enter Client Name & Info"
                    />
                    <select
                      onChange={(e) => {
                        const selectedClient = clients.find(c => c.id === e.target.value);
                        if (selectedClient) {
                          handleMetadataChange("clientId", selectedClient.id);
                          const clientInfo = [
                            selectedClient.name,
                            selectedClient.company,
                            selectedClient.email,
                            selectedClient.phone,
                          ].filter(Boolean).join('\n');
                          handleMetadataChange("clientName", clientInfo);
                        }
                      }}
                      className="w-full bg-slate-50 text-xs font-semibold text-slate-500 outline-none cursor-pointer p-1.5 rounded border border-slate-200 print:hidden"
                      value=""
                    >
                      <option value="" disabled>Autofill from CRM...</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id}>{c.name} {c.company ? `- ${c.company}` : ''}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="group border-b border-transparent hover:border-slate-200 focus-within:border-slate-400 transition-colors">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                    <MapPin className="w-3.5 h-3.5" /> Project Location
                  </div>
                  <span className="hidden print:inline text-sm font-semibold text-slate-800 whitespace-pre-wrap">
                    {metadata.projectAddress}
                  </span>
                  <textarea
                    value={metadata.projectAddress}
                    onChange={(e) => handleMetadataChange("projectAddress", e.target.value)}
                    rows={2}
                    className="w-full bg-transparent text-sm print:hidden font-semibold text-slate-800 outline-none placeholder:text-slate-300 resize-none overflow-hidden"
                    placeholder="Enter Project Address"
                  />
                </div>
              </div>
            </div>

            {/* Document Info */}
            <div className="bg-slate-50 p-6 print:p-4 rounded-lg border border-slate-100 min-w-[280px] print:min-w-[200px] relative">
              {(status === "Paid" || status === "Delivered") && (
                <div style={{
                  position: 'absolute',
                  right: '12px',
                  top: '-14px',
                  border: '3px double #10b981',
                  color: '#10b981',
                  fontSize: '12px',
                  fontWeight: 900,
                  textTransform: 'uppercase',
                  padding: '2px 8px',
                  borderRadius: '4px',
                  transform: 'rotate(-10deg)',
                  opacity: 0.95,
                  letterSpacing: '0.12em',
                  fontFamily: "'Courier New', Courier, monospace",
                  pointerEvents: 'none',
                  zIndex: 30,
                  background: 'rgba(255, 255, 255, 0.95)',
                  boxShadow: '0 0 4px rgba(16, 185, 129, 0.15)',
                  display: 'inline-block'
                }}>
                  Paid in Full
                </div>
              )}
              <div className="text-[10px] print:text-[9px] font-black text-slate-400 uppercase tracking-widest mb-4">Specification & Quote</div>
              <div className="space-y-3">
                <div className="flex justify-between items-center group">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase"><FileText className="w-3.5 h-3.5"/> Quote #</span>
                  <span className="hidden print:inline text-right text-sm font-bold text-slate-900">
                    {metadata.quoteNumber}
                  </span>
                  <input 
                    value={metadata.quoteNumber} 
                    onChange={(e) => handleMetadataChange("quoteNumber", e.target.value)}
                    className="text-right bg-transparent text-sm font-bold text-slate-900 outline-none hover:bg-white focus:bg-white rounded px-1 -mr-1 print:hidden" 
                  />
                </div>
                <div className="flex justify-between items-center group">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase"><Calendar className="w-3.5 h-3.5"/> Date</span>
                  <span className="hidden print:inline text-right text-sm font-semibold text-slate-700">
                    {metadata.date}
                  </span>
                  <input 
                    value={metadata.date} 
                    onChange={(e) => handleMetadataChange("date", e.target.value)}
                    className="text-right bg-transparent text-sm font-semibold text-slate-700 outline-none hover:bg-white focus:bg-white rounded px-1 -mr-1 print:hidden" 
                  />
                </div>
                <div className="flex justify-between items-center group">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase"><Layers className="w-3.5 h-3.5"/> Project Name</span>
                  <span className="hidden print:inline text-right text-sm font-semibold text-slate-700">
                    {metadata.projectName}
                  </span>
                  <input 
                    value={metadata.projectName} 
                    onChange={(e) => handleMetadataChange("projectName", e.target.value)}
                    className="text-right bg-transparent text-sm font-semibold text-slate-700 outline-none hover:bg-white focus:bg-white rounded px-1 -mr-1 print:hidden" 
                    placeholder="Enter Project Name"
                  />
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* AREAS AND ITEMS */}
        <div className="p-8 lg:p-12 print:p-4 print:py-3 space-y-12 print:space-y-6">
          {areas.map((area) => (
            <section key={area.id} className="relative group print:break-inside-avoid">
              
              {/* Area Header */}
              <div className="flex justify-between items-end mb-6 print:mb-3 border-b-2 border-slate-900 pb-4 print:pb-2">
                <div className="flex-1">
                  <div className="inline-flex items-center bg-slate-100 rounded text-slate-500 text-[10px] font-bold uppercase tracking-widest px-2 py-1 mb-2 hover:bg-slate-200 transition-colors focus-within:bg-slate-200">
                    <span className="hidden print:inline">
                      {area.phase}
                    </span>
                    <input
                      value={area.phase}
                      onChange={(e) => handleAreaChange(area.id, "phase", e.target.value)}
                      className="bg-transparent outline-none w-auto min-w-[150px] print:hidden"
                      placeholder="e.g. Phase 1"
                    />
                  </div>
                  <span className="hidden print:block text-2xl font-black text-slate-900 tracking-tight">
                    {area.name}
                  </span>
                  <input
                    value={area.name}
                    onChange={(e) => handleAreaChange(area.id, "name", e.target.value)}
                    className="block w-full bg-transparent text-2xl font-black text-slate-900 tracking-tight outline-none placeholder:text-slate-300 print:hidden"
                    placeholder="Enter Area Name (e.g., Master Bathroom)"
                  />
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Area Subtotal</div>
                  <div className="text-xl font-bold text-slate-800">${getAreaTotal(area).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
              </div>

              {/* Items Grid */}
              <div className="space-y-4 print:space-y-2">
                {/* Headers */}
                <div className="hidden lg:grid print:grid grid-cols-[70px_2fr_1.1fr_75px_65px_85px_100px_105px_35px] print:grid-cols-[40px_2.4fr_1.1fr_40px_35px_70px_60px_80px] gap-3 print:gap-2 px-4 print:px-2 text-[10px] print:text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <div>Image</div>
                  <div>Specification</div>
                  <div>Code</div>
                  <div className="text-right">Qty</div>
                  <div className="text-center">Unit</div>
                  <div className="text-right">Price</div>
                  <div className="text-right">Discount</div>
                  <div className="text-right">Total</div>
                  <div></div>
                </div>

                {area.items.map((item) => (
                  <div key={item.id} className="grid grid-cols-1 lg:grid-cols-[70px_2fr_1.1fr_75px_65px_85px_100px_105px_35px] print:grid-cols-[40px_2.4fr_1.1fr_40px_35px_70px_60px_80px] gap-3 print:gap-2 items-center bg-white border border-slate-200 rounded-lg p-4 transition-all hover:shadow-md hover:border-slate-300 group/item print:p-1.5 print:border-b print:border-slate-200 print:rounded-none">
                    {/* Image Spec */}
                    <label className="w-16 h-16 print:w-10 print:h-10 bg-slate-100 rounded border border-slate-200 flex items-center justify-center shrink-0 cursor-pointer overflow-hidden relative group/img">
                      {item.imageUrl ? (
                        <img 
                          src={item.imageUrl} 
                          alt="Product" 
                          className="w-full h-full object-cover" 
                          onError={(e) => {
                            // If the guessed image fails to load, clear it so we show the placeholder
                            handleItemChange(area.id, item.id, "imageUrl", "");
                          }}
                        />
                      ) : (
                        <ImageIcon className="w-5 h-5 print:w-4 print:h-4 text-slate-300" />
                      )}
                      
                      {/* Upload Overlay */}
                      <div className="absolute inset-0 bg-black/40 hidden group-hover/img:flex items-center justify-center print:hidden">
                        <span className="text-white text-[9px] font-bold uppercase tracking-wider text-center">Upload<br/>Image</span>
                      </div>
                      
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={(e) => handleImageUpload(area.id, item.id, item.code, e.target.files?.[0])}
                      />
                    </label>

                    {/* Description */}
                    <div>
                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 lg:hidden print:hidden">Description</div>
                      <textarea
                        value={item.description}
                        onChange={(e) => handleItemChange(area.id, item.id, "description", e.target.value)}
                        rows={2}
                        className="w-full bg-transparent text-sm print:hidden font-semibold text-slate-800 outline-none placeholder:text-slate-300 resize-none overflow-hidden"
                        placeholder="Item Description"
                      />
                      <div className="hidden print:block text-xs font-semibold text-slate-800 whitespace-pre-wrap">
                        {item.description || "-"}
                      </div>
                    </div>

                    {/* Code */}
                    <div className="relative">
                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 lg:hidden print:hidden">Item Code</div>
                      <div className="relative flex items-center group/search print:hidden">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-0 print:hidden" />
                        <input
                          value={item.code}
                          onChange={(e) => handleItemSearch(area.id, item.id, e.target.value)}
                          onFocus={(e) => {
                            if (e.target.value.length >= 2) handleItemSearch(area.id, item.id, e.target.value);
                          }}
                          onBlur={() => setTimeout(() => setProductSearch(null), 200)}
                          className="w-full bg-transparent text-xs font-mono text-slate-500 outline-none placeholder:text-slate-300 uppercase pl-5"
                          placeholder="SEARCH..."
                        />
                      </div>
                      <div className="hidden print:block text-xs font-mono font-bold text-slate-600 truncate">
                        {item.code || "-"}
                      </div>

                      {/* Dropdown Search Results */}
                      {productSearch?.areaId === area.id && productSearch?.itemId === item.id && productSearch.results.length > 0 && (
                        <div className="absolute top-full left-0 mt-1 w-80 bg-white border border-slate-200 shadow-xl rounded-lg z-50 overflow-hidden print:hidden">
                          {productSearch.results.map(product => (
                            <button
                              key={product.id}
                              onClick={() => selectProduct(area.id, item.id, product)}
                              className="w-full text-left px-3 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-0 flex items-center gap-2.5 transition-colors"
                            >
                              {(product as any).image ? (
                                <img src={(product as any).image} alt="" className="w-10 h-10 object-cover rounded border border-slate-200 shrink-0 bg-slate-50" />
                              ) : (
                                <div className="w-10 h-10 bg-slate-100 rounded border border-slate-200 shrink-0 flex items-center justify-center text-[10px] text-slate-400 font-bold">No Image</div>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-center gap-1">
                                  <span className="text-xs font-bold text-slate-900 truncate">{product.sku}</span>
                                  <span className="text-[10px] font-bold text-amber-600 shrink-0">${product.sellingPricePerSqft.toFixed(2)}/{product.unit.toLowerCase()}</span>
                                </div>
                                <div className="text-[10px] text-slate-500 truncate">{product.name}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Qty */}
                    <div>
                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 lg:hidden print:hidden">Qty</div>
                      <input
                        type="number"
                        value={item.quantity || ""}
                        onChange={(e) => handleItemChange(area.id, item.id, "quantity", parseFloat(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-slate-200 rounded px-2 py-1.5 text-sm font-semibold text-slate-800 text-right outline-none focus:border-slate-400 focus:bg-white transition-colors print:hidden"
                        placeholder="0"
                      />
                      <div className="hidden print:block text-xs font-bold text-slate-800 text-right">
                        {item.quantity || 0}
                      </div>
                    </div>

                    {/* Unit */}
                    <div>
                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 lg:hidden print:hidden">Unit</div>
                      <select
                        value={item.unit}
                        onChange={(e) => handleItemChange(area.id, item.id, "unit", e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded px-1.5 py-1.5 text-xs font-bold text-slate-700 outline-none focus:border-slate-400 focus:bg-white transition-colors cursor-pointer print:hidden"
                      >
                        <option value="SQFT">SQFT</option>
                        <option value="PC">PC</option>
                      </select>
                      <div className="hidden print:block text-xs font-bold text-slate-700 text-center">
                        {item.unit || "SQFT"}
                      </div>
                    </div>

                    {/* Price */}
                    <div>
                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 lg:hidden print:hidden">Unit Price</div>
                      <div className="relative print:hidden">
                        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">$</span>
                        <input
                          type="number"
                          value={item.unitPrice || ""}
                          onChange={(e) => handleItemChange(area.id, item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                          className="w-full bg-slate-50 border border-slate-200 rounded pl-5 pr-1.5 py-1.5 text-sm font-semibold text-slate-800 text-right outline-none focus:border-slate-400 focus:bg-white transition-colors"
                          placeholder="0.00"
                        />
                      </div>
                      <div className="hidden print:block text-xs font-semibold text-slate-800 text-right whitespace-nowrap">
                        ${(item.unitPrice || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>

                    {/* Discount */}
                    <div>
                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 lg:hidden print:hidden">Discount</div>
                      <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded px-1 py-1 focus-within:border-amber-400 focus-within:bg-white transition-colors print:hidden">
                        <input
                          type="number"
                          step="0.01"
                          value={item.discount !== undefined && item.discount !== null ? item.discount : ""}
                          onChange={(e) => handleItemChange(area.id, item.id, "discount", e.target.value)}
                          className="w-full bg-transparent text-xs font-semibold text-slate-800 text-right outline-none placeholder:text-slate-300"
                          placeholder="0"
                        />
                        <button
                          type="button"
                          onClick={() => handleItemChange(area.id, item.id, "discountType", (item.discountType || "%") === "%" ? "$" : "%")}
                          className="text-[10px] font-extrabold text-amber-700 hover:bg-amber-100 bg-amber-50 px-1 py-0.5 rounded border border-amber-200 transition-colors shrink-0 cursor-pointer"
                          title="Click to toggle between % and $"
                        >
                          {item.discountType || "%"}
                        </button>
                      </div>
                      <div className="hidden print:block text-xs font-semibold text-amber-800 text-right whitespace-nowrap">
                        {item.discount ? `${item.discount}${item.discountType || "%"}` : "-"}
                      </div>
                    </div>

                    {/* Line Total */}
                    <div className="text-right lg:pr-2">
                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 lg:hidden print:hidden">Line Total</div>
                      <div className="text-sm print:hidden font-bold text-slate-900 bg-slate-50 py-1.5 px-2 rounded border border-slate-100">
                        ${getItemTotal(item).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                      <div className="hidden print:block text-xs font-bold text-slate-900 text-right whitespace-nowrap">
                        ${getItemTotal(item).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end print:hidden">
                      <button 
                        onClick={() => removeItem(area.id, item.id)}
                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors opacity-0 group-hover/item:opacity-100 focus:opacity-100"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Area Controls */}
              <div className="mt-4 flex gap-3 print:hidden opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => addItem(area.id)}
                  className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Specification Line
                </button>
                <button
                  onClick={() => removeArea(area.id)}
                  className="flex items-center gap-1.5 text-xs font-bold text-red-500 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded transition-colors ml-auto"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove Area
                </button>
              </div>
            </section>
          ))}

          {/* Add Area Button */}
          <div className="pt-6 border-t border-slate-200 border-dashed print:hidden">
            <button
              onClick={addArea}
              className="flex items-center justify-center gap-2 w-full py-4 rounded-lg border-2 border-dashed border-slate-300 text-slate-500 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50 transition-all font-bold text-sm"
            >
              <Plus className="w-5 h-5" /> Add New Architectural Area
            </button>
          </div>
        </div>

        {/* GRAND TOTAL SUMMARY */}
        <footer className="bg-slate-900 text-white p-8 lg:p-12 print:p-4 print:mt-4 print:break-inside-avoid mt-8">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-8 print:flex-row">
            
            {/* Left Corner: Small Rectangle with Payment QR Code */}
            <div className="bg-white text-slate-900 p-4 rounded-xl border border-slate-200 shadow-md flex items-center gap-4 shrink-0 print:border-slate-300">
              {status === "Paid" ? (
                <div className="flex flex-col items-center justify-center p-3 text-center w-36 h-36 bg-emerald-50 rounded-lg border border-emerald-200">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center mb-1">
                    <svg className="w-6 h-6 text-emerald-700" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="text-xs font-black text-emerald-800 uppercase tracking-wider">Paid in Full</span>
                </div>
              ) : (
                <>
                  <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm flex items-center justify-center">
                    <QRCodeSVG 
                      value={effectivePaymentUrl} 
                      size={140} 
                      level="L" 
                      includeMargin={true}
                      marginSize={2}
                      shapeRendering="crispEdges"
                      fgColor="#000000"
                      bgColor="#ffffff"
                      style={{ width: "140px", height: "140px", display: "block" }}
                    />
                  </div>
                  <div className="flex flex-col justify-center max-w-[150px]">
                    <span className="text-xs font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      💳 Scan to Pay
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium leading-relaxed mt-1">
                      Scan with smartphone camera to pay online.
                    </span>
                    {stripeUrl && (
                      <a 
                        href={stripeUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-[10px] font-bold text-blue-600 hover:underline mt-1.5 truncate"
                      >
                        Payment link →
                      </a>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Right Corner: Grand Total Box */}
            <div className="bg-white/10 rounded-xl p-6 min-w-[300px] border border-white/20 space-y-3">
              <div className="flex justify-between items-center text-slate-300 text-xs font-bold uppercase tracking-widest">
                <span>Subtotal</span>
                <span className="font-semibold text-white">${subtotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center text-slate-300 text-xs font-bold uppercase tracking-widest border-b border-white/10 pb-2">
                <span>Sales Tax (7%)</span>
                <span className="font-semibold text-white">${tax.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between items-center text-slate-300 text-xs font-bold uppercase tracking-widest pt-1">
                <span className="flex items-center gap-1.5"><DollarSign className="w-4 h-4" /> Total Estimate</span>
                <span className="text-2xl font-black text-white">${grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>

          </div>
        </footer>

        {/* Footer Terms Note placed cleanly at bottom of page */}
        <div className="text-center text-xs text-slate-500 font-medium mt-4 print:mt-3 print:mb-2 print:break-inside-avoid">
          <p>Prices valid for 30 days. Please review all specifications carefully. Lead times vary by product and availability.</p>
        </div>

      </div>

      {/* Floating Actions */}
      <div className="fixed bottom-8 right-8 flex gap-4 items-center print:hidden z-50 text-white font-sans">
        {onSave && (
          <>
            <div className="relative">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={`px-6 py-4 rounded-full shadow-xl border text-sm font-bold outline-none cursor-pointer appearance-none transition-all duration-200 text-center pr-10 pl-6 border-slate-200 text-white
                  ${status === 'Approved' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                  ${status === 'Paid' ? 'bg-green-600 hover:bg-green-700' : ''}
                  ${status === 'Sent' ? 'bg-blue-600 hover:bg-blue-700' : ''}
                  ${status === 'In Production' ? 'bg-orange-600 hover:bg-orange-700' : ''}
                  ${status === 'Installed' ? 'bg-teal-600 hover:bg-teal-700' : ''}
                  ${status === 'Lost' ? 'bg-red-600 hover:bg-red-700' : ''}
                  ${status === 'Draft' ? 'bg-zinc-800 hover:bg-zinc-700' : ''}
                `}
              >
                <option value="Draft" className="bg-white text-zinc-900 font-semibold">Status: Draft</option>
                <option value="Sent" className="bg-white text-zinc-900 font-semibold">Status: Sent</option>
                <option value="Approved" className="bg-white text-zinc-900 font-semibold">Status: Approved</option>
                <option value="Paid" className="bg-white text-zinc-900 font-semibold">Status: Paid</option>
                <option value="In Production" className="bg-white text-zinc-900 font-semibold">Status: In Production</option>
                <option value="Installed" className="bg-white text-zinc-900 font-semibold">Status: Installed</option>
                <option value="Lost" className="bg-white text-zinc-900 font-semibold">Status: Lost</option>
              </select>
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-white font-bold">
                ▼
              </div>
            </div>
            <button
              onClick={() => handleSaveData(true)}
              disabled={isSaving}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-4 rounded-full shadow-xl transition-all active:scale-95 flex items-center justify-center font-bold text-sm disabled:opacity-50 gap-2 border border-emerald-500/20"
            >
              {isSaving ? "Saving..." : "Save & Exit"}
            </button>
            <button
              onClick={() => handleSaveData(false)}
              disabled={isSaving}
              className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-4 rounded-full shadow-xl transition-all active:scale-95 flex items-center justify-center font-bold text-sm disabled:opacity-50 border border-amber-500/20"
            >
              {isSaving ? "Saving..." : "Save Project"}
            </button>
          </>
        )}
        <button
          onClick={handlePrint}
          className="bg-slate-900 text-white p-4 rounded-full shadow-xl hover:bg-slate-800 transition-colors flex items-center justify-center group"
        >
          <Printer className="w-6 h-6" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out pl-0 group-hover:pl-3 font-bold text-sm">
            Print Presentation
          </span>
        </button>
      </div>
    </div>
  );
}
