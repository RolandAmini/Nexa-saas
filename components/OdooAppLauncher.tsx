"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  UserPlus,
  Users,
  Package,
  ShoppingBag,
  FileText,
  Truck,
  UserCheck,
  Settings,
  GitBranch,
  Cloud,
  BarChart3,
} from "lucide-react";
import {
  canAccessRoute,
  normalizeDeptRole,
} from "@/lib/nexa-org";

export type LauncherCountKey =
  | "leads"
  | "clients"
  | "products"
  | "purchases"
  | "invoices"
  | "deliveries"
  | "team";

export interface AppModuleItem {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  countKey?: LauncherCountKey;
  iconTintClass: string;
}

const ALL_MODULES: AppModuleItem[] = [
  {
    id: "leads",
    label: "Pistes & CRM",
    href: "/dashboard/leads",
    icon: UserPlus,
    countKey: "leads",
    iconTintClass: "text-teal-700",
  },
  {
    id: "clients",
    label: "Clients B2B",
    href: "/dashboard/clients",
    icon: Users,
    countKey: "clients",
    iconTintClass: "text-emerald-700",
  },
  {
    id: "invoices",
    label: "Ventes & Factures",
    href: "/dashboard/invoices",
    icon: FileText,
    countKey: "invoices",
    iconTintClass: "text-amber-600",
  },
  {
    id: "workflow",
    label: "Workflow",
    href: "/dashboard/workflow",
    icon: GitBranch,
    iconTintClass: "text-indigo-700",
  },
  {
    id: "purchases",
    label: "Achats",
    href: "/dashboard/purchases",
    icon: ShoppingBag,
    countKey: "purchases",
    iconTintClass: "text-purple-800",
  },
  {
    id: "deliveries",
    label: "Logistique",
    href: "/dashboard/deliveries",
    icon: Truck,
    countKey: "deliveries",
    iconTintClass: "text-orange-600",
  },
  {
    id: "products",
    label: "Catalogue",
    href: "/dashboard/products",
    icon: Package,
    countKey: "products",
    iconTintClass: "text-amber-700",
  },
  {
    id: "team",
    label: "Équipe & Rôles",
    href: "/dashboard/team",
    icon: UserCheck,
    countKey: "team",
    iconTintClass: "text-fuchsia-800",
  },
  {
    id: "storage",
    label: "Stockage",
    href: "/dashboard/storage",
    icon: Cloud,
    iconTintClass: "text-sky-600",
  },
  {
    id: "kpis",
    label: "KPIs & Pilotage",
    href: "/dashboard/kpis",
    icon: BarChart3,
    iconTintClass: "text-amber-600",
  },
  {
    id: "settings",
    label: "Paramètres",
    href: "/dashboard/settings",
    icon: Settings,
    iconTintClass: "text-[#111111]",
  },
];

interface OdooAppLauncherProps {
  role?: string;
  counts?: Partial<Record<LauncherCountKey, number>>;
}

export default function OdooAppLauncher({
  role = "COMMERCIAL",
  counts = {},
}: OdooAppLauncherProps) {
  const normalizedRole = normalizeDeptRole(role, "COMMERCIAL");

  const authorizedModules = ALL_MODULES.filter((mod) =>
    canAccessRoute(normalizedRole, mod.href)
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-white">
          Applications ({authorizedModules.length})
        </h2>
      </div>

      {authorizedModules.length === 0 ? (
        <div className="bg-white border border-[#8A939B]/30 rounded-2xl p-4 text-center text-xs text-[#8A939B] shadow-sm">
          Aucun module attribué à ce rôle pour le moment.
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-y-6 gap-x-4">
          {authorizedModules.map((mod, index) => {
            const Icon = mod.icon;
            const countValue =
              mod.countKey && typeof counts[mod.countKey] === "number"
                ? counts[mod.countKey]
                : undefined;

            return (
              <motion.div
                key={mod.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02, duration: 0.2 }}
                className="flex flex-col items-center text-center"
              >
                <Link
                  href={mod.href}
                  className="group flex flex-col items-center gap-2 focus:outline-none"
                >
                  <div className="relative w-16 h-16 rounded-2xl bg-white border border-transparent group-hover:border-sky-400 group-hover:bg-sky-50/70 group-hover:shadow-md group-hover:shadow-sky-500/20 flex items-center justify-center shadow-sm transition-all duration-150">
                    <Icon
                      className={`w-8 h-8 ${mod.iconTintClass} group-hover:text-sky-600 transition-colors`}
                    />

                    {countValue !== undefined && countValue > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-extrabold bg-[#FFC300] text-[#111111] group-hover:bg-sky-500 group-hover:text-white flex items-center justify-center shadow-xs transition-colors">
                        {countValue}
                      </span>
                    )}
                  </div>

                  <span className="text-xs font-semibold text-white/95 group-hover:text-sky-300 transition-colors leading-tight max-w-[110px]">
                    {mod.label}
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}