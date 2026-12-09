import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export interface WorkedDayLine {
  type: "Attendance" | "Unpaid" | "Paid Time Off";
  description: string;
  days: number;
  hours: string;
  amount: number;
}

export interface SalaryInputLine {
  id: string;
  description: string;
  code: string;
  amount: number;
}

export interface SalaryComputationLine {
  name: string;
  quantity: number;
  ratePercent: number;
  amount: number;
  total: number;
  kind: "earning" | "deduction" | "subtotal" | "net";
}

function parseJsonSafe<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function formatHoursFromDays(days: number): string {
  const totalMinutes = Math.round(Math.max(0, days) * 8 * 60);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

function buildComputationLines(params: {
  proratedBasicSalary: number;
  foodAllowance: number;
  airtimeAllowance: number;
  medicalInsurance: number;
  inputsTotal: number;
  grossSalary: number;
  nssfDeduction: number;
  shifDeduction: number;
  housingLevy: number;
  payeTax: number;
  netSalary: number;
  isKenya: boolean;
}): SalaryComputationLine[] {
  const {
    proratedBasicSalary,
    foodAllowance,
    airtimeAllowance,
    medicalInsurance,
    inputsTotal,
    grossSalary,
    nssfDeduction,
    shifDeduction,
    housingLevy,
    payeTax,
    netSalary,
    isKenya,
  } = params;

  const lines: SalaryComputationLine[] = [
    {
      name: "Basic Salary",
      quantity: 1,
      ratePercent: 100,
      amount: proratedBasicSalary,
      total: proratedBasicSalary,
      kind: "earning",
    },
  ];

  if (foodAllowance > 0) {
    lines.push({
      name: "Food Allowance",
      quantity: 1,
      ratePercent: 100,
      amount: foodAllowance,
      total: foodAllowance,
      kind: "earning",
    });
  }

  if (airtimeAllowance > 0) {
    lines.push({
      name: "Airtime Allowance",
      quantity: 1,
      ratePercent: 100,
      amount: airtimeAllowance,
      total: airtimeAllowance,
      kind: "earning",
    });
  }

  if (medicalInsurance > 0) {
    lines.push({
      name: "Medical Insurance Allowance",
      quantity: 1,
      ratePercent: 100,
      amount: medicalInsurance,
      total: medicalInsurance,
      kind: "earning",
    });
  }

  if (inputsTotal !== 0) {
    lines.push({
      name: "Other Salary Inputs",
      quantity: 1,
      ratePercent: 100,
      amount: inputsTotal,
      total: inputsTotal,
      kind: "earning",
    });
  }

  lines.push({
    name: "Gross Wage",
    quantity: 1,
    ratePercent: 100,
    amount: grossSalary,
    total: grossSalary,
    kind: "subtotal",
  });

  if (isKenya) {
    const nssfTier1 = Math.min(480, Math.round(nssfDeduction * 0.25));
    const nssfTier2 = Math.max(0, Number((nssfDeduction - nssfTier1).toFixed(2)));

    lines.push(
      {
        name: "NSSF Tier 1 Employee Deduction",
        quantity: 1,
        ratePercent: 6,
        amount: -nssfTier1,
        total: -nssfTier1,
        kind: "deduction",
      },
      {
        name: "NSSF Tier 2 Employee Deduction",
        quantity: 1,
        ratePercent: 6,
        amount: -nssfTier2,
        total: -nssfTier2,
        kind: "deduction",
      },
      {
        name: "SHIF Deduction",
        quantity: 1,
        ratePercent: 2.75,
        amount: -shifDeduction,
        total: -shifDeduction,
        kind: "deduction",
      },
      {
        name: "Housing Levy (AHL)",
        quantity: 1,
        ratePercent: 1.5,
        amount: -housingLevy,
        total: -housingLevy,
        kind: "deduction",
      },
      {
        name: "PAYE Tax",
        quantity: 1,
        ratePercent: 100,
        amount: -payeTax,
        total: -payeTax,
        kind: "deduction",
      }
    );
  }

  lines.push({
    name: "Net Wage",
    quantity: 1,
    ratePercent: 100,
    amount: netSalary,
    total: netSalary,
    kind: "net",
  });

  return lines;
}

function computePayslipValues(params: {
  employee: {
    id: string;
    name: string;
    jobTitle?: string | null;
    department?: { name?: string | null } | null;
    jobPosition?: { title?: string | null } | null;
    baseSalary?: number | string | { toNumber?: () => number } | null;
    foodAllowance?: number | string | { toNumber?: () => number } | null;
    airtimeAllowance?: number | string | { toNumber?: () => number } | null;
    medicalInsurance?: number | string | { toNumber?: () => number } | null;
  };
  periodLabel: string;
  structureName: string;
  unpaidDaysCount: number;
  extraInputs?: SalaryInputLine[];
}) {
  const toNum = (
    v: number | string | { toNumber?: () => number } | null | undefined
  ) => {
    if (v === null || v === undefined) return 0;
    if (typeof v === "object" && typeof v.toNumber === "function") {
      return v.toNumber();
    }
    return Number(v) || 0;
  };

  const {
    employee,
    periodLabel,
    structureName,
    unpaidDaysCount,
    extraInputs = [],
  } = params;

  const contractBasic = Math.max(0, toNum(employee.baseSalary));
  const foodAllowance = Math.max(0, toNum(employee.foodAllowance));
  const airtimeAllowance = Math.max(0, toNum(employee.airtimeAllowance));
  const medicalInsurance = Math.max(0, toNum(employee.medicalInsurance));

  const workingDaysTotal = 22;
  const cleanUnpaidDays = Math.max(
    0,
    Math.min(workingDaysTotal, Number(unpaidDaysCount) || 0)
  );
  const workedDaysCount = Math.max(0, workingDaysTotal - cleanUnpaidDays);

  const proratedBasicSalary =
    workingDaysTotal > 0
      ? Number(((contractBasic * workedDaysCount) / workingDaysTotal).toFixed(2))
      : contractBasic;

  const inputsTotal = extraInputs.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );

  const grossSalary = Number(
    (
      proratedBasicSalary +
      foodAllowance +
      airtimeAllowance +
      medicalInsurance +
      inputsTotal
    ).toFixed(2)
  );

  const isKenya = structureName.toLowerCase().includes("kenya");
  const nssfDeduction = isKenya
    ? Math.min(4320, Math.round(proratedBasicSalary * 0.06))
    : 0;
  const shifDeduction = isKenya
    ? Math.max(300, Math.round(grossSalary * 0.0275))
    : 0;
  const housingLevy = isKenya ? Math.round(grossSalary * 0.015) : 0;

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

  const personalRelief = isKenya ? 2400 : 0;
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
  if (cleanUnpaidDays > 0) {
    workedDaysLines.push({
      type: "Unpaid",
      description: "Unpaid",
      days: cleanUnpaidDays,
      hours: formatHoursFromDays(cleanUnpaidDays),
      amount: 0,
    });
  }
  workedDaysLines.push({
    type: "Attendance",
    description: "Attendance",
    days: workedDaysCount,
    hours: formatHoursFromDays(workedDaysCount),
    amount: proratedBasicSalary,
  });

  const computationLines = buildComputationLines({
    proratedBasicSalary,
    foodAllowance,
    airtimeAllowance,
    medicalInsurance,
    inputsTotal,
    grossSalary,
    nssfDeduction,
    shifDeduction,
    housingLevy,
    payeTax,
    netSalary,
    isKenya,
  });

  return {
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
    unpaidDaysCount: cleanUnpaidDays,
    workedDaysJson: JSON.stringify(workedDaysLines),
    salaryInputsJson: JSON.stringify(extraInputs),
    salaryLinesJson: JSON.stringify(computationLines),
  };
}

