import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeDeptRole } from "@/lib/nexa-org";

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

    const jobPositions = await prisma.jobPosition.findMany({
      where: { organizationId },
      include: {
        department: {
          select: { id: true, name: true },
        },
        _count: {
          select: { employees: true, applications: true },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ jobPositions }, { status: 200 });
  } catch (error) {
    console.error("Erreur GET /api/hr/job-positions :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors du chargement des postes." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const organizationId = String(body?.organizationId || "").trim();
    const title = String(body?.title || "").trim();
    const departmentId = body?.departmentId ? String(body.departmentId).trim() : null;
    const description = body?.description ? String(body.description).trim() : null;
    const jobSummary = body?.jobSummary ? String(body.jobSummary).trim() : null;
    const applicationEmail = body?.applicationEmail
      ? String(body.applicationEmail).trim().toLowerCase()
      : null;
    const expectedHires =
      typeof body?.expectedHires === "number" && body.expectedHires > 0
        ? Math.floor(body.expectedHires)
        : 1;
    const isPublished = Boolean(body?.isPublished);
    const recruitmentStatus = body?.recruitmentStatus
      ? String(body.recruitmentStatus).trim().toUpperCase()
      : "RECRUITING";

    if (!organizationId || !title) {
      return NextResponse.json(
        { error: "Organisation et intitulé du poste requis." },
        { status: 400 }
      );
    }

    if (body?.actorRole !== undefined && !canManageHr(body.actorRole)) {
      return NextResponse.json(
        { error: "Accès refusé : réservé au DG et aux RH." },
        { status: 403 }
      );
    }

    const jobPosition = await prisma.jobPosition.create({
      data: {
        title,
        description,
        jobSummary,
        applicationEmail,
        expectedHires,
        isPublished,
        recruitmentStatus,
        departmentId: departmentId || null,
        organizationId,
      },
      include: {
        department: {
          select: { id: true, name: true },
        },
        _count: {
          select: { employees: true, applications: true },
        },
      },
    });

    return NextResponse.json({ jobPosition }, { status: 201 });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Ce poste existe déjà dans l'organisation." },
        { status: 409 }
      );
    }
    console.error("Erreur POST /api/hr/job-positions :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de la création du poste." },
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
        { error: "ID du poste requis." },
        { status: 400 }
      );
    }

    if (body?.actorRole !== undefined && !canManageHr(body.actorRole)) {
      return NextResponse.json(
        { error: "Accès refusé : réservé au DG et aux RH." },
        { status: 403 }
      );
    }

    const data: Record<string, any> = {};
    if (body?.title !== undefined) data.title = String(body.title).trim();
    if (body?.description !== undefined)
      data.description = body.description ? String(body.description).trim() : null;
    if (body?.jobSummary !== undefined)
      data.jobSummary = body.jobSummary ? String(body.jobSummary).trim() : null;
    if (body?.applicationEmail !== undefined)
      data.applicationEmail = body.applicationEmail
        ? String(body.applicationEmail).trim().toLowerCase()
        : null;
    if (body?.departmentId !== undefined)
      data.departmentId = body.departmentId || null;
    if (body?.expectedHires !== undefined) {
      const parsedHires = Number(body.expectedHires);
      data.expectedHires = Number.isFinite(parsedHires) && parsedHires > 0 ? Math.floor(parsedHires) : 1;
    }
    if (body?.isPublished !== undefined) data.isPublished = Boolean(body.isPublished);
    if (body?.recruitmentStatus !== undefined)
      data.recruitmentStatus = String(body.recruitmentStatus).trim().toUpperCase();

    const jobPosition = await prisma.jobPosition.update({
      where: { id },
      data,
      include: {
        department: {
          select: { id: true, name: true },
        },
        _count: {
          select: { employees: true, applications: true },
        },
      },
    });

    return NextResponse.json({ jobPosition }, { status: 200 });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Un poste avec cet intitulé existe déjà." },
        { status: 409 }
      );
    }
    console.error("Erreur PATCH /api/hr/job-positions :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de la mise à jour du poste." },
      { status: 500 }
    );
  }
}