import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeDeptRole } from "@/lib/nexa-org";

function canManageHr(actorRole?: string | null): boolean {
  const role = normalizeDeptRole(actorRole);
  return role === "OWNER_DG" || role === "HR";
}

const VALID_STAGES = new Set(["NEW", "IN_PROGRESS", "HIRED", "REFUSED"]);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = String(searchParams.get("organizationId") || "").trim();
    const jobPositionId = String(searchParams.get("jobPositionId") || "").trim();
    const stage = String(searchParams.get("stage") || "").trim().toUpperCase();

    if (!organizationId) {
      return NextResponse.json(
        { error: "ID de l'organisation requis." },
        { status: 400 }
      );
    }

    const whereClause: Record<string, any> = { organizationId };
    if (jobPositionId) whereClause.jobPositionId = jobPositionId;
    if (stage && VALID_STAGES.has(stage)) whereClause.stage = stage;

    const [applications, allOrgApps, jobPositions] = await Promise.all([
      prisma.jobApplication.findMany({
        where: whereClause,
        include: {
          jobPosition: {
            select: {
              id: true,
              title: true,
              applicationEmail: true,
              isPublished: true,
              expectedHires: true,
              department: {
                select: { id: true, name: true },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.jobApplication.findMany({
        where: { organizationId },
        select: { stage: true },
      }),
      prisma.jobPosition.findMany({
        where: { organizationId },
        include: {
          department: { select: { id: true, name: true } },
          _count: { select: { applications: true, employees: true } },
        },
        orderBy: { createdAt: "asc" },
      }),
    ]);

    const counts = {
      total: allOrgApps.length,
      new: allOrgApps.filter((a) => a.stage === "NEW").length,
      inProgress: allOrgApps.filter((a) => a.stage === "IN_PROGRESS").length,
      hired: allOrgApps.filter((a) => a.stage === "HIRED").length,
      refused: allOrgApps.filter((a) => a.stage === "REFUSED").length,
    };

    return NextResponse.json(
      { applications, counts, jobPositions },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erreur GET /api/hr/recruitment :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors du chargement du recrutement." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const organizationId = String(body?.organizationId || "").trim();
    const jobPositionId = String(body?.jobPositionId || "").trim();
    const candidateName = String(body?.candidateName || "").trim();
    const email = body?.email ? String(body.email).trim().toLowerCase() : null;
    const phone = body?.phone ? String(body.phone).trim() : null;
    const notes = body?.notes ? String(body.notes).trim() : null;
    const rawStage = String(body?.stage || "NEW").trim().toUpperCase();
    const stage = VALID_STAGES.has(rawStage) ? rawStage : "NEW";

    if (body?.actorRole !== undefined && !canManageHr(body.actorRole)) {
      return NextResponse.json(
        { error: "Accès refusé : réservé au DG et aux RH." },
        { status: 403 }
      );
    }

    if (!organizationId || !jobPositionId || !candidateName) {
      return NextResponse.json(
        {
          error:
            "Organisation, poste (jobPositionId) et nom du candidat sont requis.",
        },
        { status: 400 }
      );
    }

    const jobPosition = await prisma.jobPosition.findUnique({
      where: { id: jobPositionId },
    });

    if (!jobPosition || jobPosition.organizationId !== organizationId) {
      return NextResponse.json(
        { error: "Poste introuvable dans cette organisation." },
        { status: 404 }
      );
    }

    const application = await prisma.jobApplication.create({
      data: {
        organizationId,
        jobPositionId,
        candidateName,
        email,
        phone,
        stage,
        notes,
      },
      include: {
        jobPosition: {
          select: {
            id: true,
            title: true,
            applicationEmail: true,
            isPublished: true,
            expectedHires: true,
            department: { select: { id: true, name: true } },
          },
        },
      },
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (error) {
    console.error("Erreur POST /api/hr/recruitment :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de l'ajout de la candidature." },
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
        { error: "ID de la candidature requis." },
        { status: 400 }
      );
    }

    if (body?.actorRole !== undefined && !canManageHr(body.actorRole)) {
      return NextResponse.json(
        { error: "Accès refusé : réservé au DG et aux RH." },
        { status: 403 }
      );
    }

    const existing = await prisma.jobApplication.findUnique({
      where: { id },
      include: {
        jobPosition: {
          include: {
            organization: true,
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Candidature introuvable." },
        { status: 404 }
      );
    }

    const data: Record<string, any> = {};
    let nextStage = existing.stage;

    if (body?.stage !== undefined) {
      const normalizedStage = String(body.stage).trim().toUpperCase();
      if (!VALID_STAGES.has(normalizedStage)) {
        return NextResponse.json(
          { error: "Étape de candidature invalide." },
          { status: 400 }
        );
      }
      data.stage = normalizedStage;
      nextStage = normalizedStage;
    }

    if (body?.notes !== undefined) {
      data.notes = body.notes ? String(body.notes).trim() : null;
    }
    if (body?.email !== undefined) {
      data.email = body.email ? String(body.email).trim().toLowerCase() : null;
    }
    if (body?.phone !== undefined) {
      data.phone = body.phone ? String(body.phone).trim() : null;
    }

    const updated = await prisma.jobApplication.update({
      where: { id },
      data,
      include: {
        jobPosition: {
          select: {
            id: true,
            title: true,
            applicationEmail: true,
            isPublished: true,
            expectedHires: true,
            department: { select: { id: true, name: true } },
          },
        },
      },
    });

    // Conversion automatique en fiche Employee lorsque la candidature passe à HIRED
    let createdEmployee = null;
    const shouldCreateEmployee =
      nextStage === "HIRED" && body?.createEmployee !== false;

    if (shouldCreateEmployee) {
      const alreadyExists = await prisma.employee.findFirst({
        where: {
          organizationId: existing.organizationId,
          name: { equals: existing.candidateName, mode: "insensitive" },
          jobPositionId: existing.jobPositionId,
        },
      });

      if (!alreadyExists) {
        const org = existing.jobPosition?.organization;
        const workAddress = org
          ? [org.name, org.address, org.city, org.zipCode].filter(Boolean).join(", ")
          : null;

        createdEmployee = await prisma.employee.create({
          data: {
            name: existing.candidateName,
            jobTitle: existing.jobPosition?.title || null,
            workEmail: updated.email,
            workPhone: updated.phone,
            workAddress,
            contractType: "Permanent",
            hireDate: new Date(),
            active: true,
            organizationId: existing.organizationId,
            departmentId: existing.jobPosition?.departmentId || null,
            jobPositionId: existing.jobPositionId,
          },
        });
      }
    }

    return NextResponse.json(
      { application: updated, createdEmployee },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erreur PATCH /api/hr/recruitment :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de la mise à jour de la candidature." },
      { status: 500 }
    );
  }
}