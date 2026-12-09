"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Plus,
  CheckCircle2,
  Truck,
  FileSpreadsheet,
  Briefcase,
  Smartphone,
  Settings,
} from "lucide-react";
import {
  COUNTRY_PRESETS,
  ConnectedDeal,
  DEFAULT_ORG_BILLING,
  DealStage,
  EastAfricaCurrency,
  LocalPaymentMethod,
  OrgBillingSettings,
  PAYMENT_METHOD_LABELS,
  getOrgBillingSettings,
} from "@/lib/nexa-org";

const STAGES: { key: DealStage; label: string; dept: string }[] = [
  { key: "LEAD", label: "Prospect / Lead", dept: "Commercial" },
  { key: "QUOTE_SENT", label: "Quote Sent", dept: "Commercial" },
  { key: "INVOICED", label: "Invoiced", dept: "Finance" },
  { key: "PAID", label: "Paid", dept: "Finance" },
  { key: "DELIVERED", label: "Delivered", dept: "Logistics" },
];

const NEXT_STAGE: Partial<Record<DealStage, DealStage>> = {
  LEAD: "QUOTE_SENT",
  QUOTE_SENT: "INVOICED",
  INVOICED: "PAID",
  PAID: "DELIVERED",
};

export default function DepartmentalWorkflowPage() {
  const [orgId, setOrgId] = useState("org-default");
  const [orgName, setOrgName] = useState("Nexa Organization");
  const [billing, setBilling] = useState<OrgBillingSettings>({
    organizationId: "org-default",
    ...DEFAULT_ORG_BILLING,
  });
  const [deals, setDeals] = useState<ConnectedDeal[]>([]);
  const [stageFilter, setStageFilter] = useState<"ALL" | DealStage>("ALL");

  const [clientName, setClientName] = useState("");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<EastAfricaCurrency>(
    DEFAULT_ORG_BILLING.defaultCurrency
  );
  const [paymentMethod, setPaymentMethod] = useState<LocalPaymentMethod>(
    DEFAULT_ORG_BILLING.enabledPaymentMethods[0] || "MPESA"
  );

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("nexa_user");
      const parsed = rawUser ? JSON.parse(rawUser) : null;
      const currentOrgId = parsed?.organizations?.[0]?.id || "org-default";
      const currentOrgName = parsed?.organizations?.[0]?.name || "Nexa Organization";

      setOrgId(currentOrgId);
      setOrgName(currentOrgName);

      const orgBilling = getOrgBillingSettings(currentOrgId);
      setBilling(orgBilling);
      setCurrency(orgBilling.defaultCurrency);
      if (orgBilling.enabledPaymentMethods.length > 0) {
        setPaymentMethod(orgBilling.enabledPaymentMethods[0]);
      }

      const saved = localStorage.getItem(`nexa_deals_${currentOrgId}`);
      if (saved) {
        setDeals(JSON.parse(saved));
      }
    } catch {
      setDeals([]);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(`nexa_deals_${orgId}`, JSON.stringify(deals));
    } catch {
      // Ignore storage errors
    }
  }, [orgId, deals]);

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !title.trim()) return;

    const newDeal: ConnectedDeal = {
      id: `deal-${Date.now()}`,
      organizationId: orgId,
      clientName: clientName.trim(),
      title: title.trim(),
      amount: Number(amount) || 0,
      currency,
      paymentMethod,
      stage: "LEAD",
      ownerRole: "COMMERCIAL",
      updatedAt: new Date().toISOString(),
    };

    setDeals((prev) => [newDeal, ...prev]);
    setClientName("");
    setTitle("");
    setAmount("");
  };

  const advanceStage = (dealId: string) => {
    setDeals((prev) =>
      prev.map((d) => {
        if (d.id !== dealId) return d;
        const next = NEXT_STAGE[d.stage];
        if (!next) return d;
        return {
          ...d,
          stage: next,
          updatedAt: new Date().toISOString(),
        };
      })
    );
  };

  const filteredDeals =
    stageFilter === "ALL" ? deals : deals.filter((d) => d.stage === stageFilter);

  const countryLabel = COUNTRY_PRESETS[billing.country]?.labelFr || billing.country;
  const availableCurrencies =
    billing.allowedCurrencies.length > 0
      ? billing.allowedCurrencies
      : [billing.defaultCurrency];
  const availablePayments =
    billing.enabledPaymentMethods.length > 0
      ? billing.enabledPaymentMethods
      : DEFAULT_ORG_BILLING.enabledPaymentMethods;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#FFC300]">
            END-TO-END FLOW • {orgName}
          </span>
          <h1 className="text-2xl font-black text-white">
            Commercial → Finance → Logistics Workflow
          </h1>
          <p className="text-xs sm:text-sm text-white/75">
            Move deals smoothly from commercial prospecting to invoicing (Mobile Money / bank) and warehouse delivery.
          </p>
        </div>

        <Link
          href="/dashboard/settings"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors self-start"
        >
          <Settings className="w-3.5 h-3.5 text-[#FFC300]" />
          <span>
            {countryLabel} • {billing.defaultCurrency}
          </span>
        </Link>
      </div>

      {/* Bandeau règles actives définies par le DG */}
      <div className="bg-white/95 border border-[#8A939B]/30 rounded-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#111111]">
        <div>
          <span className="font-extrabold">Règles actives ({countryLabel}) :</span>{" "}
          <span>Devise par défaut</span>{" "}
          <span className="font-black text-[#111111] bg-[#FFC300] px-2 py-0.5 rounded-md">
            {billing.defaultCurrency}
          </span>{" "}
          <span className="text-[#8A939B]">
            • Paiements :{" "}
            {availablePayments.map((m) => PAYMENT_METHOD_LABELS[m]).join(", ")}
          </span>
        </div>
        {billing.paymentInstructions && (
          <span className="text-[11px] font-semibold text-[#111111]/80 truncate max-w-md">
            Réf : {billing.paymentInstructions}
          </span>
        )}
      </div>

      {/* Create deal form */}
      <form
        onSubmit={handleCreateDeal}
        className="bg-white border border-[#8A939B]/30 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 shadow-sm"
      >
        <input
          type="text"
          required
          placeholder="Client / Account *"
          value={clientName}
          onChange={(e) => setClientName(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
        />
        <input
          type="text"
          required
          placeholder="Deal / Quote / Web project *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
        />
        <div className="flex gap-1.5">
          <input
            type="number"
            min="0"
            placeholder="Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
          />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as EastAfricaCurrency)}
            className="px-2 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs font-bold text-[#111111] focus:outline-none focus:border-[#111111]"
          >
            {availableCurrencies.map((curr) => (
              <option key={curr} value={curr}>
                {curr}
              </option>
            ))}
          </select>
        </div>
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value as LocalPaymentMethod)}
          className="px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-xs font-bold text-[#111111] focus:outline-none focus:border-[#111111]"
        >
          {availablePayments.map((method) => (
            <option key={method} value={method}>
              {PAYMENT_METHOD_LABELS[method]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="lg:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFC300] hover:bg-[#f2b800] text-[#111111] text-xs font-extrabold transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Start Deal in Commercial</span>
        </button>
      </form>

      {/* Stage filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setStageFilter("ALL")}
          className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
            stageFilter === "ALL"
              ? "bg-[#FFC300] text-[#111111]"
              : "bg-white/10 text-white hover:bg-white/20"
          }`}
        >
          All ({deals.length})
        </button>
        {STAGES.map((st) => {
          const count = deals.filter((d) => d.stage === st.key).length;
          return (
            <button
              key={st.key}
              type="button"
              onClick={() => setStageFilter(st.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                stageFilter === st.key
                  ? "bg-[#FFC300] text-[#111111]"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {st.label} ({count})
            </button>
          );
        })}
      </div>

      {/* Deals list */}
      {filteredDeals.length === 0 ? (
        <div className="bg-white border border-[#8A939B]/30 rounded-2xl p-10 text-center space-y-2 shadow-sm">
          <Briefcase className="w-7 h-7 text-[#8A939B] mx-auto" />
          <p className="text-sm font-extrabold text-[#111111]">
            No connected deals in this stage
          </p>
          <p className="text-xs text-[#8A939B]">
            Create a deal above to test the handoff from Commercial to Finance and Logistics.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDeals.map((deal) => {
            const nextStage = NEXT_STAGE[deal.stage];
            const currentStageMeta = STAGES.find((s) => s.key === deal.stage);

            return (
              <div
                key={deal.id}
                className="bg-white border border-[#8A939B]/30 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#8A939B]">
                        {currentStageMeta?.dept} • {currentStageMeta?.label}
                      </span>
                      <h2 className="text-sm font-extrabold text-[#111111]">
                        {deal.title}
                      </h2>
                      <p className="text-xs font-semibold text-[#111111]/75">
                        {deal.clientName}
                      </p>
                    </div>

                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-[#FFC300]/25 text-[#111111] shrink-0">
                      {deal.stage}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="text-base font-black text-[#111111]">
                      {Number(deal.amount || 0).toLocaleString()} {deal.currency}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#8A939B] font-bold">
                      <Smartphone className="w-3.5 h-3.5" />
                      {PAYMENT_METHOD_LABELS[deal.paymentMethod] || deal.paymentMethod}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#8A939B]/15 flex items-center justify-between gap-2">
                  {nextStage ? (
                    <button
                      type="button"
                      onClick={() => advanceStage(deal.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111111] hover:bg-[#262626] text-white text-xs font-extrabold transition-colors cursor-pointer"
                    >
                      {nextStage === "INVOICED" || nextStage === "PAID" ? (
                        <FileSpreadsheet className="w-3.5 h-3.5 text-[#FFC300]" />
                      ) : nextStage === "DELIVERED" ? (
                        <Truck className="w-3.5 h-3.5 text-[#FFC300]" />
                      ) : null}
                      <span>Move to {nextStage}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#FFC300]" />
                    </button>
                  ) : (
                    <div className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-extrabold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Completed & Delivered</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}