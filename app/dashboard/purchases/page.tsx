"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Plus,
  Trash2,
  Printer,
  CheckCircle2,
  Eye,
  X,
  Search,
  Building2,
} from "lucide-react";

interface PurchaseLine {
  id: string;
  productId: string;
  description: string;
  quantity: number;
  unitCost: number;
}

interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplierName: string;
  supplierPhone?: string;
  notes?: string;
  currency: string;
  status: "DRAFT" | "ORDERED" | "RECEIVED" | "PAID";
  totalAmount: number;
  createdAt: string;
  items: {
    id: string;
    productId?: string | null;
    description: string;
    quantity: number;
    unitCost: number;
    total: number;
  }[];
}

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.06,
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

function createEmptyLine(): PurchaseLine {
  return {
    id: `pline-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    productId: "",
    description: "",
    quantity: 1,
    unitCost: 0,
  };
}

export default function PurchasesPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [purchases, setPurchases] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Formulaire Bon d'Achat Fournisseur
  const [poNumber, setPoNumber] = useState("");
  const [supplierName, setSupplierName] = useState("");
  const [supplierPhone, setSupplierPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [lines, setLines] = useState<PurchaseLine[]>([createEmptyLine()]);
  const [submitting, setSubmitting] = useState(false);

  // Consultation & Impression PDF
  const [viewingPO, setViewingPO] = useState<PurchaseOrder | null>(null);
  const [printPO, setPrintPO] = useState<PurchaseOrder | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("nexa_user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);
    setPoNumber(`PO-${Math.floor(1000 + Math.random() * 9000)}`);

    const orgId = parsedUser.organizations?.[0]?.id;
    if (orgId) {
      fetchData(orgId);
    } else {
      setLoading(false);
    }
  }, [router]);

  const storageKeyForOrg = (orgId: string) => `nexa_purchases_${orgId}`;

  const fetchData = async (orgId: string) => {
    setError("");
    try {
      const [prodRes, poRes] = await Promise.all([
        fetch(`/api/products?organizationId=${orgId}`),
        fetch(`/api/purchases?organizationId=${orgId}`).catch(() => null),
      ]);

      if (prodRes.ok) {
        const prodData = await prodRes.json();
        setProducts(prodData.products || []);
      }

      if (poRes && poRes.ok) {
        const poData = await poRes.json();
        const apiList = poData.purchaseOrders || poData.purchases || [];
        setPurchases(apiList);
      } else {
        const saved = localStorage.getItem(storageKeyForOrg(orgId));
        if (saved) {
          setPurchases(JSON.parse(saved));
        }
      }
    } catch {
      setError("Erreur lors du chargement des achats.");
    } finally {
      setLoading(false);
    }
  };

  const persistPurchases = (orgId: string, updated: PurchaseOrder[]) => {
    setPurchases(updated);
    localStorage.setItem(storageKeyForOrg(orgId), JSON.stringify(updated));
  };

  const handleSelectProductForLine = (lineId: string, prodId: string) => {
    const prod = products.find((p) => p.id === prodId);
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== lineId) return line;
        if (!prod) return { ...line, productId: prodId };
        return {
          ...line,
          productId: prod.id,
          description: prod.name,
          unitCost: Number(prod.price) || 0,
        };
      })
    );
    if (prod?.currency) setCurrency(prod.currency);
  };

  const handleUpdateLine = (
    lineId: string,
    field: "description" | "quantity" | "unitCost",
    value: string | number
  ) => {
    setLines((prev) =>
      prev.map((line) => (line.id === lineId ? { ...line, [field]: value } : line))
    );
  };

  const handleAddLine = () => {
    setLines((prev) => [...prev, createEmptyLine()]);
  };

  const handleRemoveLine = (lineId: string) => {
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== lineId) : prev));
  };

  const totalEstimated = lines.reduce(
    (sum, l) => sum + Number(l.quantity || 0) * Number(l.unitCost || 0),
    0
  );

  const handleCreatePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    const orgId = user?.organizations?.[0]?.id;
    if (!orgId || !supplierName.trim()) return;

    setSubmitting(true);
    setError("");

    const formattedItems = lines.map((l, idx) => {
      const qty = Number(l.quantity) || 1;
      const cost = Number(l.unitCost) || 0;
      return {
        id: `item-${Date.now()}-${idx}`,
        productId: l.productId || null,
        description: l.description.trim() || "Approvisionnement B2B",
        quantity: qty,
        unitCost: cost,
        total: qty * cost,
      };
    });

    const newPO: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: poNumber.trim() || `PO-${Math.floor(1000 + Math.random() * 9000)}`,
      supplierName: supplierName.trim(),
      supplierPhone: supplierPhone.trim(),
      notes: notes.trim(),
      currency,
      status: "ORDERED",
      totalAmount: formattedItems.reduce((s, it) => s + it.total, 0),
      createdAt: new Date().toISOString(),
      items: formattedItems,
    };

    try {
      const apiRes = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newPO, organizationId: orgId }),
      }).catch(() => null);

      if (apiRes && apiRes.ok) {
        const data = await apiRes.json();
        const created = data.purchaseOrder || data.purchase || newPO;
        persistPurchases(orgId, [created, ...purchases]);
      } else {
        persistPurchases(orgId, [newPO, ...purchases]);
      }

      setPoNumber(`PO-${Math.floor(1000 + Math.random() * 9000)}`);
      setSupplierName("");
      setSupplierPhone("");
      setNotes("");
      setLines([createEmptyLine()]);
    } catch {
      setError("Erreur lors de la création du bon d'achat.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = (id: string, status: PurchaseOrder["status"]) => {
    const orgId = user?.organizations?.[0]?.id;
    if (!orgId) return;

    const updated = purchases.map((po) => (po.id === id ? { ...po, status } : po));
    persistPurchases(orgId, updated);
    if (viewingPO?.id === id) {
      setViewingPO({ ...viewingPO, status });
    }
  };

  const filteredPurchases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return purchases;
    return purchases.filter((po) =>
      [po.poNumber, po.supplierName, po.supplierPhone, po.status]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [purchases, searchQuery]);

  const activeOrg = user?.organizations?.[0];

  const getStatusBadge = (status: PurchaseOrder["status"]) => {
    switch (status) {
      case "DRAFT":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#111111]/10 text-[#111111] border border-[#8A939B]/30">
            Brouillon
          </span>
        );
      case "ORDERED":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#FFC300]/30 text-[#111111] border border-[#FFC300]">
            Commandé
          </span>
        );
      case "RECEIVED":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#111111] text-[#FFC300]">
            Réceptionné
          </span>
        );
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Payé Fournisseur
          </span>
        );
    }
  };

  return (
    <div className="relative min-h-full">
      {/* Background fixe [#8A939B] + [#111111] */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none print:hidden"
        style={{
          background:
            "radial-gradient(circle at 80% 15%, rgba(138, 147, 155, 0.42) 0%, transparent 45%), linear-gradient(150deg, #111111 0%, #262a2e 48%, #8A939B 100%)",
        }}
      />

      <div className="max-w-7xl mx-auto space-y-8 print:hidden">
        {/* En-tête */}
        <motion.header
          custom={0}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-white/20"
        >
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Achats & Bons de Commande Fournisseurs
            </h1>
            <p className="text-sm text-white/80 mt-1">
              Pilotez vos approvisionnements et coûts d'acquisition
            </p>
          </div>

          <div className="bg-white border border-[#8A939B]/40 px-4 py-2.5 rounded-xl flex items-center gap-3 shadow-sm">
            <div className="w-2.5 h-2.5 rounded-full bg-[#FFC300]" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#8A939B] font-bold">
                Organisation active
              </p>
              <p className="text-sm font-extrabold text-[#111111]">
                {activeOrg?.name || "Chargement..."}
              </p>
            </div>
          </div>
        </motion.header>

        {error && (
          <div className="p-3.5 rounded-xl bg-white border border-red-300 text-red-700 text-sm font-semibold shadow-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulaire Bon d'Achat */}
          <motion.div
            custom={1}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="bg-white border border-[#8A939B]/30 p-6 rounded-2xl h-fit shadow-sm"
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-lg bg-[#FFC300]/25 text-[#111111] flex items-center justify-center">
                <ShoppingBag className="w-4 h-4" />
              </span>
              <h2 className="text-base font-extrabold text-[#111111]">
                Nouveau Bon d'Achat
              </h2>
            </div>

            <form onSubmit={handleCreatePurchase} className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">
                    Référence *
                  </label>
                  <input
                    type="text"
                    required
                    value={poNumber}
                    onChange={(e) => setPoNumber(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm font-semibold text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">Devise</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                  >
                    <option value="USD">USD</option>
                    <option value="KES">KES</option>
                    <option value="CDF">CDF</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">
                  Fournisseur *
                </label>
                <input
                  type="text"
                  required
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  placeholder="Ex: Fournisseur Usine / Grossiste"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">
                  Téléphone Fournisseur
                </label>
                <input
                  type="text"
                  value={supplierPhone}
                  onChange={(e) => setSupplierPhone(e.target.value)}
                  placeholder="+243 / +254..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              {/* Lignes d'articles achetés */}
              <div className="border-t border-[#8A939B]/20 pt-3 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-[#111111]">
                    Articles à commander ({lines.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFC300]/25 hover:bg-[#FFC300]/40 text-[#111111] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter ligne
                  </button>
                </div>

                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {lines.map((line, index) => (
                    <div
                      key={line.id}
                      className="p-3 rounded-xl bg-[#111111]/[0.03] border border-[#8A939B]/25 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-[#8A939B]">
                          Article #{index + 1}
                        </span>
                        {lines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(line.id)}
                            className="text-[#8A939B] hover:text-red-600 p-0.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <select
                        value={line.productId}
                        onChange={(e) => handleSelectProductForLine(line.id, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#8A939B]/30 text-xs text-[#111111]"
                      >
                        <option value="">-- Lier à un produit du catalogue --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        required
                        placeholder="Désignation de l'article"
                        value={line.description}
                        onChange={(e) => handleUpdateLine(line.id, "description", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#8A939B]/30 text-xs text-[#111111]"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-[#8A939B] mb-1">
                            Qté
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="any"
                            required
                            value={line.quantity}
                            onChange={(e) =>
                              handleUpdateLine(line.id, "quantity", Number(e.target.value))
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#8A939B]/30 text-xs text-[#111111]"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-[#8A939B] mb-1">
                            Coût U.
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={line.unitCost}
                            onChange={(e) =>
                              handleUpdateLine(line.id, "unitCost", Number(e.target.value))
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#8A939B]/30 text-xs text-[#111111]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Délai de livraison, conditions..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="pt-2 flex justify-between items-center text-sm font-bold text-[#111111]">
                <span>Coût total estimé :</span>
                <span className="px-2.5 py-1 rounded-lg bg-[#FFC300]/25 text-[#111111] font-extrabold text-sm">
                  {totalEstimated.toLocaleString("fr-FR")} {currency}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 px-4 rounded-xl bg-[#FFC300] hover:bg-[#f2b800] text-[#111111] font-extrabold text-xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Enregistrement..." : "Créer le Bon d'Achat"}
              </button>
            </form>
          </motion.div>

          {/* Liste des bons d'achat */}
          <motion.div
            custom={2}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="lg:col-span-2 bg-white border border-[#8A939B]/30 p-6 rounded-2xl shadow-sm space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2 className="text-base font-extrabold text-[#111111]">
                Bons de commande émis ({filteredPurchases.length})
              </h2>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#8A939B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un fournisseur..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs text-[#111111] placeholder:text-[#8A939B] focus:outline-none focus:border-[#111111]"
                />
              </div>
            </div>

            {loading ? (
              <p className="text-sm text-[#8A939B] py-8 text-center">Chargement...</p>
            ) : filteredPurchases.length === 0 ? (
              <p className="text-sm text-[#8A939B] py-8 text-center">
                Aucun bon d'achat enregistré pour le moment.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#8A939B]/25 text-[11px] text-[#8A939B] uppercase font-bold">
                      <th className="py-3 px-3">Réf.</th>
                      <th className="py-3 px-3">Fournisseur</th>
                      <th className="py-3 px-3">Montant</th>
                      <th className="py-3 px-3">Statut</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#8A939B]/20 text-sm">
                    {filteredPurchases.map((po) => (
                      <tr
                        key={po.id}
                        onClick={() => setViewingPO(po)}
                        className="hover:bg-[#FFC300]/10 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-3 font-extrabold text-[#111111]">{po.poNumber}</td>
                        <td className="py-3.5 px-3 font-semibold text-[#111111]/85">
                          <span className="inline-flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-[#8A939B]" />
                            {po.supplierName}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 font-extrabold text-[#111111]">
                          {Number(po.totalAmount).toLocaleString("fr-FR")} {po.currency}
                        </td>
                        <td className="py-3.5 px-3">{getStatusBadge(po.status)}</td>
                        <td
                          className="py-3.5 px-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex flex-wrap justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setViewingPO(po)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#111111]/5 hover:bg-[#FFC300]/30 text-[#111111] border border-[#8A939B]/30 rounded-lg text-xs font-bold cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              Ouvrir
                            </button>

                            {po.status === "ORDERED" && (
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(po.id, "RECEIVED")}
                                className="px-2.5 py-1 bg-[#FFC300] hover:bg-[#f2b800] text-[#111111] rounded-lg text-xs font-extrabold cursor-pointer"
                              >
                                Réceptionner
                              </button>
                            )}

                            {po.status === "RECEIVED" && (
                              <button
                                type="button"
                                onClick={() => handleUpdateStatus(po.id, "PAID")}
                                className="px-2.5 py-1 bg-[#111111] hover:bg-[#262626] text-[#FFC300] rounded-lg text-xs font-extrabold cursor-pointer"
                              >
                                Marquer Payé
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                setPrintPO(po);
                                setTimeout(() => window.print(), 200);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#111111] text-white rounded-lg text-xs font-bold cursor-pointer"
                            >
                              <Printer className="w-3 h-3 text-[#FFC300]" />
                              PDF
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* MODAL DE CONSULTATION DU BON D'ACHAT */}
      {viewingPO && (
        <div
          onClick={() => setViewingPO(null)}
          className="fixed inset-0 z-50 bg-[#111111]/70 flex items-center justify-center p-4 print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#8A939B]/40 rounded-2xl max-w-2xl w-full p-6 shadow-xl space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#8A939B]/20 pb-4">
              <div>
                {getStatusBadge(viewingPO.status)}
                <h3 className="text-xl font-extrabold text-[#111111] mt-2">
                  Bon d'achat {viewingPO.poNumber} — {viewingPO.supplierName}
                </h3>
                <p className="text-xs text-[#8A939B] mt-0.5">
                  Créé le {new Date(viewingPO.createdAt).toLocaleString("fr-FR")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingPO(null)}
                className="p-2 rounded-xl bg-[#111111]/5 hover:bg-[#111111]/10 text-[#111111]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {viewingPO.notes && (
              <p className="text-xs text-[#111111]/80 bg-[#111111]/5 p-3 rounded-xl">
                {viewingPO.notes}
              </p>
            )}

            <div className="border border-[#8A939B]/25 rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#111111]/5 border-b border-[#8A939B]/20 text-[#111111] font-extrabold">
                    <th className="py-2.5 px-3">Article</th>
                    <th className="py-2.5 px-3 text-right">Qté</th>
                    <th className="py-2.5 px-3 text-right">Coût U.</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#8A939B]/15">
                  {viewingPO.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 px-3 font-semibold text-[#111111]">
                        {item.description}
                      </td>
                      <td className="py-2.5 px-3 text-right">{item.quantity}</td>
                      <td className="py-2.5 px-3 text-right text-[#8A939B]">
                        {Number(item.unitCost).toLocaleString("fr-FR")} {viewingPO.currency}
                      </td>
                      <td className="py-2.5 px-3 text-right font-extrabold text-[#111111]">
                        {Number(item.total).toLocaleString("fr-FR")} {viewingPO.currency}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#8A939B]/20">
              <div>
                <span className="text-xs text-[#8A939B] block">Total Achat</span>
                <span className="text-xl font-extrabold text-[#111111]">
                  {Number(viewingPO.totalAmount).toLocaleString("fr-FR")} {viewingPO.currency}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setPrintPO(viewingPO);
                  setTimeout(() => window.print(), 200);
                }}
                className="py-2 px-4 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimer PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODÈLE D'IMPRESSION PDF BON D'ACHAT */}
      {printPO && (
        <div className="hidden print:block fixed inset-0 bg-white text-black p-12 z-50">
          <div className="flex justify-between items-start border-b-2 border-[#111111] pb-6 mb-8">
            <div>
              <h1 className="text-2xl font-extrabold uppercase">{activeOrg?.name || "Nexa ERP"}</h1>
              {activeOrg?.taxId && <p className="text-sm text-gray-600">N° Fiscal : {activeOrg.taxId}</p>}
              {activeOrg?.address && <p className="text-sm text-gray-600">{activeOrg.address}</p>}
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold uppercase text-[#111111]">BON D'ACHAT</h2>
              <p className="text-sm font-semibold mt-1">Réf : {printPO.poNumber}</p>
              <p className="text-xs text-gray-500">
                Date : {new Date(printPO.createdAt).toLocaleDateString("fr-FR")}
              </p>
            </div>
          </div>

          <div className="mb-6 bg-gray-100 p-4 rounded-lg">
            <p className="text-xs uppercase font-bold text-gray-500">Fournisseur :</p>
            <p className="text-lg font-bold">{printPO.supplierName}</p>
            {printPO.supplierPhone && (
              <p className="text-sm text-gray-700">{printPO.supplierPhone}</p>
            )}
          </div>

          <table className="w-full text-left border-collapse mb-8">
            <thead>
              <tr className="border-b-2 border-[#111111] text-xs uppercase bg-gray-100">
                <th className="py-3 px-4">Désignation</th>
                <th className="py-3 px-4 text-right">Quantité</th>
                <th className="py-3 px-4 text-right">Coût Unitaire</th>
                <th className="py-3 px-4 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-300 text-sm">
              {printPO.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 px-4">{item.description}</td>
                  <td className="py-3 px-4 text-right">{item.quantity}</td>
                  <td className="py-3 px-4 text-right">
                    {Number(item.unitCost).toLocaleString("fr-FR")} {printPO.currency}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold">
                    {Number(item.total).toLocaleString("fr-FR")} {printPO.currency}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-64 bg-[#111111] text-white p-4 rounded-lg text-right">
              <p className="text-xs uppercase text-gray-300">Total Commande</p>
              <p className="text-2xl font-bold text-[#FFC300] mt-1">
                {Number(printPO.totalAmount).toLocaleString("fr-FR")} {printPO.currency}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}