function serializePayslip(row: any) {
  return {
    id: row.id,
    payRunId: row.payRunId,
    reference: `Salary Slip - ${row.employeeName} - ${row.periodLabel}`,
    employeeId: row.employeeId,
    employeeName: row.employeeName,
    jobTitle: row.jobTitle,
    departmentName: row.departmentName,
    periodLabel: row.periodLabel,
    structureName: row.structureName,
    computedOn: row.computedOn || row.createdAt?.toISOString?.().slice(0, 10) || "",
    basicSalary: Number(row.basicSalary) || 0,
    proratedBasicSalary: Number(row.proratedBasicSalary) || 0,
    foodAllowance: Number(row.foodAllowance) || 0,
    airtimeAllowance: Number(row.airtimeAllowance) || 0,
    medicalInsurance: Number(row.medicalInsurance) || 0,
    grossSalary: Number(row.grossSalary) || 0,
    nssfDeduction: Number(row.nssfDeduction) || 0,
    shifDeduction: Number(row.shifDeduction) || 0,
    housingLevy: Number(row.housingLevy) || 0,
    payeTax: Number(row.payeTax) || 0,
    netSalary: Number(row.netSalary) || 0,
    employerCost: Number(row.employerCost) || 0,
    workingDaysTotal: Number(row.workingDaysTotal) || 22,
    workedDaysCount: Number(row.workedDaysCount) || 22,
    unpaidDaysCount: Number(row.unpaidDaysCount) || 0,
    workedDaysLines: parseJsonSafe<WorkedDayLine[]>(row.workedDaysJson, []),
    salaryInputs: parseJsonSafe<SalaryInputLine[]>(row.salaryInputsJson, []),
    computationLines: parseJsonSafe<SalaryComputationLine[]>(
      row.salaryLinesJson,
      []
    ),
    status: row.status,
    paymentStatus: row.paymentStatus,
  };
}

