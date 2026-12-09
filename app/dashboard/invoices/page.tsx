"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  FileText,
  RotateCcw,
  Edit3,
  Printer,
  CheckCircle2,
  Plus,
  Trash2,
  Eye,
  X,
} from "lucide-react";
import {
  DEFAULT_ORG_BILLING,
  EastAfricaCurrency,
  LocalPaymentMethod,
  OrgBillingSettings,
  PAYMENT_METHOD_LABELS,
  getOrgBillingSettings,
} from "@/lib/nexa-org";

interface LineItem {
  id: string;
  productId: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

const LEGACY_METHOD_TO_CODE: Record<string, LocalPaymentMethod> = {
  "Virement bancaire": "BANK_TRANSFER",
  "Bank Transfer / Virement": "BANK_TRANSFER",
  "M-Pesa": "MPESA",
  MPESA: "MPESA",
  "Airtel Money": "AIRTEL_MONEY",
  AIRTEL_MONEY: "AIRTEL_MONEY",
  "Orange Money": "ORANGE_MONEY",
  ORANGE_MONEY: "ORANGE_MONEY",
  "MTN MoMo": "MTN_MOMO",
  MTN_MOMO: "MTN_MOMO",
  "Mobile Money": "MPESA",
  "Espèces (Cash)": "CASH",
  "Cash / Espèces": "CASH",
  CASH: "CASH",
};

function normalizePaymentLabel(raw: string): string {
  const code = LEGACY_METHOD_TO_CODE[raw];
  if (code && PAYMENT_METHOD_LABELS[code]) {
    return PAYMENT_METHOD_LABELS[code];
  }
  return raw || PAYMENT_METHOD_LABELS.BANK_TRANSFER;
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

function createEmptyLine(): LineItem {
  return {
    id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    productId: "",
    description: "",
    quantity: 1,
    unitPrice: 0,
  };
}

function InvoicesPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedClientId = searchParams.get("clientId") || "";
  const preselectedType = searchParams.get("type") === "CONFIRMED" ? "CONFIRMED" : "DRAFT";

  const [user, setUser] = useState<any>(null);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [billing, setBilling] = useState<OrgBillingSettings>({
    organizationId: "org-default",
    ...DEFAULT_ORG_BILLING,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Métadonnées locales (TVA & Mode de paiement) persistées par organisation
  const [docMetaMap, setDocMetaMap] = useState<
    Record<string, { taxRate: number; paymentMethod: string }>
  >({});

  // Mode Édition
  const [editingId, setEditingId] = useState<string | null>(null);

  // Formulaire multi-produits + TVA + Mode de paiement
  const [docType, setDocType] = useState<"DRAFT" | "CONFIRMED">(preselectedType);
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [clientId, setClientId] = useState(preselectedClientId);
  const [currency, setCurrency] = useState<string>(DEFAULT_ORG_BILLING.defaultCurrency);
  const [taxRate, setTaxRate] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<string>(
    PAYMENT_METHOD_LABELS[DEFAULT_ORG_BILLING.enabledPaymentMethods[0] || "BANK_TRANSFER"]
  );
  const [lines, setLines] = useState<LineItem[]>([createEmptyLine()]);
  const [submitting, setSubmitting] = useState(false);

  // Ouverture d'un document pour consulter son contenu
  const [viewingDoc, setViewingDoc] = useState<any>(null);
  // Impression PDF
  const [printDoc, setPrintDoc] = useState<any>(null);

  const availableCurrencies: EastAfricaCurrency[] =
    billing.allowedCurrencies.length > 0
      ? billing.allowedCurrencies
      : [billing.defaultCurrency];

  const availablePaymentOptions = (
    billing.enabledPaymentMethods.length > 0
      ? billing.enabledPaymentMethods
      : DEFAULT_ORG_BILLING.enabledPaymentMethods
  ).map((code) => ({
    code,
    label: PAYMENT_METHOD_LABELS[code],
  }));

  const metaStorageKey = (orgId: string) => `nexa_invoice_meta_${orgId}`;

  useEffect(() => {
    const storedUser = localStorage.getItem("nexa_user");
    if (!storedUser) {
      router.push("/login");
    } else {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      const prefix = preselectedType === "CONFIRMED" ? "BC" : "DEV";
      setInvoiceNumber(`${prefix}-${Math.floor(1000 + Math.random() * 9000)}`);
      if (preselectedClientId) {
        setClientId(preselectedClientId);
      }

      const orgId = parsedUser.organizations?.[0]?.id;
      if (orgId) {
        const orgBilling = getOrgBillingSettings(orgId);
        setBilling(orgBilling);
        setCurrency(orgBilling.defaultCurrency);
        const firstMethodCode =
          orgBilling.enabledPaymentMethods[0] || "BANK_TRANSFER";
        setPaymentMethod(PAYMENT_METHOD_LABELS[firstMethodCode]);

        try {
          const savedMeta = localStorage.getItem(metaStorageKey(orgId));
          if (savedMeta) setDocMetaMap(JSON.parse(savedMeta));
        } catch {
          // Ignore les erreurs de lecture locale
        }
        fetchInvoices(orgId);
        fetchClients(orgId);
        fetchProducts(orgId);
      } else {
        setLoading(false);
      }
    }
  }, [router, preselectedClientId, preselectedType]);

  const saveDocMeta = (
    docId: string,
    meta: { taxRate: number; paymentMethod: string }
  ) => {
    const orgId = user?.organizations?.[0]?.id;
    setDocMetaMap((prev) => {
      const next = { ...prev, [docId]: meta };
      if (orgId) {
        localStorage.setItem(metaStorageKey(orgId), JSON.stringify(next));
      }
      return next;
    });
  };

  const getDocMeta = (inv: any) => {
    const saved = inv?.id ? docMetaMap[inv.id] : undefined;
    const rawMethod =
      saved?.paymentMethod ||
      inv?.paymentMethod ||
      PAYMENT_METHOD_LABELS[billing.enabledPaymentMethods[0] || "BANK_TRANSFER"];

    return {
      taxRate:
        saved?.taxRate !== undefined
          ? Number(saved.taxRate)
          : inv?.taxRate !== undefined
          ? Number(inv.taxRate)
          : 0,
      paymentMethod: normalizePaymentLabel(rawMethod),
    };
  };

  const computeDocTotals = (inv: any) => {
    const meta = getDocMeta(inv);
    const itemsList = Array.isArray(inv?.items) ? inv.items : [];
    const itemsSum = itemsList.reduce((acc: number, it: any) => {
      const lineVal =
        it.total !== undefined
          ? Number(it.total)
          : Number(it.quantity || 0) * Number(it.unitPrice || 0);
      return acc + lineVal;
    }, 0);

    const baseAmount =
      itemsSum > 0
        ? itemsSum
        : Number(inv?.subtotalAmount ?? inv?.totalAmount ?? 0);
    const taxAmount = (baseAmount * meta.taxRate) / 100;
    const totalWithTax =
      itemsSum > 0
        ? baseAmount + taxAmount
        : Number(inv?.totalAmount ?? baseAmount + taxAmount);

    return {
      subtotal: baseAmount,
      taxRate: meta.taxRate,
      taxAmount,
      total: totalWithTax,
      paymentMethod: meta.paymentMethod,
    };
  };

  const fetchInvoices = async (orgId: string) => {
    try {
      const res = await fetch(`/api/invoices?organizationId=${orgId}`);
      const data = await res.json();
      if (res.ok) setInvoices(data.invoices || []);
    } catch {
      setError("Erreur lors du chargement des documents.");
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async (orgId: string) => {
    try {
      const res = await fetch(`/api/clients?organizationId=${orgId}`);
      const data = await res.json();
      if (res.ok) setClients(data.clients || []);
    } catch {
      console.error("Erreur chargement clients");
    }
  };

  const fetchProducts = async (orgId: string) => {
    try {
      const res = await fetch(`/api/products?organizationId=${orgId}`);
      const data = await res.json();
      if (res.ok) setProducts(data.products || []);
    } catch {
      console.error("Erreur chargement produits");
    }
  };

  const handleSelectProductForLine = (lineId: string, prodId: string) => {
    const prod = products.find((p) => p.id === prodId);
    setLines((prev) =>
      prev.map((line) => {
        if (line.id !== lineId) return line;
        if (!prod) {
          return { ...line, productId: prodId };
        }
        return {
          ...line,
          productId: prod.id,
          description: prod.description ? `${prod.name} - ${prod.description}` : prod.name,
          unitPrice: Number(prod.price),
        };
      })
    );
    if (prod?.currency && availableCurrencies.includes(prod.currency)) {
      setCurrency(prod.currency);
    }
  };

  const handleUpdateLine = (
    lineId: string,
    field: "description" | "quantity" | "unitPrice",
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

  const handleDocTypeChange = (type: "DRAFT" | "CONFIRMED") => {
    setDocType(type);
    if (!editingId) {
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      setInvoiceNumber(type === "DRAFT" ? `DEV-${randomNum}` : `BC-${randomNum}`);
    }
  };

  const handleStartEdit = (inv: any) => {
    const meta = getDocMeta(inv);
    setEditingId(inv.id);
    setDocType("DRAFT");
    setInvoiceNumber(inv.invoiceNumber);
    setClientId(inv.clientId);
    setCurrency(inv.currency || billing.defaultCurrency);
    setTaxRate(meta.taxRate);
    setPaymentMethod(meta.paymentMethod);

    if (Array.isArray(inv.items) && inv.items.length > 0) {
      setLines(
        inv.items.map((item: any, idx: number) => ({
          id: item.id || `edit-line-${idx}`,
          productId: item.productId || "",
          description: item.description || "",
          quantity: Number(item.quantity) || 1,
          unitPrice: Number(item.unitPrice) || 0,
        }))
      );
    } else {
      setLines([createEmptyLine()]);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setDocType("DRAFT");
    setInvoiceNumber(`DEV-${randomNum}`);
    setClientId(preselectedClientId || "");
    setCurrency(billing.defaultCurrency);
    setTaxRate(0);
    setPaymentMethod(
      PAYMENT_METHOD_LABELS[billing.enabledPaymentMethods[0] || "BANK_TRANSFER"]
    );
    setLines([createEmptyLine()]);
  };

  const subtotalEstimated = lines.reduce(
    (sum, l) => sum + Number(l.quantity || 0) * Number(l.unitPrice || 0),
    0
  );
  const taxEstimated = (subtotalEstimated * Number(taxRate || 0)) / 100;
  const totalEstimated = subtotalEstimated + taxEstimated;

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const orgId = user?.organizations?.[0]?.id;
    if (!orgId || !clientId) return;

    setSubmitting(true);
    setError("");

    const payloadItems = lines.map((l) => ({
      productId: l.productId || null,
      description: l.description.trim() || "Prestation / Produit B2B",
      quantity: Number(l.quantity) || 1,
      unitPrice: Number(l.unitPrice) || 0,
    }));

    try {
      if (editingId) {
        const res = await fetch("/api/invoices", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingId,
            invoiceNumber,
            clientId,
            currency,
            taxRate: Number(taxRate) || 0,
            paymentMethod,
            status: "DRAFT",
            items: payloadItems,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        saveDocMeta(data.invoice.id, {
          taxRate: Number(taxRate) || 0,
          paymentMethod,
        });
        setInvoices(invoices.map((inv) => (inv.id === editingId ? data.invoice : inv)));
        handleCancelEdit();
      } else {
        const res = await fetch("/api/invoices", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            invoiceNumber,
            clientId,
            organizationId: orgId,
            currency,
            taxRate: Number(taxRate) || 0,
            paymentMethod,
            status: docType,
            items: payloadItems,
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        saveDocMeta(data.invoice.id, {
          taxRate: Number(taxRate) || 0,
          paymentMethod,
        });
        setInvoices([data.invoice, ...invoices]);
        handleCancelEdit();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (
    id: string,
    newStatus: string,
    overridePaymentMethod?: string
  ) => {
    try {
      const currentInv = invoices.find((i) => i.id === id);
      const currentMeta = currentInv
        ? getDocMeta(currentInv)
        : {
            taxRate: 0,
            paymentMethod:
              PAYMENT_METHOD_LABELS[billing.enabledPaymentMethods[0] || "BANK_TRANSFER"],
          };
      const chosenMethod = normalizePaymentLabel(
        overridePaymentMethod || currentMeta.paymentMethod
      );

      const res = await fetch("/api/invoices", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status: newStatus,
          paymentMethod: chosenMethod,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        saveDocMeta(id, {
          taxRate: currentMeta.taxRate,
          paymentMethod: chosenMethod,
        });
        setInvoices(invoices.map((inv) => (inv.id === id ? data.invoice : inv)));
        if (viewingDoc?.id === id) setViewingDoc(data.invoice);
        if (newStatus === "DRAFT" && editingId === id) {
          handleCancelEdit();
        }
      }
    } catch {
      setError("Erreur lors de la mise à jour du statut.");
    }
  };

  const handlePrintDoc = (inv: any) => {
    setPrintDoc(inv);
    setTimeout(() => {
      window.print();
    }, 120);
  };

  const activeOrg = user?.organizations?.[0];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "DRAFT":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#111111]/10 text-[#111111] border border-[#8A939B]/30">
            Brouillon
          </span>
        );
      case "CONFIRMED":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#FFC300]/30 text-[#111111] border border-[#FFC300]">
            Bon de Commande
          </span>
        );
      case "SENT":
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#111111] text-[#FFC300]">
            Facture Émise
          </span>
        );
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-900 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Payée
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800">
            {status}
          </span>
        );
    }
  };

  const viewingTotals = viewingDoc ? computeDocTotals(viewingDoc) : null;
  const printTotals = printDoc ? computeDocTotals(printDoc) : null;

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
              Ventes : Devis, Commandes & Facturation
            </h1>
            <p className="text-sm text-white/80 mt-1">
              Devis & factures multi-produits, devise ({billing.defaultCurrency}), TVA, modes de paiement et impression PDF
            </p>
          </div>

          <div className="bg-white border border-[#8A939B]/40 px-4 py-2.5 rounded-xl flex items-center gap-3 shadow-sm">
            <div className="w-2.5 h-2.5 rounded-full bg-[#FFC300]" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#8A939B] font-bold">
                Organisation active
              </p>
              <p className="text-sm font-extrabold text-[#111111]">
                {activeOrg?.name || "Chargement..."} ({billing.defaultCurrency})
              </p>
            </div>
          </div>
        </motion.header>

        {error && (
          <motion.div
            custom={1}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="p-3.5 rounded-xl bg-white border border-red-300 text-red-700 text-sm font-semibold shadow-sm"
          >
            {error}
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulaire multi-produits + TVA + Mode de paiement */}
          <motion.div
            custom={2}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className={`bg-white border p-6 rounded-2xl h-fit shadow-sm transition-colors ${
              editingId ? "border-[#FFC300] ring-2 ring-[#FFC300]/40" : "border-[#8A939B]/30"
            }`}
          >
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-[#FFC300]/25 text-[#111111] flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </span>
                <h2 className="text-base font-extrabold text-[#111111]">
                  {editingId ? `Modifier ${invoiceNumber}` : "Nouveau document"}
                </h2>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-xs font-bold text-[#8A939B] hover:text-[#111111] underline cursor-pointer"
                >
                  Annuler
                </button>
              )}
            </div>

            {!editingId && (
              <div className="grid grid-cols-2 gap-2 mb-4 p-1 bg-[#111111]/5 border border-[#8A939B]/25 rounded-xl">
                <button
                  type="button"
                  onClick={() => handleDocTypeChange("DRAFT")}
                  className={`py-2 text-xs font-extrabold rounded-lg transition-colors cursor-pointer ${
                    docType === "DRAFT"
                      ? "bg-[#FFC300] text-[#111111]"
                      : "text-[#8A939B] hover:text-[#111111]"
                  }`}
                >
                  Devis (Brouillon)
                </button>
                <button
                  type="button"
                  onClick={() => handleDocTypeChange("CONFIRMED")}
                  className={`py-2 text-xs font-extrabold rounded-lg transition-colors cursor-pointer ${
                    docType === "CONFIRMED"
                      ? "bg-[#FFC300] text-[#111111]"
                      : "text-[#8A939B] hover:text-[#111111]"
                  }`}
                >
                  Bon de Commande
                </button>
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">Référence *</label>
                  <input
                    type="text"
                    required
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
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
                    {availableCurrencies.map((curr) => (
                      <option key={curr} value={curr}>
                        {curr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">Client B2B *</label>
                <select
                  required
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                >
                  <option value="">Sélectionner un client</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* TVA & Mode de paiement */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">TVA (%)</label>
                  <select
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm font-semibold text-[#111111] focus:outline-none focus:border-[#111111]"
                  >
                    <option value={0}>0 % (Exonéré)</option>
                    <option value={16}>16 %</option>
                    <option value={18}>18 %</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">
                    Mode de paiement
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm font-semibold text-[#111111] focus:outline-none focus:border-[#111111]"
                  >
                    {availablePaymentOptions.map((opt) => (
                      <option key={opt.code} value={opt.label}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {billing.paymentInstructions && (
                <p className="text-[11px] text-[#8A939B] bg-[#F8F9FA] border border-[#8A939B]/20 rounded-xl px-3 py-2">
                  <span className="font-bold text-[#111111]">Réf. paiement :</span>{" "}
                  {billing.paymentInstructions}
                </p>
              )}

              {/* Lignes multiples de produits */}
              <div className="border-t border-[#8A939B]/20 pt-3 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-[#111111]">
                    Produits / Lignes ({lines.length})
                  </label>
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFC300]/25 hover:bg-[#FFC300]/40 text-[#111111] text-xs font-extrabold transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter un produit
                  </button>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {lines.map((line, index) => (
                    <div
                      key={line.id}
                      className="p-3 rounded-xl bg-[#111111]/[0.03] border border-[#8A939B]/25 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-[#8A939B]">
                          Ligne #{index + 1}
                        </span>
                        {lines.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLine(line.id)}
                            className="text-[#8A939B] hover:text-red-600 p-0.5 cursor-pointer"
                            title="Supprimer cette ligne"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <select
                        value={line.productId}
                        onChange={(e) => handleSelectProductForLine(line.id, e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#8A939B]/30 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                      >
                        <option value="">-- Catalogue produit (optionnel) --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({Number(p.price).toLocaleString()} {p.currency})
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        required
                        placeholder="Description du produit / prestation"
                        value={line.description}
                        onChange={(e) => handleUpdateLine(line.id, "description", e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-white border border-[#8A939B]/30 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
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
                            Prix U.
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            required
                            value={line.unitPrice}
                            onChange={(e) =>
                              handleUpdateLine(line.id, "unitPrice", Number(e.target.value))
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#8A939B]/30 text-xs text-[#111111]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Récapitulatif HT / TVA / TTC */}
              <div className="pt-2 space-y-1.5 border-t border-[#8A939B]/20 text-xs">
                <div className="flex justify-between text-[#8A939B] font-semibold">
                  <span>Sous-total HT :</span>
                  <span>
                    {subtotalEstimated.toLocaleString("fr-FR")} {currency}
                  </span>
                </div>
                <div className="flex justify-between text-[#8A939B] font-semibold">
                  <span>TVA ({taxRate}%) :</span>
                  <span>
                    {taxEstimated.toLocaleString("fr-FR")} {currency}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm font-bold text-[#111111] pt-1">
                  <span>Total TTC :</span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#FFC300]/25 text-[#111111] font-extrabold text-sm">
                    {totalEstimated.toLocaleString("fr-FR")} {currency}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className={`w-full py-2.5 px-4 font-extrabold rounded-xl text-xs transition-colors disabled:opacity-50 cursor-pointer ${
                  editingId
                    ? "bg-[#111111] hover:bg-[#262626] text-[#FFC300]"
                    : "bg-[#FFC300] hover:bg-[#f2b800] text-[#111111]"
                }`}
              >
                {submitting
                  ? "Enregistrement..."
                  : editingId
                  ? "Enregistrer les corrections"
                  : docType === "DRAFT"
                  ? "Créer le Devis"
                  : "Créer le Bon de Commande"}
              </button>
            </form>
          </motion.div>

          {/* Liste des documents */}
          <motion.div
            custom={3}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="lg:col-span-2 bg-white border border-[#8A939B]/30 p-6 rounded-2xl shadow-sm"
          >
            <h2 className="text-base font-extrabold text-[#111111] mb-4">
              Documents commerciaux ({invoices.length})
            </h2>

            {loading ? (
              <p className="text-sm text-[#8A939B] py-8 text-center">Chargement...</p>
            ) : invoices.length === 0 ? (
              <p className="text-sm text-[#8A939B] py-8 text-center">
                Aucun document pour le moment.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#8A939B]/25 text-[11px] text-[#8A939B] uppercase font-bold">
                      <th className="py-3 px-3">Réf.</th>
                      <th className="py-3 px-3">Client</th>
                      <th className="py-3 px-3">Total TTC</th>
                      <th className="py-3 px-3">Statut</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#8A939B]/20 text-sm">
                    {invoices.map((inv) => {
                      const calc = computeDocTotals(inv);
                      return (
                        <tr
                          key={inv.id}
                          onClick={() => setViewingDoc(inv)}
                          className="hover:bg-[#FFC300]/10 transition-colors cursor-pointer"
                        >
                          <td className="py-3.5 px-3 font-extrabold text-[#111111]">
                            {inv.invoiceNumber}
                          </td>
                          <td className="py-3.5 px-3 text-[#111111]/80 font-medium">
                            <p>{inv.client?.name || "—"}</p>
                            <p className="text-[11px] text-[#8A939B]">
                              {calc.paymentMethod}
                              {calc.taxRate > 0 ? ` • TVA ${calc.taxRate}%` : ""}
                            </p>
                          </td>
                          <td className="py-3.5 px-3 font-extrabold text-[#111111]">
                            {Number(calc.total).toLocaleString("fr-FR")} {inv.currency}
                          </td>
                          <td className="py-3.5 px-3">{getStatusBadge(inv.status)}</td>
                          <td
                            className="py-3.5 px-3 text-right"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex flex-wrap justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewingDoc(inv)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#111111]/5 hover:bg-[#FFC300]/30 text-[#111111] border border-[#8A939B]/30 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Voir
                              </button>

                              {inv.status === "DRAFT" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleStartEdit(inv)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#111111]/5 hover:bg-[#FFC300]/30 text-[#111111] border border-[#8A939B]/30 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    Modifier
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateStatus(inv.id, "CONFIRMED")}
                                    className="px-2.5 py-1 bg-[#FFC300] hover:bg-[#f2b800] text-[#111111] rounded-lg text-xs font-extrabold transition-colors cursor-pointer"
                                  >
                                    Valider BC
                                  </button>
                                </>
                              )}

                              {inv.status === "CONFIRMED" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateStatus(inv.id, "DRAFT")}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#111111]/5 hover:bg-[#FFC300]/25 text-[#111111] border border-[#8A939B]/30 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    Brouillon
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleUpdateStatus(inv.id, "SENT")}
                                    className="px-2.5 py-1 bg-[#111111] hover:bg-[#262626] text-[#FFC300] rounded-lg text-xs font-extrabold transition-colors cursor-pointer"
                                  >
                                    Facturer
                                  </button>
                                </>
                              )}

                              {inv.status === "SENT" && (
                                <button
                                  type="button"
                                  onClick={() => handleUpdateStatus(inv.id, "PAID")}
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-extrabold transition-colors cursor-pointer"
                                >
                                  Marquer Payée
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => handlePrintDoc(inv)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#111111]/5 hover:bg-[#FFC300]/30 text-[#111111] border border-[#8A939B]/30 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                                title="Imprimer / PDF"
                              >
                                <Printer className="w-3.5 h-3.5" />
                                PDF
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Modale de consultation détaillée d'un document */}
      {viewingDoc && viewingTotals && (
        <div
          onClick={() => setViewingDoc(null)}
          className="fixed inset-0 z-50 bg-[#111111]/70 flex items-center justify-center p-4 print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#8A939B]/30 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#8A939B]/20 pb-3">
              <div>
                <span className="text-xs font-extrabold uppercase text-[#8A939B]">
                  Détail du document
                </span>
                <h3 className="text-lg font-black text-[#111111]">
                  {viewingDoc.invoiceNumber} — {viewingDoc.client?.name || "Client"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingDoc(null)}
                className="p-1.5 rounded-lg text-[#8A939B] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              {getStatusBadge(viewingDoc.status)}
              <span className="font-bold text-[#111111]">
                Paiement : {viewingTotals.paymentMethod}
              </span>
              {billing.paymentInstructions && (
                <span className="text-[#8A939B]">• {billing.paymentInstructions}</span>
              )}
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[#8A939B]/20 text-xs">
              <div className="flex justify-between text-[#8A939B] font-semibold">
                <span>Sous-total HT :</span>
                <span>
                  {viewingTotals.subtotal.toLocaleString("fr-FR")} {viewingDoc.currency}
                </span>
              </div>
              <div className="flex justify-between text-[#8A939B] font-semibold">
                <span>TVA ({viewingTotals.taxRate}%) :</span>
                <span>
                  {viewingTotals.taxAmount.toLocaleString("fr-FR")} {viewingDoc.currency}
                </span>
              </div>
              <div className="flex justify-between text-sm font-black text-[#111111] pt-1">
                <span>Total TTC :</span>
                <span>
                  {viewingTotals.total.toLocaleString("fr-FR")} {viewingDoc.currency}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handlePrintDoc(viewingDoc)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFC300] text-[#111111] text-xs font-extrabold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimer / PDF
              </button>
              <button
                type="button"
                onClick={() => setViewingDoc(null)}
                className="px-4 py-2 rounded-xl bg-[#111111] text-white text-xs font-bold cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Vue d'impression PDF */}
      {printDoc && printTotals && (
        <div className="hidden print:block bg-white text-[#111111] p-8 space-y-6">
          <div className="flex items-start justify-between border-b border-[#111111]/20 pb-4">
            <div className="flex items-center gap-3">
              {activeOrg?.logoUrl && (
                <img
                  src={activeOrg.logoUrl}
                  alt={activeOrg?.name || "Logo"}
                  className="h-12 max-w-[140px] object-contain"
                />
              )}
              <div>
                <h1 className="text-xl font-black">{activeOrg?.name || "Nexa Organization"}</h1>
                {activeOrg?.taxId && <p className="text-xs">ID Fiscal : {activeOrg.taxId}</p>}
                {activeOrg?.address && <p className="text-xs">{activeOrg.address}</p>}
              </div>
            </div>
            <div className="text-right">
              <p className="text-base font-black">{printDoc.invoiceNumber}</p>
              <p className="text-xs">Client : {printDoc.client?.name || "—"}</p>
              <p className="text-xs">Paiement : {printTotals.paymentMethod}</p>
            </div>
          </div>

          <div className="space-y-1 text-sm">
            <p>Sous-total HT : {printTotals.subtotal.toLocaleString("fr-FR")} {printDoc.currency}</p>
            <p>TVA ({printTotals.taxRate}%) : {printTotals.taxAmount.toLocaleString("fr-FR")} {printDoc.currency}</p>
            <p className="text-base font-black pt-1">
              Total TTC : {printTotals.total.toLocaleString("fr-FR")} {printDoc.currency}
            </p>
            {billing.paymentInstructions && (
              <p className="text-xs pt-2">Instructions de paiement : {billing.paymentInstructions}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function InvoicesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#111111]" />}>
      <InvoicesPageInner />
    </Suspense>
  );
}