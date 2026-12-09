"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  UserPlus,
  ShieldCheck,
  Trash2,
  RefreshCw,
  ArrowUpRight,
  KeyRound,
} from "lucide-react";
import {
  DeptRole,
  ROLE_PERMISSIONS,
  TeamMember,
  normalizeDeptRole,
} from "@/lib/nexa-org";

interface TeamMemberWithCreds extends TeamMember {
  tempPassword?: string;
}

function generateTempPassword(): string {
  const randomPart = Math.random().toString(36).slice(-6);
  return `Nexa@${randomPart}1`;
}

export default function TeamAccessPage() {
  const [orgId, setOrgId] = useState("");
  const [orgName, setOrgName] = useState("Nexa Organization");
  const [actorEmail, setActorEmail] = useState("");
  const [currentRole, setCurrentRole] = useState<DeptRole>("COMMERCIAL");

  const [members, setMembers] = useState<TeamMemberWithCreds[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState(() => generateTempPassword());
  const [role, setRole] = useState<DeptRole>("COMMERCIAL");

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const syncLocalMembers = useCallback(
    (targetOrgId: string, list: TeamMemberWithCreds[]) => {
      try {
        localStorage.setItem(`nexa_team_${targetOrgId}`, JSON.stringify(list));
      } catch {
        // Ignore storage errors
      }
    },
    []
  );

  const loadMembers = useCallback(
    async (targetOrgId: string) => {
      if (!targetOrgId) return;
      setLoading(true);
      try {
        const res = await fetch(
          `/api/team?organizationId=${encodeURIComponent(targetOrgId)}`
        );
        if (!res.ok) return;
        const data = await res.json();
        const rawList: TeamMember[] = Array.isArray(data.members)
          ? data.members
          : [];

        setMembers((prev) => {
          const merged = rawList.map((m) => {
            const existing = prev.find((p) => p.id === m.id || p.email === m.email);
            return {
              ...m,
              role: normalizeDeptRole(m.role, "COMMERCIAL"),
              tempPassword: existing?.tempPassword,
            };
          });
          syncLocalMembers(targetOrgId, merged);
          return merged;
        });
      } finally {
        setLoading(false);
      }
    },
    [syncLocalMembers]
  );

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("nexa_user");
      const savedOrgId = localStorage.getItem("nexa_org_id");
      if (!rawUser) return;

      const parsed = JSON.parse(rawUser);
      const activeOrg =
        parsed?.organizations?.find((o: any) => o.id === savedOrgId) ||
        parsed?.organizations?.[0];

      const resolvedOrgId = activeOrg?.id || "";
      const resolvedRole = normalizeDeptRole(
        activeOrg?.role || parsed?.role,
        "COMMERCIAL"
      );

      setOrgId(resolvedOrgId);
      setOrgName(activeOrg?.name || "Nexa Organization");
      setActorEmail(parsed?.email || "");
      setCurrentRole(resolvedRole);

      if (resolvedOrgId) {
        const cached = localStorage.getItem(`nexa_team_${resolvedOrgId}`);
        if (cached) {
          const parsedCached = JSON.parse(cached) as TeamMemberWithCreds[];
          setMembers(
            parsedCached.map((m) => ({
              ...m,
              role: normalizeDeptRole(m.role, "COMMERCIAL"),
            }))
          );
        }
        loadMembers(resolvedOrgId);
      }
    } catch {
      // Ignore parse errors
    }
  }, [loadMembers]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId || currentRole !== "OWNER_DG") return;

    setSubmitting(true);
    setFeedback("");
    setErrorMsg("");

    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgId,
          organizationName: orgName,
          actorEmail,
          actorRole: currentRole,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim() || undefined,
          password,
          role,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Impossible de créer ce compte utilisateur.");
        return;
      }

      const created: TeamMemberWithCreds = {
        ...data.member,
        role: normalizeDeptRole(data.member?.role || role, "COMMERCIAL"),
        tempPassword: password,
      };

      setMembers((prev) => {
        const next = [
          created,
          ...prev.filter((m) => m.id !== created.id && m.email !== created.email),
        ];
        syncLocalMembers(orgId, next);
        return next;
      });

      setName("");
      setEmail("");
      setPhone("");
      setPassword(generateTempPassword());
      setFeedback(`Compte créé pour ${created.name} (${created.role}).`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (memberId: string, nextRole: DeptRole) => {
    if (!orgId || currentRole !== "OWNER_DG") return;
    setFeedback("");
    setErrorMsg("");

    const res = await fetch(`/api/team/${encodeURIComponent(memberId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organizationId: orgId,
        actorRole: currentRole,
        role: nextRole,
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMsg(data.error || "Erreur lors de la mise à jour du rôle.");
      return;
    }

    setMembers((prev) => {
      const next = prev.map((m) =>
        m.id === memberId ? { ...m, role: nextRole } : m
      );
      syncLocalMembers(orgId, next);
      return next;
    });
    setFeedback("Rôle mis à jour avec succès.");
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!orgId || currentRole !== "OWNER_DG") return;
    setFeedback("");
    setErrorMsg("");

    const res = await fetch(
      `/api/team/${encodeURIComponent(memberId)}?organizationId=${encodeURIComponent(
        orgId
      )}&actorRole=${encodeURIComponent(currentRole)}`,
      { method: "DELETE" }
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setErrorMsg(data.error || "Erreur lors de la suppression du membre.");
      return;
    }

    setMembers((prev) => {
      const next = prev.filter((m) => m.id !== memberId);
      syncLocalMembers(orgId, next);
      return next;
    });
    setFeedback("Membre retiré de l'organisation.");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/20">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-[#FFC300]" />
            <span>Équipe, Accès & Rôles ERP</span>
          </h1>
          <p className="text-sm text-white/75 mt-1">
            {orgName} — Gestion des comptes utilisateurs et des permissions par département
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/dashboard/hr"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFC300] text-[#111111] text-xs font-extrabold hover:opacity-95 transition-opacity"
          >
            <span>Ouvrir l'Espace RH</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => orgId && loadMembers(orgId)}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold border border-white/20 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            <span>Actualiser</span>
          </button>
        </div>
      </header>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
          {feedback}
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {currentRole === "OWNER_DG" && (
          <form
            onSubmit={handleCreateUser}
            className="lg:col-span-5 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3.5 h-fit"
          >
            <h2 className="text-sm font-black text-[#111111] flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#111111]" />
              <span>Créer un Compte Utilisateur ERP</span>
            </h2>

            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nom complet *"
              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
            />

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email professionnel *"
              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
            />

            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Téléphone (optionnel)"
              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
            />

            <div className="flex gap-2">
              <div className="relative flex-1">
                <KeyRound className="w-3.5 h-3.5 text-[#8A939B] absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs font-mono"
                />
              </div>
              <button
                type="button"
                onClick={() => setPassword(generateTempPassword())}
                className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs font-bold cursor-pointer hover:bg-gray-100"
              >
                Régénérer
              </button>
            </div>

            <select
              value={role}
              onChange={(e) => setRole(e.target.value as DeptRole)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs font-bold"
            >
              <option value="COMMERCIAL">COMMERCIAL — Ventes & CRM</option>
              <option value="FINANCE">FINANCE — Comptabilité & Factures</option>
              <option value="LOGISTICS">LOGISTICS — Logistique & Entrepôt</option>
              <option value="HR">HR — Ressources Humaines</option>
              <option value="OWNER_DG">OWNER_DG — Directeur Général</option>
            </select>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold text-xs cursor-pointer disabled:opacity-50"
            >
              {submitting ? "Création en cours..." : "Créer le compte"}
            </button>
          </form>
        )}

        <div
          className={`${
            currentRole === "OWNER_DG" ? "lg:col-span-7" : "lg:col-span-12"
          } bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3`}
        >
          <h2 className="text-sm font-black text-[#111111]">
            Membres & Rôles ({members.length})
          </h2>

          {members.length === 0 ? (
            <p className="text-xs text-[#8A939B]">
              Aucun membre trouvé pour cette organisation.
            </p>
          ) : (
            <div className="space-y-2.5">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-black text-[#111111]">{m.name}</p>
                    <p className="text-[11px] text-[#8A939B]">{m.email}</p>
                    {m.tempPassword && (
                      <p className="text-[11px] font-mono text-emerald-700 mt-0.5">
                        MDP temporaire : {m.tempPassword}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {currentRole === "OWNER_DG" ? (
                      <>
                        <select
                          value={m.role}
                          onChange={(e) =>
                            handleRoleChange(m.id, e.target.value as DeptRole)
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-white border border-[#8A939B]/35 font-bold"
                        >
                          <option value="COMMERCIAL">COMMERCIAL</option>
                          <option value="FINANCE">FINANCE</option>
                          <option value="LOGISTICS">LOGISTICS</option>
                          <option value="HR">HR</option>
                          <option value="OWNER_DG">OWNER_DG</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(m.id)}
                          title="Retirer le membre"
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#8A939B]/30 font-bold">
                        {ROLE_PERMISSIONS[m.role]?.labelFr || m.role}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}