export async function GET(req: NextRequest) {
  try {
    const organizationId = req.nextUrl.searchParams.get("organizationId");
    if (!organizationId) {
      return NextResponse.json(
        { error: "organizationId est requis." },
        { status: 400 }
      );
    }

    const [payRuns, leaveRequests] = await Promise.all([
      prisma.payRun.findMany({
        where: { organizationId },
        include: { payslips: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.leaveRequest.findMany({
        where: { organizationId },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const payslips = payRuns.flatMap((run) =>
      run.payslips.map((ps) => serializePayslip(ps))
    );

    return NextResponse.json({
      payRuns: payRuns.map((r) => ({
        id: r.id,
        name: r.name,
        periodStart: r.periodStart,
        periodEnd: r.periodEnd,
        status: r.status,
      })),
      payslips,
      leaveRequests,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erreur chargement paie." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, organizationId } = body;

    if (!organizationId) {
      return NextResponse.json(
        { error: "organizationId est requis." },
        { status: 400 }
      );
    }

    // 1. Mise à jour du Payslip State sur une demande de congé (Time Off)
    if (action === "UPDATE_LEAVE_STATE") {
      const { leaveId, payslipState } = body;
      const updated = await prisma.leaveRequest.update({
        where: { id: leaveId },
        data: { payslipState },
      });
      return NextResponse.json({ leaveRequest: updated });
    }

    // 2. Ajout d'une ligne dans Salary Inputs et recalcul du bulletin
    if (action === "ADD_SALARY_INPUT") {
      const { payslipId, code, description, amount } = body;
      const existing = await prisma.payslip.findUnique({
        where: { id: payslipId },
      });
      if (!existing) {
        return NextResponse.json(
          { error: "Bulletin introuvable." },
          { status: 404 }
        );
      }

      const currentInputs = parseJsonSafe<SalaryInputLine[]>(
        existing.salaryInputsJson,
        []
      );
      const amt = Number(amount) || 0;
      const nextInputs: SalaryInputLine[] = [
        ...currentInputs,
        {
          id: `inp-${Date.now()}`,
          code: String(code || "INPUT").trim(),
          description: String(description || "Adjustment").trim(),
          amount: amt,
        },
      ];

      const inputsTotal = nextInputs.reduce(
        (s, item) => s + (Number(item.amount) || 0),
        0
      );
      const nextGross = Number((Number(existing.grossSalary) + amt).toFixed(2));
      const nextNet = Number(
        Math.max(0, Number(existing.netSalary) + amt).toFixed(2)
      );
      const nextEmployerCost = Number(
        (Number(existing.employerCost) + amt).toFixed(2)
      );

      const updatedComputation = buildComputationLines({
        proratedBasicSalary: Number(existing.proratedBasicSalary) || 0,
        foodAllowance: Number(existing.foodAllowance) || 0,
        airtimeAllowance: Number(existing.airtimeAllowance) || 0,
        medicalInsurance: Number(existing.medicalInsurance) || 0,
        inputsTotal,
        grossSalary: nextGross,
        nssfDeduction: Number(existing.nssfDeduction) || 0,
        shifDeduction: Number(existing.shifDeduction) || 0,
        housingLevy: Number(existing.housingLevy) || 0,
        payeTax: Number(existing.payeTax) || 0,
        netSalary: nextNet,
        isKenya: existing.structureName.toLowerCase().includes("kenya"),
      });

      const updatedRow = await prisma.payslip.update({
        where: { id: payslipId },
        data: {
          salaryInputsJson: JSON.stringify(nextInputs),
          salaryLinesJson: JSON.stringify(updatedComputation),
          grossSalary: nextGross,
          netSalary: nextNet,
          employerCost: nextEmployerCost,
        },
      });

      return NextResponse.json({ payslip: serializePayslip(updatedRow) });
    }

    // 3. Génération d'un Pay Run + Bulletins depuis les employés actifs et congés COMPUTED_CURRENT
    if (action === "GENERATE_PAY_RUN") {
      const {
        periodLabel = "Jan 2026",
        structureName = "Kenya: Regular Pay",
        periodStart = "2026-01-01",
        periodEnd = "2026-01-31",
      } = body;

      const [dbEmployees, computedLeaves] = await Promise.all([
        prisma.employee.findMany({
          where: { organizationId, active: true },
          include: { department: true, jobPosition: true },
        }),
        prisma.leaveRequest.findMany({
          where: {
            organizationId,
            status: "APPROVED",
            timeOffType: "Unpaid",
            payslipState: "COMPUTED_CURRENT",
          },
        }),
      ]);

      const sourceEmployees =
        dbEmployees.length > 0 ? dbEmployees : body.employees || [];

      const createdRun = await prisma.payRun.create({
        data: {
          organizationId,
          name: `${periodLabel} - ${structureName}`,
          periodLabel,
          structureName,
          periodStart,
          periodEnd,
          status: "READY",
          payslips: {
            create: (sourceEmployees as any[]).map((emp) => {
              const unpaidDays = computedLeaves
                .filter(
                  (l) =>
                    l.employeeId === emp.id ||
                    l.employeeName.toLowerCase() ===
                      String(emp.name || "").toLowerCase()
                )
                .reduce((s, l) => s + (Number(l.days) || 0), 0);

              const computed = computePayslipValues({
                employee: emp,
                periodLabel,
                structureName,
                unpaidDaysCount: unpaidDays,
              });

              return {
                ...computed,
                status: "DRAFT",
                paymentStatus: "READY",
              };
            }),
          },
        },
        include: { payslips: true },
      });

      return NextResponse.json({
        payRun: {
          id: createdRun.id,
          name: createdRun.name,
          periodStart: createdRun.periodStart,
          periodEnd: createdRun.periodEnd,
          status: createdRun.status,
        },
        payslips: createdRun.payslips.map(serializePayslip),
      });
    }

    // 4. Fin de contrat / Archivage d'un employé (Employee Termination)
    if (action === "TERMINATE_EMPLOYEE") {
      const { employeeId, departureReason, contractEndDate, privateEmail } =
        body;
      if (!employeeId) {
        return NextResponse.json(
          { error: "employeeId est requis." },
          { status: 400 }
        );
      }

      const emp = await prisma.employee.findUnique({
        where: { id: employeeId },
      });
      if (!emp) {
        return NextResponse.json(
          { error: "Employé introuvable." },
          { status: 404 }
        );
      }

      const updatedEmp = await prisma.employee.update({
        where: { id: employeeId },
        data: {
          active: false,
          departureReason: departureReason || "Resigned",
          contractEndDate: contractEndDate
            ? new Date(contractEndDate)
            : new Date(),
          privateEmail: privateEmail || emp.privateEmail || emp.workEmail,
        },
      });

      return NextResponse.json({
        employee: updatedEmp,
        message: `Employé ${updatedEmp.name} archivé (${
          updatedEmp.departureReason
        }). Pensez aussi à archiver son compte User si nécessaire.`,
      });
    }

    return NextResponse.json({ error: "Action non supportée." }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erreur opération paie." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { payRunId, action } = body;

    if (!payRunId) {
      return NextResponse.json(
        { error: "payRunId est requis." },
        { status: 400 }
      );
    }

    if (action === "CONFIRM") {
      await prisma.payRun.update({
        where: { id: payRunId },
        data: { status: "DONE" },
      });
      await prisma.payslip.updateMany({
        where: { payRunId },
        data: { status: "DONE", paymentStatus: "DONE" },
      });
    } else if (action === "MARK_PAID") {
      await prisma.payRun.update({
        where: { id: payRunId },
        data: { status: "PAID" },
      });
      await prisma.payslip.updateMany({
        where: { payRunId },
        data: { status: "DONE", paymentStatus: "PAID" },
      });
    }

    const updatedRun = await prisma.payRun.findUnique({
      where: { id: payRunId },
      include: { payslips: true },
    });

    return NextResponse.json({
      payRun: updatedRun
        ? {
            id: updatedRun.id,
            name: updatedRun.name,
            periodStart: updatedRun.periodStart,
            periodEnd: updatedRun.periodEnd,
            status: updatedRun.status,
          }
        : null,
      payslips: updatedRun ? updatedRun.payslips.map(serializePayslip) : [],
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Erreur mise à jour Pay Run." },
      { status: 500 }
    );
  }
}