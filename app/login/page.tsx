"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, UserPlus, Lock } from "lucide-react";
import { getDefaultRouteForRole, normalizeDeptRole } from "@/lib/nexa-org";

const LOGO_SRC = "/logo-nexa.png";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [logoError, setLogoError] = useState(false);

  const registeredNotice = searchParams.get("registered") === "1";
  const prefillEmail = searchParams.get("email") || "";
  const explicitRedirect = searchParams.get("redirect") || "";

  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (prefillEmail) setEmail(prefillEmail);
  }, [prefillEmail]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        throw new Error("Veuillez saisir votre email et votre mot de passe.");
      }

      let authenticatedUser: any = null;
      let serverRedirectTo: string | null = null;
      let reachedAuthApi = false;

      // 1. Vérification principale via l'API base de données
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, password }),
        });

        // Ne passe en fallback local que si l'endpoint API lui-même est indisponible (ex: 404/502/503)
        if (res.status !== 404 && res.status !== 502 && res.status !== 503) {
          reachedAuthApi = true;
          const data = await res.json().catch(() => ({}));

          if (!res.ok) {
            throw new Error(
              data.error || "Email ou mot de passe incorrect, ou accès révoqué."
            );
          }

          serverRedirectTo = data.redirectTo || null;
          authenticatedUser = data.user || {
            email: cleanEmail,
            name: cleanEmail.split("@")[0],
            organizations: [{ id: "org-default", name: "Organisation Nexa" }],
          };
        }
      } catch (apiErr: any) {
        if (reachedAuthApi) {
          throw apiErr;
        }
        // Fallback vers les comptes locaux uniquement si /api/auth/login est injoignable
      }

      // 2. Fallback local uniquement si l'API n'a pas répondu
      if (!authenticatedUser) {
        const registeredUsers = JSON.parse(
          localStorage.getItem("nexa_registered_users") || "[]"
        );
        const matchedUser = registeredUsers.find(
          (u: any) => u.email === cleanEmail && u.password === password
        );

        if (!matchedUser) {
          throw new Error(
            "Aucun compte correspondant trouvé ou mot de passe incorrect. Veuillez d'abord vous inscrire (Register)."
          );
        }

        authenticatedUser = {
          id: matchedUser.id,
          name: matchedUser.name,
          email: matchedUser.email,
          role: matchedUser.role,
          organizations: matchedUser.organizations || [],
        };
      }

      const primaryOrg = authenticatedUser.organizations?.[0];
      if (primaryOrg?.id) {
        localStorage.setItem("nexa_org_id", primaryOrg.id);
      } else {
        localStorage.removeItem("nexa_org_id");
      }

      const resolvedRole = normalizeDeptRole(
        primaryOrg?.role || authenticatedUser.role,
        "COMMERCIAL"
      );

      // Pose le cookie de session vérifié par middleware.ts / proxy.ts
      const secureAttr =
        typeof window !== "undefined" && window.location.protocol === "https:"
          ? "; Secure"
          : "";
      document.cookie = `nexa_auth_session=authenticated; Path=/; SameSite=Lax; Max-Age=86400${secureAttr}`;

      localStorage.setItem(
        "nexa_user",
        JSON.stringify({
          ...authenticatedUser,
          role: resolvedRole,
          isRegistered: true,
          isAuthenticated: true,
          loggedInAt: new Date().toISOString(),
        })
      );

      const roleDefaultRoute =
        serverRedirectTo || getDefaultRouteForRole(resolvedRole) || "/dashboard";

      const targetRoute =
        explicitRedirect && explicitRedirect.startsWith("/dashboard")
          ? explicitRedirect
          : roleDefaultRoute;

      router.replace(targetRoute);
    } catch (err: any) {
      setError(err.message || "Échec de la connexion.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col justify-center px-6 py-12">
      <div className="max-w-md w-full mx-auto bg-white text-[#111111] border border-[#8A939B]/40 rounded-2xl p-7 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            {!logoError ? (
              <img
                src={LOGO_SRC}
                alt="Logo Nexa"
                onError={() => setLogoError(true)}
                className="h-8 max-w-[120px] object-contain"
              />
            ) : (
              <span className="w-8 h-8 rounded-lg bg-[#111111] text-[#FFC300] font-black text-base flex items-center justify-center">
                N
              </span>
            )}
            <span className="text-lg font-black tracking-tight text-[#111111]">nexa</span>
          </Link>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#111111] text-[#FFC300]">
            <Lock className="w-3 h-3" />
            Login requis
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-black text-[#111111]">Connexion au Dashboard</h1>
          <p className="text-xs text-[#8A939B] mt-1">
            Connectez-vous avec un compte enregistré pour accéder à vos outils B2B.
          </p>
        </div>

        {registeredNotice && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            Compte créé avec succès ! Connectez-vous maintenant pour ouvrir le Dashboard.
          </div>
        )}

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">Email *</label>
            <input
              type="email"
              required
              placeholder="nom@entreprise.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">Mot de passe *</label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-xl bg-[#111111] hover:bg-[#262626] text-white font-extrabold text-xs inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-[#FFC300]" />
            <span>{submitting ? "Connexion..." : "Se connecter (Login)"}</span>
          </button>
        </form>

        <div className="pt-3 border-t border-[#8A939B]/20 flex items-center justify-between text-xs">
          <span className="text-[#8A939B]">Pas encore de compte ?</span>
          <Link
            href="/register"
            className="font-extrabold text-[#111111] hover:underline inline-flex items-center gap-1"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Créer un compte (Register)</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#111111]" />}>
      <LoginFormInner />
    </Suspense>
  );
}