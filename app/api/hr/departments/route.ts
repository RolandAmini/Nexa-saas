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

    const departments = await prisma.department.findMany({
      where: { organizationId },
      include: {
        parent: {
          select: { id: true, name: true },
        },
        children: {
          select: { id: true, name: true },
        },
        manager: {
          select: { id: true, name: true, jobTitle: true },
        },
        _count: {
          select: { employees: true, jobPositions: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ departments }, { status: 200 });
  } catch (error) {
    console.error("Erreur GET /api/hr/departments :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors du chargement des départements." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const organizationId = String(body?.organizationId || "").trim();
    const name = String(body?.name || "").trim();
    const description = body?.description ? String(body.description).trim() : null;
    const managerId = body?.managerId ? String(body.managerId).trim() : null;
    const parentId = body?.parentId ? String(body.parentId).trim() : null;

    if (!organizationId || !name) {
      return NextResponse.json(
        { error: "Organisation et nom du département requis." },
        { status: 400 }
      );
    }

    if (body?.actorRole !== undefined && !canManageHr(body.actorRole)) {
      return NextResponse.json(
        { error: "Accès refusé : réservé au DG et aux RH." },
        { status: 403 }
      );
    }

    const department = await prisma.department.create({
      data: {
        name,
        description,
        organizationId,
        parentId: parentId || null,
        managerId: managerId || null,
      },
      include: {
        parent: {
          select: { id: true, name: true },
        },
        children: {
          select: { id: true, name: true },
        },
        manager: {
          select: { id: true, name: true, jobTitle: true },
        },
        _count: {
          select: { employees: true, jobPositions: true },
        },
      },
    });

    return NextResponse.json({ department }, { status: 201 });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Ce département existe déjà dans l'entreprise." },
        { status: 409 }
      );
    }
    console.error("Erreur POST /api/hr/departments :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de la création du département." },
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
        { error: "ID du département requis." },
        { status: 400 }
      );
    }

    if (body?.actorRole !== undefined && !canManageHr(body.actorRole)) {
      return NextResponse.json(
        { error: "Accès refusé : réservé au DG et aux RH." },
        { status: 403 }
      );
    }

    if (body?.parentId && body.parentId === id) {
      return NextResponse.json(
        { error: "Un département ne peut pas être son propre département parent." },
        { status: 400 }
      );
    }

    const data: Record<string, any> = {};
    if (body?.name !== undefined) data.name = String(body.name).trim();
    if (body?.description !== undefined)
      data.description = body.description ? String(body.description).trim() : null;
    if (body?.parentId !== undefined) data.parentId = body.parentId || null;
    if (body?.managerId !== undefined) data.managerId = body.managerId || null;

    const department = await prisma.department.update({
      where: { id },
      data,
      include: {
        parent: {
          select: { id: true, name: true },
        },
        children: {
          select: { id: true, name: true },
        },
        manager: {
          select: { id: true, name: true, jobTitle: true },
        },
        _count: {
          select: { employees: true, jobPositions: true },
        },
      },
    });

    return NextResponse.json({ department }, { status: 200 });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Un département avec ce nom existe déjà." },
        { status: 409 }
      );
    }
    console.error("Erreur PATCH /api/hr/departments :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de la mise à jour du département." },
      { status: 500 }
    );
  }
}