"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  UserPlus,
  ShieldCheck,
  Mail,
  Phone,
  Trash2,
  CheckCircle2,
  ArrowUpRight,
  KeyRound,
  Lock,
  Users,
  Building,
  Briefcase,
  Network,
  MapPin,
  Plus,
  Wallet,
  Send,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  UserCheck,
  Sparkles,
  Globe,
  Settings2,
  Calendar,
  ExternalLink,
  Inbox,
  X,
  Video,
  MessageSquare,
  Paperclip,
  Ban,
  PenTool,
  Award,
  FileText,
  UserSquare2,
  Sliders,
  Palmtree,
  SunMedium,
  ClipboardCheck,
  Calculator,
  Clock,
  Printer,
  Archive,
  ArrowLeft,
  type LucideIcon,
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

interface DepartmentItem {
  id: string;
  name: string;
  description?: string | null;
  parentId?: string | null;
  parent?: { id: string; name: string } | null;
  children?: { id: string; name: string }[];
  managerId?: string | null;
  manager?: { id: string; name: string; jobTitle?: string | null } | null;
  _count?: { employees: number; jobPositions: number };
}

interface JobPositionItem {
  id: string;
  title: string;
  description?: string | null;
  jobSummary?: string | null;
  applicationEmail?: string | null;
  expectedHires?: number;
  isPublished?: boolean;
  recruitmentStatus?: string;
  departmentId?: string | null;
  department?: { id: string; name: string } | null;
  _count?: { employees: number; applications?: number };
}

interface InterviewActivity {
  id: string;
  title: string;
  dateTime: string;
  attendees: string;
  meetingUrl?: string;
}

interface ChatterMessage {
  id: string;
  to: string;
  body: string;
  attachmentName?: string;
  sentAt: string;
}

interface RefuseReasonItem {
  id: string;
  name: string;
  emailTemplate: string;
}

interface SignTemplateItem {
  id: string;
  name: string;
  pdfFileName: string;
  hrSignerRole: string;
  employeeSignerRole: string;
  hrSigned: boolean;
  employeeSigned: boolean;
}

interface PublicHolidayItem {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
}

interface TimeOffTypeItem {
  id: string;
  name: string;
  takeIn: "Half Day" | "Day" | "Hours";
  notifiedOfficer: string;
  approvalMode: "By Time Off Officer" | "By Manager" | "No Validation";
}

interface TimeOffAllocationItem {
  id: string;
  employeeName: string;
  timeOffTypeName: string;
  days: number;
  status: "VALIDATED" | "TO_APPROVE" | "REFUSED";
  reason?: string;
}

export type PayslipLeaveState =
  | "TO_COMPUTE_NEXT"
  | "COMPUTED_CURRENT"
  | "DEFER_NEXT";

interface LeaveRequestItem {
  id: string;
  employeeId?: string | null;
  employeeName: string;
  departmentName: string;
  timeOffType: "Paid Time Off" | "Unpaid" | string;
  startDate: string;
  endDate: string;
  days: number;
  status: "APPROVED" | "TO_APPROVE" | "REFUSED" | string;
  payslipState: PayslipLeaveState;
}

interface WorkedDayLine {
  type: "Attendance" | "Unpaid" | "Paid Time Off";
  description: string;
  days: number;
  hours: string;
  amount: number;
}

interface SalaryInputLine {
  id: string;
  description: string;
  code: string;
  amount: number;
}

interface SalaryComputationLine {
  name: string;
  quantity: number;
  ratePercent: number;
  amount: number;
  total: number;
  kind: "earning" | "deduction" | "subtotal" | "net";
}

interface DetailedPayslipItem {
  id: string;
  payRunId: string;
  reference: string;
  employeeId: string;
  employeeName: string;
  jobTitle: string;
  departmentName: string;
  periodLabel: string;
  structureName: string;
  computedOn?: string;
  basicSalary: number;
  proratedBasicSalary: number;
  foodAllowance: number;
  airtimeAllowance: number;
  medicalInsurance: number;
  grossSalary: number;
  nssfDeduction: number;
  shifDeduction: number;
  housingLevy: number;
  payeTax: number;
  netSalary: number;
  employerCost: number;
  workingDaysTotal: number;
  workedDaysCount: number;
  unpaidDaysCount: number;
  workedDaysLines: WorkedDayLine[];
  salaryInputs: SalaryInputLine[];
  computationLines?: SalaryComputationLine[];
  status: "DRAFT" | "DONE";
  paymentStatus: "READY" | "DONE" | "PAID";
}

interface PayRunBatch {
  id: string;
  name: string;
  periodStart: string;
  periodEnd: string;
  status: "READY" | "DONE" | "PAID";
}

interface JobApplicationItem {
  id: string;
  candidateName: string;
  email?: string | null;
  phone?: string | null;
  stage: string;
  notes?: string | null;
  resumeName?: string | null;
  refuseReason?: string | null;
  refuseEmailSent?: boolean;
  contractSigned?: boolean;
  activities?: InterviewActivity[];
  messages?: ChatterMessage[];
  jobPositionId: string;
  jobPosition?: {
    id: string;
    title: string;
    applicationEmail?: string | null;
    isPublished?: boolean;
    expectedHires?: number;
    department?: { id: string; name: string } | null;
  } | null;
}

interface EmployeeItem {
  id: string;
  name: string;
  jobTitle?: string | null;
  workEmail?: string | null;
  privateEmail?: string | null;
  workPhone?: string | null;
  workMobile?: string | null;
  workAddress?: string | null;
  contractType?: string | null;
  contractStartDate?: string | null;
  contractEndDate?: string | null;
  departureReason?: string | null;
  payCategory?: string | null;
  hireDate?: string | null;
  baseSalary?: string | number | null;
  foodAllowance?: string | number | null;
  airtimeAllowance?: string | number | null;
  medicalInsurance?: string | number | null;
  nationalId?: string | null;
  emergencyContact?: string | null;
  resumeSummary?: string | null;
  certificationsList?: string | null;
  badgesList?: string | null;
  hrApproverName?: string | null;
  expenseApproverName?: string | null;
  timeOffApproverName?: string | null;
  reviewed?: boolean;
  active: boolean;
  userId?: string | null;
  departmentId?: string | null;
  jobPositionId?: string | null;
  managerId?: string | null;
  department?: { id: string; name: string } | null;
  jobPosition?: { id: string; title: string } | null;
  manager?: { id: string; name: string; jobTitle?: string | null } | null;
  subordinates?: { id: string; name: string; jobTitle?: string | null }[];
  user?: { id: string; email: string; name?: string | null } | null;
}

interface RecruitmentStage {
  key: string;
  label: string;
}

// Demande d'accès ERP : le RH propose, le DG valide
interface AccessRequestItem {
  id: string;
  employeeId: string;
  employeeName: string;
  email: string;
  role: DeptRole;
  requestedBy: string;
  requestedAt: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
}

// Seuls les Chefs de Département peuvent recevoir un accès ERP via le RH
const DEPT_HEAD_ROLES: DeptRole[] = ["COMMERCIAL", "FINANCE", "LOGISTICS"];
const ALL_ROLES: DeptRole[] = [
  "COMMERCIAL",
  "FINANCE",
  "LOGISTICS",
  "HR",
  "OWNER_DG",
];

const DEFAULT_STAGES: RecruitmentStage[] = [
  { key: "NEW", label: "New" },
  { key: "QUALIFICATION", label: "Qualification" },
  { key: "FIRST_INTERVIEW", label: "First interview" },
  { key: "SECOND_INTERVIEW", label: "Second Interview" },
  { key: "CONTRACT_PROPOSAL", label: "Contract Proposal" },
  { key: "CONTRACT_SIGNED", label: "Contract Signed" },
  { key: "HIRED", label: "Hired" },
  { key: "REFUSED", label: "Refused" },
];

const DEFAULT_REFUSE_REASONS: RefuseReasonItem[] = [
  { id: "rr-1", name: "Refused by applicant: salary", emailTemplate: "Salary mismatch" },
  {
    id: "rr-2",
    name: "Refused by applicant: job fit",
    emailTemplate: "Role fit update",
  },
  {
    id: "rr-3",
    name: "Does not fit the job requirements",
    emailTemplate: "Application update",
  },
  { id: "rr-4", name: "Job already fulfilled", emailTemplate: "Position filled" },
  { id: "rr-5", name: "Duplicate", emailTemplate: "Duplicate application" },
  { id: "rr-6", name: "Spam", emailTemplate: "None" },
];

const DEFAULT_PUBLIC_HOLIDAYS_2026: PublicHolidayItem[] = [
  {
    id: "hol-2026-12-25",
    name: "Christmas Day",
    startDate: "25-12-2026 00:00:00",
    endDate: "25-12-2026 23:59:59",
  },
  {
    id: "hol-2026-12-26",
    name: "Boxing Day",
    startDate: "26-12-2026 00:00:00",
    endDate: "26-12-2026 23:59:59",
  },
];

const DEFAULT_TIME_OFF_TYPES: TimeOffTypeItem[] = [
  {
    id: "tot-paid",
    name: "Paid Time Off",
    takeIn: "Half Day",
    notifiedOfficer: "Robert",
    approvalMode: "By Time Off Officer",
  },
  {
    id: "tot-unpaid",
    name: "Leave without Pay",
    takeIn: "Day",
    notifiedOfficer: "Robert",
    approvalMode: "By Time Off Officer",
  },
];

const DEFAULT_EMPLOYEES_FALLBACK: EmployeeItem[] = [
  {
    id: "emp-robert-mitchell",
    name: "Robert Mitchell",
    jobTitle: "Payroll Manager",
    workEmail: "robert@airproof.com",
    workPhone: "+254 700 111 222",
    contractType: "Employee",
    contractStartDate: "2026-01-01",
    payCategory: "Kenya: Employee",
    baseSalary: 100000,
    foodAllowance: 5000,
    airtimeAllowance: 3000,
    medicalInsurance: 0,
    reviewed: true,
    active: true,
    department: { id: "dept-hr", name: "Human Resources" },
    jobPosition: { id: "pos-payroll", name: "Payroll Manager" } as any,
  },
  {
    id: "emp-sam",
    name: "Sam",
    jobTitle: "Sales Representative",
    workEmail: "sam@airproof.com",
    workPhone: "+254 700 333 444",
    contractType: "Employee",
    contractStartDate: "2026-01-01",
    payCategory: "Kenya: Employee",
    baseSalary: 100000,
    foodAllowance: 0,
    airtimeAllowance: 0,
    medicalInsurance: 0,
    reviewed: false,
    active: true,
    department: { id: "dept-sales", name: "Sales" },
    jobPosition: { id: "pos-sales", name: "Sales Representative" } as any,
  },
];

type HrTab =
  | "employees"
  | "departments"
  | "positions"
  | "recruitment"
  | "sign"
  | "timeoff"
  | "payroll"
  | "access";
type EmployeeSubTab =
  | "work"
  | "resume"
  | "certifications"
  | "personal"
  | "payroll"
  | "adjustments"
  | "badges"
  | "settings";
type EmployeeViewMode = "cards" | "hierarchy";

// Modules affichés comme cartes sur l'accueil RH (et comme pilules dans un module)
const HR_MODULES: {
  key: HrTab;
  label: string;
  hint: string;
  icon: LucideIcon;
  color: string;
}[] = [
  { key: "employees", label: "Employés", hint: "Fiches & contrats", icon: Users, color: "text-teal-700" },
  { key: "departments", label: "Départements", hint: "Structure", icon: Building, color: "text-indigo-600" },
  { key: "positions", label: "Postes", hint: "Job Positions", icon: Briefcase, color: "text-orange-600" },
  { key: "recruitment", label: "Recrutement", hint: "Pipeline candidats", icon: UserCheck, color: "text-purple-700" },
  { key: "sign", label: "Signatures", hint: "Contrats à signer", icon: PenTool, color: "text-sky-600" },
  { key: "timeoff", label: "Congés", hint: "Demandes & soldes", icon: Palmtree, color: "text-emerald-600" },
  { key: "payroll", label: "Paie & Pay Runs", hint: "Bulletins & lots", icon: Calculator, color: "text-rose-600" },
  { key: "access", label: "Utilisateurs & Rôles", hint: "Accès ERP", icon: ShieldCheck, color: "text-[#111111]" },
];

function generateTempPassword(): string {
  const randomPart = Math.random().toString(36).slice(-6);
  return `Nexa@${randomPart}1`;
}

function buildDefaultApplicationEmail(title: string, orgName: string): string {
  const slugRole = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slugOrg = orgName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 16);
  return `${slugRole || "jobs"}@${slugOrg || "company"}.com`;
}

function generateJobSummaryDraft(
  title: string,
  deptName: string,
  orgName: string
): string {
  const cleanTitle = title.trim() || "Specialist";
  const cleanDept = deptName.trim() || "Operations";
  return `${orgName} is recruiting a ${cleanTitle} within the ${cleanDept} department. Key responsibilities: execute daily ${cleanTitle.toLowerCase()} workflows, maintain compliance and reporting accuracy, collaborate with cross-functional managers, and support scalable company growth.`;
}

function computeKenyaPayslip(params: {
  employee: EmployeeItem;
  periodLabel: string;
  structureName: string;
  payRunId?: string;
  leaveRequests?: LeaveRequestItem[];
  extraInputs?: SalaryInputLine[];
}): DetailedPayslipItem {
  const {
    employee,
    periodLabel,
    structureName,
    payRunId = "batch-manual",
    leaveRequests = [],
    extraInputs = [],
  } = params;

  const contractBasic = Math.max(0, Number(employee.baseSalary) || 0);
  const foodAllowance = Math.max(0, Number(employee.foodAllowance) || 0);
  const airtimeAllowance = Math.max(0, Number(employee.airtimeAllowance) || 0);
  const medicalInsurance = Math.max(0, Number(employee.medicalInsurance) || 0);

  const workingDaysTotal = 22;

  const activeUnpaidLeaves = leaveRequests.filter(
    (lr) =>
      (lr.employeeId === employee.id ||
        lr.employeeName.toLowerCase() === employee.name.toLowerCase()) &&
      lr.status === "APPROVED" &&
      lr.timeOffType === "Unpaid" &&
      lr.payslipState === "COMPUTED_CURRENT"
  );

  const unpaidDaysCount = activeUnpaidLeaves.reduce(
    (sum, lr) => sum + (Number(lr.days) || 0),
    0
  );
  const workedDaysCount = Math.max(0, workingDaysTotal - unpaidDaysCount);

  const proratedBasicSalary =
    workingDaysTotal > 0
      ? Number(((contractBasic * workedDaysCount) / workingDaysTotal).toFixed(2))
      : contractBasic;

  const inputsTotal = extraInputs.reduce((sum, inp) => sum + inp.amount, 0);

  const grossSalary = Number(
    (
      proratedBasicSalary +
      foodAllowance +
      airtimeAllowance +
      medicalInsurance +
      inputsTotal
    ).toFixed(2)
  );

  const isKenyaEmployee = structureName.toLowerCase().includes("kenya");

  const nssfDeduction = isKenyaEmployee
    ? Math.min(4320, Math.round(proratedBasicSalary * 0.06))
    : 0;
  const shifDeduction = isKenyaEmployee
    ? Math.max(300, Math.round(grossSalary * 0.0275))
    : 0;
  const housingLevy = isKenyaEmployee
    ? Math.round(grossSalary * 0.015)
    : 0;

  const taxableIncome = Math.max(
    0,
    grossSalary - nssfDeduction - shifDeduction - housingLevy
  );

  let rawTax = 0;
  if (taxableIncome > 24000) {
    const band1 = Math.min(taxableIncome - 24000, 8333) * 0.25;
    const band2 =
      taxableIncome > 32333
        ? Math.min(taxableIncome - 32333, 467667) * 0.3
        : 0;
    const band3 =
      taxableIncome > 500000 ? (taxableIncome - 500000) * 0.325 : 0;
    rawTax = 24000 * 0.1 + band1 + band2 + band3;
  } else {
    rawTax = taxableIncome * 0.1;
  }

  const personalRelief = isKenyaEmployee ? 2400 : 0;
  const payeTax = Math.max(0, Math.round(rawTax - personalRelief));

  const netSalary = Number(
    Math.max(
      0,
      grossSalary - nssfDeduction - shifDeduction - housingLevy - payeTax
    ).toFixed(2)
  );

  const employerCost = Number(
    (grossSalary + nssfDeduction + housingLevy).toFixed(2)
  );

  const workedDaysLines: WorkedDayLine[] = [];
  if (unpaidDaysCount > 0) {
    workedDaysLines.push({
      type: "Unpaid",
      description: "Unpaid",
      days: unpaidDaysCount,
      hours: `${String(unpaidDaysCount * 8).padStart(2, "0")}:00`,
      amount: 0,
    });
  }
  workedDaysLines.push({
    type: "Attendance",
    description: "Attendance",
    days: workedDaysCount,
    hours: `${workedDaysCount * 8}:00`,
    amount: proratedBasicSalary,
  });

  const computationLines: SalaryComputationLine[] = [
    {
      name: "Basic Salary",
      quantity: 1,
      ratePercent: 100,
      amount: proratedBasicSalary,
      total: proratedBasicSalary,
      kind: "earning",
    },
    ...(foodAllowance > 0
      ? [
          {
            name: "Food Allowance",
            quantity: 1,
            ratePercent: 100,
            amount: foodAllowance,
            total: foodAllowance,
            kind: "earning" as const,
          },
        ]
      : []),
    ...(airtimeAllowance > 0
      ? [
          {
            name: "Airtime Allowance",
            quantity: 1,
            ratePercent: 100,
            amount: airtimeAllowance,
            total: airtimeAllowance,
            kind: "earning" as const,
          },
        ]
      : []),
    {
      name: "Gross Wage",
      quantity: 1,
      ratePercent: 100,
      amount: grossSalary,
      total: grossSalary,
      kind: "subtotal",
    },
    ...(isKenyaEmployee
      ? [
          {
            name: "NSSF Employee Deduction",
            quantity: 1,
            ratePercent: 6,
            amount: -nssfDeduction,
            total: -nssfDeduction,
            kind: "deduction" as const,
          },
          {
            name: "SHIF Deduction",
            quantity: 1,
            ratePercent: 2.75,
            amount: -shifDeduction,
            total: -shifDeduction,
            kind: "deduction" as const,
          },
          {
            name: "Housing Levy (AHL)",
            quantity: 1,
            ratePercent: 1.5,
            amount: -housingLevy,
            total: -housingLevy,
            kind: "deduction" as const,
          },
          {
            name: "PAYE Tax",
            quantity: 1,
            ratePercent: 100,
            amount: -payeTax,
            total: -payeTax,
            kind: "deduction" as const,
          },
        ]
      : []),
    {
      name: "Net Wage",
      quantity: 1,
      ratePercent: 100,
      amount: netSalary,
      total: netSalary,
      kind: "net",
    },
  ];

  return {
    id: `ps-${employee.id}-${Date.now()}`,
    payRunId,
    reference: `Salary Slip - ${employee.name} - ${periodLabel}`,
    employeeId: employee.id,
    employeeName: employee.name,
    jobTitle: employee.jobTitle || employee.jobPosition?.title || "Employee",
    departmentName: employee.department?.name || "General",
    periodLabel,
    structureName,
    computedOn: new Date().toISOString().slice(0, 10),
    basicSalary: contractBasic,
    proratedBasicSalary,
    foodAllowance,
    airtimeAllowance,
    medicalInsurance,
    grossSalary,
    nssfDeduction,
    shifDeduction,
    housingLevy,
    payeTax,
    netSalary,
    employerCost,
    workingDaysTotal,
    workedDaysCount,
    unpaidDaysCount,
    workedDaysLines,
    salaryInputs: extraInputs,
    computationLines,
    status: "DRAFT",
    paymentStatus: "READY",
  };
}

