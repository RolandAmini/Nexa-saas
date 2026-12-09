"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Users,
  Building2,
  Briefcase,
  UserPlus,
  Wallet,
  RefreshCw,
} from "lucide-react";
import { DeptRole, normalizeDeptRole } from "@/lib/nexa-org";

type HrSection = "employees" | "departments" | "positions" | "recruitment" | "payroll";

export default function HrDedicatedPage() {
  const [orgId, setOrgId] = useState<string>("");
  const [orgName, setOrgName] = useState<string>("Organisation");
  const [currentRole, setCurrentRole] = useState<DeptRole>("HR");
  const [activeSection, setActiveSection] = useState<HrSection>("employees");
  const [loading, setLoading] = useState(false);

  const [departments, setDepartments] = useState<any[]>([]);
  const [jobPositions, setJobPositions] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [payrollData, setPayrollData] = useState<{ payRuns: any[]; payslips: any[] }>({
    payRuns: [],
    payslips: [],
  });

  // Formulaire rapide d'ajout d'employé
  const [empName, setEmpName] = useState("");
  const [empEmail, setEmpEmail] = useState("");
  const [empDeptId, setEmpDeptId] = useState("");
  const [empPosId, setEmpPosId] = useState("");
  const [empSalary, setEmpSalary] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("nexa_user");
      const savedOrgId = localStorage.getItem("nexa_org_id");
      if (!rawUser) return;
      const parsed = JSON.parse(rawUser);
      const activeOrg =
        parsed?.organizations?.find((o: any) => o.id === savedOrgId) ||
        parsed?.organizations?.[0];

      if (activeOrg?.id) {
        setOrgId(activeOrg.id);
        setOrgName(activeOrg.name || "Organisation");
      }
      setCurrentRole(
        normalizeDeptRole(activeOrg?.role || parsed?.role, "COMMERCIAL")
      );
    } catch {
      // Ignore parse errors
    }
  }, []);

  const loadAllHr = useCallback(async (targetOrgId: string) => {
    if (!targetOrgId) return;
    setLoading(true);
    try {
      const q = `organizationId=${encodeURIComponent(targetOrgId)}`;
      const [deptRes, posRes, empRes, recRes, payRes] = await Promise.all([
        fetch(`/api/hr/departments?${q}`).then((r) => (r.ok ? r.json() : null)),
        fetch(`/api/hr/job-positions?${q}`).then((r) => (r.ok ? r.json() : null)),
        fetch(`/api/hr/employees?${q}`).then((r) => (r.ok ? r.json() : null)),
        fetch(`/api/hr/recruitment?${q}`).then((r) => (r.ok ? r.json() : null)),
        fetch(`/api/hr/payroll?${q}`).then((r) => (r.ok ? r.json() : null)),
      ]);

      if (deptRes) setDepartments(deptRes.departments || []);
      if (posRes) setJobPositions(posRes.jobPositions || []);
      if (empRes) setEmployees(empRes.employees || []);
      if (recRes) setApplications(recRes.applications || []);
      if (payRes) {
        setPayrollData({
          payRuns: payRes.payRuns || [],
          payslips: payRes.payslips || [],
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (orgId) {
      loadAllHr(orgId);
    }
  }, [orgId, loadAllHr]);

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgId || !empName.trim()) return;
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/hr/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgId,
          name: empName.trim(),
          workEmail: empEmail.trim() || null,
          departmentId: empDeptId || null,
          jobPositionId: empPosId || null,
          baseSalary: empSalary ? Number(empSalary) : null,
          active: true,
        }),
      });
      if (res.ok) {
        setEmpName("");
        setEmpEmail("");
        setEmpSalary("");
        setMessage("Employé ajouté avec succès.");
        await loadAllHr(orgId);
      } else {
        const err = await res.json().catch(() => ({}));
        setMessage(err.error || "Erreur lors de l'ajout de l'employé.");
      }
    } finally {
      setSaving(false);
    }
  };

  const canEditHr = currentRole === "OWNER_DG" || currentRole === "HR";

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/20">
        <div>
          <h1 className="text-2xl font-extrabold text-white">
            Espace Ressources Humaines (RH)
          </h1>
          <p className="text-sm text-white/75 mt-1">
            {orgName} — Rôle actif :{" "}
            <span className="text-[#FFC300] font-bold">{currentRole}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => orgId && loadAllHr(orgId)}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold border border-white/20 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          <span>Actualiser</span>
        </button>
      </header>

      {/* Sous-navigation RH */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "employees", label: `Employés (${employees.length})`, icon: Users },
          { id: "departments", label: `Départements (${departments.length})`, icon: Building2 },
          { id: "positions", label: `Postes (${jobPositions.length})`, icon: Briefcase },
          { id: "recruitment", label: `Recrutement (${applications.length})`, icon: UserPlus },
          { id: "payroll", label: `Paie (${payrollData.payslips.length})`, icon: Wallet },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id as HrSection)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                active
                  ? "bg-[#FFC300] text-[#111111]"
                  : "bg-white/10 text-white hover:bg-white/15"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {message && (
        <div className="p-3 rounded-xl bg-white text-[#111111] text-xs font-bold">
          {message}
        </div>
      )}

      {/* Section Employés */}
      {activeSection === "employees" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {canEditHr && (
            <form
              onSubmit={handleCreateEmployee}
              className="lg:col-span-4 bg-white rounded-2xl p-5 space-y-3 border border-[#8A939B]/30"
            >
              <h2 className="text-sm font-black text-[#111111]">Nouvel Employé</h2>
              <input
                type="text"
                required
                placeholder="Nom complet *"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
              />
              <input
                type="email"
                placeholder="Email professionnel"
                value={empEmail}
                onChange={(e) => setEmpEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
              />
              <select
                value={empDeptId}
                onChange={(e) => setEmpDeptId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
              >
                <option value="">Département (optionnel)</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <select
                value={empPosId}
                onChange={(e) => setEmpPosId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
              >
                <option value="">Poste (optionnel)</option>
                {jobPositions.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Salaire de base"
                value={empSalary}
                onChange={(e) => setEmpSalary(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
              />
              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-[#111111] text-[#FFC300] text-xs font-extrabold cursor-pointer"
              >
                {saving ? "Enregistrement..." : "Ajouter l'employé"}
              </button>
            </form>
          )}

          <div
            className={`${
              canEditHr ? "lg:col-span-8" : "lg:col-span-12"
            } bg-white rounded-2xl p-5 border border-[#8A939B]/30 space-y-3`}
          >
            <h2 className="text-sm font-black text-[#111111]">
              Liste des Employés ({employees.length})
            </h2>
            {employees.length === 0 ? (
              <p className="text-xs text-[#8A939B]">Aucun employé enregistré.</p>
            ) : (
              <div className="space-y-2">
                {employees.map((emp) => (
                  <div
                    key={emp.id}
                    className="p-3 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex items-center justify-between text-xs"
                  >
                    <div>
                      <p className="font-black text-[#111111]">{emp.name}</p>
                      <p className="text-[#8A939B]">
                        {emp.jobTitle || emp.jobPosition?.title || "Poste non défini"} •{" "}
                        {emp.department?.name || "Sans département"}
                      </p>
                    </div>
                    <span className="font-bold text-[#111111]">
                      {emp.workEmail || "—"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Section Départements */}
      {activeSection === "departments" && (
        <div className="bg-white rounded-2xl p-5 border border-[#8A939B]/30 space-y-2">
          <h2 className="text-sm font-black text-[#111111]">Départements</h2>
          {departments.length === 0 ? (
            <p className="text-xs text-[#8A939B]">Aucun département trouvé.</p>
          ) : (
            departments.map((dept) => (
              <div
                key={dept.id}
                className="p-3 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex items-center justify-between text-xs"
              >
                <span className="font-black text-[#111111]">{dept.name}</span>
                <span className="text-[#8A939B]">
                  {dept._count?.employees ?? 0} employé(s)
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Section Postes */}
      {activeSection === "positions" && (
        <div className="bg-white rounded-2xl p-5 border border-[#8A939B]/30 space-y-2">
          <h2 className="text-sm font-black text-[#111111]">Postes Ouverts</h2>
          {jobPositions.length === 0 ? (
            <p className="text-xs text-[#8A939B]">Aucun poste trouvé.</p>
          ) : (
            jobPositions.map((pos) => (
              <div
                key={pos.id}
                className="p-3 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex items-center justify-between text-xs"
              >
                <span className="font-black text-[#111111]">{pos.title}</span>
                <span className="text-[#8A939B]">
                  {pos.department?.name || "Général"}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Section Recrutement */}
      {activeSection === "recruitment" && (
        <div className="bg-white rounded-2xl p-5 border border-[#8A939B]/30 space-y-2">
          <h2 className="text-sm font-black text-[#111111]">Candidatures</h2>
          {applications.length === 0 ? (
            <p className="text-xs text-[#8A939B]">Aucune candidature en cours.</p>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                className="p-3 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-black text-[#111111]">{app.candidateName}</p>
                  <p className="text-[#8A939B]">
                    {app.jobPosition?.title || "Poste"}
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-white border font-bold">
                  {app.stage}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* Section Paie */}
      {activeSection === "payroll" && (
        <div className="bg-white rounded-2xl p-5 border border-[#8A939B]/30 space-y-2">
          <h2 className="text-sm font-black text-[#111111]">Bulletins de Paie</h2>
          {payrollData.payslips.length === 0 ? (
            <p className="text-xs text-[#8A939B]">Aucun bulletin généré pour le moment.</p>
          ) : (
            payrollData.payslips.map((slip: any) => (
              <div
                key={slip.id}
                className="p-3 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex items-center justify-between text-xs"
              >
                <span className="font-black text-[#111111]">
                  {slip.employeeName} — {slip.periodLabel || ""}
                </span>
                <span className="font-bold text-[#111111]">
                  Net : {slip.netSalary ?? "—"}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}