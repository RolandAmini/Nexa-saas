import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeDeptRole } from "@/lib/nexa-org";

function canManageOrgSettings(actorRole?: string | null): boolean {
  const normalized = normalizeDeptRole(actorRole);
  return normalized === "OWNER_DG" || normalized === "HR";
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

    const organization = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!organization) {
      return NextResponse.json(
        { error: "Organisation introuvable." },
        { status: 404 }
      );
    }

    return NextResponse.json({ organization }, { status: 200 });
  } catch (error) {
    console.error("Erreur récupération organisation :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de la récupération." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const body = await request.json();

    const organizationId = String(
      body?.organizationId || searchParams.get("organizationId") || ""
    ).trim();

    if (!organizationId) {
      return NextResponse.json(
        { error: "ID de l'organisation requis." },
        { status: 400 }
      );
    }

    // Si actorRole est fourni, on vérifie qu'il s'agit bien d'un DG ou RH
    if (body?.actorRole !== undefined && !canManageOrgSettings(body.actorRole)) {
      return NextResponse.json(
        {
          error:
            "Accès refusé : seuls le Directeur Général (DG) et les RH peuvent modifier les paramètres de l'organisation.",
        },
        { status: 403 }
      );
    }

    const existing = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Organisation introuvable." },
        { status: 404 }
      );
    }

    const data: Record<string, any> = {};

    if (body?.name !== undefined) {
      const nextName = String(body.name).trim();
      if (!nextName) {
        return NextResponse.json(
          { error: "Le nom de l'organisation ne peut pas être vide." },
          { status: 400 }
        );
      }
      data.name = nextName;
    }

    if (body?.taxId !== undefined) {
      data.taxId = String(body.taxId).trim() || null;
    }

    if (body?.address !== undefined) {
      data.address = String(body.address).trim() || null;
    }

    if (body?.logoUrl !== undefined) {
      data.logoUrl = String(body.logoUrl).trim() || null;
    }

    // Champs optionnels (à activer dans prisma/schema.prisma si tu souhaites les persister en base)
    if (body?.city !== undefined) {
      data.city = String(body.city).trim() || null;
    }
    if (body?.zipCode !== undefined) {
      data.zipCode = String(body.zipCode).trim() || null;
    }
    if (body?.phone !== undefined) {
      data.phone = String(body.phone).trim() || null;
    }
    if (body?.email !== undefined) {
      data.email = String(body.email).trim() || null;
    }

    const updatedOrg = await prisma.organization.update({
      where: { id: organizationId },
      data,
    });

    return NextResponse.json({ organization: updatedOrg }, { status: 200 });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Une organisation avec cet identifiant ou nom existe déjà." },
        { status: 409 }
      );
    }
    if (error?.code === "P2009" || error?.name === "PrismaClientValidationError") {
      return NextResponse.json(
        {
          error:
            "Un ou plusieurs champs envoyés ne sont pas encore définis dans le modèle Prisma Organization.",
        },
        { status: 400 }
      );
    }
    console.error("Erreur mise à jour organisation :", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de la mise à jour." },
      { status: 500 }
    );
  }
}