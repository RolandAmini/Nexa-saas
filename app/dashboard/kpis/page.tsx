"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw } from "lucide-react";
import DashboardKpis from "@/components/DashboardKpis";
import {
  DEFAULT_ORG_BILLING,
  DeptRole,
  OrgBillingSettings,
  getOrgBillingSettings,
  normalizeDeptRole,
} from "@/lib/nexa-org";

interface InvoiceRecord {
  id: string;
  status?: string;
  currency?: string;
  totalAmount?: number | string;
}

interface PurchaseRecord {
  id?: string;
  currency?: string;
  totalAmount?: number | string;
}

function sumByCurrency(
  items: Array<{ currency?: string; totalAmount?: number | string }>,
  fallbackCurrency: string
): Record<string, number> {
  return items.reduce<Record<string, number>>((acc, item) => {
    const curr = item.currency || fallbackCurrency;
    acc[curr] = (acc[curr] || 0) + Number(item.totalAmount || 0);
    return acc;
  }, {});
}

function safeParseArray<T>(raw: string | null): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function DashboardKpisPage() {
  const router = useRouter();

  const [role, setRole] = useState<DeptRole>("OWNER_DG");
  const [orgId, setOrgId] = useState<string>("");
  const [orgName, setOrgName] = useState<string>("Organisation Nexa");
  const [clientsCount, setClientsCount] = useState(0);
  const [productsCount, setProductsCount] = useState(0);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [consultancyLeadsCount, setConsultancyLeadsCount] = useState(0);
  const [billing, setBilling] = useState<OrgBillingSettings>({
    organizationId: "org-default",
    ...DEFAULT_ORG_BILLING,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchKpiData = useCallback(async (targetOrgId: string, manual = false) => {
    if (!targetOrgId) return;
    if (manual) setRefreshing(true);

    try {
      const [clientsRes, productsRes, invoicesRes, purchasesRes] = await Promise.all([
        fetch(`/api/clients?organizationId=${encodeURIComponent(targetOrgId)}`),
        fetch(`/api/products?organizationId=${encodeURIComponent(targetOrgId)}`),
        fetch(`/api/invoices?organizationId=${encodeURIComponent(targetOrgId)}`),
        fetch(`/api/purchases?organizationId=${encodeURIComponent(targetOrgId)}`).catch(() => null),
      ]);

      if (clientsRes.ok) {
        const data = await clientsRes.json();
        setClientsCount(Array.isArray(data.clients) ? data.clients.length : 0);
      }

      if (productsRes.ok) {
        const data = await productsRes.json();
        setProductsCount(Array.isArray(data.products) ? data.products.length : 0);
      }

      if (invoicesRes.ok) {
        const data = await invoicesRes.json();
        setInvoices(Array.isArray(data.invoices) ? data.invoices : []);
      }

      if (purchasesRes?.ok) {
        const data = await purchasesRes.json();
        setPurchases(data.purchaseOrders || data.purchases || []);
      } else {
        setPurchases(
          safeParseArray<PurchaseRecord>(localStorage.getItem(`nexa_purchases_${targetOrgId}`))
        );
      }
    } catch (error) {
      console.error("Erreur lors du chargement des KPIs :", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("nexa_user");
      if (!rawUser) {
        router.replace("/login");
        return;
      }

      const parsed = JSON.parse(rawUser);
      const activeOrg = parsed?.organizations?.[0];
      const resolvedRole = normalizeDeptRole(parsed?.role || activeOrg?.role);

      if (resolvedRole !== "OWNER_DG") {
        router.replace("/dashboard");
        return;
      }

      setRole(resolvedRole);
      setConsultancyLeadsCount(
        safeParseArray(localStorage.getItem("nexa_consultancy_leads")).length
      );

      if (activeOrg?.id) {
        setOrgId(activeOrg.id);
        setOrgName(activeOrg.name || "Organisation Nexa");
        setBilling(getOrgBillingSettings(activeOrg.id));
        fetchKpiData(activeOrg.id);
      } else {
        setLoading(false);
      }
    } catch {
      router.replace("/login");
    }
  }, [router, fetchKpiData]);

  const fallbackCurrency = billing.defaultCurrency || "USD";

  const paidByCurrency = useMemo(
    () =>
      sumByCurrency(
        invoices.filter((inv) => inv.status === "PAID"),
        fallbackCurrency
      ),
    [invoices, fallbackCurrency]
  );

  const pendingByCurrency = useMemo(
    () =>
      sumByCurrency(
        invoices.filter(
          (inv) =>
            inv.status === "SENT" || inv.status === "CONFIRMED" || inv.status === "DRAFT"
        ),
        fallbackCurrency
      ),
    [invoices, fallbackCurrency]
  );

  const purchasesByCurrency = useMemo(
    () => sumByCurrency(purchases, fallbackCurrency),
    [purchases, fallbackCurrency]
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/20">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white/80 hover:text-sky-300 mb-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Retour au Tableau de bord</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-white">
            KPIs & Pilotage Direction Générale
          </h1>
          <p className="text-xs text-white/75 mt-1">
            {orgName} • Réservé au rôle Directeur Général (DG)
          </p>
        </div>

        {orgId && (
          <button
            type="button"
            onClick={() => fetchKpiData(orgId, true)}
            disabled={refreshing}
            className="bg-white/10 hover:bg-white/15 text-white border border-white/20 px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
            <span>{refreshing ? "Actualisation..." : "Actualiser"}</span>
          </button>
        )}
      </div>

      <DashboardKpis
        role={role}
        loading={loading}
        fallbackCurrency={fallbackCurrency}
        paidByCurrency={paidByCurrency}
        pendingByCurrency={pendingByCurrency}
        purchasesByCurrency={purchasesByCurrency}
        clientsCount={clientsCount}
        productsCount={productsCount}
        consultancyLeadsCount={consultancyLeadsCount}
      />
    </div>
  );
}