"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, UserPlus, Lock } from "lucide-react";

const LOGO_SRC = "/logo-nexa.png";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [logoError, setLogoError] = useState(false);

  const registeredNotice = searchParams.get("registered") === "1";
  const prefillEmail = searchParams.get("email") || "";
  const redirectTarget = searchParams.get("redirect") || "/dashboard";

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

      // 1. Vérification via API si disponible
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, password }),
        });
        if (res.ok) {
          const data = await res.json();
          authenticatedUser = data.user || {
            email: cleanEmail,
            name: cleanEmail.split("@")[0],
            organizations: [{ id: "org-default", name: "Organisation Nexa" }],
          };
        }
      } catch {
        // Fallback vers les comptes enregistrés via /register
      }

      // 2. Vérification stricte contre les utilisateurs enregistrés via Register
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
          organizations: matchedUser.organizations || [],
        };
      }

      // Pose le cookie de session vérifié par middleware.ts
      const secureAttr =
        typeof window !== "undefined" && window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `nexa_auth_session=authenticated; Path=/; SameSite=Lax; Max-Age=86400${secureAttr}`;

      localStorage.setItem(
        "nexa_user",
        JSON.stringify({
          ...authenticatedUser,
          isRegistered: true,
          isAuthenticated: true,
          loggedInAt: new Date().toISOString(),
        })
      );

      const safeRedirect = redirectTarget.startsWith("/dashboard")
        ? redirectTarget
        : "/dashboard";
      router.push(safeRedirect);
    } catch (err: any) {
      setError(err.message || "Échec de la connexion.");
    } finally {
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