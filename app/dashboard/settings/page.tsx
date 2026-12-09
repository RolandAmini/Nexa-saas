"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Trash2,
  CheckCircle2,
  Building2,
  Image as ImageIcon,
  Globe,
  Coins,
  CreditCard,
  ShieldAlert,
} from "lucide-react";
import {
  COUNTRY_PRESETS,
  DEFAULT_ORG_BILLING,
  EastAfricaCountry,
  EastAfricaCurrency,
  LocalPaymentMethod,
  OrgBillingSettings,
  PAYMENT_METHOD_LABELS,
  getOrgBillingSettings,
  normalizeDeptRole,
  saveOrgBillingSettings,
} from "@/lib/nexa-org";

const ALL_CURRENCIES: EastAfricaCurrency[] = ["USD", "KES", "UGX", "TZS", "RWF", "CDF"];
const ALL_PAYMENTS: LocalPaymentMethod[] = [
  "MPESA",
  "AIRTEL_MONEY",
  "MTN_MOMO",
  "ORANGE_MONEY",
  "BANK_TRANSFER",
  "CASH",
];

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [activeOrg, setActiveOrg] = useState<any>(null);

  const [name, setName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [phone, setPhone] = useState("");
  const [companyEmail, setCompanyEmail] = useState("");
  const [logoUrl, setLogoUrl] = useState<string>("");

  const [billing, setBilling] = useState<OrgBillingSettings>({
    organizationId: "org-default",
    ...DEFAULT_ORG_BILLING,
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const actorRole = normalizeDeptRole(
    user?.organizations?.[0]?.role || user?.role
  );
  const canEditSettings = actorRole === "OWNER_DG" || actorRole === "HR";

  useEffect(() => {
    const storedUser = localStorage.getItem("nexa_user");
    if (!storedUser) {
      router.push("/login");
      return;
    }

    const parsed = JSON.parse(storedUser);
    setUser(parsed);
    const org = parsed.organizations?.[0];
    if (org) {
      setActiveOrg(org);
      setName(org.name || "");
      setTaxId(org.taxId || "");
      setAddress(org.address || "");
      setCity(org.city || "");
      setZipCode(org.zipCode || "");
      setPhone(org.phone || "");
      setCompanyEmail(org.email || "");
      setLogoUrl(org.logoUrl || "");
      setBilling(getOrgBillingSettings(org.id));
      fetchLatestOrg(org.id);
    }
  }, [router]);

  const fetchLatestOrg = async (orgId: string) => {
    try {
      const res = await fetch(`/api/organization?organizationId=${orgId}`);
      if (res.ok) {
        const data = await res.json();
        const orgData = data.organization;
        if (orgData) {
          setActiveOrg(orgData);
          setName(orgData.name || "");
          setTaxId(orgData.taxId || "");
          setAddress(orgData.address || "");
          setCity(orgData.city || "");
          setZipCode(orgData.zipCode || "");
          setPhone(orgData.phone || "");
          setCompanyEmail(orgData.email || "");
          setLogoUrl(orgData.logoUrl || "");

          if (orgData.country || orgData.defaultCurrency) {
            const localBilling = getOrgBillingSettings(orgId);
            const syncedBilling: OrgBillingSettings = {
              organizationId: orgId,
              country: (orgData.country as EastAfricaCountry) || localBilling.country,
              defaultCurrency:
                (orgData.defaultCurrency as EastAfricaCurrency) ||
                localBilling.defaultCurrency,
              allowedCurrencies:
                Array.isArray(orgData.allowedCurrencies) &&
                orgData.allowedCurrencies.length > 0
                  ? orgData.allowedCurrencies
                  : localBilling.allowedCurrencies,
              enabledPaymentMethods:
                Array.isArray(orgData.enabledPaymentMethods) &&
                orgData.enabledPaymentMethods.length > 0
                  ? orgData.enabledPaymentMethods
                  : localBilling.enabledPaymentMethods,
              paymentInstructions:
                orgData.paymentInstructions ?? localBilling.paymentInstructions,
            };
            setBilling(syncedBilling);
            saveOrgBillingSettings(syncedBilling);
          }
        }
      }
    } catch {
      // Conserve les valeurs locales si l'endpoint GET n'est pas encore exposé
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    setMessage("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Veuillez sélectionner un fichier image valide (PNG, JPG, WEBP, SVG).");
      return;
    }

    const maxSizeBytes = 1.5 * 1024 * 1024; // 1.5 Mo
    if (file.size > maxSizeBytes) {
      setError("La taille du logo ne doit pas dépasser 1,5 Mo.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setLogoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogoUrl("");
    setMessage(
      "Logo retiré du brouillon. Cliquez sur « Enregistrer les paramètres » pour valider."
    );
  };

  const handleCountryChange = (country: EastAfricaCountry) => {
    const preset = COUNTRY_PRESETS[country];
    setBilling((prev) => ({
      ...prev,
      country,
      defaultCurrency: preset.currency,
      allowedCurrencies: Array.from(new Set([preset.currency, "USD"])),
      enabledPaymentMethods: preset.suggestedPayments,
    }));
    setMessage("");
    setError("");
  };

  const toggleAllowedCurrency = (curr: EastAfricaCurrency) => {
    setBilling((prev) => {
      const exists = prev.allowedCurrencies.includes(curr);
      if (exists && prev.defaultCurrency === curr) return prev;
      const next = exists
        ? prev.allowedCurrencies.filter((c) => c !== curr)
        : [...prev.allowedCurrencies, curr];
      return {
        ...prev,
        allowedCurrencies: next.length > 0 ? next : [prev.defaultCurrency],
      };
    });
    setMessage("");
  };

  const togglePaymentMethod = (method: LocalPaymentMethod) => {
    setBilling((prev) => {
      const exists = prev.enabledPaymentMethods.includes(method);
      const next = exists
        ? prev.enabledPaymentMethods.filter((m) => m !== method)
        : [...prev.enabledPaymentMethods, method];
      return {
        ...prev,
        enabledPaymentMethods: next.length > 0 ? next : [method],
      };
    });
    setMessage("");
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrg?.id) return;

    if (!canEditSettings) {
      setError(
        "Accès refusé : seuls le Directeur Général (DG) et les RH peuvent modifier les paramètres de l'entreprise."
      );
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const billingToSave: OrgBillingSettings = {
        ...billing,
        organizationId: activeOrg.id,
      };
      saveOrgBillingSettings(billingToSave);

      const res = await fetch("/api/organization", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: activeOrg.id,
          actorRole,
          name: name.trim(),
          taxId: taxId.trim(),
          address: address.trim(),
          city: city.trim(),
          zipCode: zipCode.trim(),
          phone: phone.trim(),
          email: companyEmail.trim(),
          logoUrl: logoUrl || null,
          country: billingToSave.country,
          defaultCurrency: billingToSave.defaultCurrency,
          allowedCurrencies: billingToSave.allowedCurrencies,
          enabledPaymentMethods: billingToSave.enabledPaymentMethods,
          paymentInstructions: billingToSave.paymentInstructions || "",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de la mise à jour.");
      }

      const updatedOrg = {
        ...(data.organization || {
          ...activeOrg,
          name: name.trim(),
          taxId: taxId.trim(),
          address: address.trim(),
          city: city.trim(),
          zipCode: zipCode.trim(),
          phone: phone.trim(),
          email: companyEmail.trim(),
          logoUrl: logoUrl || null,
        }),
        role: activeOrg.role || actorRole,
        country: billingToSave.country,
        defaultCurrency: billingToSave.defaultCurrency,
        enabledPaymentMethods: billingToSave.enabledPaymentMethods,
      };

      setActiveOrg(updatedOrg);

      if (user) {
        const updatedUser = {
          ...user,
          organizations: [updatedOrg, ...(user.organizations?.slice(1) || [])],
        };
        setUser(updatedUser);
        localStorage.setItem("nexa_user", JSON.stringify(updatedUser));
      }

      setMessage(
        "Paramètres de la société, adresse, logo, devise et moyens de paiement enregistrés avec succès."
      );
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-[#8A939B]/25">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            Paramètres & Identité de l'Entreprise
          </h1>
          <p className="text-sm text-white/75 mt-1">
            Configurez le nom officiel, le logo, l'adresse, la devise des devis et les paiements de votre société
          </p>
        </div>

        <div className="bg-white border border-[#8A939B]/25 px-4 py-2.5 rounded-xl">
          <span className="text-[11px] uppercase tracking-wider text-[#8A939B] font-bold block">
            Organisation Active
          </span>
          <span className="text-sm font-bold text-[#111111]">
            {name || activeOrg?.name || "Chargement..."}
          </span>
        </div>
      </header>

      {!canEditSettings && (
        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-medium">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600" />
          <span>
            Mode lecture seule : seuls le Directeur Général (DG) et les RH peuvent modifier ces paramètres.
          </span>
        </div>
      )}

      {message && (
        <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6">
        <fieldset disabled={!canEditSettings} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Carte Upload & Aperçu Logo */}
            <div className="bg-white border border-[#8A939B]/25 rounded-2xl p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <ImageIcon className="w-4 h-4 text-[#111111]" />
                  <h2 className="text-base font-bold text-[#111111]">
                    Logo de l'entreprise
                  </h2>
                </div>

                <div className="w-full h-40 rounded-xl bg-[#F8F9FA] border border-dashed border-[#8A939B]/50 flex items-center justify-center p-4 overflow-hidden">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt="Aperçu du logo"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-[#8A939B] font-medium text-center">
                      Aucun logo défini
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2.5">
                <label className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#FFC300] hover:bg-[#f2b800] text-[#111111] font-bold text-xs cursor-pointer transition-colors">
                  <Upload className="w-4 h-4" />
                  <span>{logoUrl ? "Changer le logo" : "Téléverser un logo"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>

                {logoUrl && (
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-red-50 text-[#8A939B] hover:text-red-600 border border-[#8A939B]/30 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Supprimer le logo</span>
                  </button>
                )}

                <p className="text-[11px] text-[#8A939B] text-center">
                  PNG, JPG, WEBP ou SVG • Max 1,5 Mo
                </p>
              </div>
            </div>

            {/* Carte Informations Légales & Adresse */}
            <div className="lg:col-span-2 bg-white border border-[#8A939B]/25 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="w-4 h-4 text-[#111111]" />
                <h2 className="text-base font-bold text-[#111111]">
                  Informations générales de l'organisation
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">
                    Nom de l'entreprise (Company Name) *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Airproof"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">
                    Identifiant fiscal (KRA PIN, RCCM, Id. Nat.)
                  </label>
                  <input
                    type="text"
                    value={taxId}
                    onChange={(e) => setTaxId(e.target.value)}
                    placeholder="Ex: P051234567X"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1.5">
                  Adresse / Rue (Street)
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex: Westlands, Waiyaki Way"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">
                    Ville (City)
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex: Nairobi / Goma / Kigali"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">
                    Code postal / Boîte postale (ZIP / P.O. Box)
                  </label>
                  <input
                    type="text"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="Ex: 00100"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">
                    Téléphone professionnel
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ex: +254 700 000 000"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1.5">
                    Email officiel de l'entreprise
                  </label>
                  <input
                    type="email"
                    value={companyEmail}
                    onChange={(e) => setCompanyEmail(e.target.value)}
                    placeholder="Ex: contact@airproof.co.ke"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Carte Pays, Devise des Devis & Moyens de Paiement */}
          <div className="bg-white border border-[#8A939B]/25 rounded-2xl p-6 space-y-5">
            <div className="border-b border-[#8A939B]/15 pb-3">
              <h2 className="text-base font-bold text-[#111111]">
                Pays, Devise des Devis & Moyens de Paiement
              </h2>
              <p className="text-xs text-[#8A939B] mt-0.5">
                Les devis, factures et workflows s'adaptent automatiquement au pays et aux choix définis ici.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#111111] mb-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#8A939B]" />
                  <span>Pays d'opération de l'entreprise</span>
                </label>
                <select
                  value={billing.country}
                  onChange={(e) =>
                    handleCountryChange(e.target.value as EastAfricaCountry)
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/30 text-sm font-semibold text-[#111111] focus:outline-none focus:border-[#111111]"
                >
                  {Object.entries(COUNTRY_PRESETS).map(([code, preset]) => (
                    <option key={code} value={code}>
                      {preset.labelFr} ({preset.currency})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#111111] mb-1.5">
                  <Coins className="w-3.5 h-3.5 text-[#8A939B]" />
                  <span>Devise principale des devis & factures</span>
                </label>
                <select
                  value={billing.defaultCurrency}
                  onChange={(e) => {
                    const curr = e.target.value as EastAfricaCurrency;
                    setBilling((prev) => ({
                      ...prev,
                      defaultCurrency: curr,
                      allowedCurrencies: Array.from(
                        new Set([curr, ...prev.allowedCurrencies])
                      ),
                    }));
                    setMessage("");
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/30 text-sm font-semibold text-[#111111] focus:outline-none focus:border-[#111111]"
                >
                  {ALL_CURRENCIES.map((curr) => (
                    <option key={curr} value={curr}>
                      {curr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-bold text-[#111111]">
                Devises disponibles sur les devis :
              </span>
              <div className="flex flex-wrap gap-2">
                {ALL_CURRENCIES.map((curr) => {
                  const active = billing.allowedCurrencies.includes(curr);
                  const isDefault = billing.defaultCurrency === curr;
                  return (
                    <button
                      key={curr}
                      type="button"
                      onClick={() => toggleAllowedCurrency(curr)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#111111] text-[#FFC300] border-[#111111]"
                          : "bg-[#F8F9FA] text-[#111111]/70 border-[#8A939B]/30"
                      }`}
                    >
                      {curr} {isDefault ? "(Défaut)" : ""}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-[#111111]">
                <CreditCard className="w-3.5 h-3.5 text-[#8A939B]" />
                <span>Moyens de paiement acceptés par l'entreprise :</span>
              </span>
              <div className="flex flex-wrap gap-2">
                {ALL_PAYMENTS.map((method) => {
                  const active = billing.enabledPaymentMethods.includes(method);
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => togglePaymentMethod(method)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        active
                          ? "bg-[#FFC300] text-[#111111] border-[#FFC300]"
                          : "bg-[#F8F9FA] text-[#8A939B] border-[#8A939B]/30"
                      }`}
                    >
                      {PAYMENT_METHOD_LABELS[method]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1.5">
                Instructions / Références de paiement (Paybill, Till, Mobile Money, RIB)
              </label>
              <input
                type="text"
                value={billing.paymentInstructions || ""}
                onChange={(e) => {
                  setBilling((prev) => ({
                    ...prev,
                    paymentInstructions: e.target.value,
                  }));
                  setMessage("");
                }}
                placeholder="Ex: M-Pesa Paybill 123456 — Airtel Money / MTN MoMo / RIB..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
              />
            </div>

            {canEditSettings && (
              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="py-2.5 px-6 rounded-xl bg-[#111111] hover:bg-[#262626] text-white font-bold text-sm transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {saving ? "Enregistrement..." : "Enregistrer les paramètres"}
                </button>
              </div>
            )}
          </div>
        </fieldset>
      </form>
    </div>
  );
}