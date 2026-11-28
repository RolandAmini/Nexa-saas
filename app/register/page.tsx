"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus, ArrowRight, ShieldCheck } from "lucide-react";

const LOGO_SRC = "/logo-nexa.png";

export default function RegisterPage() {
  const router = useRouter();
  const [logoError, setLogoError] = useState(false);

  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      if (!fullName.trim() || !cleanEmail || password.length < 6) {
        throw new Error(
          "Veuillez renseigner votre nom, un email valide et un mot de passe (6 caractères minimum)."
        );
      }

      // Tentative d'appel API si disponible, avec fallback local sécurisé
      let apiSucceeded = false;
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: fullName.trim(),
            companyName: companyName.trim() || "Mon Entreprise B2B",
            email: cleanEmail,
            password,
          }),
        });
        if (res.ok) {
          apiSucceeded = true;
        }
      } catch {
        // Fallback vers le registre local si l'endpoint n'est pas encore branché
      }

      const existingUsers = JSON.parse(localStorage.getItem("nexa_registered_users") || "[]");
      const alreadyExists = existingUsers.some((u: any) => u.email === cleanEmail);
      if (!apiSucceeded && alreadyExists) {
        throw new Error("Un compte existe déjà avec cet email. Veuillez vous connecter.");
      }

      const newUser = {
        id: `usr-${Date.now()}`,
        name: fullName.trim(),
        email: cleanEmail,
        password, // En production, gérez le hash côté serveur / API
        organizations: [
          {
            id: `org-${Date.now()}`,
            name: companyName.trim() || `${fullName.trim()} Organization`,
          },
        ],
      };

      localStorage.setItem(
        "nexa_registered_users",
        JSON.stringify([newUser, ...existingUsers])
      );

      // Redirige vers /login pour effectuer une connexion explicite après inscription
      router.push(`/login?registered=1&email=${encodeURIComponent(cleanEmail)}`);
    } catch (err: any) {
      setError(err.message || "Erreur lors de l'inscription.");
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

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#FFC300]/30 text-[#111111]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Register
          </span>
        </div>

        <div>
          <h1 className="text-2xl font-black text-[#111111]">Créer un compte Nexa</h1>
          <p className="text-xs text-[#8A939B] mt-1">
            L'inscription et la connexion sont obligatoires pour accéder au Dashboard B2B.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">Nom complet *</label>
            <input
              type="text"
              required
              placeholder="Votre nom complet"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">
              Nom de l'entreprise / organisation
            </label>
            <input
              type="text"
              placeholder="Ex: Nexa Consultancy SARL"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111111] mb-1">
              Adresse email professionnelle *
            </label>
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
            <label className="block text-xs font-bold text-[#111111] mb-1">
              Mot de passe (min. 6 caractères) *
            </label>
            <input
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-xl bg-[#FFC300] hover:bg-[#f2b800] text-[#111111] font-extrabold text-xs inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>{submitting ? "Création du compte..." : "S'inscrire (Register)"}</span>
          </button>
        </form>

        <div className="pt-3 border-t border-[#8A939B]/20 flex items-center justify-between text-xs">
          <span className="text-[#8A939B]">Déjà inscrit ?</span>
          <Link
            href="/login"
            className="font-extrabold text-[#111111] hover:underline inline-flex items-center gap-1"
          >
            <span>Se connecter (Login)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}