export type DeptRole = "OWNER_DG" | "COMMERCIAL" | "FINANCE" | "LOGISTICS" | "HR";

export type EastAfricaCountry = "KE" | "UG" | "TZ" | "RW" | "CD" | "OTHER";

export type EastAfricaCurrency = "USD" | "KES" | "UGX" | "TZS" | "RWF" | "CDF";

export type LocalPaymentMethod =
  | "MPESA"
  | "AIRTEL_MONEY"
  | "MTN_MOMO"
  | "ORANGE_MONEY"
  | "BANK_TRANSFER"
  | "CASH";

export type DealStage = "LEAD" | "QUOTE_SENT" | "INVOICED" | "PAID" | "DELIVERED";

export type KpiKey = "paid" | "pipeline" | "purchases" | "clients" | "products";

export interface TeamMember {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  phone?: string;
  role: DeptRole;
  active: boolean;
  createdAt: string;
}

export interface ConnectedDeal {
  id: string;
  organizationId: string;
  clientName: string;
  title: string;
  amount: number;
  currency: EastAfricaCurrency;
  paymentMethod: LocalPaymentMethod;
  stage: DealStage;
  ownerRole: DeptRole;
  assignedToName?: string;
  updatedAt: string;
}

export interface OrgBillingSettings {
  organizationId: string;
  country: EastAfricaCountry;
  defaultCurrency: EastAfricaCurrency;
  allowedCurrencies: EastAfricaCurrency[];
  enabledPaymentMethods: LocalPaymentMethod[];
  paymentInstructions?: string;
}

export const COUNTRY_PRESETS: Record<
  EastAfricaCountry,
  {
    labelFr: string;
    labelEn: string;
    currency: EastAfricaCurrency;
    suggestedPayments: LocalPaymentMethod[];
  }
> = {
  KE: {
    labelFr: "Kenya",
    labelEn: "Kenya",
    currency: "KES",
    suggestedPayments: ["MPESA", "AIRTEL_MONEY", "BANK_TRANSFER", "CASH"],
  },
  UG: {
    labelFr: "Ouganda",
    labelEn: "Uganda",
    currency: "UGX",
    suggestedPayments: ["MTN_MOMO", "AIRTEL_MONEY", "BANK_TRANSFER", "CASH"],
  },
  TZ: {
    labelFr: "Tanzanie",
    labelEn: "Tanzania",
    currency: "TZS",
    suggestedPayments: ["MPESA", "AIRTEL_MONEY", "BANK_TRANSFER", "CASH"],
  },
  RW: {
    labelFr: "Rwanda",
    labelEn: "Rwanda",
    currency: "RWF",
    suggestedPayments: ["MTN_MOMO", "AIRTEL_MONEY", "BANK_TRANSFER", "CASH"],
  },
  CD: {
    labelFr: "RD Congo (RDC)",
    labelEn: "DR Congo (DRC)",
    currency: "CDF",
    suggestedPayments: ["MPESA", "AIRTEL_MONEY", "ORANGE_MONEY", "BANK_TRANSFER", "CASH"],
  },
  OTHER: {
    labelFr: "Autre / Régional",
    labelEn: "Other / Regional",
    currency: "USD",
    suggestedPayments: ["BANK_TRANSFER", "MPESA", "AIRTEL_MONEY", "CASH"],
  },
};

export const PAYMENT_METHOD_LABELS: Record<LocalPaymentMethod, string> = {
  MPESA: "M-Pesa",
  AIRTEL_MONEY: "Airtel Money",
  MTN_MOMO: "MTN MoMo",
  ORANGE_MONEY: "Orange Money",
  BANK_TRANSFER: "Bank Transfer / Virement",
  CASH: "Cash / Espèces",
};

export const DEFAULT_ORG_BILLING: Omit<OrgBillingSettings, "organizationId"> = {
  country: "KE",
  defaultCurrency: "KES",
  allowedCurrencies: ["KES", "USD"],
  enabledPaymentMethods: ["MPESA", "AIRTEL_MONEY", "BANK_TRANSFER", "CASH"],
  paymentInstructions: "",
};

