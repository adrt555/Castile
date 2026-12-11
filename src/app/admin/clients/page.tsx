"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { getClients, createClient, updateClient } from "@/app/actions/clientActions";
import { Client, isPlaceholderEmail, formatClientEmail } from "@/lib/types";

export default function ClientDirectory() {
    const [clients, setClients] = useState<Client[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>("All");

    // Create Client Modal State
    const [showCreateClient, setShowCreateClient] = useState(false);
    const [newClientFirstName, setNewClientFirstName] = useState("");
    const [newClientLastName, setNewClientLastName] = useState("");
    const [newClientPhone, setNewClientPhone] = useState("");
    const [newClientCompany, setNewClientCompany] = useState("");
    const [newClientEmail, setNewClientEmail] = useState("");
    const [newClientType, setNewClientType] = useState("Homeowner");
    const [newClientAddress, setNewClientAddress] = useState("");
    const [newClientBilling, setNewClientBilling] = useState("");
    const [addressSuggestions, setAddressSuggestions] = useState<any[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [createError, setCreateError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Edit Client Modal State
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [editName, setEditName] = useState("");
    const [editCompany, setEditCompany] = useState("");
    const [editPhone, setEditPhone] = useState("");
    const [editEmail, setEditEmail] = useState("");
    const [editType, setEditType] = useState("Homeowner");
    const [editAddress, setEditAddress] = useState("");
    const [editBilling, setEditBilling] = useState("");
    const [editCommissionCredits, setEditCommissionCredits] = useState<number>(0);
    const [editAddressSuggestions, setEditAddressSuggestions] = useState<any[]>([]);
    const [showEditSuggestions, setShowEditSuggestions] = useState(false);
    const [editError, setEditError] = useState("");
    const [isSavingEdit, setIsSavingEdit] = useState(false);

    const loadClients = () => {
        setIsLoading(true);
        getClients().then(data => {
            setClients(data as any);
            setIsLoading(false);
        });
    };

    useEffect(() => { loadClients(); }, []);

    // Address Autocomplete for Create
    const handleAddressChange = async (val: string) => {
        setNewClientAddress(val);
        if (val.length > 3) {
            try {
                const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(val)}&limit=5`);
                const data = await res.json();
                setAddressSuggestions(data.features || []);
                setShowSuggestions(true);
            } catch (err) {
                console.error("Error fetching addresses:", err);
            }
        } else {
            setAddressSuggestions([]);
            setShowSuggestions(false);
        }
    };

    const selectAddress = (feature: any) => {
        const props = feature.properties;
        const street = props.name || "";
        const city = props.city || props.town || "";
        const state = props.state || "";
        const postCode = props.postcode || "";
        const fullAddress = `${street}${city ? ', ' + city : ''}${state ? ', ' + state : ''}${postCode ? ' ' + postCode : ''}`;
        setNewClientAddress(fullAddress);
        setShowSuggestions(false);
    };

    // Address Autocomplete for Edit
    const handleEditAddressChange = async (val: string) => {
        setEditAddress(val);
        if (val.length > 3) {
            try {
                const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(val)}&limit=5`);
                const data = await res.json();
                setEditAddressSuggestions(data.features || []);
                setShowEditSuggestions(true);
            } catch (err) {
                console.error("Error fetching edit addresses:", err);
            }
        } else {
            setEditAddressSuggestions([]);
            setShowEditSuggestions(false);
        }
    };

    const selectEditAddress = (feature: any) => {
        const props = feature.properties;
        const street = props.name || "";
        const city = props.city || props.town || "";
        const state = props.state || "";
        const postCode = props.postcode || "";
        const fullAddress = `${street}${city ? ', ' + city : ''}${state ? ', ' + state : ''}${postCode ? ' ' + postCode : ''}`;
        setEditAddress(fullAddress);
        setShowEditSuggestions(false);
    };

    const handleCreateClient = async () => {
        setCreateError("");
        const fullName = `${newClientFirstName} ${newClientLastName}`.trim();
        
        if (!fullName) {
            setCreateError("Client name is required.");
            return;
        }

        setIsSubmitting(true);
        try {
            await createClient({
                name: fullName,
                company: newClientCompany.trim(),
                email: newClientEmail.trim() || undefined,
                phone: newClientPhone.trim(),
                type: newClientType,
                address: newClientAddress.trim() || undefined,
                billingAddress: newClientBilling.trim() || undefined,
            });
            setShowCreateClient(false);
            setNewClientFirstName(''); setNewClientLastName(''); setNewClientPhone('');
            setNewClientCompany(''); setNewClientEmail(''); setNewClientAddress(''); setNewClientBilling('');
            loadClients();
        } catch (err: any) {
            console.error("Error creating client:", err);
            setCreateError(err.message || "Failed to create client. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOpenEdit = (client: Client) => {
        setEditingClient(client);
        setEditName(client.name || "");
        setEditCompany(client.company || "");
        setEditPhone(client.phone || "");
        setEditEmail(formatClientEmail(client.email));
        setEditType(client.type || "Homeowner");
        setEditAddress(client.address || "");
        setEditBilling(client.billingAddress || "");
        setEditCommissionCredits(client.commissionCredits || 0);
        setEditError("");
    };

    const handleSaveEdit = async () => {
        if (!editingClient) return;
        setEditError("");

        if (!editName.trim()) {
            setEditError("Client name is required.");
            return;
        }

        setIsSavingEdit(true);
        try {
            await updateClient(editingClient.id, {
                name: editName.trim(),
                company: editCompany.trim(),
                phone: editPhone.trim(),
                email: editEmail.trim(),
                type: editType,
                address: editAddress.trim() || null,
                billingAddress: editBilling.trim() || null,
                commissionCredits: editCommissionCredits >= 0 ? editCommissionCredits : 0,
            });

            setEditingClient(null);
            loadClients();
        } catch (err: any) {
            console.error("Error updating client:", err);
            setEditError(err.message || "Failed to update client.");
        } finally {
            setIsSavingEdit(false);
        }
    };

    // Filter clients based on search query & type
    const filteredClients = clients.filter(c => {
        const query = searchQuery.toLowerCase();
        const displayEmail = formatClientEmail(c.email).toLowerCase();
        const matchesSearch = 
            (c.name || '').toLowerCase().includes(query) ||
            (c.company || '').toLowerCase().includes(query) ||
            displayEmail.includes(query) ||
            (c.phone || '').toLowerCase().includes(query) ||
            (c.address || '').toLowerCase().includes(query);

        const matchesType = selectedTypeFilter === "All" || c.type === selectedTypeFilter;
        return matchesSearch && matchesType;
    });

    if (isLoading) {
        return <div className="p-8 text-zinc-500 font-medium">Loading clients...</div>;
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-16">
            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-end px-1 sm:px-0">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900">Client Directory</h1>
                    <p className="text-zinc-500 mt-1 text-xs sm:text-sm">Manage relationships, contact details, and orders for designers, contractors, and homeowners.</p>
                </div>
                <button 
                    onClick={() => setShowCreateClient(true)} 
                    className="w-full sm:w-auto bg-zinc-900 text-white px-6 py-3 sm:py-2 rounded-xl text-sm font-bold hover:bg-zinc-800 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                >
                    <span>+</span> Add Client
                </button>
            </div>

            {/* Search and Filters Bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">🔍</span>
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search clients by name, company, email, phone, or address..."
                        className="w-full bg-white border border-zinc-200 text-zinc-900 text-sm rounded-xl pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all shadow-xs"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 text-xs font-bold p-1"
                        >
                            ✕
                        </button>
                    )}
                </div>

                {/* Filter Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                    {["All", "Contractor", "Designer", "Architect", "Homeowner"].map(type => {
                        const count = type === "All" ? clients.length : clients.filter(c => c.type === type).length;
                        const isSelected = selectedTypeFilter === type;
                        return (
                            <button
                                key={type}
                                onClick={() => setSelectedTypeFilter(type)}
                                className={`text-xs font-bold px-3 py-2 rounded-xl whitespace-nowrap transition-all border ${
                                    isSelected 
                                        ? "bg-amber-500 text-white border-amber-500 shadow-xs" 
                                        : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50"
                                }`}
                            >
                                {type} ({count})
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Client Cards Grid */}
            {filteredClients.length === 0 ? (
                <div className="bg-white border border-zinc-200 rounded-2xl p-12 text-center space-y-3">
                    <div className="text-3xl">👥</div>
                    <h3 className="text-base font-bold text-zinc-900">No clients found</h3>
                    <p className="text-xs text-zinc-500">
                        {searchQuery ? `No clients matching "${searchQuery}".` : "No clients created yet."}
                    </p>
                    {searchQuery && (
                        <button
                            onClick={() => { setSearchQuery(""); setSelectedTypeFilter("All"); }}
                            className="text-xs font-bold text-amber-600 hover:text-amber-700 underline mt-2"
                        >
                            Clear search filters
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-1 sm:px-0">
                    {filteredClients.map(client => (
                        <div key={client.id} className="bg-white border border-zinc-200 p-6 rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
                            <div>
                                {/* Card Header */}
                                <div className="flex justify-between items-start mb-4 gap-2">
                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-bold text-zinc-900 text-lg truncate">{client.name}</h3>
                                        <p className="text-zinc-500 text-sm font-medium truncate">{client.company || "Individual"}</p>
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border
                                            ${client.type === 'Designer' ? 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200' : ''}
                                            ${client.type === 'Contractor' ? 'bg-amber-50 text-amber-700 border-amber-200' : ''}
                                            ${client.type === 'Homeowner' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : ''}
                                            ${client.type === 'Architect' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : ''}
                                        `}>
                                            {client.type || "Client"}
                                        </span>
                                    </div>
                                </div>

                                {/* Contact Details */}
                                <div className="space-y-2 mb-6">
                                    {formatClientEmail(client.email) ? (
                                        <div className="flex items-center text-sm text-zinc-600">
                                            <span className="w-5 text-zinc-400">📧</span>
                                            <a href={`mailto:${client.email}`} className="hover:text-amber-600 transition-colors truncate font-medium">{client.email}</a>
                                        </div>
                                    ) : (
                                        <div className="flex items-center text-xs text-zinc-400">
                                            <span className="w-5 text-zinc-300">📧</span>
                                            <span className="italic">No email provided</span>
                                        </div>
                                    )}
                                    {client.phone ? (
                                        <div className="flex items-center text-sm text-zinc-600">
                                            <span className="w-5 text-zinc-400">📞</span>
                                            <a href={`tel:${client.phone}`} className="hover:text-amber-600 transition-colors font-medium">{client.phone}</a>
                                        </div>
                                    ) : null}
                                    {client.address && (
                                        <div className="flex items-start text-xs text-zinc-500 pt-1">
                                            <span className="w-5 text-zinc-400 flex-shrink-0">📍</span>
                                            <span className="line-clamp-2">{client.address}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                {/* Financial Stats */}
                                <div className="pt-4 border-t border-zinc-100 grid grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Lifetime Value</div>
                                        <div className="font-bold text-zinc-900 text-sm">${client.totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-amber-600 font-bold uppercase tracking-wider">Available Credit</div>
                                        <div className="font-bold text-amber-600 text-sm">${(client.commissionCredits || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="grid grid-cols-2 gap-2">
                                    <button 
                                        type="button"
                                        onClick={() => handleOpenEdit(client)}
                                        className="text-center text-xs font-bold text-zinc-700 bg-zinc-100 hover:bg-amber-500 hover:text-white py-2 rounded-xl transition-all border border-zinc-200 hover:border-amber-500 flex items-center justify-center gap-1.5 shadow-xs"
                                    >
                                        <span>✏️</span> Edit
                                    </button>
                                    <Link 
                                        href={`/admin/clients/${client.id}/commissions`}
                                        className="text-center text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 py-2 rounded-xl transition-colors border border-amber-200/70 flex items-center justify-center gap-1"
                                    >
                                        <span>💰</span> Commission
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ═══ Edit Client Modal ═══ */}
            {editingClient && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
                    onClick={(e) => { if (e.target === e.currentTarget) setEditingClient(null); }}
                >
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="bg-zinc-900 px-8 py-5 flex justify-between items-center text-white">
                            <div>
                                <h2 className="font-bold text-lg tracking-tight flex items-center gap-2">
                                    <span>✏️</span> Edit Client Information
                                </h2>
                                <p className="text-zinc-400 text-xs mt-0.5">Update contact details, company, and addresses for {editingClient.name}</p>
                            </div>
                            <button 
                                type="button" 
                                onClick={() => setEditingClient(null)} 
                                className="text-zinc-400 hover:text-white transition-colors text-xl leading-none p-1 rounded-lg hover:bg-white/10"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Modal Form */}
                        <div className="p-8 space-y-5 max-h-[75vh] overflow-y-auto">
                            {editError && (
                                <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl flex items-center gap-2">
                                    <span>⚠️</span> {editError}
                                </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Full Name *</label>
                                    <input 
                                        type="text" 
                                        value={editName} 
                                        onChange={(e) => setEditName(e.target.value)} 
                                        placeholder="e.g. John Doe" 
                                        className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none font-medium" 
                                        required 
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Company Name</label>
                                    <input 
                                        type="text" 
                                        value={editCompany} 
                                        onChange={(e) => setEditCompany(e.target.value)} 
                                        placeholder="e.g. Acme Studio" 
                                        className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none" 
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Email Address <span className="text-zinc-400 normal-case font-normal">(optional)</span></label>
                                    <input 
                                        type="email" 
                                        value={editEmail} 
                                        onChange={(e) => setEditEmail(e.target.value)} 
                                        placeholder="e.g. john@example.com" 
                                        className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none font-medium" 
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Phone Number</label>
                                    <input 
                                        type="tel" 
                                        value={editPhone} 
                                        onChange={(e) => setEditPhone(e.target.value)} 
                                        placeholder="e.g. (305) 555-0100" 
                                        className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none" 
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Client Type</label>
                                    <select 
                                        value={editType} 
                                        onChange={(e) => setEditType(e.target.value)} 
                                        className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none font-medium"
                                    >
                                        <option value="Homeowner">Homeowner</option>
                                        <option value="Contractor">Contractor</option>
                                        <option value="Designer">Designer</option>
                                        <option value="Architect">Architect</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Available Commission Credit ($)</label>
                                    <input 
                                        type="number" 
                                        step="0.01" 
                                        min="0"
                                        value={editCommissionCredits} 
                                        onChange={(e) => setEditCommissionCredits(parseFloat(e.target.value) || 0)} 
                                        className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none font-medium" 
                                    />
                                </div>
                            </div>

                            {/* Delivery Address with Autocomplete */}
                            <div className="relative">
                                <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Delivery Address</label>
                                <textarea 
                                    value={editAddress} 
                                    onChange={(e) => handleEditAddressChange(e.target.value)} 
                                    onFocus={() => { if (editAddressSuggestions.length > 0) setShowEditSuggestions(true); }}
                                    placeholder="Start typing an address (e.g. 123 Main St, Miami...)" 
                                    rows={2} 
                                    className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none resize-none" 
                                />
                                
                                {showEditSuggestions && editAddressSuggestions.length > 0 && (
                                    <div className="absolute z-[60] left-0 right-0 mt-1 bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden max-h-60 overflow-y-auto">
                                        {editAddressSuggestions.map((s, i) => (
                                            <div 
                                                key={i} 
                                                onClick={() => selectEditAddress(s)}
                                                className="p-3 hover:bg-zinc-50 cursor-pointer border-b border-zinc-100 last:border-0 transition-colors"
                                            >
                                                <div className="text-sm font-bold text-zinc-900">{s.properties.name}</div>
                                                <div className="text-xs text-zinc-500">
                                                    {[s.properties.city, s.properties.state, s.properties.postcode, s.properties.country].filter(Boolean).join(", ")}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Billing Address */}
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">
                                    Billing Address <span className="text-zinc-400 normal-case font-normal">(optional, leave blank to use delivery)</span>
                                </label>
                                <textarea 
                                    value={editBilling} 
                                    onChange={(e) => setEditBilling(e.target.value)} 
                                    placeholder="Same as delivery address..." 
                                    rows={2} 
                                    className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none resize-none" 
                                />
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-8 py-5 bg-zinc-50 border-t border-zinc-100 flex justify-end gap-3">
                            <button 
                                type="button" 
                                disabled={isSavingEdit} 
                                onClick={() => setEditingClient(null)} 
                                className="px-5 py-2.5 border border-zinc-200 text-zinc-700 bg-white rounded-xl text-sm font-semibold hover:bg-zinc-100 transition-colors disabled:opacity-50"
                            >
                                Cancel
                            </button>
                            <button 
                                type="button" 
                                disabled={isSavingEdit} 
                                onClick={handleSaveEdit} 
                                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold transition-all shadow-sm disabled:opacity-50 flex items-center gap-2"
                            >
                                {isSavingEdit ? (
                                    <>
                                        <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                        <span>Saving...</span>
                                    </>
                                ) : (
                                    <span>✓ Save Changes</span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ═══ Create New Client Modal ═══ */}
            {showCreateClient && (
                <div 
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
                    onClick={(e) => { if (e.target === e.currentTarget) setShowCreateClient(false); }}
                >
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                        <div className="bg-zinc-900 px-8 py-5 flex justify-between items-center text-white">
                            <div>
                                <h2 className="font-bold text-lg tracking-tight">Create New Client</h2>
                                <p className="text-zinc-400 text-xs mt-0.5">Only client name is required. Contact details & addresses are optional.</p>
                            </div>
                            <button 
                                type="button" 
                                onClick={() => setShowCreateClient(false)} 
                                className="text-zinc-400 hover:text-white transition-colors text-xl leading-none p-1 rounded-lg hover:bg-white/10"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-8 space-y-5 max-h-[75vh] overflow-y-auto">
                            {createError && (
                                <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl flex items-center gap-2">
                                    <span>⚠️</span> {createError}
                                </div>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">First Name *</label>
                                    <input type="text" value={newClientFirstName} onChange={(e) => setNewClientFirstName(e.target.value)} placeholder="John" className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Last Name</label>
                                    <input type="text" value={newClientLastName} onChange={(e) => setNewClientLastName(e.target.value)} placeholder="Smith" className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Phone Number</label>
                                    <input type="tel" value={newClientPhone} onChange={(e) => setNewClientPhone(e.target.value)} placeholder="(305) 555-0100" className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Company Name</label>
                                    <input type="text" value={newClientCompany} onChange={(e) => setNewClientCompany(e.target.value)} placeholder="Acme Construction" className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Email Address <span className="text-zinc-400 normal-case font-normal">(optional)</span></label>
                                    <input type="email" value={newClientEmail} onChange={(e) => setNewClientEmail(e.target.value)} placeholder="john@example.com" className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Client Type</label>
                                    <select value={newClientType} onChange={(e) => setNewClientType(e.target.value)} className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none font-medium">
                                        <option value="Homeowner">Homeowner</option>
                                        <option value="Contractor">Contractor</option>
                                        <option value="Designer">Designer</option>
                                        <option value="Architect">Architect</option>
                                    </select>
                                </div>
                            </div>
                            <div className="relative">
                                <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Delivery Address</label>
                                <textarea 
                                    value={newClientAddress} 
                                    onChange={(e) => handleAddressChange(e.target.value)} 
                                    onFocus={() => { if (addressSuggestions.length > 0) setShowSuggestions(true); }}
                                    placeholder="Start typing an address (e.g. 123 Main St, Miami...)" 
                                    rows={2} 
                                    className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none resize-none" 
                                />
                                
                                {showSuggestions && addressSuggestions.length > 0 && (
                                    <div className="absolute z-[60] left-0 right-0 mt-1 bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden max-h-60 overflow-y-auto">
                                        {addressSuggestions.map((s, i) => (
                                            <div 
                                                key={i} 
                                                onClick={() => selectAddress(s)}
                                                className="p-3 hover:bg-zinc-50 cursor-pointer border-b border-zinc-100 last:border-0 transition-colors"
                                            >
                                                <div className="text-sm font-bold text-zinc-900">{s.properties.name}</div>
                                                <div className="text-xs text-zinc-500">
                                                    {[s.properties.city, s.properties.state, s.properties.postcode, s.properties.country].filter(Boolean).join(", ")}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wide text-zinc-500 mb-1.5">Billing Address <span className="text-zinc-400 normal-case font-normal">(leave blank to use delivery)</span></label>
                                <textarea value={newClientBilling} onChange={(e) => setNewClientBilling(e.target.value)} placeholder="Same as delivery address..." rows={2} className="w-full bg-zinc-50 border border-zinc-200 text-zinc-900 text-sm rounded-xl focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 block p-3 outline-none resize-none" />
                            </div>
                        </div>
                        <div className="px-8 py-5 bg-zinc-50 border-t border-zinc-100 flex justify-end gap-3">
                            <button type="button" disabled={isSubmitting} onClick={() => { setShowCreateClient(false); setCreateError(""); }} className="px-5 py-2.5 border border-zinc-200 text-zinc-700 bg-white rounded-xl text-sm font-semibold hover:bg-zinc-100 transition-colors disabled:opacity-50">Cancel</button>
                            <button type="button" disabled={isSubmitting} onClick={handleCreateClient} className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold transition-all shadow-sm disabled:opacity-50">
                                {isSubmitting ? "Creating..." : "✓ Create Client"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
