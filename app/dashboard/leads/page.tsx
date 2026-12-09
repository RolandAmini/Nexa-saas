"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  UserPlus,
  Phone,
  Mail,
  Building2,
  ArrowRight,
  FileText,
  Trash2,
} from "lucide-react";

type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "WON";

interface CommercialLead {
  id: string;
  organizationId: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  need: string;
  estimatedAmount: number;
  currency: string;
  paymentMethod: string;
  status: LeadStatus;
  createdAt: string;
}

const DEFAULT_CURRENCIES = ["KES", "UGX", "TZS", "RWF", "CDF", "USD"];
const DEFAULT_PAYMENTS = [
  "M-Pesa",
  "Airtel Money",
  "MTN MoMo",
  "Orange Money",
  "Virement bancaire",
  "Espèces (Cash)",
];

const NEXT_LEAD_STATUS: Partial<Record<LeadStatus, LeadStatus>> = {
  NEW: "CONTACTED",
  CONTACTED: "QUALIFIED",
  QUALIFIED: "WON",
};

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

export default function LeadsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [orgId, setOrgId] = useState("org-default");
  const [defaultCurrency, setDefaultCurrency] = useState("USD");
  const [allowedCurrencies, setAllowedCurrencies] = useState<string[]>(DEFAULT_CURRENCIES);
  const [paymentOptions, setPaymentOptions] = useState<string[]>(DEFAULT_PAYMENTS);

  const [leads, setLeads] = useState<CommercialLead[]>([]);
  const [statusFilter, setStatusFilter] = useState<"ALL" | LeadStatus>("ALL");

  const [companyName, setCompanyName] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [need, setNeed] = useState("");
  const [estimatedAmount, setEstimatedAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [paymentMethod, setPaymentMethod] = useState(DEFAULT_PAYMENTS[0]);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("nexa_user");
      if (!storedUser) {
        router.replace("/login");
        return;
      }

      const parsed = JSON.parse(storedUser);
      setUser(parsed);

      const currentOrgId = parsed?.organizations?.[0]?.id || "org-default";
      setOrgId(currentOrgId);

      // Lecture souple des paramètres de facturation si présents
      try {
        const rawBilling =
          localStorage.getItem(`nexa_org_billing_${currentOrgId}`) ||
          localStorage.getItem("nexa_org_billing");
        if (rawBilling) {
          const b = JSON.parse(rawBilling);
          const defCurr = b?.defaultCurrency || "USD";
          const listCurr =
            Array.isArray(b?.allowedCurrencies) && b.allowedCurrencies.length > 0
              ? b.allowedCurrencies
              : DEFAULT_CURRENCIES;
          setDefaultCurrency(defCurr);
          setAllowedCurrencies(listCurr);
          setCurrency(defCurr);

          if (Array.isArray(b?.enabledPaymentMethods) && b.enabledPaymentMethods.length > 0) {
            setPaymentOptions(b.enabledPaymentMethods);
            setPaymentMethod(b.enabledPaymentMethods[0]);
          }
        }
      } catch {
        // Ignore les erreurs de lecture des paramètres
      }

      const savedLeads = localStorage.getItem(`nexa_leads_${currentOrgId}`);
      if (savedLeads) {
        setLeads(JSON.parse(savedLeads));
      }
    } catch {
      router.replace("/login");
    }
  }, [router]);

  useEffect(() => {
    try {
      localStorage.setItem(`nexa_leads_${orgId}`, JSON.stringify(leads));
    } catch {
      // Ignore les erreurs de stockage local
    }
  }, [orgId, leads]);

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim()) return;

    const newLead: CommercialLead = {
      id: `lead-${Date.now()}`,
      organizationId: orgId,
      companyName: companyName.trim(),
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      need: need.trim() || "Demande commerciale B2B",
      estimatedAmount: Number(estimatedAmount) || 0,
      currency,
      paymentMethod,
      status: "NEW",
      createdAt: new Date().toISOString(),
    };

    setLeads((prev) => [newLead, ...prev]);
    setCompanyName("");
    setContactName("");
    setEmail("");
    setPhone("");
    setNeed("");
    setEstimatedAmount("");
  };

  const advanceLeadStatus = (id: string) => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        const next = NEXT_LEAD_STATUS[l.status];
        return next ? { ...l, status: next } : l;
      })
    );
  };

  const pushToWorkflow = (lead: CommercialLead) => {
    try {
      const key = `nexa_deals_${orgId}`;
      const existing = JSON.parse(localStorage.getItem(key) || "[]");
      const deal = {
        id: `deal-${Date.now()}`,
        organizationId: orgId,
        clientName: lead.companyName,
        title: lead.need,
        amount: lead.estimatedAmount,
        currency: lead.currency,
        paymentMethod: lead.paymentMethod,
        stage: "QUOTE_SENT",
        ownerRole: "COMMERCIAL",
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(key, JSON.stringify([deal, ...existing]));
      setLeads((prev) =>
        prev.map((l) => (l.id === lead.id ? { ...l, status: "WON" } : l))
      );
      router.push("/dashboard/workflow");
    } catch {
      // Ignore les erreurs de stockage local
    }
  };

  const deleteLead = (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
  };

  const activeOrg = user?.organizations?.[0];
  const filteredLeads =
    statusFilter === "ALL" ? leads : leads.filter((l) => l.status === statusFilter);

  return (
    <div className="relative min-h-full">
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 80% 15%, rgba(138, 147, 155, 0.42) 0%, transparent 45%), linear-gradient(150deg, #111111 0%, #262a2e 48%, #8A939B 100%)",
        }}
      />

      <div className="max-w-7xl mx-auto space-y-8">
        <motion.header
          custom={0}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-white/20"
        >
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Pistes & Prospection Commerciale (CRM)
            </h1>
            <p className="text-sm text-white/80 mt-1">
              Qualifiez les prospects ({defaultCurrency}) et convertissez-les en devis ou workflow
            </p>
          </div>

          <div className="bg-white border border-[#8A939B]/40 px-4 py-2.5 rounded-xl flex items-center gap-3 shadow-sm">
            <div className="w-2.5 h-2.5 rounded-full bg-[#FFC300]" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#8A939B] font-bold">
                Organisation active
              </p>
              <p className="text-sm font-extrabold text-[#111111]">
                {activeOrg?.name || "Organisation Nexa"} ({defaultCurrency})
              </p>
            </div>
          </div>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div
            custom={1}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="bg-white border border-[#8A939B]/30 p-6 rounded-2xl h-fit shadow-sm"
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded-lg bg-[#FFC300]/25 text-[#111111] flex items-center justify-center">
                <UserPlus className="w-4 h-4" />
              </span>
              <h2 className="text-base font-extrabold text-[#111111]">Nouvelle piste</h2>
            </div>

            <form onSubmit={handleAddLead} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">
                  Entreprise / Organisation *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: ONG / Société B2B"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">
                  Personne de contact
                </label>
                <input
                  type="text"
                  placeholder="Nom & fonction"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Téléphone / WhatsApp
                  </label>
                  <input
                    type="text"
                    placeholder="+254 / +243..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="contact@client.org"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">
                  Besoin / Produit / Projet *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Fourniture, Devis, Site web..."
                  value={need}
                  onChange={(e) => setNeed(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Montant estimé
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="0"
                    value={estimatedAmount}
                    onChange={(e) => setEstimatedAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">Devise</label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs font-bold text-[#111111] focus:outline-none focus:border-[#111111]"
                  >
                    {allowedCurrencies.map((curr) => (
                      <option key={curr} value={curr}>
                        {curr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">
                  Moyen de paiement souhaité
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs font-bold text-[#111111] focus:outline-none focus:border-[#111111]"
                >
                  {paymentOptions.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#FFC300] hover:bg-[#f2b800] text-[#111111] font-extrabold text-xs transition-colors cursor-pointer"
              >
                Ajouter la piste
              </button>
            </form>
          </motion.div>

          <motion.div
            custom={2}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="lg:col-span-2 bg-white border border-[#8A939B]/30 p-6 rounded-2xl shadow-sm space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#111111]">
                Pistes commerciales ({filteredLeads.length})
              </h2>

              <div className="flex flex-wrap gap-1.5">
                {(["ALL", "NEW", "CONTACTED", "QUALIFIED", "WON"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      statusFilter === st
                        ? "bg-[#111111] text-[#FFC300]"
                        : "bg-[#111111]/5 text-[#8A939B] hover:text-[#111111]"
                    }`}
                  >
                    {st === "ALL" ? "Toutes" : st}
                  </button>
                ))}
              </div>
            </div>

            {filteredLeads.length === 0 ? (
              <p className="text-sm text-[#8A939B] py-10 text-center">
                Aucune piste enregistrée pour le moment. Ajoutez un prospect à gauche.
              </p>
            ) : (
              <div className="space-y-3">
                {filteredLeads.map((lead) => {
                  const nextStatus = NEXT_LEAD_STATUS[lead.status];
                  return (
                    <div
                      key={lead.id}
                      className="p-4 rounded-xl bg-[#111111]/[0.02] border border-[#8A939B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-sm text-[#111111] inline-flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-[#8A939B]" />
                            {lead.companyName}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#FFC300]/30 text-[#111111]">
                            {lead.status}
                          </span>
                          {lead.estimatedAmount > 0 && (
                            <span className="text-xs font-extrabold text-[#111111]">
                              • {lead.estimatedAmount.toLocaleString("fr-FR")} {lead.currency}
                            </span>
                          )}
                        </div>

                        <p className="text-xs font-semibold text-[#111111]/80">{lead.need}</p>

                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#8A939B]">
                          {lead.contactName && <span>{lead.contactName}</span>}
                          {lead.phone && (
                            <span className="inline-flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {lead.phone}
                            </span>
                          )}
                          {lead.email && (
                            <span className="inline-flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {lead.email}
                            </span>
                          )}
                          <span>• {lead.paymentMethod}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        {nextStatus && (
                          <button
                            type="button"
                            onClick={() => advanceLeadStatus(lead.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#111111]/5 hover:bg-[#111111]/10 text-[#111111] border border-[#8A939B]/30 text-xs font-bold cursor-pointer"
                          >
                            → {nextStatus}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => pushToWorkflow(lead)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFC300] hover:bg-[#f2b800] text-[#111111] text-xs font-extrabold cursor-pointer"
                          title="Envoyer vers le workflow Commercial → Finance → Logistique"
                        >
                          <span>Devis / Workflow</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>

                        <Link
                          href="/dashboard/invoices"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#111111] text-white text-xs font-bold"
                          title="Ouvrir la facturation"
                        >
                          <FileText className="w-3.5 h-3.5 text-[#FFC300]" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => deleteLead(lead.id)}
                          className="p-1.5 text-[#8A939B] hover:text-red-600 cursor-pointer"
                          title="Supprimer la piste"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}