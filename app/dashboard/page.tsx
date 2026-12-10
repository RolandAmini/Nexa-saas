"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowUpRight, RefreshCw } from "lucide-react";
import OdooAppLauncher from "@/components/OdooAppLauncher";
import {
  COUNTRY_PRESETS,
  DEFAULT_ORG_BILLING,
  DeptRole,
  OrgBillingSettings,
  PAYMENT_METHOD_LABELS,
  ROLE_PERMISSIONS,
  canAccessRoute,
  getDefaultRouteForRole,
  getOrgBillingSettings,
  normalizeDeptRole,
} from "@/lib/nexa-org";

interface OrgSummary {
  id: string;
  name?: string;
  slug?: string;
  logoUrl?: string | null;
  role?: DeptRole | string;
}

interface DashboardUser {
  id?: string;
  name?: string;
  email: string;
  role?: DeptRole | string;
  isAuthenticated?: boolean;
  organizations?: OrgSummary[];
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

const headerVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
};

export default function DashboardPage() {
  const router = useRouter();
  const hasInitializedRef = useRef(false);

  const [user, setUser] = useState<DashboardUser | null>(null);
  const [clientsCount, setClientsCount] = useState(0);
  const [productsCount, setProductsCount] = useState(0);
  const [invoicesCount, setInvoicesCount] = useState(0);
  const [purchasesCount, setPurchasesCount] = useState(0);
  const [deliveriesCount, setDeliveriesCount] = useState(0);
  const [leadsCount, setLeadsCount] = useState(0);
  const [teamCount, setTeamCount] = useState(0);

  const [billing, setBilling] = useState<OrgBillingSettings>({
    organizationId: "org-default",
    ...DEFAULT_ORG_BILLING,
  });
  const [refreshing, setRefreshing] = useState(false);

  const loadLauncherCounts = useCallback(async (orgId: string, isManualRefresh = false) => {
    if (!orgId) return;
    if (isManualRefresh) setRefreshing(true);

    try {
      const [clientsRes, productsRes, invoicesRes, purchasesApiRes, deliveriesRes] =
        await Promise.all([
          fetch(`/api/clients?organizationId=${encodeURIComponent(orgId)}`).catch(() => null),
          fetch(`/api/products?organizationId=${encodeURIComponent(orgId)}`).catch(() => null),
          fetch(`/api/invoices?organizationId=${encodeURIComponent(orgId)}`).catch(() => null),
          fetch(`/api/purchases?organizationId=${encodeURIComponent(orgId)}`).catch(() => null),
          fetch(`/api/deliveries?organizationId=${encodeURIComponent(orgId)}`).catch(() => null),
        ]);

      if (clientsRes?.ok) {
        const data = await clientsRes.json();
        setClientsCount(Array.isArray(data.clients) ? data.clients.length : 0);
      }

      if (productsRes?.ok) {
        const data = await productsRes.json();
        setProductsCount(Array.isArray(data.products) ? data.products.length : 0);
      }

      if (invoicesRes?.ok) {
        const data = await invoicesRes.json();
        setInvoicesCount(Array.isArray(data.invoices) ? data.invoices.length : 0);
      }

      if (purchasesApiRes?.ok) {
        const data = await purchasesApiRes.json();
        const list = data.purchaseOrders || data.purchases || [];
        setPurchasesCount(Array.isArray(list) ? list.length : 0);
      } else {
        setPurchasesCount(
          safeParseArray(localStorage.getItem(`nexa_purchases_${orgId}`)).length
        );
      }

      if (deliveriesRes?.ok) {
        const data = await deliveriesRes.json();
        setDeliveriesCount(Array.isArray(data.deliveries) ? data.deliveries.length : 0);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des compteurs :", error);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    try {
      const storedUser = localStorage.getItem("nexa_user");
      if (!storedUser) {
        router.replace("/login");
        return;
      }

      const parsedUser = JSON.parse(storedUser) as DashboardUser;
      if (!parsedUser?.email || parsedUser?.isAuthenticated !== true) {
        router.replace("/login");
        return;
      }

      const savedOrgId = localStorage.getItem("nexa_org_id");
      const activeOrgSummary =
        parsedUser.organizations?.find((o) => o.id === savedOrgId) ||
        parsedUser.organizations?.[0];

      const resolvedRole = normalizeDeptRole(
        activeOrgSummary?.role || parsedUser.role,
        "COMMERCIAL"
      );

      // if (resolvedRole !== "OWNER_DG") {
      //   router.replace(getDefaultRouteForRole(resolvedRole));
      //   return;
      // }

     setUser(parsedUser);

      const orgId = activeOrgSummary?.id;
      if (orgId) {
        setLeadsCount(safeParseArray(localStorage.getItem(`nexa_leads_${orgId}`)).length);
        setTeamCount(safeParseArray(localStorage.getItem(`nexa_team_${orgId}`)).length);
        setBilling(getOrgBillingSettings(orgId));
        loadLauncherCounts(orgId);
      }
    } catch {
      router.replace("/login");
    }
  }, [router, loadLauncherCounts]);

  const savedOrgId =
    typeof window !== "undefined" ? localStorage.getItem("nexa_org_id") : null;
  const activeOrg =
    user?.organizations?.find((o) => o.id === savedOrgId) ||
    user?.organizations?.[0];
  const currentRole = normalizeDeptRole(
    activeOrg?.role || user?.role,
    "COMMERCIAL"
  );
  const countryLabel = COUNTRY_PRESETS[billing.country]?.labelFr || billing.country;
  const paymentSummary = billing.enabledPaymentMethods
    .map((m) => PAYMENT_METHOD_LABELS[m])
    .join(" • ");

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* En-tête */}
      <motion.header
        initial="hidden"
        animate="visible"
        variants={headerVariants}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-white/20"
      >
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            Centre de Commandement
          </h1>
          <p className="text-sm text-white/80 mt-1">
  Bienvenue,{" "}
  <span className="text-[#FFC300] font-bold">
    {user?.name || user?.email || "Collaborateur"}
  </span>{" "}
  • {ROLE_PERMISSIONS[currentRole]?.labelFr}
</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {activeOrg?.id && (
            <button
              type="button"
              onClick={() => loadLauncherCounts(activeOrg.id, true)}
              disabled={refreshing}
              className="bg-white/10 hover:bg-white/15 text-white border border-white/20 px-3.5 py-2.5 rounded-xl flex items-center gap-2 text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
              title="Actualiser les compteurs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>{refreshing ? "Actualisation..." : "Actualiser"}</span>
            </button>
          )}

          {canAccessRoute(currentRole, "/dashboard/settings") ? (
            <Link
              href="/dashboard/settings"
              className="bg-white hover:bg-sky-50/50 border border-[#8A939B]/40 hover:border-sky-500/70 px-4 py-2.5 rounded-xl flex items-center gap-3 shadow-sm transition-all group"
              title="Ouvrir les paramètres de l'organisation"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-[#FFC300] group-hover:bg-sky-500 transition-colors" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8A939B] font-bold">
                  Organisation active • {billing.defaultCurrency}
                </p>
                <p className="text-sm font-extrabold text-[#111111] group-hover:text-sky-700 flex items-center gap-1 transition-colors">
                  <span>{activeOrg?.name || "Organisation Nexa"}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#8A939B] group-hover:text-sky-600 transition-colors" />
                </p>
              </div>
            </Link>
          ) : (
            <div className="bg-white/95 border border-[#8A939B]/40 px-4 py-2.5 rounded-xl flex items-center gap-3 shadow-sm">
              <div className="w-2.5 h-2.5 rounded-full bg-[#FFC300]" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#8A939B] font-bold">
                  Organisation active • {billing.defaultCurrency}
                </p>
                <p className="text-sm font-extrabold text-[#111111]">
                  {activeOrg?.name || "Organisation Nexa"}
                </p>
              </div>
            </div>
          )}
        </div>
      </motion.header>

      {/* Lanceur d'applications uniquement */}
      <OdooAppLauncher
        role={currentRole}
        counts={{
          leads: leadsCount,
          invoices: invoicesCount,
          clients: clientsCount,
          purchases: purchasesCount,
          deliveries: deliveriesCount,
          products: productsCount,
          team: teamCount,
        }}
      />
    </div>
  );
}