export default function TeamDepartmentsPage() {
  // null = accueil RH (lanceur de cartes)
  const [activeTab, setActiveTab] = useState<HrTab | null>(null);
  const [employeeSubTab, setEmployeeSubTab] = useState<EmployeeSubTab>("payroll");
  const [employeeViewMode, setEmployeeViewMode] = useState<EmployeeViewMode>("cards");
  const [collapsedManagers, setCollapsedManagers] = useState<Record<string, boolean>>({});

  const [orgId, setOrgId] = useState("org-default");
  const [orgName, setOrgName] = useState("Nexa Organization");
  const [orgAddress, setOrgAddress] = useState("");
  const [currentRole, setCurrentRole] = useState<DeptRole>("OWNER_DG");

  // États Accès ERP (Users & Roles)
  const [members, setMembers] = useState<TeamMemberWithCreds[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState(() => generateTempPassword());
  const [role, setRole] = useState<DeptRole>("COMMERCIAL");

  // États Odoo HR & Recruitment
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [jobPositions, setJobPositions] = useState<JobPositionItem[]>([]);
  const [applications, setApplications] = useState<JobApplicationItem[]>([]);
  const [employees, setEmployees] = useState<EmployeeItem[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(
    "emp-robert-mitchell"
  );

  // États Time Off & Payslip Leave State
  const [publicHolidays, setPublicHolidays] = useState<PublicHolidayItem[]>(
    DEFAULT_PUBLIC_HOLIDAYS_2026
  );
  const [holidayName, setHolidayName] = useState("");
  const [holidayStart, setHolidayStart] = useState("25-12-2026 00:00:00");
  const [holidayEnd, setHolidayEnd] = useState("25-12-2026 23:59:59");

  const [timeOffTypes, setTimeOffTypes] = useState<TimeOffTypeItem[]>(
    DEFAULT_TIME_OFF_TYPES
  );
  const [newTypeName, setNewTypeName] = useState("");
  const [newTypeTakeIn, setNewTypeTakeIn] = useState<"Half Day" | "Day" | "Hours">(
    "Half Day"
  );
  const [newTypeOfficer, setNewTypeOfficer] = useState("Robert");
  const [newTypeApproval, setNewTypeApproval] = useState<
    "By Time Off Officer" | "By Manager" | "No Validation"
  >("By Time Off Officer");

  const [allocations, setAllocations] = useState<TimeOffAllocationItem[]>([]);
  const [allocEmployeeName, setAllocEmployeeName] = useState("Robert Mitchell");
  const [allocTypeName, setAllocTypeName] = useState("Paid Time Off");
  const [allocDays, setAllocDays] = useState("21");
  const [allocReason, setAllocReason] = useState("Annual leave allocation 2026");

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequestItem[]>([
    {
      id: "lr-sam-1",
      employeeId: "emp-sam",
      employeeName: "Sam",
      departmentName: "Sales",
      timeOffType: "Unpaid",
      startDate: "01/12/2026",
      endDate: "01/12/2026",
      days: 1,
      status: "APPROVED",
      payslipState: "TO_COMPUTE_NEXT",
    },
  ]);

  // États Payroll / Pay Runs / Payslip Form View & Printout
  const [payrollPeriod, setPayrollPeriod] = useState("Jan 2026");
  const [payrollStructureName, setPayrollStructureName] =
    useState("Kenya: Regular Pay");
  const [payRuns, setPayRuns] = useState<PayRunBatch[]>([]);
  const [activePayRunId, setActivePayRunId] = useState<string | null>(null);
  const [detailedPayslips, setDetailedPayslips] = useState<DetailedPayslipItem[]>([]);
  const [selectedPayslipForm, setSelectedPayslipForm] =
    useState<DetailedPayslipItem | null>(null);
  const [printoutPayslip, setPrintoutPayslip] =
    useState<DetailedPayslipItem | null>(null);
  const [payslipFormTab, setPayslipFormTab] = useState<
    "worked_days" | "salary_inputs" | "computation" | "other_info"
  >("worked_days");
  const [newInputDesc, setNewInputDesc] = useState("");
  const [newInputCode, setNewInputCode] = useState("BONUS");
  const [newInputAmount, setNewInputAmount] = useState("");

  // Sign App Templates
  const [signTemplates, setSignTemplates] = useState<SignTemplateItem[]>([
    {
      id: "sign-1",
      name: "Employment Contract — Payroll Manager",
      pdfFileName: "Employment_Contract_Robert_Mitchell.pdf",
      hrSignerRole: "HR Manager",
      employeeSignerRole: "Employee",
      hrSigned: true,
      employeeSigned: true,
    },
  ]);
  const [signDocName, setSignDocName] = useState("Employment Contract");
  const [signPdfFile, setSignPdfFile] = useState("Employment_Contract.pdf");
  const [signHrRole, setSignHrRole] = useState("HR Manager");
  const [signEmpRole, setSignEmpRole] = useState("Employee");
  const [signAddHrField, setSignAddHrField] = useState(true);
  const [signAddEmpField, setSignAddEmpField] = useState(true);

  // Étapes du processus de recrutement
  const [stages, setStages] = useState<RecruitmentStage[]>(DEFAULT_STAGES);

  // Refuse Reasons & Configuration
  const [refuseReasons, setRefuseReasons] =
    useState<RefuseReasonItem[]>(DEFAULT_REFUSE_REASONS);
  const [showRefuseConfig, setShowRefuseConfig] = useState(false);
  const [newReasonName, setNewReasonName] = useState("");
  const [newReasonTemplate, setNewReasonTemplate] = useState("");

  // Modale Refuse sur une candidature
  const [refusingAppId, setRefusingAppId] = useState<string | null>(null);
  const [selectedRefuseReasonName, setSelectedRefuseReasonName] = useState(
    "Refused by applicant: not interested anymore"
  );
  const [sendRefuseEmail, setSendRefuseEmail] = useState(true);

  // Modale Chatter / Job Offer
  const [chatterAppId, setChatterAppId] = useState<string | null>(null);
  const [chatterMessageBody, setChatterMessageBody] = useState("");
  const [chatterAttachmentName, setChatterAttachmentName] =
    useState("Payroll_Manager_Job_Offer.pdf");
  const [moveToContractProposal, setMoveToContractProposal] = useState(true);

  // Vue Job Page & Email Alias
  const [jobPageModalJob, setJobPageModalJob] = useState<JobPositionItem | null>(null);
  const [applyCandidateName, setApplyCandidateName] = useState("");
  const [applyCandidateEmail, setApplyCandidateEmail] = useState("");
  const [applyCandidatePhone, setApplyCandidatePhone] = useState("");
  const [applyResumeFileName, setApplyResumeFileName] = useState("Victoria_Resume.pdf");
  const [applyCoverNote, setApplyCoverNote] = useState("");

  const [aliasSenderName, setAliasSenderName] = useState("Robert Mitchell");
  const [aliasSenderEmail, setAliasSenderEmail] = useState("robert@airproof.com");
  const [aliasSubject, setAliasSubject] = useState("Robert's Resume — Payroll Manager");
  const [aliasBody, setAliasBody] = useState(
    "Dear Sir/Madam, Please find attached my resume for the job position of Payroll Manager. Many thanks, Robert"
  );
  const [aliasAttachment, setAliasAttachment] = useState("Robert_Resume.pdf");

  // Activité / Meeting sur une candidature
  const [meetingAppId, setMeetingAppId] = useState<string | null>(null);
  const [meetingTitle, setMeetingTitle] = useState("");
  const [meetingDateTime, setMeetingDateTime] = useState("2026-12-10T10:00");
  const [meetingAttendees, setMeetingAttendees] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("https://meet.google.com/new");
  const [moveToFirstInterview, setMoveToFirstInterview] = useState(true);

  // Formulaire Département
  const [deptName, setDeptName] = useState("");
  const [deptParentId, setDeptParentId] = useState("");
  const [deptDesc, setDeptDesc] = useState("");
  const [deptManagerId, setDeptManagerId] = useState("");

  // Formulaire Poste
  const [posTitle, setPosTitle] = useState("");
  const [posDeptId, setPosDeptId] = useState("");
  const [posAppEmail, setPosAppEmail] = useState("");
  const [posExpectedHires, setPosExpectedHires] = useState("1");
  const [posSummary, setPosSummary] = useState("");
  const [posPublished, setPosPublished] = useState(true);
  const [posDesc, setPosDesc] = useState("");

  // Configuration / édition d'un poste existant
  const [editingPosId, setEditingPosId] = useState<string | null>(null);
  const [editPosDeptId, setEditPosDeptId] = useState("");
  const [editPosAppEmail, setEditPosAppEmail] = useState("");
  const [editPosSummary, setEditPosSummary] = useState("");
  const [editPosExpectedHires, setEditPosExpectedHires] = useState("1");
  const [editPosPublished, setEditPosPublished] = useState(false);

  // Filtre Recruitment par département & candidature
  const [recDeptFilter, setRecDeptFilter] = useState<string>("ALL");
  const [recJobFilter, setRecJobFilter] = useState<string>("ALL");
  const [candName, setCandName] = useState("");
  const [candEmail, setCandEmail] = useState("");
  const [candPhone, setCandPhone] = useState("");
  const [candJobId, setCandJobId] = useState("");
  const [candNotes, setCandNotes] = useState("");

  // Formulaire Nouvel Employé
  const [empName, setEmpName] = useState("");
  const [empWorkEmail, setEmpWorkEmail] = useState("");
  const [empWorkPhone, setEmpWorkPhone] = useState("");
  const [empDeptId, setEmpDeptId] = useState("");
  const [empPosId, setEmpPosId] = useState("");
  const [empManagerId, setEmpManagerId] = useState("");
  const [empContractType, setEmpContractType] = useState("Employee");

  // Formulaire Contrat, Paie, Approvers & Détails Employé
  const [payContractStart, setPayContractStart] = useState("");
  const [payWage, setPayWage] = useState("");
  const [payContractType, setPayContractType] = useState("Employee");
  const [payCategory, setPayCategory] = useState("Kenya: Employee");
  const [payFood, setPayFood] = useState("");
  const [payAirtime, setPayAirtime] = useState("");
  const [payMedical, setPayMedical] = useState("");
  const [empNationalId, setEmpNationalId] = useState("");
  const [empEmergencyContact, setEmpEmergencyContact] = useState("");
  const [empResumeText, setEmpResumeText] = useState("");
  const [empCertificationsText, setEmpCertificationsText] = useState("");
  const [empBadgesText, setEmpBadgesText] = useState("");
  const [empHrApprover, setEmpHrApprover] = useState("Esther");
  const [empExpenseApprover, setEmpExpenseApprover] = useState("Robert Mitchell");
  const [empTimeOffApprover, setEmpTimeOffApprover] = useState("Robert Mitchell");
  const [empReviewed, setEmpReviewed] = useState(false);

  // Fin de contrat / Archivage (Employee Termination)
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [departureReason, setDepartureReason] = useState("Resigned");
  const [contractEndDateInput, setContractEndDateInput] = useState("2026-05-01");
  const [privateEmailInput, setPrivateEmailInput] = useState("");
  const [archiveUserToo, setArchiveUserToo] = useState(true);

  // Création / Invitation utilisateur depuis fiche employé ("Create User")
  const [inviteRole, setInviteRole] = useState<DeptRole>("COMMERCIAL");
  const [inviteEmailInput, setInviteEmailInput] = useState("");

  // Sécurité & workflow d'accès
  const [authReady, setAuthReady] = useState(false);
  const [actorName, setActorName] = useState("RH");
  const [accessRequests, setAccessRequests] = useState<AccessRequestItem[]>([]);

  // Saisie d'une demande de congé (les employés n'ont pas d'accès ERP : le RH la reçoit et l'enregistre)
  const [leaveEmpId, setLeaveEmpId] = useState("");
  const [leaveType, setLeaveType] = useState("Paid Time Off");
  const [leaveStart, setLeaveStart] = useState("");
  const [leaveDays, setLeaveDays] = useState("1");

  const [feedback, setFeedback] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const canManageHr = currentRole === "OWNER_DG" || currentRole === "HR";

  const selectedEmployee =
    employees.find((e) => e.id === selectedEmployeeId) || employees[0] || null;

  const isDG = currentRole === "OWNER_DG";
  const canAccessHr = isDG || currentRole === "HR";

  // Compte ERP lié à une fiche employé (par email pro)
  const getLinkedMember = (emp: EmployeeItem | null) => {
    if (!emp) return undefined;
    const mail = (emp.workEmail || emp.user?.email || "").trim().toLowerCase();
    if (!mail) return undefined;
    return members.find((m) => m.email.toLowerCase() === mail);
  };

  // Le RH ne peut jamais modifier / archiver la fiche ou le compte du DG
  const isProtectedEmployee = (emp: EmployeeItem | null) =>
    !isDG && getLinkedMember(emp)?.role === "OWNER_DG";

  const selectedLinkedMember = getLinkedMember(selectedEmployee);
  const selectedProtected = isProtectedEmployee(selectedEmployee);
  const canEditSelected = canManageHr && !selectedProtected;

  const persistAccessRequests = (next: AccessRequestItem[]) => {
    setAccessRequests(next);
    try {
      localStorage.setItem(`nexa_access_requests_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    if (!selectedEmployee) return;
    setPayContractStart(
      selectedEmployee.contractStartDate
        ? String(selectedEmployee.contractStartDate).slice(0, 10)
        : ""
    );
    setPayWage(
      selectedEmployee.baseSalary !== null && selectedEmployee.baseSalary !== undefined
        ? String(selectedEmployee.baseSalary)
        : ""
    );
    setPayContractType(selectedEmployee.contractType || "Employee");
    setPayCategory(selectedEmployee.payCategory || "Kenya: Employee");
    setPayFood(
      selectedEmployee.foodAllowance !== null &&
        selectedEmployee.foodAllowance !== undefined
        ? String(selectedEmployee.foodAllowance)
        : ""
    );
    setPayAirtime(
      selectedEmployee.airtimeAllowance !== null &&
        selectedEmployee.airtimeAllowance !== undefined
        ? String(selectedEmployee.airtimeAllowance)
        : ""
    );
    setPayMedical(
      selectedEmployee.medicalInsurance !== null &&
        selectedEmployee.medicalInsurance !== undefined
        ? String(selectedEmployee.medicalInsurance)
        : ""
    );
    setEmpNationalId(selectedEmployee.nationalId || "");
    setEmpEmergencyContact(selectedEmployee.emergencyContact || "");
    setEmpResumeText(selectedEmployee.resumeSummary || "");
    setEmpCertificationsText(selectedEmployee.certificationsList || "");
    setEmpBadgesText(selectedEmployee.badgesList || "");
    setEmpHrApprover(selectedEmployee.hrApproverName || "Esther");
    setEmpExpenseApprover(
      selectedEmployee.expenseApproverName || "Robert Mitchell"
    );
    setEmpTimeOffApprover(
      selectedEmployee.timeOffApproverName || "Robert Mitchell"
    );
    setEmpReviewed(Boolean(selectedEmployee.reviewed));
    setInviteEmailInput(selectedEmployee.workEmail || "");
    setPrivateEmailInput(
      selectedEmployee.privateEmail || selectedEmployee.workEmail || ""
    );
    setDepartureReason(selectedEmployee.departureReason || "Resigned");
    setContractEndDateInput(
      selectedEmployee.contractEndDate
        ? String(selectedEmployee.contractEndDate).slice(0, 10)
        : "2026-05-01"
    );
  }, [selectedEmployee]);

  useEffect(() => {
    if (employees.length > 0 && !allocEmployeeName) {
      setAllocEmployeeName(employees[0].name);
    }
  }, [employees, allocEmployeeName]);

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

  const loadHrData = useCallback(async (targetOrgId: string) => {
    if (!targetOrgId || targetOrgId === "org-default") return;
    try {
      const [deptRes, posRes, empRes, recRes] = await Promise.all([
        fetch(`/api/hr/departments?organizationId=${encodeURIComponent(targetOrgId)}`),
        fetch(`/api/hr/job-positions?organizationId=${encodeURIComponent(targetOrgId)}`),
        fetch(`/api/hr/employees?organizationId=${encodeURIComponent(targetOrgId)}`),
        fetch(`/api/hr/recruitment?organizationId=${encodeURIComponent(targetOrgId)}`),
      ]);

      if (deptRes.ok) {
        const d = await deptRes.json();
        setDepartments(d.departments || []);
      }
      if (posRes.ok) {
        const p = await posRes.json();
        const jobs: JobPositionItem[] = p.jobPositions || [];
        setJobPositions(jobs);
        if (jobs.length > 0) {
          setCandJobId((prev) => prev || jobs[0].id);
        }
      }
     if (empRes.ok) {
  const e = await empRes.json();
  const list: EmployeeItem[] = e.employees || [];
  setEmployees(list);
  setSelectedEmployeeId((prev) => prev || list[0]?.id || null);
} else if (targetOrgId === "org-default") {
  setEmployees(DEFAULT_EMPLOYEES_FALLBACK);
}
      if (recRes.ok) {
        const r = await recRes.json();
        setApplications((prev) => {
          const apiApps: JobApplicationItem[] = r.applications || [];
          return apiApps.map((a) => {
            const existing = prev.find((p) => p.id === a.id);
            return {
              ...a,
              activities: existing?.activities || [],
              messages: existing?.messages || [],
              resumeName: existing?.resumeName || null,
              refuseReason: existing?.refuseReason || null,
              refuseEmailSent: existing?.refuseEmailSent || false,
              contractSigned: existing?.contractSigned || a.stage === "HIRED",
            };
          });
        });
      }
    } catch {
      // Garde l'état courant si l'API n'est pas joignable
    }
  }, []);

  const loadPayrollData = useCallback(async (targetOrgId: string) => {
    if (!targetOrgId || targetOrgId === "org-default") return;
    try {
      const res = await fetch(
        `/api/hr/payroll?organizationId=${encodeURIComponent(targetOrgId)}`
      );
      if (!res.ok) return;
      const data = await res.json();

      if (Array.isArray(data.payRuns)) {
        setPayRuns(data.payRuns);
        if (data.payRuns.length > 0) {
          setActivePayRunId((prev) => prev || data.payRuns[0].id);
        }
      }
      if (Array.isArray(data.payslips)) {
        setDetailedPayslips(data.payslips);
      }
      if (Array.isArray(data.leaveRequests) && data.leaveRequests.length > 0) {
        setLeaveRequests(data.leaveRequests);
      }
    } catch {
      // Garde l'état courant
    }
  }, []);

  useEffect(() => {
    let currentOrgId = "org-default";

    try {
      const rawUser = localStorage.getItem("nexa_user");
      const parsed = rawUser ? JSON.parse(rawUser) : null;
      const activeOrg = parsed?.organizations?.[0];

      currentOrgId = activeOrg?.id || "org-default";
      const currentOrgName = activeOrg?.name || "Nexa Organization";
      const formattedAddress = [activeOrg?.address, activeOrg?.city]
        .filter(Boolean)
        .join(", ");
      const resolvedRole = normalizeDeptRole(parsed?.role || activeOrg?.role);

      setOrgId(currentOrgId);
      setOrgName(currentOrgName);
      setOrgAddress(formattedAddress);
      setCurrentRole(resolvedRole);
      setActorName(parsed?.name || parsed?.email || "RH");

      const savedRequests = localStorage.getItem(
        `nexa_access_requests_${currentOrgId}`
      );
      if (savedRequests) {
        setAccessRequests(JSON.parse(savedRequests));
      }

      const saved = localStorage.getItem(`nexa_team_${currentOrgId}`);
      if (saved) {
        const parsedMembers = JSON.parse(saved) as TeamMemberWithCreds[];
        setMembers(
          parsedMembers.map((m) => ({
            ...m,
            role: normalizeDeptRole(m.role),
          }))
        );
      }

      const savedStages = localStorage.getItem(`nexa_rec_stages_${currentOrgId}`);
      if (savedStages) {
        setStages(JSON.parse(savedStages));
      }

      const savedReasons = localStorage.getItem(`nexa_refuse_reasons_${currentOrgId}`);
      if (savedReasons) {
        setRefuseReasons(JSON.parse(savedReasons));
      }

      const savedHolidays = localStorage.getItem(`nexa_holidays_${currentOrgId}`);
      if (savedHolidays) {
        setPublicHolidays(JSON.parse(savedHolidays));
      }

      const savedTypes = localStorage.getItem(`nexa_timeoff_types_${currentOrgId}`);
      if (savedTypes) {
        setTimeOffTypes(JSON.parse(savedTypes));
      }

      const savedAllocs = localStorage.getItem(`nexa_timeoff_allocs_${currentOrgId}`);
      if (savedAllocs) {
        setAllocations(JSON.parse(savedAllocs));
      }

      const savedLeaves = localStorage.getItem(`nexa_leave_requests_${currentOrgId}`);
      if (savedLeaves) {
        setLeaveRequests(JSON.parse(savedLeaves));
      }
    } catch {
      setMembers([]);
    }
    setAuthReady(true);

    if (currentOrgId !== "org-default") {
      fetch(`/api/team?organizationId=${encodeURIComponent(currentOrgId)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (Array.isArray(data?.members) && data.members.length > 0) {
            const normalized = data.members.map((m: TeamMemberWithCreds) => ({
              ...m,
              role: normalizeDeptRole(m.role),
            }));
            setMembers(normalized);
            syncLocalMembers(currentOrgId, normalized);
          }
        })
        .catch(() => {});

      loadHrData(currentOrgId);
      loadPayrollData(currentOrgId);
    }
  }, [syncLocalMembers, loadHrData, loadPayrollData]);

  // --- Payslip State sur les congés (Time Off -> Payroll) ---
  const handleChangeLeavePayslipState = async (
    leaveId: string,
    nextState: PayslipLeaveState
  ) => {
    const next = leaveRequests.map((lr) =>
      lr.id === leaveId ? { ...lr, payslipState: nextState } : lr
    );
    setLeaveRequests(next);
    try {
      localStorage.setItem(`nexa_leave_requests_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }

    if (orgId !== "org-default") {
      await fetch("/api/hr/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_LEAVE_STATE",
          organizationId: orgId,
          leaveId,
          payslipState: nextState,
        }),
      }).catch(() => {});
    }

    setFeedback(
      `Payslip State mis à jour : ${
        nextState === "COMPUTED_CURRENT"
          ? "Computed in current payslip"
          : nextState === "DEFER_NEXT"
          ? "To defer to next payslip"
          : "To compute in next payslip"
      }.`
    );
  };

  // --- Time Off : le RH valide ou refuse les demandes ---
  const handleUpdateLeaveStatus = async (
    leaveId: string,
    status: "APPROVED" | "REFUSED"
  ) => {
    if (!canManageHr) return;
    const next = leaveRequests.map((lr) =>
      lr.id === leaveId ? { ...lr, status } : lr
    );
    setLeaveRequests(next);
    try {
      localStorage.setItem(`nexa_leave_requests_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
    if (orgId !== "org-default") {
      await fetch("/api/hr/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "UPDATE_LEAVE_STATUS",
          organizationId: orgId,
          leaveId,
          status,
        }),
      }).catch(() => {});
    }
    setErrorMsg("");
    setFeedback(
      status === "APPROVED"
        ? "Demande de congé validée."
        : "Demande de congé refusée."
    );
  };

  const handleCreateLeaveRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageHr) return;
    const emp = employees.find((x) => x.id === leaveEmpId) || employees[0];
    if (!emp || !leaveStart) {
      setErrorMsg("Choisissez un employé et une date de début.");
      return;
    }
    const days = Math.max(0.5, Number(leaveDays) || 1);
    const start = new Date(leaveStart);
    const end = new Date(start);
    end.setDate(end.getDate() + Math.max(0, Math.ceil(days) - 1));
    const fmt = (d: Date) =>
      `${String(d.getDate()).padStart(2, "0")}/${String(
        d.getMonth() + 1
      ).padStart(2, "0")}/${d.getFullYear()}`;

    const item: LeaveRequestItem = {
      id: `lr-${Date.now()}`,
      employeeId: emp.id,
      employeeName: emp.name,
      departmentName: emp.department?.name || "General",
      timeOffType: leaveType,
      startDate: fmt(start),
      endDate: fmt(end),
      days,
      status: "TO_APPROVE",
      payslipState: "TO_COMPUTE_NEXT",
    };
    const next = [item, ...leaveRequests];
    setLeaveRequests(next);
    try {
      localStorage.setItem(`nexa_leave_requests_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
    setErrorMsg("");
    setLeaveStart("");
    setLeaveDays("1");
    setFeedback(`Demande de congé enregistrée pour ${emp.name} (à valider).`);
  };

  // --- Pay Runs & Payslip Form View ---
  const handleGeneratePayRunBatch = async () => {
    if (!canManageHr) return;
    const activeEmployees = employees.filter((e) => e.active !== false);
    if (activeEmployees.length === 0) return;

    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    try {
      if (orgId !== "org-default") {
        const res = await fetch("/api/hr/payroll", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "GENERATE_PAY_RUN",
            organizationId: orgId,
            periodLabel: payrollPeriod,
            structureName: payrollStructureName,
            periodStart: "2026-01-01",
            periodEnd: "2026-01-31",
            employees: activeEmployees,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erreur génération Pay Run.");

        setPayRuns((prev) => [data.payRun, ...prev]);
        setActivePayRunId(data.payRun.id);
        setDetailedPayslips((prev) => [...(data.payslips || []), ...prev]);
        setSelectedPayslipForm(null);
        setFeedback(
          `Pay Run « ${data.payRun.name} » généré en base (${
            (data.payslips || []).length
          } bulletins en statut Draft).`
        );
        return;
      }

      const batchId = `batch-${Date.now()}`;
      const newBatch: PayRunBatch = {
        id: batchId,
        name: `${payrollPeriod} - ${payrollStructureName}`,
        periodStart: "2026-01-01",
        periodEnd: "2026-01-31",
        status: "READY",
      };

      const batchSlips = activeEmployees.map((emp, index) => ({
        ...computeKenyaPayslip({
          employee: emp,
          periodLabel: payrollPeriod,
          structureName: payrollStructureName,
          payRunId: batchId,
          leaveRequests,
        }),
        id: `ps-${emp.id}-${Date.now()}-${index}`,
      }));

      setPayRuns((prev) => [newBatch, ...prev]);
      setActivePayRunId(batchId);
      setDetailedPayslips((prev) => [...batchSlips, ...prev]);
      setSelectedPayslipForm(null);
      setFeedback(
        `Pay Run « ${newBatch.name} » généré (${batchSlips.length} bulletins en statut Draft).`
      );
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur génération Pay Run.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmPayRun = async (batchId: string) => {
    const batch = payRuns.find((b) => b.id === batchId);
    if (!canManageHr || !batch || batch.status !== "READY") {
      setErrorMsg("Seul un lot en statut Ready (Draft) peut être confirmé.");
      return;
    }
    setErrorMsg("");
    setPayRuns((prev) =>
      prev.map((b) => (b.id === batchId ? { ...b, status: "DONE" } : b))
    );
    setDetailedPayslips((prev) =>
      prev.map((s) =>
        s.payRunId === batchId
          ? { ...s, status: "DONE", paymentStatus: "DONE" }
          : s
      )
    );
    setSelectedPayslipForm((prev) =>
      prev && prev.payRunId === batchId
        ? { ...prev, status: "DONE", paymentStatus: "DONE" }
        : prev
    );

    if (orgId !== "org-default") {
      await fetch("/api/hr/payroll", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payRunId: batchId, action: "CONFIRM" }),
      }).catch(() => {});
    }
    setFeedback("Pay Run confirmé : les bulletins sont passés à Done / Validated.");
  };

  const handleMarkPayRunPaid = async (batchId: string) => {
    const batch = payRuns.find((b) => b.id === batchId);
    if (!canManageHr || !batch || batch.status !== "DONE") {
      setErrorMsg("Le lot doit d’abord être confirmé avant d’être marqué Paid.");
      return;
    }
    setErrorMsg("");
    setPayRuns((prev) =>
      prev.map((b) => (b.id === batchId ? { ...b, status: "PAID" } : b))
    );
    setDetailedPayslips((prev) =>
      prev.map((s) =>
        s.payRunId === batchId
          ? { ...s, status: "DONE", paymentStatus: "PAID" }
          : s
      )
    );
    setSelectedPayslipForm((prev) =>
      prev && prev.payRunId === batchId
        ? { ...prev, status: "DONE", paymentStatus: "PAID" }
        : prev
    );

    if (orgId !== "org-default") {
      await fetch("/api/hr/payroll", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payRunId: batchId, action: "MARK_PAID" }),
      }).catch(() => {});
    }
    setFeedback("Pay Run marqué comme Paid (Payment Report disponible).");
  };

  const handleAddSalaryInputLine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayslipForm || !newInputDesc.trim()) return;
    const amt = Number(newInputAmount) || 0;
    const desc = newInputDesc.trim();
    const code = newInputCode.trim() || "INPUT";

    if (orgId !== "org-default") {
      const res = await fetch("/api/hr/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ADD_SALARY_INPUT",
          organizationId: orgId,
          payslipId: selectedPayslipForm.id,
          code,
          description: desc,
          amount: amt,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        const updatedSlip: DetailedPayslipItem = data.payslip;
        setSelectedPayslipForm(updatedSlip);
        setDetailedPayslips((prev) =>
          prev.map((s) => (s.id === updatedSlip.id ? updatedSlip : s))
        );
        setNewInputDesc("");
        setNewInputAmount("");
        setFeedback(`Ligne « ${desc} » ajoutée à Salary Inputs.`);
        return;
      }
    }

    const newLine: SalaryInputLine = {
      id: `inp-${Date.now()}`,
      description: desc,
      code,
      amount: amt,
    };
    const updatedGross = Number(
      (selectedPayslipForm.grossSalary + amt).toFixed(2)
    );
    const updatedNet = Number(
      Math.max(0, selectedPayslipForm.netSalary + amt).toFixed(2)
    );
    const updatedEmployerCost = Number(
      (selectedPayslipForm.employerCost + amt).toFixed(2)
    );

    const updatedSlip: DetailedPayslipItem = {
      ...selectedPayslipForm,
      salaryInputs: [...selectedPayslipForm.salaryInputs, newLine],
      grossSalary: updatedGross,
      netSalary: updatedNet,
      employerCost: updatedEmployerCost,
    };

    setSelectedPayslipForm(updatedSlip);
    setDetailedPayslips((prev) =>
      prev.map((s) => (s.id === updatedSlip.id ? updatedSlip : s))
    );
    setNewInputDesc("");
    setNewInputAmount("");
    setFeedback(`Ligne « ${newLine.description} » ajoutée à Salary Inputs.`);
  };

  // --- Fin de contrat / Archivage Employé (Employee Termination) ---
  const handleArchiveEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee || !canEditSelected) return;
    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    try {
      if (orgId !== "org-default") {
        const res = await fetch("/api/hr/payroll", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "TERMINATE_EMPLOYEE",
            organizationId: orgId,
            employeeId: selectedEmployee.id,
            departureReason,
            contractEndDate: contractEndDateInput,
            privateEmail: privateEmailInput,
          }),
        });
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          throw new Error(d.error || "Erreur archivage employé.");
        }
      }

      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === selectedEmployee.id
            ? {
                ...emp,
                active: false,
                departureReason,
                contractEndDate: contractEndDateInput,
                privateEmail: privateEmailInput || emp.workEmail,
              }
            : emp
        )
      );

      if (archiveUserToo && selectedEmployee.workEmail) {
        const filteredMembers = members.filter(
          (m) =>
            m.email.toLowerCase() !==
            String(selectedEmployee.workEmail).toLowerCase()
        );
        setMembers(filteredMembers);
        syncLocalMembers(orgId, filteredMembers);
      }

      setShowArchiveModal(false);
      setFeedback(
        `Employé ${selectedEmployee.name} archivé (${departureReason}, fin de contrat : ${contractEndDateInput}).`
      );
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur archivage.");
    } finally {
      setSubmitting(false);
    }
  };

  // --- Time Off : Public Holidays ---
  const handleAddHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageHr || !holidayName.trim()) return;
    const item: PublicHolidayItem = {
      id: `hol-${Date.now()}`,
      name: holidayName.trim(),
      startDate: holidayStart.trim() || "25-12-2026 00:00:00",
      endDate: holidayEnd.trim() || "25-12-2026 23:59:59",
    };
    const next = [...publicHolidays, item];
    setPublicHolidays(next);
    try {
      localStorage.setItem(`nexa_holidays_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
    setHolidayName("");
    setFeedback(`Jour férié « ${item.name} » ajouté (${item.startDate}).`);
  };

  const handleRemoveHoliday = (id: string) => {
    if (!canManageHr) return;
    const next = publicHolidays.filter((h) => h.id !== id);
    setPublicHolidays(next);
    try {
      localStorage.setItem(`nexa_holidays_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  // --- Time Off : Time Off Types ---
  const handleAddTimeOffType = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageHr || !newTypeName.trim()) return;
    const item: TimeOffTypeItem = {
      id: `tot-${Date.now()}`,
      name: newTypeName.trim(),
      takeIn: newTypeTakeIn,
      notifiedOfficer: newTypeOfficer.trim() || "Robert",
      approvalMode: newTypeApproval,
    };
    const next = [...timeOffTypes, item];
    setTimeOffTypes(next);
    try {
      localStorage.setItem(`nexa_timeoff_types_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
    setNewTypeName("");
    setFeedback(
      `Type de congé « ${item.name} » configuré (${item.takeIn} • Approver: ${item.notifiedOfficer}).`
    );
  };

  const handleUpdateTimeOffTypeOfficer = (id: string, officer: string) => {
    if (!canManageHr) return;
    const next = timeOffTypes.map((t) =>
      t.id === id ? { ...t, notifiedOfficer: officer } : t
    );
    setTimeOffTypes(next);
    try {
      localStorage.setItem(`nexa_timeoff_types_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  // --- Time Off : Allocate Leave Days ---
  const handleCreateAllocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageHr || !allocEmployeeName.trim()) return;
    const item: TimeOffAllocationItem = {
      id: `alloc-${Date.now()}`,
      employeeName: allocEmployeeName.trim(),
      timeOffTypeName: allocTypeName,
      days: Math.max(0.5, Number(allocDays) || 1),
      status: "TO_APPROVE",
      reason: allocReason.trim() || undefined,
    };
    const next = [item, ...allocations];
    setAllocations(next);
    try {
      localStorage.setItem(`nexa_timeoff_allocs_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
    setFeedback(
      `Allocation de ${item.days} jour(s) (${item.timeOffTypeName}) créée pour ${item.employeeName}.`
    );
  };

  const handleUpdateAllocationStatus = (
    id: string,
    status: "VALIDATED" | "TO_APPROVE" | "REFUSED"
  ) => {
    if (!canManageHr) return;
    const next = allocations.map((a) => (a.id === id ? { ...a, status } : a));
    setAllocations(next);
    try {
      localStorage.setItem(`nexa_timeoff_allocs_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  // --- Sign App : créer un template de contrat & signer ---
  const handleCreateSignTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageHr || !signDocName.trim()) return;
    const item: SignTemplateItem = {
      id: `sign-${Date.now()}`,
      name: signDocName.trim(),
      pdfFileName: signPdfFile.trim() || "Contract.pdf",
      hrSignerRole: signHrRole.trim() || "HR Manager",
      employeeSignerRole: signEmpRole.trim() || "Employee",
      hrSigned: signAddHrField,
      employeeSigned: false,
    };
    setSignTemplates((prev) => [item, ...prev]);
    setFeedback(
      `Modèle de signature « ${item.name} » (${item.pdfFileName}) enregistré avec zones ${
        signAddHrField ? `[${item.hrSignerRole}]` : ""
      } ${signAddEmpField ? `[${item.employeeSignerRole}]` : ""}.`
    );
  };

  const handleToggleSignParty = (id: string, party: "hr" | "employee") => {
    if (!canManageHr) return;
    setSignTemplates((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextHr = party === "hr" ? !t.hrSigned : t.hrSigned;
        const nextEmp = party === "employee" ? !t.employeeSigned : t.employeeSigned;
        return { ...t, hrSigned: nextHr, employeeSigned: nextEmp };
      })
    );
  };

  // --- Créer un Employee directement depuis une candidature ("Create Employee") ---
  const handleCreateEmployeeFromApplication = async (app: JobApplicationItem) => {
    if (!canManageHr) return;
    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    try {
      const targetJob = jobPositions.find((j) => j.id === app.jobPositionId);
      const res = await fetch("/api/hr/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgId,
          actorRole: currentRole,
          name: app.candidateName,
          workEmail: app.email || null,
          workPhone: app.phone || null,
          departmentId: targetJob?.departmentId || null,
          jobPositionId: app.jobPositionId || null,
          jobTitle: targetJob?.title || null,
          contractType: "Employee",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur création employé.");

      await fetch("/api/hr/recruitment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: app.id,
          actorRole: currentRole,
          stage: "HIRED",
          createEmployee: false,
        }),
      }).catch(() => {});

      await loadHrData(orgId);
      if (data.employee?.id) {
        setSelectedEmployeeId(data.employee.id);
      }
      setActiveTab("employees");
      setFeedback(
        `Employé « ${app.candidateName} » créé depuis la candidature (HIRED), fiche ouverte dans Employés (sans accès ERP).`
      );
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Refuse Reasons : créer & sauvegarder ---
  const handleCreateRefuseReason = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageHr || !newReasonName.trim()) return;
    const item: RefuseReasonItem = {
      id: `rr-${Date.now()}`,
      name: newReasonName.trim(),
      emailTemplate: newReasonTemplate.trim() || "Not interested anymore",
    };
    const next = [...refuseReasons, item];
    setRefuseReasons(next);
    setSelectedRefuseReasonName(item.name);
    try {
      localStorage.setItem(`nexa_refuse_reasons_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
    setNewReasonName("");
    setNewReasonTemplate("");
    setFeedback(`Motif de refus « ${item.name} » enregistré.`);
  };

  const openRefuseModal = (app: JobApplicationItem) => {
    setRefusingAppId(app.id);
    const preferred =
      refuseReasons.find((r) => r.name.includes("not interested"))?.name ||
      refuseReasons[0]?.name ||
      "Refused by applicant: not interested anymore";
    setSelectedRefuseReasonName(preferred);
    setSendRefuseEmail(true);
  };

  const handleConfirmRefuse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refusingAppId || !canManageHr) return;
    const targetApp = applications.find((a) => a.id === refusingAppId);
    if (!targetApp) return;

    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    try {
      await fetch("/api/hr/recruitment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: refusingAppId,
          actorRole: currentRole,
          stage: "REFUSED",
          createEmployee: false,
        }),
      }).catch(() => {});

      const matchedReason = refuseReasons.find(
        (r) => r.name === selectedRefuseReasonName
      );
      const msg: ChatterMessage = {
        id: `msg-${Date.now()}`,
        to: targetApp.email || targetApp.candidateName,
        body: sendRefuseEmail
          ? `Refusal logged (${selectedRefuseReasonName}). Email sent with template « ${
              matchedReason?.emailTemplate || "Standard update"
            } ».`
          : `Refusal logged (${selectedRefuseReasonName}) without sending email.`,
        sentAt: new Date().toLocaleString("fr-FR"),
      };

      setApplications((prev) =>
        prev.map((a) =>
          a.id === refusingAppId
            ? {
                ...a,
                stage: "REFUSED",
                refuseReason: selectedRefuseReasonName,
                refuseEmailSent: sendRefuseEmail,
                messages: [...(a.messages || []), msg],
              }
            : a
        )
      );

      setFeedback(
        `Candidature de ${targetApp.candidateName} déplacée vers Refused (${selectedRefuseReasonName}).`
      );
      setRefusingAppId(null);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Chatter / Job Offer ---
  const openChatterModal = (app: JobApplicationItem) => {
    setChatterAppId(app.id);
    const roleTitle = app.jobPosition?.title || "Position";
    setChatterMessageBody(
      `Dear ${app.candidateName}, we are pleased to share the formal job offer for ${roleTitle}. Please review the attached document.`
    );
    setChatterAttachmentName(
      `${roleTitle.replace(/[^a-zA-Z0-9]+/g, "_")}_Job_Offer.pdf`
    );
    setMoveToContractProposal(true);
  };

  const handleSendChatterMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatterAppId || !chatterMessageBody.trim()) return;
    const targetApp = applications.find((a) => a.id === chatterAppId);
    if (!targetApp) return;

    const msg: ChatterMessage = {
      id: `msg-${Date.now()}`,
      to: targetApp.email || targetApp.candidateName,
      body: chatterMessageBody.trim(),
      attachmentName: chatterAttachmentName.trim() || undefined,
      sentAt: new Date().toLocaleString("fr-FR"),
    };

    const nextStage = moveToContractProposal ? "CONTRACT_PROPOSAL" : targetApp.stage;

    if (moveToContractProposal && canManageHr) {
      await fetch("/api/hr/recruitment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: chatterAppId,
          actorRole: currentRole,
          stage: "CONTRACT_PROPOSAL",
          createEmployee: false,
        }),
      }).catch(() => {});
    }

    setApplications((prev) =>
      prev.map((a) =>
        a.id === chatterAppId
          ? {
              ...a,
              stage: nextStage,
              messages: [...(a.messages || []), msg],
            }
          : a
      )
    );

    setFeedback(
      `Message & offre envoyés à ${targetApp.candidateName}${
        moveToContractProposal ? " (étape Contract Proposal)" : ""
      }.`
    );
    setChatterAppId(null);
  };

  // --- Candidature depuis Job Page ---
  const handleSubmitJobPageApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobPageModalJob || !applyCandidateName.trim()) return;
    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    try {
      const res = await fetch("/api/hr/recruitment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgId,
          actorRole: currentRole,
          jobPositionId: jobPageModalJob.id,
          candidateName: applyCandidateName.trim(),
          email: applyCandidateEmail.trim() || null,
          phone: applyCandidatePhone.trim() || null,
          notes:
            `[Applied via Job Page • CV: ${applyResumeFileName || "Resume.pdf"}] ${
              applyCoverNote.trim() || ""
            }`.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur soumission candidature.");

      await loadHrData(orgId);
      setApplications((prev) =>
        prev.map((a) =>
          a.id === data.application?.id
            ? { ...a, resumeName: applyResumeFileName || "Resume.pdf" }
            : a
        )
      );
      setFeedback(
        `Candidature de ${applyCandidateName.trim()} enregistrée pour ${
          jobPageModalJob.title
        } (CV: ${applyResumeFileName}).`
      );
      setApplyCandidateName("");
      setApplyCandidateEmail("");
      setApplyCandidatePhone("");
      setApplyCoverNote("");
      setJobPageModalJob(null);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Simulation Email Alias ---
  const handleSimulateAliasEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManageHr || !aliasSenderName.trim()) return;

    const matchingJob =
      jobPositions.find(
        (j) =>
          j.applicationEmail &&
          aliasBody.toLowerCase().includes(j.applicationEmail.toLowerCase())
      ) ||
      jobPositions.find((j) =>
        aliasSubject.toLowerCase().includes(j.title.toLowerCase())
      ) ||
      jobPositions[0];

    if (!matchingJob) {
      setErrorMsg("Créez d'abord un poste de recrutement pour recevoir l'email.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    try {
      const res = await fetch("/api/hr/recruitment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgId,
          actorRole: currentRole,
          jobPositionId: matchingJob.id,
          candidateName: aliasSenderName.trim(),
          email: aliasSenderEmail.trim() || null,
          notes: `[Email Alias: ${
            matchingJob.applicationEmail ||
            buildDefaultApplicationEmail(matchingJob.title, orgName)
          }] ${aliasSubject}: ${aliasBody}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur réception email.");

      await loadHrData(orgId);
      setApplications((prev) =>
        prev.map((a) =>
          a.id === data.application?.id
            ? { ...a, resumeName: aliasAttachment || "Resume.pdf" }
            : a
        )
      );
      setFeedback(
        `Email reçu sur l'alias de « ${matchingJob.title} » : candidature créée pour ${aliasSenderName.trim()} avec pièce jointe ${aliasAttachment}.`
      );
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Activité / Meeting ---
  const openMeetingModal = (app: JobApplicationItem) => {
    setMeetingAppId(app.id);
    setMeetingTitle(`Interview — ${app.candidateName}`);
    setMeetingDateTime("2026-12-10T10:00");
    setMeetingAttendees(
      `${app.email || app.candidateName}, ${members[0]?.email || "hr@company.com"}`
    );
    setMeetingUrl("https://meet.google.com/new");
    setMoveToFirstInterview(true);
  };

  const handleScheduleMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetingAppId || !meetingTitle.trim()) return;
    const targetApp = applications.find((a) => a.id === meetingAppId);
    if (!targetApp) return;

    const activity: InterviewActivity = {
      id: `act-${Date.now()}`,
      title: meetingTitle.trim(),
      dateTime: meetingDateTime,
      attendees: meetingAttendees.trim(),
      meetingUrl: meetingUrl.trim() || undefined,
    };

    const nextStage = moveToFirstInterview ? "FIRST_INTERVIEW" : targetApp.stage;

    if (moveToFirstInterview && canManageHr) {
      await fetch("/api/hr/recruitment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: meetingAppId,
          actorRole: currentRole,
          stage: "FIRST_INTERVIEW",
          createEmployee: false,
        }),
      }).catch(() => {});
    }

    setApplications((prev) =>
      prev.map((a) =>
        a.id === meetingAppId
          ? {
              ...a,
              stage: nextStage,
              activities: [...(a.activities || []), activity],
            }
          : a
      )
    );

    setFeedback(
      `Réunion « ${activity.title} » planifiée${
        moveToFirstInterview ? " et candidature déplacée vers First interview" : ""
      }.`
    );
    setMeetingAppId(null);
  };

  // --- Étapes Kanban ---
  const handleAddStage = (stageLabel: string) => {
    const clean = stageLabel.trim();
    if (!clean) return;
    const keyBase = clean
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
    const key = keyBase || `STAGE_${Date.now()}`;
    if (stages.some((s) => s.key === key)) {
      setErrorMsg("Cette étape existe déjà.");
      return;
    }
    const next = [...stages, { key, label: clean }];
    setStages(next);
    try {
      localStorage.setItem(`nexa_rec_stages_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
    setFeedback(`Étape « ${clean} » ajoutée au pipeline de recrutement.`);
  };

  const handleRenameStage = (stageKey: string, nextLabel: string) => {
    const clean = nextLabel.trim();
    if (!clean) return;
    const next = stages.map((s) =>
      s.key === stageKey ? { ...s, label: clean } : s
    );
    setStages(next);
    try {
      localStorage.setItem(`nexa_rec_stages_${orgId}`, JSON.stringify(next));
    } catch {
      // Ignore
    }
    setFeedback(`Étape renommée en « ${clean} ».`);
  };

  // --- Créer un utilisateur ERP ---
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setFeedback("");

    if (!isDG) {
      setErrorMsg("Seul le Directeur Général peut créer un compte ERP directement.");
      return;
    }

    if (!name.trim() || !email.trim()) {
      setErrorMsg("Veuillez renseigner le nom et l'adresse e-mail.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgId,
          organizationName: orgName,
          actorRole: currentRole,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim() || undefined,
          password,
          role,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Impossible de créer cet utilisateur.");
      }

      const createdMember: TeamMemberWithCreds = {
        ...data.member,
        role: normalizeDeptRole(data.member.role),
        tempPassword: password,
      };

      const updated = [
        createdMember,
        ...members.filter((m) => m.email !== createdMember.email),
      ];
      setMembers(updated);
      syncLocalMembers(orgId, updated);

      setName("");
      setEmail("");
      setPhone("");
      setPassword(generateTempPassword());
      setFeedback(
        `Compte créé pour ${createdMember.name} (${createdMember.email}).`
      );
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur lors de la création.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRoleChange = async (memberId: string, nextRole: DeptRole) => {
    setErrorMsg("");
    setFeedback("");

    const target = members.find((m) => m.id === memberId);
    if (!isDG) {
      setErrorMsg("Seul le Directeur Général peut modifier les rôles ERP.");
      return;
    }
    if (
      target?.role === "OWNER_DG" &&
      nextRole !== "OWNER_DG" &&
      members.filter((m) => m.role === "OWNER_DG").length <= 1
    ) {
      setErrorMsg("Impossible de retirer le rôle du dernier Directeur Général.");
      return;
    }

    const updated = members.map((m) =>
      m.id === memberId ? { ...m, role: nextRole } : m
    );
    setMembers(updated);
    syncLocalMembers(orgId, updated);

    try {
      const res = await fetch("/api/team", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgId,
          actorRole: currentRole,
          memberId,
          role: nextRole,
        }),
      });
      if (res.ok) {
        setFeedback("Rôle mis à jour avec succès.");
      }
    } catch {
      // Déjà mis à jour localement
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    setErrorMsg("");
    setFeedback("");

    const target = members.find((m) => m.id === memberId);
    if (!isDG) {
      setErrorMsg("Seul le Directeur Général peut retirer un accès ERP.");
      return;
    }
    if (
      target?.role === "OWNER_DG" &&
      members.filter((m) => m.role === "OWNER_DG").length <= 1
    ) {
      setErrorMsg("Impossible de supprimer le dernier Directeur Général.");
      return;
    }

    const updated = members.filter((m) => m.id !== memberId);
    setMembers(updated);
    syncLocalMembers(orgId, updated);

    try {
      await fetch(
        `/api/team?organizationId=${encodeURIComponent(
          orgId
        )}&memberId=${encodeURIComponent(
          memberId
        )}&actorRole=${encodeURIComponent(currentRole)}`,
        { method: "DELETE" }
      );
      setFeedback("Accès membre retiré.");
    } catch {
      // Déjà retiré localement
    }
  };

  // --- Créer un Département ---
  const handleCreateDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName.trim() || !canManageHr) return;
    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    try {
      const res = await fetch("/api/hr/departments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgId,
          actorRole: currentRole,
          name: deptName.trim(),
          parentId: deptParentId || null,
          description: deptDesc.trim() || null,
          managerId: deptManagerId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur création département.");

      setDeptName("");
      setDeptParentId("");
      setDeptDesc("");
      setDeptManagerId("");
      setFeedback(`Département « ${data.department.name} » créé.`);
      await loadHrData(orgId);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Créer un Poste ---
  const handleCreateJobPosition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!posTitle.trim() || !canManageHr) return;
    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    const selectedDept = departments.find((d) => d.id === posDeptId);
    const resolvedEmail =
      posAppEmail.trim() || buildDefaultApplicationEmail(posTitle, orgName);
    const resolvedSummary =
      posSummary.trim() ||
      posDesc.trim() ||
      generateJobSummaryDraft(posTitle, selectedDept?.name || "", orgName);

    try {
      const res = await fetch("/api/hr/job-positions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgId,
          actorRole: currentRole,
          title: posTitle.trim(),
          departmentId: posDeptId || null,
          applicationEmail: resolvedEmail,
          expectedHires: Math.max(1, Number(posExpectedHires) || 1),
          jobSummary: resolvedSummary,
          description: resolvedSummary,
          isPublished: posPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur création poste.");

      setPosTitle("");
      setPosDeptId("");
      setPosAppEmail("");
      setPosExpectedHires("1");
      setPosSummary("");
      setPosPublished(true);
      setPosDesc("");
      setFeedback(`Poste « ${data.jobPosition.title} » créé (${resolvedEmail}).`);
      await loadHrData(orgId);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const startEditingPosition = (job: JobPositionItem) => {
    setEditingPosId(job.id);
    setEditPosDeptId(job.departmentId || "");
    setEditPosAppEmail(
      job.applicationEmail || buildDefaultApplicationEmail(job.title, orgName)
    );
    setEditPosSummary(
      job.jobSummary ||
        job.description ||
        generateJobSummaryDraft(job.title, job.department?.name || "", orgName)
    );
    setEditPosExpectedHires(String(job.expectedHires || 1));
    setEditPosPublished(Boolean(job.isPublished));
  };

  const handleSaveJobPositionConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPosId || !canManageHr) return;
    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    try {
      const res = await fetch("/api/hr/job-positions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingPosId,
          actorRole: currentRole,
          departmentId: editPosDeptId || null,
          applicationEmail: editPosAppEmail.trim() || null,
          jobSummary: editPosSummary.trim() || null,
          description: editPosSummary.trim() || null,
          expectedHires: Math.max(1, Number(editPosExpectedHires) || 1),
          isPublished: editPosPublished,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur mise à jour poste.");

      setEditingPosId(null);
      setFeedback(`Configuration du poste « ${data.jobPosition.title} » enregistrée.`);
      await loadHrData(orgId);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Créer une Candidature ---
  const handleCreateApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!candName.trim() || !candJobId || !canManageHr) return;
    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    try {
      const res = await fetch("/api/hr/recruitment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgId,
          actorRole: currentRole,
          jobPositionId: candJobId,
          candidateName: candName.trim(),
          email: candEmail.trim() || null,
          phone: candPhone.trim() || null,
          notes: candNotes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur ajout candidature.");

      setCandName("");
      setCandEmail("");
      setCandPhone("");
      setCandNotes("");
      setFeedback(`Candidature de ${data.application.candidateName} ajoutée.`);
      await loadHrData(orgId);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Changer d'étape un candidat ---
  const handleStageChange = async (appId: string, nextStage: string) => {
    if (!canManageHr) return;
    setErrorMsg("");
    setFeedback("");

    const createEmployee = nextStage === "HIRED";

    try {
      const res = await fetch("/api/hr/recruitment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: appId,
          actorRole: currentRole,
          stage: nextStage,
          createEmployee,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur mise à jour étape.");

      setFeedback(
        createEmployee && data.employee
          ? `Candidat recruté (HIRED) : fiche employé créée pour ${data.employee.name} (sans accès ERP).`
          : "Étape de recrutement mise à jour."
      );
      await loadHrData(orgId);
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  // --- Créer un Employé ---
  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim() || !canManageHr) return;
    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    try {
      const res = await fetch("/api/hr/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: orgId,
          actorRole: currentRole,
          name: empName.trim(),
          workEmail: empWorkEmail.trim() || null,
          workPhone: empWorkPhone.trim() || null,
          departmentId: empDeptId || null,
          jobPositionId: empPosId || null,
          managerId: empManagerId || null,
          contractType: empContractType,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur création employé.");

      setEmpName("");
      setEmpWorkEmail("");
      setEmpWorkPhone("");
      setEmpDeptId("");
      setEmpPosId("");
      setEmpManagerId("");
      setSelectedEmployeeId(data.employee.id);
      setFeedback(`Employé « ${data.employee.name} » ajouté.`);
      await loadHrData(orgId);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Enregistrer Contrat, Paie & Détails Employé ---
  const handleSaveEmployeePayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee || !canEditSelected) return;
    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");

    const wageNum = payWage.trim() === "" ? null : Number(payWage);
    const foodNum = payFood.trim() === "" ? null : Number(payFood);
    const airtimeNum = payAirtime.trim() === "" ? null : Number(payAirtime);
    const medicalNum = payMedical.trim() === "" ? null : Number(payMedical);

    try {
      const res = await fetch("/api/hr/employees", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selectedEmployee.id,
          actorRole: currentRole,
          contractStartDate: payContractStart || null,
          baseSalary: wageNum,
          contractType: payContractType || "Employee",
          payCategory: payCategory || "Kenya: Employee",
          foodAllowance: foodNum,
          airtimeAllowance: airtimeNum,
          medicalInsurance: medicalNum,
          nationalId: empNationalId.trim() || null,
          emergencyContact: empEmergencyContact.trim() || null,
          resumeSummary: empResumeText.trim() || null,
          certificationsList: empCertificationsText.trim() || null,
          badgesList: empBadgesText.trim() || null,
          hrApproverName: empHrApprover.trim() || null,
          expenseApproverName: empExpenseApprover.trim() || null,
          timeOffApproverName: empTimeOffApprover.trim() || null,
          reviewed: empReviewed,
        }),
      });

      if (res.ok) {
        await loadHrData(orgId);
      } else {
        setEmployees((prev) =>
          prev.map((emp) =>
            emp.id === selectedEmployee.id
              ? {
                  ...emp,
                  contractStartDate: payContractStart || null,
                  baseSalary: wageNum,
                  contractType: payContractType || "Employee",
                  payCategory: payCategory || "Kenya: Employee",
                  foodAllowance: foodNum,
                  airtimeAllowance: airtimeNum,
                  medicalInsurance: medicalNum,
                  nationalId: empNationalId.trim() || null,
                  emergencyContact: empEmergencyContact.trim() || null,
                  resumeSummary: empResumeText.trim() || null,
                  certificationsList: empCertificationsText.trim() || null,
                  badgesList: empBadgesText.trim() || null,
                  hrApproverName: empHrApprover.trim() || null,
                  expenseApproverName: empExpenseApprover.trim() || null,
                  timeOffApproverName: empTimeOffApprover.trim() || null,
                  reviewed: empReviewed,
                }
              : emp
          )
        );
      }
      setFeedback(`Contrat et paie enregistrés pour ${selectedEmployee.name}.`);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Création effective d'un compte ERP (DG uniquement) ---
  const createErpAccount = async (params: {
    employee: EmployeeItem;
    email: string;
    role: DeptRole;
  }) => {
    const generatedPass = generateTempPassword();
    const res = await fetch("/api/team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organizationId: orgId,
        organizationName: orgName,
        actorRole: currentRole,
        name: params.employee.name,
        email: params.email,
        phone: params.employee.workPhone || undefined,
        password: generatedPass,
        role: params.role,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Erreur création compte utilisateur.");

    const createdMember: TeamMemberWithCreds = {
      ...data.member,
      role: normalizeDeptRole(data.member.role),
      tempPassword: generatedPass,
    };
    const updated = [
      createdMember,
      ...members.filter((m) => m.email !== createdMember.email),
    ];
    setMembers(updated);
    syncLocalMembers(orgId, updated);

    await fetch("/api/hr/employees", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: params.employee.id,
        actorRole: currentRole,
        workEmail: params.email,
        userId: data.member.userId || null,
      }),
    }).catch(() => {});

    await loadHrData(orgId);
    return createdMember;
  };

  // --- Fiche employé : DG = création directe, RH = demande soumise au DG ---
  const handleCreateUserFromEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee || !canEditSelected) return;

    const targetEmail = (inviteEmailInput || selectedEmployee.workEmail || "")
      .trim()
      .toLowerCase();
    setErrorMsg("");
    setFeedback("");

    if (!targetEmail) {
      setErrorMsg("Indiquez une adresse e-mail professionnelle pour créer l'accès.");
      return;
    }
    if (selectedEmployee.active === false) {
      setErrorMsg("Cet employé est archivé : aucun accès ne peut être créé.");
      return;
    }
    if (selectedLinkedMember) {
      setErrorMsg("Cet employé possède déjà un accès ERP.");
      return;
    }
    if (!isDG && !DEPT_HEAD_ROLES.includes(inviteRole)) {
      setErrorMsg(
        "Le RH ne peut demander un accès que pour un Chef de Département (Commercial, Finance, Logistique)."
      );
      return;
    }

    setSubmitting(true);
    try {
      if (isDG) {
        await createErpAccount({
          employee: selectedEmployee,
          email: targetEmail,
          role: inviteRole,
        });
        setFeedback(
          `Accès utilisateur créé pour ${selectedEmployee.name} (${targetEmail}) • Rôle : ${inviteRole}.`
        );
      } else {
        const alreadyPending = accessRequests.some(
          (r) => r.employeeId === selectedEmployee.id && r.status === "PENDING"
        );
        if (alreadyPending) {
          setErrorMsg("Une demande d'accès est déjà en attente pour cet employé.");
          return;
        }
        const req: AccessRequestItem = {
          id: `req-${Date.now()}`,
          employeeId: selectedEmployee.id,
          employeeName: selectedEmployee.name,
          email: targetEmail,
          role: inviteRole,
          requestedBy: actorName,
          requestedAt: new Date().toLocaleString("fr-FR"),
          status: "PENDING",
        };
        persistAccessRequests([req, ...accessRequests]);
        setFeedback(
          `Demande d'accès (${inviteRole}) envoyée au DG pour ${selectedEmployee.name}.`
        );
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // --- DG : approuver / rejeter une demande d'accès ---
  const handleApproveAccessRequest = async (req: AccessRequestItem) => {
    if (!isDG || req.status !== "PENDING") return;
    const emp = employees.find((x) => x.id === req.employeeId);
    if (!emp) {
      setErrorMsg("Fiche employé introuvable pour cette demande.");
      return;
    }
    setSubmitting(true);
    setErrorMsg("");
    setFeedback("");
    try {
      await createErpAccount({ employee: emp, email: req.email, role: req.role });
      persistAccessRequests(
        accessRequests.map((r) =>
          r.id === req.id ? { ...r, status: "APPROVED" } : r
        )
      );
      setFeedback(
        `Accès approuvé : compte ${req.role} créé pour ${req.employeeName} (mot de passe temporaire affiché dans Membres & Rôles).`
      );
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRejectAccessRequest = (req: AccessRequestItem) => {
    if (!isDG || req.status !== "PENDING") return;
    persistAccessRequests(
      accessRequests.map((r) =>
        r.id === req.id ? { ...r, status: "REJECTED" } : r
      )
    );
    setFeedback(`Demande d'accès de ${req.employeeName} rejetée.`);
  };

  const toggleManagerCollapse = (managerId: string) => {
    setCollapsedManagers((prev) => ({ ...prev, [managerId]: !prev[managerId] }));
  };

  const filteredApplications = applications.filter((a) => {
    const matchesDept =
      recDeptFilter === "ALL" || a.jobPosition?.department?.id === recDeptFilter;
    const matchesJob =
      recJobFilter === "ALL" || a.jobPositionId === recJobFilter;
    return matchesDept && matchesJob;
  });

  const directReportsMap = new Map<string, EmployeeItem[]>();
  const rootEmployees: EmployeeItem[] = [];
  employees.forEach((emp) => {
    if (emp.managerId && employees.some((m) => m.id === emp.managerId)) {
      const list = directReportsMap.get(emp.managerId) || [];
      list.push(emp);
      directReportsMap.set(emp.managerId, list);
    } else {
      rootEmployees.push(emp);
    }
  });

  const renderOrgTreeNode = (emp: EmployeeItem, depth = 0) => {
    const children = directReportsMap.get(emp.id) || [];
    const isCollapsed = Boolean(collapsedManagers[emp.id]);

    return (
      <div
        key={emp.id}
        className={
          depth > 0 ? "ml-6 pl-4 border-l-2 border-[#FFC300]/50" : ""
        }
      >
        <div
          onClick={() => {
            setSelectedEmployeeId(emp.id);
            setActiveTab("employees");
            setEmployeeViewMode("cards");
          }}
          className={`p-3.5 rounded-xl border transition cursor-pointer flex items-center justify-between gap-3 ${
            selectedEmployee?.id === emp.id
              ? "bg-[#FFC300]/15 border-[#111111]"
              : "bg-[#F8F9FA] border-[#8A939B]/25 hover:border-[#111111]/40"
          }`}
        >
          <div>
            <p className="font-black text-xs text-[#111111]">{emp.name}</p>
            <p className="text-[11px] text-[#8A939B]">
              {emp.jobTitle || emp.jobPosition?.title || "Poste non défini"}
              {emp.department?.name ? ` • ${emp.department.name}` : ""}
            </p>
          </div>
          {children.length > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleManagerCollapse(emp.id);
              }}
              className="px-2 py-1 rounded-lg bg-white border border-[#8A939B]/30 text-[11px] font-bold text-[#111111] flex items-center gap-1"
            >
              {isCollapsed ? (
                <ChevronRight className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
              {children.length}
            </button>
          )}
        </div>
        {!isCollapsed && children.length > 0 && (
          <div className="mt-2 space-y-2">
            {children.map((child) => renderOrgTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const activeBatch =
    payRuns.find((b) => b.id === activePayRunId) || payRuns[0] || null;
  const visibleBatchPayslips = activePayRunId
    ? detailedPayslips.filter((s) => s.payRunId === activePayRunId)
    : detailedPayslips;

  const batchEmployerCost = visibleBatchPayslips.reduce(
    (sum, s) => sum + s.employerCost,
    0
  );
  const batchGrossWage = visibleBatchPayslips.reduce(
    (sum, s) => sum + s.grossSalary,
    0
  );
  const batchNetWage = visibleBatchPayslips.reduce(
    (sum, s) => sum + s.netSalary,
    0
  );

  // Pastilles de notification sur les cartes de l'accueil RH
  const hrBadges: Partial<Record<HrTab, number>> = {
    recruitment: applications.filter((a) => a.stage === "NEW").length,
    timeoff:
      leaveRequests.filter((l) => l.status === "TO_APPROVE").length +
      allocations.filter((a) => a.status === "TO_APPROVE").length,
    payroll: detailedPayslips.filter((s) => s.status === "DRAFT").length,
    access: isDG
      ? accessRequests.filter((r) => r.status === "PENDING").length
      : 0,
  };

  if (!authReady) {
    return <div className="p-6 text-xs text-[#8A939B]">Chargement…</div>;
  }

  // Seuls le RH et le DG accèdent à l'espace RH ; les autres départements n'y ont pas accès
  if (!canAccessHr) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-[#8A939B]/30 rounded-2xl p-6 space-y-3 text-[#111111]">
        <h1 className="text-lg font-black flex items-center gap-2">
          <Lock className="w-5 h-5" />
          Accès réservé
        </h1>
        <p className="text-xs text-[#8A939B]">
          L’espace Ressources Humaines est réservé au service RH et à la Direction
          Générale. Votre rôle ({currentRole}) donne accès à votre propre tableau de
          bord uniquement.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111111] text-[#FFC300] text-xs font-extrabold"
        >
          Retour au tableau de bord
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-[#111111]">
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFC300]/20 text-[#111111] text-xs font-extrabold uppercase tracking-wider">
            <Users className="w-3.5 h-3.5" />
            RH, Recrutement, Congés & Paie
          </span>
          <h1 className="text-2xl font-black text-[#111111] mt-2">
            {orgName} — Équipe & Ressources Humaines
          </h1>
          <p className="text-sm text-[#8A939B] mt-0.5">
            Gérez les employés, contrats, congés (Payslip State), lots de paie (Pay Runs), recrutement et accès ERP.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 rounded-xl bg-white border border-[#8A939B]/30 text-xs font-bold text-[#111111] hover:border-[#111111] transition"
        >
          Tableau de bord
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Accueil RH (cartes) ou navigation par modules */}
      {activeTab === null ? (
        <section className="pt-2">
          <h2 className="text-xs font-black uppercase tracking-wide mb-5">
            Modules RH ({HR_MODULES.length})
          </h2>
          {currentRole === "HR" && (
            <p className="text-[11px] text-[#8A939B] mb-5 max-w-3xl">
              Périmètre RH : recrutement, dossiers du personnel, congés, paie et
              demandes d’accès des Chefs de Département (validées par le DG). Les
              ventes, la comptabilité et la logistique relèvent de leurs
              départements.
            </p>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-x-4 gap-y-8">
            {HR_MODULES.map(({ key, label, hint, icon: Icon, color }) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className="group flex flex-col items-center gap-2 cursor-pointer"
              >
                <span className="relative w-16 h-16 rounded-2xl bg-white border border-[#8A939B]/30 flex items-center justify-center shadow-sm group-hover:scale-105 group-hover:border-[#111111] transition">
                  <Icon className={`w-7 h-7 ${color}`} />
                  {!!hrBadges[key] && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-[#FFC300] text-[#111111] text-[10px] font-black flex items-center justify-center">
                      {hrBadges[key]}
                    </span>
                  )}
                </span>
                <span className="text-xs font-extrabold text-center">{label}</span>
                <span className="text-[10px] text-[#8A939B] text-center -mt-1.5">
                  {hint}
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="flex flex-wrap items-center gap-2 border-b border-[#8A939B]/25 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold bg-[#FFC300] text-[#111111] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Accueil RH
          </button>
          {HR_MODULES.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                activeTab === key
                  ? "bg-[#111111] text-[#FFC300]"
                  : "bg-white text-[#111111] border border-[#8A939B]/30 hover:border-[#111111]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>
      )}

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {/* =====================================================================
          ONGLET 1 : EMPLOYEES (Fiches, Contrats, Paie, Archivage & Organigramme)
      ===================================================================== */}
      {activeTab === "employees" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEmployeeViewMode("cards")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                  employeeViewMode === "cards"
                    ? "bg-[#111111] text-[#FFC300]"
                    : "bg-white border border-[#8A939B]/30 text-[#111111]"
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Vue Fiches & Contrats
              </button>
              <button
                type="button"
                onClick={() => setEmployeeViewMode("hierarchy")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer ${
                  employeeViewMode === "hierarchy"
                    ? "bg-[#111111] text-[#FFC300]"
                    : "bg-white border border-[#8A939B]/30 text-[#111111]"
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                Organigramme Hiérarchique
              </button>
            </div>
          </div>

          {employeeViewMode === "hierarchy" ? (
            <div className="bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-4">
              <h2 className="text-sm font-black text-[#111111]">
                Organigramme des Employés ({employees.length})
              </h2>
              {rootEmployees.length === 0 ? (
                <p className="text-xs text-[#8A939B]">Aucun employé enregistré.</p>
              ) : (
                <div className="space-y-3">
                  {rootEmployees.map((emp) => renderOrgTreeNode(emp, 0))}
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Colonne gauche : Création + Liste */}
              <div className="lg:col-span-5 space-y-5">
                {canManageHr && (
                  <form
                    onSubmit={handleCreateEmployee}
                    className="bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3.5"
                  >
                    <h2 className="text-sm font-black text-[#111111]">
                      Nouvel Employé
                    </h2>
                    <p className="text-[11px] text-[#8A939B] bg-[#F8F9FA] border border-[#8A939B]/25 rounded-lg px-3 py-2">
                      Une fiche employé sert à la paie et au suivi RH : elle ne donne
                      pas d’accès à l’ERP.
                    </p>

                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">
                        Nom complet *
                      </label>
                      <input
                        type="text"
                        required
                        value={empName}
                        onChange={(e) => setEmpName(e.target.value)}
                        placeholder="Ex. Robert Mitchell"
                        className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">
                          Email pro
                        </label>
                        <input
                          type="email"
                          value={empWorkEmail}
                          onChange={(e) => setEmpWorkEmail(e.target.value)}
                          placeholder="robert@airproof.com"
                          className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">
                          Téléphone
                        </label>
                        <input
                          type="text"
                          value={empWorkPhone}
                          onChange={(e) => setEmpWorkPhone(e.target.value)}
                          placeholder="+254 700 000 000"
                          className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">
                          Département
                        </label>
                        <select
                          value={empDeptId}
                          onChange={(e) => setEmpDeptId(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                        >
                          <option value="">— Aucun —</option>
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">
                          Poste
                        </label>
                        <select
                          value={empPosId}
                          onChange={(e) => setEmpPosId(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                        >
                          <option value="">— Aucun —</option>
                          {jobPositions.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">
                          Manager
                        </label>
                        <select
                          value={empManagerId}
                          onChange={(e) => setEmpManagerId(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                        >
                          <option value="">— Aucun manager —</option>
                          {employees.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-[#111111] mb-1">
                          Type de contrat
                        </label>
                        <select
                          value={empContractType}
                          onChange={(e) => setEmpContractType(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                        >
                          <option value="Employee">Employee</option>
                          <option value="Contractor">Contractor</option>
                          <option value="Intern">Intern</option>
                        </select>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-2.5 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold text-xs hover:bg-[#1E1E1E] transition disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? "Enregistrement..." : "Ajouter l'employé"}
                    </button>
                  </form>
                )}

                <div className="bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3">
                  <h2 className="text-sm font-black text-[#111111]">
                    Liste des Employés ({employees.length})
                  </h2>
                  <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                    {employees.map((emp) => {
                      const activeCard = selectedEmployee?.id === emp.id;
                      return (
                        <div
                          key={emp.id}
                          onClick={() => setSelectedEmployeeId(emp.id)}
                          className={`p-3.5 rounded-xl border transition cursor-pointer ${
                            activeCard
                              ? "bg-[#FFC300]/15 border-[#111111]"
                              : "bg-[#F8F9FA] border-[#8A939B]/25 hover:border-[#111111]/40"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-black text-xs text-[#111111]">
                              {emp.name}
                            </p>
                            <div className="flex items-center gap-1.5">
                              {emp.active === false && (
                                <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold">
                                  Archived
                                </span>
                              )}
                              {emp.reviewed && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                                  Reviewed
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-full bg-white border border-[#8A939B]/30 text-[10px] font-bold text-[#111111]">
                                {emp.contractType || "Employee"}
                              </span>
                            </div>
                          </div>
                          <p className="text-[11px] text-[#8A939B] mt-0.5">
                            {emp.jobTitle ||
                              emp.jobPosition?.title ||
                              "Poste non défini"}
                            {emp.department?.name
                              ? ` • ${emp.department.name}`
                              : ""}
                          </p>
                          {emp.baseSalary !== null &&
                            emp.baseSalary !== undefined && (
                              <p className="text-[11px] font-bold text-emerald-700 mt-1">
                                Wage : {Number(emp.baseSalary).toLocaleString()}{" "}
                                KSh / month
                              </p>
                            )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Colonne droite : Fiche & Contrat de l'employé sélectionné */}
              <div className="lg:col-span-7">
                {selectedEmployee ? (
                  <div className="bg-white border border-[#8A939B]/30 rounded-2xl p-6 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-[#8A939B]/20 pb-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-xl font-black text-[#111111]">
                            {selectedEmployee.name}
                          </h2>
                          {selectedEmployee.active === false && (
                            <span className="px-2.5 py-0.5 rounded-full bg-rose-100 border border-rose-300 text-rose-800 text-[11px] font-black">
                              Archived ({selectedEmployee.departureReason || "Left"})
                            </span>
                          )}
                          {empReviewed && (
                            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-[11px] font-black">
                              Reviewed
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#8A939B] mt-0.5">
                          {selectedEmployee.jobTitle ||
                            selectedEmployee.jobPosition?.title ||
                            "Collaborateur"}
                          {selectedEmployee.department?.name
                            ? ` • ${selectedEmployee.department.name}`
                            : ""}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {canEditSelected && selectedEmployee.active !== false && (
                          <button
                            type="button"
                            onClick={() => setShowArchiveModal(true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-extrabold hover:bg-rose-100 cursor-pointer"
                          >
                            <Archive className="w-3.5 h-3.5" />
                            Archive
                          </button>
                        )}
                      </div>
                    </div>

                    {selectedProtected && (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center gap-2">
                        <Lock className="w-4 h-4 shrink-0" />
                        Fiche liée au Directeur Général : lecture seule pour le RH.
                      </div>
                    )}

                    {canEditSelected && selectedEmployee.active !== false && (
                      selectedLinkedMember ? (
                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 shrink-0" />
                          Accès ERP actif • Rôle : {selectedLinkedMember.role}
                        </div>
                      ) : accessRequests.some(
                          (r) =>
                            r.employeeId === selectedEmployee.id &&
                            r.status === "PENDING"
                        ) ? (
                        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold flex items-center gap-2">
                          <Clock className="w-4 h-4 shrink-0" />
                          Demande d’accès en attente de validation du DG.
                        </div>
                      ) : (
                        <form
                          onSubmit={handleCreateUserFromEmployee}
                          className="flex flex-wrap items-center gap-2 bg-[#F8F9FA] p-3 rounded-xl border border-[#8A939B]/20"
                        >
                          <p className="w-full text-[11px] text-[#8A939B]">
                            {isDG
                              ? "Créer un accès ERP pour cet employé."
                              : "Accès réservé aux Chefs de Département (Commercial, Finance, Logistique), soumis à l’accord du DG. Les autres employés n’ont pas d’accès ERP."}
                          </p>
                          <input
                            type="email"
                            value={inviteEmailInput}
                            onChange={(e) => setInviteEmailInput(e.target.value)}
                            placeholder="email@entreprise.com"
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-[#8A939B]/35 text-xs flex-1 min-w-[160px]"
                          />
                          <select
                            value={inviteRole}
                            onChange={(e) =>
                              setInviteRole(e.target.value as DeptRole)
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-white border border-[#8A939B]/35 text-xs font-bold"
                          >
                            {(isDG ? ALL_ROLES : DEPT_HEAD_ROLES).map((r) => (
                              <option key={r} value={r}>
                                {r}
                              </option>
                            ))}
                          </select>
                          <button
                            type="submit"
                            disabled={submitting}
                            className="px-3 py-1.5 rounded-lg bg-[#111111] text-[#FFC300] text-xs font-extrabold hover:bg-[#1E1E1E] cursor-pointer disabled:opacity-50"
                          >
                            {isDG ? "Create User" : "Demander l’accès (accord DG)"}
                          </button>
                        </form>
                      )
                    )}

                    {/* Sous-onglets fiche employé */}
                    <div className="flex flex-wrap gap-1.5 border-b border-[#8A939B]/20 pb-3 text-xs">
                      {(
                        [
                          { key: "payroll", label: "Payroll / Contract" },
                          { key: "work", label: "Work" },
                          { key: "resume", label: "Resume" },
                          { key: "certifications", label: "Certifications" },
                          { key: "personal", label: "Personal" },
                          { key: "adjustments", label: "Payslip Adjustments" },
                          { key: "badges", label: "Badges" },
                          { key: "settings", label: "Settings" },
                        ] as const
                      ).map((st) => (
                        <button
                          key={st.key}
                          type="button"
                          onClick={() => setEmployeeSubTab(st.key)}
                          className={`px-3 py-1.5 rounded-lg font-extrabold transition cursor-pointer ${
                            employeeSubTab === st.key
                              ? "bg-[#111111] text-[#FFC300]"
                              : "bg-[#F8F9FA] text-[#111111] hover:bg-[#FFC300]/20"
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>

                    <form onSubmit={handleSaveEmployeePayroll}>
                    <fieldset
                      disabled={!canEditSelected}
                      className="space-y-4 min-w-0 border-0 p-0 m-0"
                    >
                      {employeeSubTab === "payroll" && (
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <h3 className="text-xs font-black uppercase tracking-wider text-[#8A939B]">
                              Contract Overview & Allowances
                            </h3>
                            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#111111]">
                              <input
                                type="checkbox"
                                checked={empReviewed}
                                onChange={(e) => setEmpReviewed(e.target.checked)}
                              />
                              Marquer contrat comme Reviewed
                            </label>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className="block text-xs font-bold text-[#111111] mb-1">
                                Employee Type
                              </label>
                              <select
                                value={payContractType}
                                onChange={(e) => setPayContractType(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                              >
                                <option value="Employee">Employee</option>
                                <option value="Contractor">Contractor</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#111111] mb-1">
                                Contract Start Date
                              </label>
                              <input
                                type="date"
                                value={payContractStart}
                                onChange={(e) =>
                                  setPayContractStart(e.target.value)
                                }
                                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#111111] mb-1">
                                Wage (KSh / month)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                value={payWage}
                                onChange={(e) => setPayWage(e.target.value)}
                                placeholder="100000"
                                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#111111] mb-1">
                                Pay Category
                              </label>
                              <input
                                type="text"
                                value={payCategory}
                                onChange={(e) => setPayCategory(e.target.value)}
                                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#111111] mb-1">
                                Food Allowance (KSh / month)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                value={payFood}
                                onChange={(e) => setPayFood(e.target.value)}
                                placeholder="5000"
                                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold text-[#111111] mb-1">
                                Airtime Allowance (KSh / month)
                              </label>
                              <input
                                type="number"
                                step="0.01"
                                value={payAirtime}
                                onChange={(e) => setPayAirtime(e.target.value)}
                                placeholder="3000"
                                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {employeeSubTab === "work" && (
                        <div className="space-y-3 text-xs">
                          <p>
                            <strong>Work Email :</strong>{" "}
                            {selectedEmployee.workEmail || "—"}
                          </p>
                          <p>
                            <strong>Work Phone :</strong>{" "}
                            {selectedEmployee.workPhone || "—"}
                          </p>
                          <p>
                            <strong>Working Hours :</strong> 40 hours/week
                          </p>
                          <p>
                            <strong>Work Address :</strong>{" "}
                            {selectedEmployee.workAddress ||
                              orgAddress ||
                              "Nairobi, Kenya"}
                          </p>
                        </div>
                      )}

                      {employeeSubTab === "resume" && (
                        <div>
                          <label className="block text-xs font-bold text-[#111111] mb-1">
                            Résumé / Parcours
                          </label>
                          <textarea
                            rows={4}
                            value={empResumeText}
                            onChange={(e) => setEmpResumeText(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                          />
                        </div>
                      )}

                      {employeeSubTab === "certifications" && (
                        <div>
                          <label className="block text-xs font-bold text-[#111111] mb-1">
                            Certifications
                          </label>
                          <input
                            type="text"
                            value={empCertificationsText}
                            onChange={(e) =>
                              setEmpCertificationsText(e.target.value)
                            }
                            placeholder="Ex. Odoo Payroll Specialist, PMP"
                            className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                          />
                        </div>
                      )}

                      {employeeSubTab === "personal" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-bold text-[#111111] mb-1">
                              National ID / Passport
                            </label>
                            <input
                              type="text"
                              value={empNationalId}
                              onChange={(e) => setEmpNationalId(e.target.value)}
                              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-[#111111] mb-1">
                              Emergency Contact
                            </label>
                            <input
                              type="text"
                              value={empEmergencyContact}
                              onChange={(e) =>
                                setEmpEmergencyContact(e.target.value)
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                            />
                          </div>
                        </div>
                      )}

                      {employeeSubTab === "adjustments" && (
                        <div>
                          <label className="block text-xs font-bold text-[#111111] mb-1">
                            Medical / Insurance Adjustment (KSh)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={payMedical}
                            onChange={(e) => setPayMedical(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                          />
                        </div>
                      )}

                      {employeeSubTab === "badges" && (
                        <div>
                          <label className="block text-xs font-bold text-[#111111] mb-1">
                            Badges internes
                          </label>
                          <input
                            type="text"
                            value={empBadgesText}
                            onChange={(e) => setEmpBadgesText(e.target.value)}
                            placeholder="Ex. Team Player, Top Performer"
                            className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                          />
                        </div>
                      )}

                      {employeeSubTab === "settings" && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-[#111111] mb-1">
                              HR Approver
                            </label>
                            <input
                              type="text"
                              value={empHrApprover}
                              onChange={(e) => setEmpHrApprover(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-[#111111] mb-1">
                              Expense Approver
                            </label>
                            <input
                              type="text"
                              value={empExpenseApprover}
                              onChange={(e) =>
                                setEmpExpenseApprover(e.target.value)
                              }
                              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-[#111111] mb-1">
                              Time Off Approver
                            </label>
                            <input
                              type="text"
                              value={empTimeOffApprover}
                              onChange={(e) =>
                                setEmpTimeOffApprover(e.target.value)
                              }
                              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                            />
                          </div>
                        </div>
                      )}

                      {canEditSelected && (
                        <button
                          type="submit"
                          disabled={submitting}
                          className="px-4 py-2 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold text-xs hover:bg-[#1E1E1E] cursor-pointer"
                        >
                          Enregistrer la fiche employé
                        </button>
                      )}
                    </fieldset>
                    </form>
                  </div>
                ) : (
                  <div className="bg-white border border-[#8A939B]/30 rounded-2xl p-6 text-xs text-[#8A939B]">
                    Sélectionnez un employé pour consulter ou modifier son contrat.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          ONGLET 2 : DEPARTMENTS
      ===================================================================== */}
      {activeTab === "departments" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {canManageHr && (
            <form
              onSubmit={handleCreateDepartment}
              className="lg:col-span-5 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3.5"
            >
              <h2 className="text-sm font-black text-[#111111]">
                Nouveau Département
              </h2>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">
                  Nom du département *
                </label>
                <input
                  type="text"
                  required
                  value={deptName}
                  onChange={(e) => setDeptName(e.target.value)}
                  placeholder="Ex. Sales / Human Resources"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">
                  Département parent
                </label>
                <select
                  value={deptParentId}
                  onChange={(e) => setDeptParentId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                >
                  <option value="">— Aucun parent —</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">
                  Responsable (Manager)
                </label>
                <select
                  value={deptManagerId}
                  onChange={(e) => setDeptManagerId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                >
                  <option value="">— Non assigné —</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={deptDesc}
                  onChange={(e) => setDeptDesc(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold text-xs cursor-pointer"
              >
                Créer le département
              </button>
            </form>
          )}

          <div className="lg:col-span-7 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-black text-[#111111]">
              Départements ({departments.length})
            </h2>
            {departments.length === 0 ? (
              <p className="text-xs text-[#8A939B]">Aucun département créé.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {departments.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 space-y-1"
                  >
                    <p className="font-black text-xs text-[#111111]">{d.name}</p>
                    <p className="text-[11px] text-[#8A939B]">
                      Manager : {d.manager?.name || "Non assigné"}
                      {d.parent?.name ? ` • Parent : ${d.parent.name}` : ""}
                    </p>
                    {d.description && (
                      <p className="text-xs text-[#111111]/80 mt-1">
                        {d.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          ONGLET 3 : JOB POSITIONS
      ===================================================================== */}
      {activeTab === "positions" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {canManageHr && (
            <form
              onSubmit={handleCreateJobPosition}
              className="lg:col-span-5 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3.5"
            >
              <h2 className="text-sm font-black text-[#111111]">
                Nouveau Poste de Recrutement
              </h2>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">
                  Intitulé du poste *
                </label>
                <input
                  type="text"
                  required
                  value={posTitle}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPosTitle(val);
                    if (!posAppEmail) {
                      setPosAppEmail(buildDefaultApplicationEmail(val, orgName));
                    }
                  }}
                  placeholder="Ex. Payroll Manager"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Département
                  </label>
                  <select
                    value={posDeptId}
                    onChange={(e) => setPosDeptId(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                  >
                    <option value="">— Aucun —</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Recrutements prévus
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={posExpectedHires}
                    onChange={(e) => setPosExpectedHires(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#111111] mb-1">
                  Email Alias de candidature
                </label>
                <input
                  type="email"
                  value={posAppEmail}
                  onChange={(e) => setPosAppEmail(e.target.value)}
                  placeholder="payroll-manager@company.com"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#111111]">
                    Résumé du poste (Job Summary)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const dept = departments.find((d) => d.id === posDeptId);
                      setPosSummary(
                        generateJobSummaryDraft(posTitle, dept?.name || "", orgName)
                      );
                    }}
                    className="text-[11px] font-extrabold text-[#111111] underline cursor-pointer"
                  >
                    Générer brouillon
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={posSummary}
                  onChange={(e) => setPosSummary(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#111111]">
                <input
                  type="checkbox"
                  checked={posPublished}
                  onChange={(e) => setPosPublished(e.target.checked)}
                />
                Publier sur la page carrière (Job Page)
              </label>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold text-xs cursor-pointer"
              >
                Créer le poste
              </button>
            </form>
          )}

          <div className="lg:col-span-7 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-black text-[#111111]">
              Postes Ouverts ({jobPositions.length})
            </h2>
            {jobPositions.length === 0 ? (
              <p className="text-xs text-[#8A939B]">Aucun poste créé.</p>
            ) : (
              <div className="space-y-3">
                {jobPositions.map((job) => (
                  <div
                    key={job.id}
                    className="p-4 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-black text-xs text-[#111111]">
                          {job.title}
                        </p>
                        <p className="text-[11px] text-[#8A939B]">
                          {job.department?.name || "Sans département"} •{" "}
                          {job.applicationEmail ||
                            buildDefaultApplicationEmail(job.title, orgName)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setJobPageModalJob(job)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-[#8A939B]/30 text-[11px] font-bold hover:border-[#111111] cursor-pointer"
                        >
                          Job Page
                        </button>
                        {canManageHr && (
                          <button
                            type="button"
                            onClick={() => startEditingPosition(job)}
                            className="px-2.5 py-1 rounded-lg bg-[#111111] text-[#FFC300] text-[11px] font-bold cursor-pointer"
                          >
                            Configurer
                          </button>
                        )}
                      </div>
                    </div>

                    {(job.jobSummary || job.description) && (
                      <p className="text-xs text-[#111111]/80">
                        {job.jobSummary || job.description}
                      </p>
                    )}

                    {editingPosId === job.id && (
                      <form
                        onSubmit={handleSaveJobPositionConfig}
                        className="mt-3 pt-3 border-t border-[#8A939B]/25 space-y-2.5 text-xs"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="email"
                            value={editPosAppEmail}
                            onChange={(e) => setEditPosAppEmail(e.target.value)}
                            className="px-3 py-1.5 rounded-lg bg-white border border-[#8A939B]/35"
                          />
                          <input
                            type="number"
                            min="1"
                            value={editPosExpectedHires}
                            onChange={(e) =>
                              setEditPosExpectedHires(e.target.value)
                            }
                            className="px-3 py-1.5 rounded-lg bg-white border border-[#8A939B]/35"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={editPosSummary}
                          onChange={(e) => setEditPosSummary(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#8A939B]/35"
                        />
                        <div className="flex items-center justify-between">
                          <label className="inline-flex items-center gap-1.5 font-bold">
                            <input
                              type="checkbox"
                              checked={editPosPublished}
                              onChange={(e) =>
                                setEditPosPublished(e.target.checked)
                              }
                            />
                            Publié
                          </label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingPosId(null)}
                              className="px-3 py-1 rounded-lg bg-white border border-[#8A939B]/30 font-bold cursor-pointer"
                            >
                              Annuler
                            </button>
                            <button
                              type="submit"
                              className="px-3 py-1 rounded-lg bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
                            >
                              Enregistrer
                            </button>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* =====================================================================
          ONGLET 4 : RECRUITMENT (Pipeline, Candidatures, Email Alias & Refuse)
      ===================================================================== */}
      {activeTab === "recruitment" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {canManageHr && (
              <form
                onSubmit={handleCreateApplication}
                className="lg:col-span-6 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3"
              >
                <h2 className="text-sm font-black text-[#111111]">
                  Ajouter une Candidature
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={candName}
                    onChange={(e) => setCandName(e.target.value)}
                    placeholder="Nom du candidat *"
                    className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                  />
                  <select
                    required
                    value={candJobId}
                    onChange={(e) => setCandJobId(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                  >
                    <option value="">— Choisir un poste —</option>
                    {jobPositions.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="email"
                    value={candEmail}
                    onChange={(e) => setCandEmail(e.target.value)}
                    placeholder="Email candidat"
                    className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                  />
                  <input
                    type="text"
                    value={candPhone}
                    onChange={(e) => setCandPhone(e.target.value)}
                    placeholder="Téléphone"
                    className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                  />
                </div>
                <input
                  type="text"
                  value={candNotes}
                  onChange={(e) => setCandNotes(e.target.value)}
                  placeholder="Notes / résumé rapide"
                  className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                />
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setShowRefuseConfig((v) => !v)}
                    className="text-xs font-bold text-[#8A939B] hover:text-[#111111] underline cursor-pointer"
                  >
                    {showRefuseConfig
                      ? "Masquer Refuse Reasons"
                      : "Configurer Refuse Reasons"}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold text-xs cursor-pointer"
                  >
                    Ajouter candidat
                  </button>
                </div>
              </form>
            )}

            {canManageHr && (
              <form
                onSubmit={handleSimulateAliasEmail}
                className="lg:col-span-6 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3"
              >
                <h2 className="text-sm font-black text-[#111111] flex items-center gap-1.5">
                  <Inbox className="w-4 h-4" />
                  Réception Candidature par Email Alias
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={aliasSenderName}
                    onChange={(e) => setAliasSenderName(e.target.value)}
                    placeholder="Expéditeur"
                    className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                  />
                  <input
                    type="email"
                    value={aliasSenderEmail}
                    onChange={(e) => setAliasSenderEmail(e.target.value)}
                    placeholder="email@candidat.com"
                    className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                  />
                </div>
                <input
                  type="text"
                  value={aliasSubject}
                  onChange={(e) => setAliasSubject(e.target.value)}
                  placeholder="Objet de l'email"
                  className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                />
                <textarea
                  rows={2}
                  value={aliasBody}
                  onChange={(e) => setAliasBody(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                />
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={aliasAttachment}
                    onChange={(e) => setAliasAttachment(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold text-xs cursor-pointer"
                  >
                    Simuler Email Reçu
                  </button>
                </div>
              </form>
            )}
          </div>

          {showRefuseConfig && canManageHr && (
            <div className="bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-black text-[#111111]">
                Configuration des Refuse Reasons
              </h3>
              <form
                onSubmit={handleCreateRefuseReason}
                className="flex flex-wrap gap-2.5 text-xs"
              >
                <input
                  type="text"
                  value={newReasonName}
                  onChange={(e) => setNewReasonName(e.target.value)}
                  placeholder="Nouveau motif de refus"
                  className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                />
                <input
                  type="text"
                  value={newReasonTemplate}
                  onChange={(e) => setNewReasonTemplate(e.target.value)}
                  placeholder="Modèle email associé"
                  className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
                >
                  Ajouter motif
                </button>
              </form>
            </div>
          )}

          {/* Filtres Kanban */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#8A939B]/30 rounded-2xl p-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={recDeptFilter}
                onChange={(e) => setRecDeptFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 font-bold"
              >
                <option value="ALL">Tous départements</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <select
                value={recJobFilter}
                onChange={(e) => setRecJobFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 font-bold"
              >
                <option value="ALL">Tous postes</option>
                {jobPositions.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </select>
            </div>

            {canManageHr && (
              <button
                type="button"
                onClick={() => {
                  const label = window.prompt("Nom de la nouvelle étape :");
                  if (label) handleAddStage(label);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
              >
                + Ajouter une étape
              </button>
            )}
          </div>

          {/* Colonnes Kanban */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {stages.map((st) => {
              const stageApps = filteredApplications.filter(
                (a) => a.stage === st.key
              );
              return (
                <div
                  key={st.key}
                  className="bg-white border border-[#8A939B]/30 rounded-2xl p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[#8A939B]/20 pb-2">
                    <span className="text-xs font-black text-[#111111]">
                      {st.label} ({stageApps.length})
                    </span>
                    {canManageHr && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = window.prompt(
                            "Renommer l'étape :",
                            st.label
                          );
                          if (next) handleRenameStage(st.key, next);
                        }}
                        className="text-[11px] text-[#8A939B] hover:text-[#111111] cursor-pointer"
                      >
                        Renommer
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {stageApps.map((app) => (
                      <div
                        key={app.id}
                        className="p-3 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 space-y-2 text-xs"
                      >
                        <div>
                          <p className="font-black text-[#111111]">
                            {app.candidateName}
                          </p>
                          <p className="text-[11px] text-[#8A939B]">
                            {app.jobPosition?.title || "Poste"}
                          </p>
                          {app.email && (
                            <p className="text-[11px] text-[#8A939B]">
                              {app.email}
                            </p>
                          )}
                        </div>

                        {canManageHr && (
                          <div className="space-y-1.5 pt-1">
                            <select
                              value={app.stage}
                              onChange={(e) =>
                                handleStageChange(app.id, e.target.value)
                              }
                              className="w-full px-2 py-1 rounded-lg bg-white border border-[#8A939B]/35 text-[11px] font-bold"
                            >
                              {stages.map((s) => (
                                <option key={s.key} value={s.key}>
                                  {s.label}
                                </option>
                              ))}
                            </select>

                            <div className="flex flex-wrap gap-1">
                              <button
                                type="button"
                                onClick={() => openMeetingModal(app)}
                                className="px-2 py-1 rounded bg-white border border-[#8A939B]/30 text-[10px] font-bold cursor-pointer"
                              >
                                Meeting
                              </button>
                              <button
                                type="button"
                                onClick={() => openChatterModal(app)}
                                className="px-2 py-1 rounded bg-white border border-[#8A939B]/30 text-[10px] font-bold cursor-pointer"
                              >
                                Job Offer
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCreateEmployeeFromApplication(app)
                                }
                                className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-extrabold cursor-pointer"
                              >
                                Create Employee
                              </button>
                              <button
                                type="button"
                                onClick={() => openRefuseModal(app)}
                                className="px-2 py-1 rounded bg-rose-100 text-rose-800 text-[10px] font-extrabold cursor-pointer"
                              >
                                Refuse
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          ONGLET 5 : SIGN (Modèles & Signatures de Contrats)
      ===================================================================== */}
      {activeTab === "sign" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {canManageHr && (
            <form
              onSubmit={handleCreateSignTemplate}
              className="lg:col-span-5 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3.5"
            >
              <h2 className="text-sm font-black text-[#111111]">
                Nouveau Modèle de Signature
              </h2>
              <div>
                <label className="block text-xs font-bold mb-1">
                  Nom du document *
                </label>
                <input
                  type="text"
                  required
                  value={signDocName}
                  onChange={(e) => setSignDocName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">
                  Fichier PDF
                </label>
                <input
                  type="text"
                  value={signPdfFile}
                  onChange={(e) => setSignPdfFile(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Rôle Signataire 1
                  </label>
                  <input
                    type="text"
                    value={signHrRole}
                    onChange={(e) => setSignHrRole(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">
                    Rôle Signataire 2
                  </label>
                  <input
                    type="text"
                    value={signEmpRole}
                    onChange={(e) => setSignEmpRole(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
                  />
                </div>
              </div>
              <div className="flex gap-4 text-xs font-bold">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={signAddHrField}
                    onChange={(e) => setSignAddHrField(e.target.checked)}
                  />
                  Champ {signHrRole}
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={signAddEmpField}
                    onChange={(e) => setSignAddEmpField(e.target.checked)}
                  />
                  Champ {signEmpRole}
                </label>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold text-xs cursor-pointer"
              >
                Créer le modèle
              </button>
            </form>
          )}

          <div className="lg:col-span-7 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-black text-[#111111]">
              Documents à Signer ({signTemplates.length})
            </h2>
            <div className="space-y-3">
              {signTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-4 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-black text-[#111111]">{tpl.name}</p>
                    <p className="text-[11px] text-[#8A939B]">
                      {tpl.pdfFileName} • {tpl.hrSignerRole} &{" "}
                      {tpl.employeeSignerRole}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleSignParty(tpl.id, "hr")}
                      className={`px-3 py-1.5 rounded-lg font-extrabold cursor-pointer ${
                        tpl.hrSigned
                          ? "bg-emerald-600 text-white"
                          : "bg-white border border-[#8A939B]/35 text-[#111111]"
                      }`}
                    >
                      {tpl.hrSigned
                        ? `${tpl.hrSignerRole} Signed`
                        : `Sign ${tpl.hrSignerRole}`}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSignParty(tpl.id, "employee")}
                      className={`px-3 py-1.5 rounded-lg font-extrabold cursor-pointer ${
                        tpl.employeeSigned
                          ? "bg-emerald-600 text-white"
                          : "bg-white border border-[#8A939B]/35 text-[#111111]"
                      }`}
                    >
                      {tpl.employeeSigned
                        ? `${tpl.employeeSignerRole} Signed`
                        : `Sign ${tpl.employeeSignerRole}`}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ONGLET 6 : TIME OFF (Leave Requests & Payslip State + Holidays & Types)
      ===================================================================== */}
      {activeTab === "timeoff" && (
        <div className="space-y-5">
          <div className="bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="text-sm font-black text-[#111111]">
                Time Off Requests • Payslip State (Lien vers Bulletin de Paie)
              </h2>
              <p className="text-xs text-[#8A939B]">
                Sélectionnez « Computed in current payslip » pour proratiser automatiquement le salaire sur le lot de paie en cours.
              </p>
            </div>

            {canManageHr && (
              <form
                onSubmit={handleCreateLeaveRequest}
                className="flex flex-wrap items-end gap-2 bg-[#F8F9FA] p-3 rounded-xl border border-[#8A939B]/20 text-xs"
              >
                <p className="w-full text-[11px] text-[#8A939B]">
                  Enregistrer une demande de congé reçue d’un employé (les employés n’ont pas d’accès ERP).
                </p>
                <select
                  value={leaveEmpId}
                  onChange={(e) => setLeaveEmpId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#8A939B]/35"
                >
                  {employees
                    .filter((emp) => emp.active !== false)
                    .map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name}
                      </option>
                    ))}
                </select>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#8A939B]/35"
                >
                  <option value="Paid Time Off">Paid Time Off</option>
                  <option value="Unpaid">Unpaid</option>
                </select>
                <input
                  type="date"
                  value={leaveStart}
                  onChange={(e) => setLeaveStart(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#8A939B]/35"
                />
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  value={leaveDays}
                  onChange={(e) => setLeaveDays(e.target.value)}
                  className="w-20 px-3 py-1.5 rounded-xl bg-white border border-[#8A939B]/35"
                />
                <button
                  type="submit"
                  className="px-3.5 py-1.5 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
                >
                  Enregistrer
                </button>
              </form>
            )}

            <div className="space-y-2.5 text-xs">
              {leaveRequests.map((lr) => (
                <div
                  key={lr.id}
                  className="p-4 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-black text-[#111111]">
                      {lr.employeeName} on {lr.timeOffType}: {lr.days} days (
                      {lr.startDate})
                    </p>
                    <p className="text-[11px] text-[#8A939B]">
                      Department : {lr.departmentName} • Status : {lr.status}
                    </p>
                    {canManageHr && lr.status === "TO_APPROVE" && (
                      <div className="flex gap-1.5 mt-2">
                        <button
                          type="button"
                          onClick={() => handleUpdateLeaveStatus(lr.id, "APPROVED")}
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Valider
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateLeaveStatus(lr.id, "REFUSED")}
                          className="px-3 py-1 rounded-lg bg-rose-100 text-rose-800 text-[11px] font-bold cursor-pointer"
                        >
                          Refuser
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#8A939B]">Payslip State :</span>
                    <select
                      value={lr.payslipState}
                      onChange={(e) =>
                        handleChangeLeavePayslipState(
                          lr.id,
                          e.target.value as PayslipLeaveState
                        )
                      }
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#8A939B]/35 font-extrabold text-[#111111]"
                    >
                      <option value="TO_COMPUTE_NEXT">
                        To compute in next payslip
                      </option>
                      <option value="COMPUTED_CURRENT">
                        Computed in current payslip
                      </option>
                      <option value="DEFER_NEXT">
                        To defer to next payslip
                      </option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Allocations */}
            <div className="lg:col-span-6 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3.5">
              <h2 className="text-sm font-black text-[#111111]">
                Allocations de Congés
              </h2>
              {canManageHr && (
                <form
                  onSubmit={handleCreateAllocation}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs"
                >
                  <select
                    value={allocEmployeeName}
                    onChange={(e) => setAllocEmployeeName(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                  >
                    {employees.map((emp) => (
                      <option key={emp.id} value={emp.name}>
                        {emp.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={allocTypeName}
                    onChange={(e) => setAllocTypeName(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                  >
                    {timeOffTypes.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.5"
                      value={allocDays}
                      onChange={(e) => setAllocDays(e.target.value)}
                      className="w-20 px-2.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                    />
                    <button
                      type="submit"
                      className="flex-1 px-3 py-2 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
                    >
                      Allouer
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2 text-xs">
                {allocations.length === 0 ? (
                  <p className="text-[#8A939B]">Aucune allocation enregistrée.</p>
                ) : (
                  allocations.map((a) => (
                    <div
                      key={a.id}
                      className="p-3 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="font-bold text-[#111111]">
                          {a.employeeName} • {a.timeOffTypeName} ({a.days} j)
                        </p>
                        <p className="text-[11px] text-[#8A939B]">
                          Statut : {a.status}
                        </p>
                      </div>
                      {canManageHr && a.status === "TO_APPROVE" && (
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateAllocationStatus(a.id, "VALIDATED")
                            }
                            className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Valider
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleUpdateAllocationStatus(a.id, "REFUSED")
                            }
                            className="px-3 py-1 rounded-lg bg-rose-100 text-rose-800 text-[11px] font-bold cursor-pointer"
                          >
                            Refuser
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Public Holidays & Time Off Types */}
            <div className="lg:col-span-6 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-4">
              <h2 className="text-sm font-black text-[#111111]">
                Public Holidays (2026) & Time Off Types
              </h2>
              {canManageHr && (
                <form
                  onSubmit={handleAddHoliday}
                  className="flex flex-wrap gap-2 text-xs"
                >
                  <input
                    type="text"
                    value={holidayName}
                    onChange={(e) => setHolidayName(e.target.value)}
                    placeholder="Nom jour férié"
                    className="px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                  />
                  <input
                    type="text"
                    value={holidayStart}
                    onChange={(e) => setHolidayStart(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
                  >
                    + Jour férié
                  </button>
                </form>
              )}

              <div className="space-y-1.5 text-xs">
                {publicHolidays.map((h) => (
                  <div
                    key={h.id}
                    className="p-2.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex items-center justify-between"
                  >
                    <span>
                      <strong>{h.name}</strong> — {h.startDate}
                    </span>
                    {canManageHr && (
                      <button
                        type="button"
                        onClick={() => handleRemoveHoliday(h.id)}
                        className="text-rose-600 hover:underline text-[11px] cursor-pointer"
                      >
                        Supprimer
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-[#8A939B]/20 space-y-2 text-xs">
                <p className="font-bold">Types de congés & Notified Officer :</p>
                {timeOffTypes.map((tot) => (
                  <div
                    key={tot.id}
                    className="p-2.5 rounded-xl bg-[#F8F9FA] flex items-center justify-between gap-2"
                  >
                    <span>
                      <strong>{tot.name}</strong> ({tot.takeIn})
                    </span>
                    <input
                      type="text"
                      value={tot.notifiedOfficer}
                      onChange={(e) =>
                        handleUpdateTimeOffTypeOfficer(tot.id, e.target.value)
                      }
                      className="px-2.5 py-1 rounded-lg bg-white border border-[#8A939B]/35 text-xs w-32"
                    />
                  </div>
                ))}
                {canManageHr && (
                  <form
                    onSubmit={handleAddTimeOffType}
                    className="flex gap-2 pt-1"
                  >
                    <input
                      type="text"
                      value={newTypeName}
                      onChange={(e) => setNewTypeName(e.target.value)}
                      placeholder="Nouveau type de congé"
                      className="flex-1 px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                    />
                    <select
                      value={newTypeTakeIn}
                      onChange={(e) =>
                        setNewTypeTakeIn(
                          e.target.value as "Half Day" | "Day" | "Hours"
                        )
                      }
                      className="px-2.5 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                    >
                      <option value="Half Day">Half Day</option>
                      <option value="Day">Day</option>
                      <option value="Hours">Hours</option>
                    </select>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
                    >
                      Ajouter
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          ONGLET 7 : PAYROLL & PAY RUNS (Batch List View, Form View & Printout)
      ===================================================================== */}
      {activeTab === "payroll" && (
        <div className="space-y-5">
          {selectedPayslipForm ? (
            <div className="bg-white border border-[#8A939B]/30 rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8A939B]/20 pb-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPayslipForm(null)}
                    className="px-3 py-1.5 rounded-lg bg-[#111111]/5 hover:bg-[#111111]/10 text-xs font-extrabold cursor-pointer"
                  >
                    ← Back to Pay Run List
                  </button>
                  <span className="text-xs font-mono text-[#8A939B]">
                    {selectedPayslipForm.reference}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPrintoutPayslip(selectedPayslipForm)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#8A939B]/35 text-xs font-extrabold hover:border-[#111111] cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Payslip
                  </button>
                  <div className="flex items-center gap-1.5 text-xs font-black">
                    <span
                      className={`px-2.5 py-1 rounded ${
                        selectedPayslipForm.status === "DRAFT"
                          ? "bg-amber-100 text-amber-900"
                          : "bg-[#111111]/10 text-[#8A939B]"
                      }`}
                    >
                      Draft
                    </span>
                    <span>→</span>
                    <span
                      className={`px-2.5 py-1 rounded ${
                        selectedPayslipForm.status === "DONE"
                          ? "bg-emerald-600 text-white"
                          : "bg-[#111111]/10 text-[#8A939B]"
                      }`}
                    >
                      Validated
                    </span>
                    <span>→</span>
                    <span
                      className={`px-2.5 py-1 rounded ${
                        selectedPayslipForm.paymentStatus === "PAID"
                          ? "bg-purple-900 text-white"
                          : "bg-[#111111]/10 text-[#8A939B]"
                      }`}
                    >
                      Paid
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-black text-[#111111]">
                    {selectedPayslipForm.employeeName}
                  </h3>
                  <p className="text-xs text-[#8A939B]">
                    Structure : {selectedPayslipForm.structureName} • Period :{" "}
                    {selectedPayslipForm.periodLabel}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-teal-600 text-white flex items-center justify-center text-xl font-black">
                  {selectedPayslipForm.employeeName.charAt(0).toUpperCase()}
                </div>
              </div>

              {/* 4 Onglets du Bulletin */}
              <div className="flex flex-wrap gap-2 border-b border-[#8A939B]/20 pb-2 text-xs">
                {(
                  [
                    { key: "worked_days", label: "Worked Days" },
                    { key: "salary_inputs", label: "Salary Inputs" },
                    { key: "computation", label: "Salary Computation" },
                    { key: "other_info", label: "Other Info" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setPayslipFormTab(tab.key)}
                    className={`px-3.5 py-1.5 rounded-lg font-extrabold cursor-pointer ${
                      payslipFormTab === tab.key
                        ? "bg-[#111111] text-[#FFC300]"
                        : "bg-[#111111]/5 text-[#111111]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {payslipFormTab === "worked_days" && (
                <table className="w-full text-left border-collapse text-xs border border-[#8A939B]/20">
                  <thead>
                    <tr className="bg-[#F8F9FA] border-b border-[#8A939B]/20 text-[#8A939B] font-extrabold">
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Description</th>
                      <th className="py-2.5 px-3 text-right">Days</th>
                      <th className="py-2.5 px-3 text-right">Hours</th>
                      <th className="py-2.5 px-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedPayslipForm.workedDaysLines.map((line, i) => (
                      <tr key={i} className="border-b border-[#8A939B]/15">
                        <td className="py-2 px-3 font-extrabold">{line.type}</td>
                        <td className="py-2 px-3">{line.description}</td>
                        <td className="py-2 px-3 text-right font-mono">
                          {line.days.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 text-right font-mono">
                          {line.hours}
                        </td>
                        <td className="py-2 px-3 text-right font-mono font-bold">
                          {line.amount.toLocaleString()} KSh
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-[#F8F9FA] font-black">
                      <td colSpan={2} className="py-2.5 px-3">
                        Total
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono">
                        {selectedPayslipForm.workingDaysTotal.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono">
                        {selectedPayslipForm.workingDaysTotal * 8}:00
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-emerald-700">
                        {selectedPayslipForm.proratedBasicSalary.toLocaleString()}{" "}
                        KSh
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}

              {payslipFormTab === "salary_inputs" && (
                <div className="space-y-3 text-xs">
                  {selectedPayslipForm.salaryInputs.length === 0 ? (
                    <p className="text-[#8A939B]">
                      Aucune ligne dans Salary Inputs pour ce bulletin.
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {selectedPayslipForm.salaryInputs.map((inp) => (
                        <div
                          key={inp.id}
                          className="p-2.5 rounded-xl bg-[#F8F9FA] flex justify-between"
                        >
                          <span>
                            <strong>{inp.code}</strong> — {inp.description}
                          </span>
                          <strong>{inp.amount.toLocaleString()} KSh</strong>
                        </div>
                      ))}
                    </div>
                  )}

                  {canManageHr && (
                    <form
                      onSubmit={handleAddSalaryInputLine}
                      className="flex flex-wrap gap-2 pt-2"
                    >
                      <input
                        type="text"
                        value={newInputCode}
                        onChange={(e) => setNewInputCode(e.target.value)}
                        placeholder="Code (ex. BONUS)"
                        className="w-28 px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                      />
                      <input
                        type="text"
                        value={newInputDesc}
                        onChange={(e) => setNewInputDesc(e.target.value)}
                        placeholder="Description"
                        className="flex-1 px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={newInputAmount}
                        onChange={(e) => setNewInputAmount(e.target.value)}
                        placeholder="Montant"
                        className="w-32 px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
                      />
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
                      >
                        Ajouter
                      </button>
                    </form>
                  )}
                </div>
              )}

              {payslipFormTab === "computation" && (
                <div className="space-y-4 text-xs">
                  {selectedPayslipForm.computationLines &&
                  selectedPayslipForm.computationLines.length > 0 ? (
                    <table className="w-full text-left border-collapse border border-[#8A939B]/20">
                      <thead>
                        <tr className="bg-[#F8F9FA] border-b border-[#8A939B]/20 text-[#8A939B] font-extrabold">
                          <th className="py-2 px-3">Name</th>
                          <th className="py-2 px-3 text-right">Quantity</th>
                          <th className="py-2 px-3 text-right">Rate (%)</th>
                          <th className="py-2 px-3 text-right">Amount</th>
                          <th className="py-2 px-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedPayslipForm.computationLines.map((line, idx) => (
                          <tr
                            key={idx}
                            className={`border-b border-[#8A939B]/15 ${
                              line.kind === "net"
                                ? "bg-emerald-50 font-black text-emerald-900"
                                : line.kind === "subtotal"
                                ? "bg-[#F8F9FA] font-extrabold"
                                : ""
                            }`}
                          >
                            <td className="py-2 px-3">{line.name}</td>
                            <td className="py-2 px-3 text-right font-mono">
                              {line.quantity.toFixed(2)}
                            </td>
                            <td className="py-2 px-3 text-right font-mono">
                              {line.ratePercent.toFixed(2)}
                            </td>
                            <td className="py-2 px-3 text-right font-mono">
                              {line.amount.toLocaleString()} KSh
                            </td>
                            <td className="py-2 px-3 text-right font-mono">
                              {line.total.toLocaleString()} KSh
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-[#F8F9FA] flex justify-between">
                        <span>Basic Wage (Prorated)</span>
                        <strong>
                          {selectedPayslipForm.proratedBasicSalary.toLocaleString()}{" "}
                          KSh
                        </strong>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F8F9FA] flex justify-between">
                        <span>Gross Wage</span>
                        <strong>
                          {selectedPayslipForm.grossSalary.toLocaleString()}{" "}
                          KSh
                        </strong>
                      </div>
                      <div className="sm:col-span-2 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex justify-between text-sm font-black text-emerald-900">
                        <span>Net Wage</span>
                        <span>
                          {selectedPayslipForm.netSalary.toLocaleString()} KSh
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {payslipFormTab === "other_info" && (
                <div className="text-xs space-y-1.5">
                  <p>
                    <strong>Salary Journal :</strong> Salaries
                  </p>
                  <p>
                    <strong>Computed On :</strong>{" "}
                    {selectedPayslipForm.computedOn || "2026-01-15"}
                  </p>
                  <p>
                    <strong>Employer Cost :</strong>{" "}
                    {selectedPayslipForm.employerCost.toLocaleString()} KSh
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-black text-[#111111]">
                    Pay Runs • Employee Payslips
                  </h2>
                  <p className="text-xs text-[#8A939B]">
                    Cliquez sur « Generate Pay Run » pour créer le lot depuis les contrats et congés.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <input
                    type="text"
                    value={payrollPeriod}
                    onChange={(e) => setPayrollPeriod(e.target.value)}
                    className="w-28 px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 font-bold"
                  />
                  <input
                    type="text"
                    value={payrollStructureName}
                    onChange={(e) => setPayrollStructureName(e.target.value)}
                    className="w-40 px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 font-bold"
                  />
                  {canManageHr && (
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleGeneratePayRunBatch}
                      className="px-4 py-2 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
                    >
                      Generate Pay Run
                    </button>
                  )}
                  {canManageHr && activePayRunId && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleConfirmPayRun(activePayRunId)}
                        disabled={activeBatch?.status !== "READY"}
                        className="px-4 py-2 rounded-xl bg-purple-900 text-white font-extrabold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMarkPayRunPaid(activePayRunId)}
                        disabled={activeBatch?.status !== "DONE"}
                        className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-extrabold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Mark as Paid
                      </button>
                    </>
                  )}
                </div>
              </div>

              {activeBatch && (
                <div className="p-4 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-black text-sm text-[#111111]">
                      {activeBatch.name}
                    </p>
                    <p className="text-[11px] text-[#8A939B]">
                      {activeBatch.periodStart} → {activeBatch.periodEnd} •{" "}
                      {visibleBatchPayslips.length} payslips
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-6">
                    <div>
                      <p className="font-black text-sm text-[#111111]">
                        {batchEmployerCost.toLocaleString()} KSh
                      </p>
                      <p className="text-[11px] text-[#8A939B]">employer cost</p>
                    </div>
                    <div>
                      <p className="font-black text-sm text-[#111111]">
                        {batchGrossWage.toLocaleString()} KSh
                      </p>
                      <p className="text-[11px] text-[#8A939B]">gross</p>
                    </div>
                    <div>
                      <p className="font-black text-sm text-[#111111]">
                        {batchNetWage.toLocaleString()} KSh
                      </p>
                      <p className="text-[11px] text-[#8A939B]">net</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 font-black">
                    <span className="px-2.5 py-1 rounded bg-emerald-600 text-white">
                      Ready
                    </span>
                    <span>→</span>
                    <span
                      className={`px-2.5 py-1 rounded ${
                        activeBatch.status === "DONE" ||
                        activeBatch.status === "PAID"
                          ? "bg-emerald-600 text-white"
                          : "bg-white border border-[#8A939B]/30 text-[#8A939B]"
                      }`}
                    >
                      Done
                    </span>
                    <span>→</span>
                    <span
                      className={`px-2.5 py-1 rounded ${
                        activeBatch.status === "PAID"
                          ? "bg-purple-900 text-white"
                          : "bg-white border border-[#8A939B]/30 text-[#8A939B]"
                      }`}
                    >
                      Paid
                    </span>
                  </div>
                </div>
              )}

              {visibleBatchPayslips.length > 0 && (
                <div className="overflow-x-auto border border-[#8A939B]/20 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-[#F8F9FA] border-b border-[#8A939B]/20 text-[#8A939B] font-extrabold">
                        <th className="py-2.5 px-3">Employee</th>
                        <th className="py-2.5 px-3">Employer Cost</th>
                        <th className="py-2.5 px-3">Basic Wage</th>
                        <th className="py-2.5 px-3">Gross Wage</th>
                        <th className="py-2.5 px-3">Net Wage</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visibleBatchPayslips.map((slip) => (
                        <tr
                          key={slip.id}
                          onClick={() => {
                            setSelectedPayslipForm(slip);
                            setPayslipFormTab("worked_days");
                          }}
                          className="border-b border-[#8A939B]/15 hover:bg-[#FFC300]/10 cursor-pointer"
                        >
                          <td className="py-2.5 px-3 font-black text-[#111111]">
                            {slip.employeeName}
                          </td>
                          <td className="py-2.5 px-3">
                            {slip.employerCost.toLocaleString()} KSh
                          </td>
                          <td className="py-2.5 px-3">
                            {slip.proratedBasicSalary.toLocaleString()} KSh
                          </td>
                          <td className="py-2.5 px-3">
                            {slip.grossSalary.toLocaleString()} KSh
                          </td>
                          <td className="py-2.5 px-3 font-black text-emerald-700">
                            {slip.netSalary.toLocaleString()} KSh
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                                slip.paymentStatus === "PAID"
                                  ? "bg-purple-900 text-white"
                                  : slip.status === "DONE"
                                  ? "bg-emerald-600 text-white"
                                  : "bg-cyan-600 text-white"
                              }`}
                            >
                              {slip.paymentStatus === "PAID"
                                ? "Paid"
                                : slip.status === "DONE"
                                ? "Done"
                                : "Draft"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          ONGLET 8 : USERS & ROLES (Accès ERP)
      ===================================================================== */}
      {activeTab === "access" && (
        <div className="space-y-6">
        <div className="bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3">
          <div>
            <h2 className="text-sm font-black text-[#111111]">
              Demandes d’accès — Chefs de Département (
              {accessRequests.filter((r) => r.status === "PENDING").length} en attente)
            </h2>
            <p className="text-xs text-[#8A939B]">
              Le RH propose l’accès d’un nouveau Chef de Département, le DG valide et le
              compte est créé avec un mot de passe temporaire.
            </p>
          </div>
          {accessRequests.length === 0 ? (
            <p className="text-xs text-[#8A939B]">Aucune demande d’accès.</p>
          ) : (
            <div className="space-y-2">
              {accessRequests.map((r) => (
                <div
                  key={r.id}
                  className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-black text-[#111111]">
                      {r.employeeName} • {r.role}
                    </p>
                    <p className="text-[11px] text-[#8A939B]">
                      {r.email} • demandé par {r.requestedBy} le {r.requestedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        r.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : r.status === "REJECTED"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {r.status === "APPROVED"
                        ? "Approuvée"
                        : r.status === "REJECTED"
                        ? "Rejetée"
                        : "En attente"}
                    </span>
                    {isDG && r.status === "PENDING" && (
                      <>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={() => handleApproveAccessRequest(r)}
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer disabled:opacity-50"
                        >
                          Approuver
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRejectAccessRequest(r)}
                          className="px-3 py-1 rounded-lg bg-rose-100 text-rose-800 font-bold cursor-pointer"
                        >
                          Rejeter
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {currentRole === "OWNER_DG" && (
            <form
              onSubmit={handleCreateUser}
              className="lg:col-span-5 bg-white border border-[#8A939B]/30 rounded-2xl p-5 space-y-3.5"
            >
              <h2 className="text-sm font-black text-[#111111]">
                Créer un Compte Utilisateur ERP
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
                placeholder="Email *"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
              />
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Téléphone"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => setPassword(generateTempPassword())}
                  className="px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs font-bold cursor-pointer"
                >
                  Régénérer
                </button>
              </div>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as DeptRole)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35 text-xs font-bold"
              >
                <option value="COMMERCIAL">COMMERCIAL</option>
                <option value="FINANCE">FINANCE</option>
                <option value="LOGISTICS">LOGISTICS</option>
                <option value="HR">HR</option>
                <option value="OWNER_DG">OWNER_DG</option>
              </select>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold text-xs cursor-pointer"
              >
                Créer le compte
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
            <div className="space-y-2.5">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-black text-[#111111] flex items-center gap-1.5">
                      {m.name}
                      {m.role === "OWNER_DG" && (
                        <span className="px-2 py-0.5 rounded-full bg-[#111111] text-[#FFC300] text-[10px] font-extrabold inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          Protégé
                        </span>
                      )}
                    </p>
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
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-white border border-[#8A939B]/30 font-bold">
                        {m.role}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        </div>
      )}

      {/* =====================================================================
          MODALES : ARCHIVE EMPLOYEE, PAYSLIP PRINTOUT, REFUSE, CHATTER, MEETING & JOB PAGE
      ===================================================================== */}
      {showArchiveModal && selectedEmployee && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleArchiveEmployee}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black">
                Employee Termination — {selectedEmployee.name}
              </h3>
              <button
                type="button"
                onClick={() => setShowArchiveModal(false)}
                className="cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block font-bold mb-1">Departure Reason</label>
              <select
                value={departureReason}
                onChange={(e) => setDepartureReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
              >
                <option value="Resigned">Resigned</option>
                <option value="Terminated">Terminated</option>
                <option value="End of Contract">End of Contract</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Contract End Date</label>
              <input
                type="date"
                value={contractEndDateInput}
                onChange={(e) => setContractEndDateInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Private Email</label>
              <input
                type="email"
                value={privateEmailInput}
                onChange={(e) => setPrivateEmailInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
              />
            </div>
            <label className="inline-flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={archiveUserToo}
                onChange={(e) => setArchiveUserToo(e.target.checked)}
              />
              Archiver aussi son compte User associé
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowArchiveModal(false)}
                className="px-3.5 py-2 rounded-xl border border-[#8A939B]/30 font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 text-white font-extrabold cursor-pointer"
              >
                Apply Archive
              </button>
            </div>
          </form>
        </div>
      )}

      {printoutPayslip && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#8A939B]/20 pb-3">
              <h3 className="text-base font-black">
                {printoutPayslip.reference}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
                >
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setPrintoutPayslip(null)}
                  className="p-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="font-black uppercase text-[11px] text-[#8A939B]">
                  Employee Information
                </p>
                <p>
                  <strong>Name :</strong> {printoutPayslip.employeeName}
                </p>
                <p>
                  <strong>Job Position :</strong> {printoutPayslip.jobTitle}
                </p>
                <p>
                  <strong>Department :</strong> {printoutPayslip.departmentName}
                </p>
              </div>
              <div className="space-y-1">
                <p className="font-black uppercase text-[11px] text-[#8A939B]">
                  Other Information
                </p>
                <p>
                  <strong>Contract Wage :</strong>{" "}
                  {printoutPayslip.basicSalary.toLocaleString()} KSh
                </p>
                <p>
                  <strong>Pay Period :</strong> {printoutPayslip.periodLabel}
                </p>
                <p>
                  <strong>Working Schedule :</strong> 40.0 Hours / Week
                </p>
              </div>
            </div>

            <div className="border-t border-[#8A939B]/20 pt-3 space-y-1.5">
              <p className="font-black uppercase text-[11px] text-[#8A939B]">
                Earnings & Summary
              </p>
              {printoutPayslip.workedDaysLines.map((w, idx) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {w.description} ({w.days.toFixed(1)} d • {w.hours} h)
                  </span>
                  <strong>{w.amount.toLocaleString()} KSh</strong>
                </div>
              ))}
              <div className="flex justify-between pt-1">
                <span>Food Allowance</span>
                <strong>
                  {printoutPayslip.foodAllowance.toLocaleString()} KSh
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Airtime Allowance</span>
                <strong>
                  {printoutPayslip.airtimeAllowance.toLocaleString()} KSh
                </strong>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#8A939B]/20 text-sm font-black text-emerald-700">
                <span>Net Wage</span>
                <span>{printoutPayslip.netSalary.toLocaleString()} KSh</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {refusingAppId && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmRefuse}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black">Refuser la candidature</h3>
              <button
                type="button"
                onClick={() => setRefusingAppId(null)}
                className="cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <select
              value={selectedRefuseReasonName}
              onChange={(e) => setSelectedRefuseReasonName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
            >
              {refuseReasons.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.name}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={sendRefuseEmail}
                onChange={(e) => setSendRefuseEmail(e.target.checked)}
              />
              Envoyer un email de refus au candidat
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRefusingAppId(null)}
                className="px-3.5 py-2 rounded-xl border border-[#8A939B]/30 font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-rose-600 text-white font-extrabold cursor-pointer"
              >
                Confirmer le refus
              </button>
            </div>
          </form>
        </div>
      )}

      {chatterAppId && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSendChatterMessage}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3.5 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black">Envoyer une offre / message</h3>
              <button
                type="button"
                onClick={() => setChatterAppId(null)}
                className="cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={3}
              required
              value={chatterMessageBody}
              onChange={(e) => setChatterMessageBody(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
            />
            <input
              type="text"
              value={chatterAttachmentName}
              onChange={(e) => setChatterAttachmentName(e.target.value)}
              placeholder="Pièce jointe (ex. Job_Offer.pdf)"
              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
            />
            <label className="inline-flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={moveToContractProposal}
                onChange={(e) => setMoveToContractProposal(e.target.checked)}
              />
              Déplacer vers Contract Proposal
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setChatterAppId(null)}
                className="px-3.5 py-2 rounded-xl border border-[#8A939B]/30 font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
              >
                Envoyer
              </button>
            </div>
          </form>
        </div>
      )}

      {meetingAppId && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleScheduleMeeting}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3.5 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black">Planifier un entretien</h3>
              <button
                type="button"
                onClick={() => setMeetingAppId(null)}
                className="cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={meetingTitle}
              onChange={(e) => setMeetingTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
            />
            <input
              type="datetime-local"
              value={meetingDateTime}
              onChange={(e) => setMeetingDateTime(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
            />
            <input
              type="text"
              value={meetingAttendees}
              onChange={(e) => setMeetingAttendees(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
            />
            <label className="inline-flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={moveToFirstInterview}
                onChange={(e) => setMoveToFirstInterview(e.target.checked)}
              />
              Déplacer vers First interview
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMeetingAppId(null)}
                className="px-3.5 py-2 rounded-xl border border-[#8A939B]/30 font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {jobPageModalJob && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitJobPageApplication}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-3.5 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black">
                Postuler — {jobPageModalJob.title}
              </h3>
              <button
                type="button"
                onClick={() => setJobPageModalJob(null)}
                className="cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              value={applyCandidateName}
              onChange={(e) => setApplyCandidateName(e.target.value)}
              placeholder="Votre nom complet *"
              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
            />
            <input
              type="email"
              value={applyCandidateEmail}
              onChange={(e) => setApplyCandidateEmail(e.target.value)}
              placeholder="Votre email"
              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
            />
            <input
              type="text"
              value={applyCandidatePhone}
              onChange={(e) => setApplyCandidatePhone(e.target.value)}
              placeholder="Téléphone"
              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
            />
            <input
              type="text"
              value={applyResumeFileName}
              onChange={(e) => setApplyResumeFileName(e.target.value)}
              placeholder="Nom du CV (ex. Resume.pdf)"
              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
            />
            <textarea
              rows={2}
              value={applyCoverNote}
              onChange={(e) => setApplyCoverNote(e.target.value)}
              placeholder="Message de motivation"
              className="w-full px-3 py-2 rounded-xl bg-[#F8F9FA] border border-[#8A939B]/35"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setJobPageModalJob(null)}
                className="px-3.5 py-2 rounded-xl border border-[#8A939B]/30 font-bold cursor-pointer"
              >
                Fermer
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#111111] text-[#FFC300] font-extrabold cursor-pointer"
              >
                Envoyer candidature
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}