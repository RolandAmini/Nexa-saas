import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 1. LISTER LES CLIENTS (Filtrés par organisation pour le multi-tenant)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organizationId")?.trim();
    const search = searchParams.get("search")?.trim();

    if (!organizationId) {
      return NextResponse.json(
        { error: "L'identifiant de l'organisation est requis." },
        { status: 400 }
      );
    }

    const where: any = { organizationId };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ];
    }

    const clients = await prisma.client.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ clients }, { status: 200 });
  } catch (error: any) {
    console.error("Erreur lors de la récupération des clients :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}

// 2. CRÉER UN NOUVEAU CLIENT
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const organizationId = String(body?.organizationId || "").trim();
    const email = body?.email ? String(body.email).trim().toLowerCase() : null;
    const phone = body?.phone ? String(body.phone).trim() : null;
    const address = body?.address ? String(body.address).trim() : null;

    if (!name || !organizationId) {
      return NextResponse.json(
        { error: "Le nom du client et l'organisation sont obligatoires." },
        { status: 400 }
      );
    }

    const client = await prisma.client.create({
      data: {
        name,
        email,
        phone,
        address,
        organizationId,
      },
    });

    return NextResponse.json(
      { message: "Client créé avec succès !", client },
      { status: 201 }
    );
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Un client avec cet identifiant ou email existe déjà." },
        { status: 409 }
      );
    }
    if (error?.code === "P2003") {
      return NextResponse.json(
        { error: "Organisation introuvable." },
        { status: 400 }
      );
    }
    console.error("Erreur lors de la création du client :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}

// 3. METTRE À JOUR UN CLIENT
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const id = String(body?.id || "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "L'identifiant du client est requis." },
        { status: 400 }
      );
    }

    const existing = await prisma.client.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Client introuvable." },
        { status: 404 }
      );
    }

    const nextName = body?.name !== undefined ? String(body.name).trim() : existing.name;
    if (!nextName) {
      return NextResponse.json(
        { error: "Le nom du client ne peut pas être vide." },
        { status: 400 }
      );
    }

    const client = await prisma.client.update({
      where: { id },
      data: {
        name: nextName,
        ...(body?.email !== undefined && {
          email: body.email ? String(body.email).trim().toLowerCase() : null,
        }),
        ...(body?.phone !== undefined && {
          phone: body.phone ? String(body.phone).trim() : null,
        }),
        ...(body?.address !== undefined && {
          address: body.address ? String(body.address).trim() : null,
        }),
      },
    });

    return NextResponse.json(
      { message: "Client mis à jour avec succès !", client },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Erreur lors de la mise à jour du client :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}

// 4. SUPPRIMER UN CLIENT
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();

    if (!id) {
      return NextResponse.json(
        { error: "L'identifiant du client est requis." },
        { status: 400 }
      );
    }

    const existing = await prisma.client.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Client introuvable." },
        { status: 404 }
      );
    }

    await prisma.client.delete({ where: { id } });

    return NextResponse.json(
      { message: "Client supprimé avec succès." },
      { status: 200 }
    );
  } catch (error: any) {
    if (error?.code === "P2003") {
      return NextResponse.json(
        { error: "Impossible de supprimer ce client car il est lié à des factures ou livraisons." },
        { status: 409 }
      );
    }
    console.error("Erreur lors de la suppression du client :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}