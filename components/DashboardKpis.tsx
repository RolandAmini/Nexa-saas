"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Briefcase,
  ShoppingBag,
  Users,
  Package,
} from "lucide-react";
import { DeptRole, canAccessRoute, canViewKpi } from "@/lib/nexa-org";

interface DashboardKpisProps {
  role: DeptRole;
  loading: boolean;
  fallbackCurrency: string;
  paidByCurrency: Record<string, number>;
  pendingByCurrency: Record<string, number>;
  purchasesByCurrency: Record<string, number>;
  clientsCount: number;
  productsCount: number;
  consultancyLeadsCount: number;
}

function AnimatedNumber({
  value,
  decimals = 0,
  suffix = "",
}: {
  value: number;
  decimals?: number;
  suffix?: string;
}) {
  const [displayValue, setDisplayValue] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    const startVal = currentRef.current;
    const endVal = Number.isFinite(value) ? value : 0;
    if (startVal === endVal) return;

    const duration = 500;
    const startTime = performance.now();
    let rafId: number;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = startVal + (endVal - startVal) * eased;
      currentRef.current = next;
      setDisplayValue(next);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = endVal;
        setDisplayValue(endVal);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  const formatted =
    decimals > 0
      ? displayValue.toLocaleString("fr-FR", {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        })
      : Math.round(displayValue).toLocaleString("fr-FR");

  return (
    <span>
      {formatted}
      {suffix ? ` ${suffix}` : ""}
    </span>
  );
}

const kpiVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.04,
      duration: 0.28,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

export default function DashboardKpis({
  role,
  loading,
  fallbackCurrency,
  paidByCurrency,
  pendingByCurrency,
  purchasesByCurrency,
  clientsCount,
  productsCount,
  consultancyLeadsCount,
}: DashboardKpisProps) {
  const moneyCards = [
    canViewKpi(role, "paid") && {
      key: "paid",
      label: "CA Encaissé",
      href: canAccessRoute(role, "/dashboard/invoices")
        ? "/dashboard/invoices"
        : "/dashboard",
      icon: TrendingUp,
      goldIcon: true,
      amounts: paidByCurrency,
    },
    canViewKpi(role, "pipeline") && {
      key: "pipeline",
      label: "Pipeline Actif",
      href: canAccessRoute(role, "/dashboard/invoices")
        ? "/dashboard/invoices"
        : "/dashboard",
      icon: Briefcase,
      goldIcon: false,
      amounts: pendingByCurrency,
    },
    canViewKpi(role, "purchases") && {
      key: "purchases",
      label: "Achats Fournisseurs",
      href: canAccessRoute(role, "/dashboard/purchases")
        ? "/dashboard/purchases"
        : "/dashboard",
      icon: ShoppingBag,
      goldIcon: false,
      amounts: purchasesByCurrency,
    },
  ].filter(Boolean) as Array<{
    key: string;
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    goldIcon: boolean;
    amounts: Record<string, number>;
  }>;

  const showClients = canViewKpi(role, "clients");
  const showProducts = canViewKpi(role, "products");
  const totalVisible =
    moneyCards.length + (showClients ? 1 : 0) + (showProducts ? 1 : 0);

  if (totalVisible === 0) return null;

  const gridColsClass =
    totalVisible >= 5
      ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-5"
      : totalVisible === 4
        ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
        : totalVisible === 3
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          : "grid-cols-1 sm:grid-cols-2";

  return (
    <div className={`grid ${gridColsClass} gap-4`}>
      {moneyCards.map((kpi, idx) => {
        const Icon = kpi.icon;
        const entries = Object.entries(kpi.amounts);

        return (
          <Link
            key={kpi.key}
            href={kpi.href}
            className="bg-white hover:bg-sky-50/40 border border-[#8A939B]/30 hover:border-sky-500/70 p-5 rounded-2xl shadow-sm transition-all cursor-pointer group block"
          >
            <motion.div
              custom={idx + 1}
              initial="hidden"
              animate="visible"
              variants={kpiVariants}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#8A939B] group-hover:text-sky-700 transition-colors">
                  {kpi.label}
                </span>
                <span
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                    kpi.goldIcon
                      ? "bg-[#FFC300]/25 text-[#111111] group-hover:bg-sky-500/15 group-hover:text-sky-600"
                      : "bg-[#111111]/5 border border-[#8A939B]/20 text-[#111111] group-hover:bg-sky-500/15 group-hover:text-sky-600"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </span>
              </div>

              {loading ? (
                <p className="text-sm text-[#8A939B]">Calcul...</p>
              ) : entries.length === 0 ? (
                <p className="text-xl font-extrabold text-[#111111]">
                  <AnimatedNumber value={0} decimals={2} suffix={fallbackCurrency} />
                </p>
              ) : (
                <div className="space-y-1">
                  {entries.map(([curr, amount]) => (
                    <p key={curr} className="text-lg font-extrabold text-[#111111]">
                      <AnimatedNumber value={amount} decimals={2} suffix={curr} />
                    </p>
                  ))}
                </div>
              )}
            </motion.div>
          </Link>
        );
      })}

      {showClients && (
        <Link
          href={
            canAccessRoute(role, "/dashboard/clients")
              ? "/dashboard/clients"
              : "/dashboard"
          }
          className="bg-white hover:bg-sky-50/40 border border-[#8A939B]/30 hover:border-sky-500/70 p-5 rounded-2xl shadow-sm transition-all cursor-pointer group block"
        >
          <motion.div custom={4} initial="hidden" animate="visible" variants={kpiVariants}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8A939B] group-hover:text-sky-700 transition-colors">
                Clients B2B
              </span>
              <span className="w-8 h-8 rounded-lg bg-[#111111]/5 border border-[#8A939B]/20 text-[#111111] group-hover:bg-sky-500/15 group-hover:text-sky-600 flex items-center justify-center transition-colors">
                <Users className="w-4 h-4" />
              </span>
            </div>
            <p className="text-3xl font-extrabold text-[#111111]">
              <AnimatedNumber value={clientsCount} />
            </p>
            <p className="text-xs text-[#8A939B] mt-1">Comptes enregistrés</p>
          </motion.div>
        </Link>
      )}

      {showProducts && (
        <Link
          href={
            canAccessRoute(role, "/dashboard/products")
              ? "/dashboard/products"
              : "/dashboard"
          }
          className="bg-white hover:bg-sky-50/40 border border-[#8A939B]/30 hover:border-sky-500/70 p-5 rounded-2xl shadow-sm transition-all cursor-pointer group block"
        >
          <motion.div custom={5} initial="hidden" animate="visible" variants={kpiVariants}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#8A939B] group-hover:text-sky-700 transition-colors">
                Catalogue & Web
              </span>
              <span className="w-8 h-8 rounded-lg bg-[#111111]/5 border border-[#8A939B]/20 text-[#111111] group-hover:bg-sky-500/15 group-hover:text-sky-600 flex items-center justify-center transition-colors">
                <Package className="w-4 h-4" />
              </span>
            </div>
            <p className="text-3xl font-extrabold text-[#111111]">
              <AnimatedNumber value={productsCount} />
            </p>
            <p className="text-xs text-[#8A939B] mt-1">
              Produits actifs • {consultancyLeadsCount} demande(s) web/conseil
            </p>
          </motion.div>
        </Link>
      )}
    </div>
  );
}