export function getOrgBillingSettings(orgId: string): OrgBillingSettings {
  if (typeof window === "undefined") {
    return { organizationId: orgId, ...DEFAULT_ORG_BILLING };
  }
  try {
    const raw = localStorage.getItem(`nexa_billing_${orgId}`);
    if (!raw) {
      return { organizationId: orgId, ...DEFAULT_ORG_BILLING };
    }
    const parsed = JSON.parse(raw);
    const defaultCurrency: EastAfricaCurrency =
      parsed.defaultCurrency || DEFAULT_ORG_BILLING.defaultCurrency;

    return {
      organizationId: orgId,
      country: parsed.country || DEFAULT_ORG_BILLING.country,
      defaultCurrency,
      allowedCurrencies:
        Array.isArray(parsed.allowedCurrencies) && parsed.allowedCurrencies.length > 0
          ? parsed.allowedCurrencies
          : [defaultCurrency],
      enabledPaymentMethods:
        Array.isArray(parsed.enabledPaymentMethods) && parsed.enabledPaymentMethods.length > 0
          ? parsed.enabledPaymentMethods
          : DEFAULT_ORG_BILLING.enabledPaymentMethods,
      paymentInstructions: parsed.paymentInstructions || "",
    };
  } catch {
    return { organizationId: orgId, ...DEFAULT_ORG_BILLING };
  }
}

export function saveOrgBillingSettings(settings: OrgBillingSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    `nexa_billing_${settings.organizationId}`,
    JSON.stringify(settings)
  );
}

export const ROLE_PERMISSIONS: Record<
  DeptRole,
  {
    labelEn: string;
    labelFr: string;
    defaultRoute: string;
    allowedPrefixes: string[];
  }
> = {
  OWNER_DG: {
    labelEn: "Managing Director (DG)",
    labelFr: "Directeur Général (DG)",
    defaultRoute: "/dashboard",
    allowedPrefixes: ["/dashboard"],
  },
  COMMERCIAL: {
    labelEn: "Commercial / Sales",
    labelFr: "Commercial / Ventes",
    defaultRoute: "/dashboard/pipeline",
    allowedPrefixes: [
      "/dashboard",
      "/dashboard/leads",
      "/dashboard/pipeline",
      "/dashboard/clients",
      "/dashboard/products",
      "/dashboard/invoices",
      "/dashboard/inquiries",
      "/dashboard/workflow",
    ],
  },
  FINANCE: {
    labelEn: "Finance & Accounting",
    labelFr: "Finance & Comptabilité",
    defaultRoute: "/dashboard/invoices",
    allowedPrefixes: [
      "/dashboard",
      "/dashboard/invoices",
      "/dashboard/purchases",
      "/dashboard/accounting",
      "/dashboard/benchmark",
      "/dashboard/workflow",
    ],
  },
  LOGISTICS: {
    labelEn: "Logistics & Warehouse",
    labelFr: "Logistique & Entrepôt",
    defaultRoute: "/dashboard/deliveries",
    allowedPrefixes: [
      "/dashboard",
      "/dashboard/deliveries",
    ],
  },
  HR: {
    labelEn: "HR & Team Operations",
    labelFr: "RH & Gestion d'Équipe",
    defaultRoute: "/dashboard/team",
    allowedPrefixes: [
      "/dashboard/hr",
      "/dashboard/team",
      "/dashboard/settings",
    ],
  },
};

const ROLE_KPI_ACCESS: Record<DeptRole, KpiKey[]> = {
  OWNER_DG: ["paid", "pipeline", "purchases", "clients", "products"],
  COMMERCIAL: ["pipeline", "clients", "products"],
  FINANCE: ["paid", "pipeline", "purchases"],
  LOGISTICS: ["products"],
  HR: [],
};

export function normalizeDeptRole(
  role?: string | null,
  fallback: DeptRole = "OWNER_DG"
): DeptRole {
  const upper = String(role || "").trim().toUpperCase();
  if (upper in ROLE_PERMISSIONS) {
    return upper as DeptRole;
  }
  return fallback;
}

export function getDefaultRouteForRole(role?: string | null): string {
  const normalized = normalizeDeptRole(role, "COMMERCIAL");
  return ROLE_PERMISSIONS[normalized]?.defaultRoute || "/dashboard";
}

export function canAccessRoute(role: DeptRole, pathname: string): boolean {
  const normalized = normalizeDeptRole(role);
  if (normalized === "OWNER_DG") return true;

  const perms = ROLE_PERMISSIONS[normalized];
  if (!perms) return false;

  return perms.allowedPrefixes.some((prefix) => {
    if (prefix === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname === prefix || pathname.startsWith(`${prefix}/`);
  });
}

export function canViewKpi(role: DeptRole, kpi: KpiKey): boolean {
  const normalized = normalizeDeptRole(role);
  if (normalized === "OWNER_DG") return true;
  return ROLE_KPI_ACCESS[normalized]?.includes(kpi) ?? false;
}