"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { getOrderById, updateOrderStatus } from "@/app/actions/orderActions";
import { getPurchaseOrderByNumber } from "@/app/actions/purchaseOrderActions";
import QuotePrintTemplate from "../../admin/orders/QuotePrintTemplate";
import { formatClientEmail } from "@/lib/types";

export default function PublicInvoicePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [order, setOrder] = useState<any>(null);
    const [client, setClient] = useState<any>(null);
    const [isSuccess, setIsSuccess] = useState(false);
    const [isPO, setIsPO] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isPaying, setIsPaying] = useState(false);

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const successParam = urlParams.get('success') === 'true';
        if (successParam) {
            setIsSuccess(true);
        }

        getOrderById(id).then(data => {
            if (data) {
                setOrder(data);
                setClient(data.client || { name: 'Valued Client', email: '', phone: '' });
                setIsLoading(false);
                if (successParam && data.status !== 'Paid') {
                    updateOrderStatus(data.id, 'Paid').catch(console.error);
                }
            } else {
                // Try searching in Purchase Orders
                getPurchaseOrderByNumber(id).then(poData => {
                    if (poData) {
                        setIsPO(true);
                        setOrder({
                            id: poData.id,
                            orderNumber: poData.poNumber as any,
                            status: poData.status,
                            createdAt: poData.createdAt,
                            subtotal: poData.subtotal,
                            discount: 0,
                            freight: poData.freight,
                            tax: poData.tax,
                            total: poData.total,
                            notes: poData.notes,
                            items: poData.items.map(item => ({
                                productName: item.description,
                                colorName: '',
                                size: '',
                                quantitySqft: item.boxes * item.sqftPerBox,
                                unitPrice: item.unitCost,
                                totalPrice: item.totalLineCost,
                                sku: item.sku,
                                unit: 'sqft',
                                discount: '0',
                                discountType: '%'
                            }))
                        });
                        setClient({
                            name: poData.manufacturer,
                            company: "Manufacturer Partners",
                            email: "Adrian@castileusa.com",
                            phone: "",
                            address: "",
                        });
                    }
                    setIsLoading(false);
                });
            }
        }).catch(() => {
            setIsLoading(false);
        });
    }, [id]);

    const handlePayNow = async () => {
        if (!order) return;
        setIsPaying(true);
        try {
            const res = await fetch("/api/create-checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    quoteId: order.orderNumber?.toString().padStart(4, '0') || order.id,
                    displayId: order.orderNumber?.toString().padStart(4, '0') || order.id,
                    amount: order.total,
                    clientName: client?.name || '',
                    documentType: isPO ? 'PURCHASE ORDER' : 'ORDER'
                })
            });
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                alert("Failed to initialize checkout. Please try again.");
                setIsPaying(false);
            }
        } catch (err) {
            console.error("Payment error:", err);
            alert("Payment gateway error. Please try again.");
            setIsPaying(false);
        }
    };

    const handlePrint = () => {
        const printContent = document.getElementById("quote-print-template");
        if (!printContent) {
            window.print();
            return;
        }

        const iframe = document.createElement("iframe");
        iframe.style.position = "absolute";
        iframe.style.width = "0px";
        iframe.style.height = "0px";
        iframe.style.border = "none";
        document.body.appendChild(iframe);

        const iframeDoc = iframe.contentWindow?.document;
        if (!iframeDoc) return;

        const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
            .map(s => s.outerHTML)
            .join('\n');

        iframeDoc.open();
        iframeDoc.write(`
            <html>
                <head>
                    <title>Castile Studio Invoice #${order?.orderNumber?.toString().padStart(4, '0') || order?.id || ''}</title>
                    ${styles}
                    <style>
                        @media print {
                            body { margin: 0; padding: 0; }
                            #quote-print-template { display: block !important; }
                        }
                    </style>
                </head>
                <body>
                    ${printContent.outerHTML}
                </body>
            </html>
        `);
        iframeDoc.close();

        setTimeout(() => {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            setTimeout(() => {
                if (document.body.contains(iframe)) {
                    document.body.removeChild(iframe);
                }
            }, 1000);
        }, 300);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#0d0f12] text-white flex flex-col items-center justify-center p-6">
                <div className="w-14 h-14 border-4 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mb-4" />
                <p className="text-zinc-400 font-mono text-xs uppercase tracking-[0.25em]">Verifying Order Record...</p>
            </div>
        );
    }

    if (!order || !client) {
        return (
            <div className="min-h-screen bg-[#0d0f12] text-white flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-[#161a20] p-8 sm:p-10 rounded-3xl shadow-2xl border border-white/10 text-center space-y-6">
                    <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto border border-white/10">
                        <svg className="w-8 h-8 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-white mb-2">Invoice Not Found</h1>
                        <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                            We couldn&apos;t find an invoice matching reference <code className="bg-white/10 px-2 py-0.5 rounded text-amber-400 font-mono">#{id}</code>. Please check the QR link or contact our logistics desk.
                        </p>
                    </div>
                    <div className="pt-2 flex flex-col sm:flex-row gap-3">
                        <a 
                            href="mailto:Adrian@castileusa.com" 
                            className="flex-1 py-3 px-4 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-md text-center"
                        >
                            Contact Support
                        </a>
                        <Link 
                            href="/" 
                            className="flex-1 py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold rounded-xl text-xs uppercase tracking-wider transition-all text-center"
                        >
                            Return Home
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const printItems = order.items.map((item: any) => ({
        productName: item.productName,
        colorName: item.colorName,
        size: item.size,
        quantitySqft: item.quantitySqft,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        discount: item.discount,
        discountType: item.discountType,
        room: item.room || 'General',
        unit: item.unit || 'sqft',
        sku: item.sku,
        imageUrl: item.imageUrl
    }));

    const isOrderPaid = isSuccess || order.status === 'Paid' || order.status === 'Delivered';
    const displayOrderNum = isPO ? order.orderNumber : `#${order.orderNumber?.toString().padStart(4, '0') || order.id.slice(0, 8)}`;

    return (
        <div className="min-h-screen bg-[#0a0c0f] text-zinc-100 pb-24 print:bg-white print:pb-0">
            {/* Top Navigation / Brand Bar */}
            <header className="border-b border-white/10 bg-[#0d0f13]/80 backdrop-blur-md sticky top-0 z-40 print:hidden">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
                    <Link href="/" className="flex items-center gap-3 group">
                        <img 
                            src="/castile_logo_new.png" 
                            alt="Castile Logo" 
                            className="h-9 w-auto object-contain brightness-0 invert opacity-90 group-hover:opacity-100 transition-opacity" 
                        />
                        <div className="hidden sm:block">
                            <div className="font-extrabold text-sm tracking-tight text-white uppercase">Castile Studio</div>
                            <div className="text-[9px] text-zinc-400 uppercase tracking-widest">Architectural Surfaces</div>
                        </div>
                    </Link>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={handlePrint}
                            className="px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2"
                        >
                            <span>🖨️</span> Download / Print PDF
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 space-y-8 print:px-0 print:pt-0 print:max-w-full">
                {/* ═══ PAYMENT SUCCESS / ORDER PLACED HERO CARD ═══ */}
                {isOrderPaid ? (
                    <div className="bg-gradient-to-b from-[#151921] to-[#101318] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6 relative overflow-hidden print:hidden animate-in fade-in zoom-in-95 duration-500">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

                        {/* Success Icon & Header */}
                        <div className="text-center space-y-3 relative z-10">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center shadow-xl">
                                <svg className="w-8 h-8 sm:w-10 sm:h-10" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>

                            <div>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] sm:text-xs font-mono font-bold tracking-widest uppercase">
                                    ✓ Order Placed
                                </span>
                                <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mt-2">
                                    Thank you for your purchase.
                                </h1>
                                <p className="text-sm sm:text-base text-zinc-300 font-medium mt-1.5 max-w-lg mx-auto leading-relaxed">
                                    We will send your receipt shortly.
                                </p>
                            </div>
                        </div>

                        {/* Order Snapshot Cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 relative z-10">
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                                <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Order Ref</div>
                                <div className="text-base sm:text-lg font-black text-amber-400 font-mono mt-0.5">{displayOrderNum}</div>
                            </div>
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                                <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Amount Paid</div>
                                <div className="text-base sm:text-lg font-black text-emerald-400 mt-0.5">
                                    ${order.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </div>
                            </div>
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                                <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Client</div>
                                <div className="text-xs sm:text-sm font-bold text-white truncate mt-0.5">{client.name}</div>
                            </div>
                            <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                                <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">Payment Status</div>
                                <div className="text-xs sm:text-sm font-bold text-emerald-400 flex items-center gap-1 mt-0.5">
                                    <span>●</span> Paid in Full
                                </div>
                            </div>
                        </div>

                        {/* Next Steps Notification */}
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 text-xs text-zinc-300 space-y-2 relative z-10">
                            <div className="flex items-center gap-2 text-white font-bold text-sm">
                                <span>📦</span> Warehouse &amp; Logistics Notice
                            </div>
                            <p className="text-zinc-400 leading-relaxed font-normal">
                                Your payment has been processed securely via Stripe. Materials specified in this invoice are being staged for shipping / will-call pickup. An itemized invoice breakdown with 7.0% Sales Tax is preserved below.
                            </p>
                        </div>

                        {/* Quick Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 pt-2 relative z-10">
                            <button
                                onClick={handlePrint}
                                className="flex-1 py-3.5 px-6 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg flex items-center justify-center gap-2"
                            >
                                <span>📄</span> Download Official Receipt (PDF)
                            </button>
                            <Link
                                href="/products"
                                className="flex-1 py-3.5 px-6 bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold rounded-xl text-xs uppercase tracking-wider transition-all text-center flex items-center justify-center gap-2"
                            >
                                <span>🏛️</span> Explore Castile Collections
                            </Link>
                        </div>
                    </div>
                ) : (
                    /* ═══ UNPAID INVOICE HEADER & PAY BUTTON ═══ */
                    <div className="bg-gradient-to-b from-[#151921] to-[#101318] border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 print:hidden">
                        <div>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-mono font-bold tracking-widest uppercase">
                                Quote / Invoice Ready
                            </span>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1.5">
                                Invoice {displayOrderNum}
                            </h1>
                            <p className="text-xs text-zinc-400 mt-1">
                                Prepared for <strong className="text-white">{client.name}</strong> • Total Due: <strong className="text-amber-400">${order.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</strong>
                            </p>
                        </div>

                        <button
                            onClick={handlePayNow}
                            disabled={isPaying}
                            className="w-full sm:w-auto px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold rounded-2xl transition-all shadow-xl hover:scale-105 active:scale-95 flex items-center justify-center gap-2 text-sm uppercase tracking-wider disabled:opacity-50"
                        >
                            {isPaying ? (
                                <>
                                    <span className="inline-block w-4 h-4 border-2 border-zinc-950/30 border-t-zinc-950 rounded-full animate-spin" />
                                    <span>Opening Checkout...</span>
                                </>
                            ) : (
                                <>
                                    <span>💳</span> Pay ${order.total.toLocaleString(undefined, { minimumFractionDigits: 2 })} with Card / Apple Pay
                                </>
                            )}
                        </button>
                    </div>
                )}

                {/* ═══ PRINTABLE INVOICE / RECEIPT DOCUMENT ═══ */}
                <div className="bg-white rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden relative p-4 sm:p-10 print:p-0 print:border-none print:shadow-none print:rounded-none">
                    <div className="flex justify-between items-center mb-6 pb-4 border-b border-zinc-200 print:hidden">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500">
                            <span>📄</span> {isOrderPaid ? "Official Paid Receipt" : "Invoice Specification"}
                        </div>
                        <button
                            onClick={handlePrint}
                            className="text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5"
                        >
                            <span>🖨️</span> Print / Save Copy
                        </button>
                    </div>

                    <QuotePrintTemplate 
                        orderId={order.orderNumber?.toString().padStart(4, '0') || order.id}
                        status={isOrderPaid ? 'Paid' : order.status}
                        createdAt={order.createdAt}
                        clientName={client.name}
                        clientCompany={client.company}
                        clientEmail={formatClientEmail(client.email)}
                        clientPhone={client.phone}
                        shippingAddress={order.shippingAddress || client.address}
                        billingAddress={order.billingAddress || client.billingAddress || client.address}
                        items={printItems}
                        subtotal={order.subtotal}
                        discount={order.discount || 0}
                        freight={order.freight || 0}
                        tax={order.tax || 0}
                        total={order.total}
                        documentType={isPO ? 'PURCHASE ORDER' : (isOrderPaid ? 'INVOICE' : 'QUOTE')}
                    />
                </div>
            </main>
        </div>
    );
}

