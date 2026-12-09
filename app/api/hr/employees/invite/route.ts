import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { normalizeDeptRole } from "@/lib/nexa-org";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const employeeId = String(body?.employeeId || "").trim();
    const organizationId = String(body?.organizationId || "").trim();
    const actorRole = normalizeDeptRole(body?.actorRole);
    const assignedRole = normalizeDeptRole(body?.role || "COMMERCIAL");
    const rawPassword = String(body?.password || "").trim();

    if (actorRole !== "OWNER_DG" && actorRole !== "HR") {
      return NextResponse.json(
        { error: "Accès refusé : réservé au DG et aux RH." },
        { status: 403 }
      );
    }

    if (!employeeId || !organizationId) {
      return NextResponse.json(
        { error: "employeeId et organizationId sont requis." },
        { status: 400 }
      );
    }

    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
    });

    if (!employee || employee.organizationId !== organizationId) {
      return NextResponse.json(
        { error: "Fiche employé introuvable." },
        { status: 404 }
      );
    }

    const email = String(body?.email || employee.workEmail || "")
      .trim()
      .toLowerCase();

    if (!email) {
      return NextResponse.json(
        { error: "Veuillez renseigner un Work Email pour inviter cet employé." },
        { status: 400 }
      );
    }

    const tempPassword = rawPassword || "Nexa@2026";
    const passwordHash = await hashPassword(tempPassword);

    const user = await prisma.user.upsert({
      where: { email },
      update: {
        name: employee.name,
        passwordHash,
      },
      create: {
        email,
        name: employee.name,
        passwordHash,
      },
    });

    const existingMembership = await prisma.membership.findFirst({
      where: { userId: user.id, organizationId },
    });

    const membership = existingMembership
      ? await prisma.membership.update({
          where: { id: existingMembership.id },
          data: { role: assignedRole },
        })
      : await prisma.membership.create({
          data: {
            userId: user.id,
            organizationId,
            role: assignedRole,
          },
        });

    const updatedEmployee = await prisma.employee.update({
      where: { id: employee.id },
      data: {
        userId: user.id,
        workEmail: email,
      },
      include: {
        department: { select: { id: true, name: true } },
        jobPosition: { select: { id: true, title: true } },
        manager: { select: { id: true, name: true, jobTitle: true } },
        subordinates: { select: { id: true, name: true, jobTitle: true } },
        user: { select: { id: true, email: true, name: true } },
      },
    });

    return NextResponse.json(
      {
        employee: updatedEmployee,
        membership,
        credentials: { email, password: tempPassword, role: assignedRole },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("POST /api/hr/employees/invite error:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'invitation de l'employé." },
      { status: 500 }
    );
  }
}