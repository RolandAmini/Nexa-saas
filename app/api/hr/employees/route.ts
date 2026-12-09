import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeDeptRole } from "@/lib/nexa-org";
import { ensureCompanyHrBootstrap } from "@/lib/nexa-hr";

function canManageHr(actorRole?: string | null): boolean {
  const role = normalizeDeptRole(actorRole);
  return role === "OWNER_DG" || role === "HR";
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organizationId")?.trim();

    if (!organizationId) {
      return NextResponse.json(
        { error: "ID de l'organisation requis." },
        { status: 400 }
      );
    }

    await ensureCompanyHrBootstrap(organizationId);

    const employees = await prisma.employee.findMany({
      where: { organizationId },
      include: {
        department: { select: { id: true, name: true } },
        jobPosition: { select: { id: true, title: true } },
        manager: { select: { id: true, name: true, jobTitle: true } },
        subordinates: { select: { id: true, name: true, jobTitle: true } },
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ employees }, { status: 200 });
  } catch (error) {
    console.error("Erreur GET /api/hr/employees :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors du chargement des employés." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const organizationId = String(body?.organizationId || "").trim();
    const name = String(body?.name || "").trim();

    if (!organizationId || !name) {
      return NextResponse.json(
        { error: "Organisation et nom de l'employé requis." },
        { status: 400 }
      );
    }

    if (body?.actorRole !== undefined && !canManageHr(body.actorRole)) {
      return NextResponse.json(
        { error: "Accès refusé : réservé au DG et aux RH." },
        { status: 403 }
      );
    }

    const org = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!org) {
      return NextResponse.json(
        { error: "Organisation introuvable." },
        { status: 404 }
      );
    }

    const defaultWorkAddress = [org.name, org.address, org.city, org.zipCode]
      .filter(Boolean)
      .join(", ");

    let resolvedJobTitle = body?.jobTitle ? String(body.jobTitle).trim() : null;
    const jobPositionId = body?.jobPositionId ? String(body.jobPositionId).trim() : null;

    if (!resolvedJobTitle && jobPositionId) {
      const pos = await prisma.jobPosition.findUnique({
        where: { id: jobPositionId },
      });
      if (pos) resolvedJobTitle = pos.title;
    }

    const employee = await prisma.employee.create({
      data: {
        name,
        jobTitle: resolvedJobTitle,
        workEmail: body?.workEmail ? String(body.workEmail).trim().toLowerCase() : null,
        workPhone: body?.workPhone ? String(body.workPhone).trim() : null,
        workMobile: body?.workMobile ? String(body.workMobile).trim() : null,
        workAddress: body?.workAddress
          ? String(body.workAddress).trim()
          : defaultWorkAddress || null,
        contractType: body?.contractType ? String(body.contractType).trim() : "CDI",
        hireDate: body?.hireDate ? new Date(body.hireDate) : null,
        baseSalary:
          body?.baseSalary !== undefined && body.baseSalary !== ""
            ? Number(body.baseSalary)
            : null,
        nationalId: body?.nationalId ? String(body.nationalId).trim() : null,
        emergencyContact: body?.emergencyContact
          ? String(body.emergencyContact).trim()
          : null,
        active: body?.active !== undefined ? Boolean(body.active) : true,
        organizationId,
        userId: body?.userId ? String(body.userId).trim() : null,
        departmentId: body?.departmentId ? String(body.departmentId).trim() : null,
        jobPositionId,
        managerId: body?.managerId ? String(body.managerId).trim() : null,
      },
      include: {
        department: { select: { id: true, name: true } },
        jobPosition: { select: { id: true, title: true } },
        manager: { select: { id: true, name: true, jobTitle: true } },
        subordinates: { select: { id: true, name: true, jobTitle: true } },
        user: { select: { id: true, email: true, name: true } },
      },
    });

    return NextResponse.json({ employee }, { status: 201 });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Cet utilisateur ERP est déjà lié à une fiche employé." },
        { status: 409 }
      );
    }
    console.error("Erreur POST /api/hr/employees :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de la création de l'employé." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const id = String(body?.id || "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "ID de l'employé requis." },
        { status: 400 }
      );
    }

    if (body?.actorRole !== undefined && !canManageHr(body.actorRole)) {
      return NextResponse.json(
        { error: "Accès refusé : réservé au DG et aux RH." },
        { status: 403 }
      );
    }

    if (body?.managerId && body.managerId === id) {
      return NextResponse.json(
        { error: "Un employé ne peut pas être son propre manager." },
        { status: 400 }
      );
    }

    const data: Record<string, any> = {};
    if (body?.name !== undefined) data.name = String(body.name).trim();
    if (body?.jobTitle !== undefined) data.jobTitle = String(body.jobTitle).trim() || null;
    if (body?.workEmail !== undefined)
      data.workEmail = String(body.workEmail).trim().toLowerCase() || null;
    if (body?.workPhone !== undefined) data.workPhone = String(body.workPhone).trim() || null;
    if (body?.workMobile !== undefined) data.workMobile = String(body.workMobile).trim() || null;
    if (body?.workAddress !== undefined)
      data.workAddress = String(body.workAddress).trim() || null;
    if (body?.contractType !== undefined)
      data.contractType = String(body.contractType).trim() || null;
    if (body?.hireDate !== undefined)
      data.hireDate = body.hireDate ? new Date(body.hireDate) : null;
    if (body?.baseSalary !== undefined)
      data.baseSalary =
        body.baseSalary === "" || body.baseSalary === null ? null : Number(body.baseSalary);
    if (body?.nationalId !== undefined) data.nationalId = String(body.nationalId).trim() || null;
    if (body?.emergencyContact !== undefined)
      data.emergencyContact = String(body.emergencyContact).trim() || null;
    if (body?.active !== undefined) data.active = Boolean(body.active);
    if (body?.departmentId !== undefined) data.departmentId = body.departmentId || null;
    if (body?.jobPositionId !== undefined) data.jobPositionId = body.jobPositionId || null;
    if (body?.managerId !== undefined) data.managerId = body.managerId || null;
    if (body?.userId !== undefined) data.userId = body.userId || null;

    const employee = await prisma.employee.update({
      where: { id },
      data,
      include: {
        department: { select: { id: true, name: true } },
        jobPosition: { select: { id: true, title: true } },
        manager: { select: { id: true, name: true, jobTitle: true } },
        subordinates: { select: { id: true, name: true, jobTitle: true } },
        user: { select: { id: true, email: true, name: true } },
      },
    });

    return NextResponse.json({ employee }, { status: 200 });
  } catch (error) {
    console.error("Erreur PATCH /api/hr/employees :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de la mise à jour de l'employé." },
      { status: 500 }
    );
  }
}