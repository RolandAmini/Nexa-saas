import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 1. LISTER LES PRODUITS & SERVICES (Filtrés par organisation)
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
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ products }, { status: 200 });
  } catch (error: any) {
    console.error("Erreur lors de la récupération des produits :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}

// 2. CRÉER UN NOUVEAU PRODUIT OU SERVICE
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const organizationId = String(body?.organizationId || "").trim();
    const description = body?.description ? String(body.description).trim() : null;
    const currency = String(body?.currency || "USD").trim().toUpperCase();
    const numericPrice = Number(body?.price);

    if (!name || body?.price === undefined || body?.price === "" || !organizationId) {
      return NextResponse.json(
        { error: "Le nom, le prix et l'organisation sont obligatoires." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      return NextResponse.json(
        { error: "Le prix doit être un nombre positif ou nul." },
        { status: 400 }
      );
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price: Number(numericPrice.toFixed(2)),
        currency,
        organizationId,
      },
    });

    return NextResponse.json(
      { message: "Produit ajouté au catalogue avec succès !", product },
      { status: 201 }
    );
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Un produit avec ce nom ou identifiant existe déjà." },
        { status: 409 }
      );
    }
    if (error?.code === "P2003") {
      return NextResponse.json(
        { error: "Organisation introuvable." },
        { status: 400 }
      );
    }
    console.error("Erreur lors de la création du produit :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}

// 3. METTRE À JOUR UN PRODUIT OU SERVICE
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const id = String(body?.id || "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "L'identifiant du produit est requis." },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Produit introuvable." },
        { status: 404 }
      );
    }

    const nextName = body?.name !== undefined ? String(body.name).trim() : existing.name;
    if (!nextName) {
      return NextResponse.json(
        { error: "Le nom du produit ne peut pas être vide." },
        { status: 400 }
      );
    }

    let nextPrice: number | undefined;
    if (body?.price !== undefined) {
      const parsedPrice = Number(body.price);
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return NextResponse.json(
          { error: "Le prix doit être un nombre positif ou nul." },
          { status: 400 }
        );
      }
      nextPrice = Number(parsedPrice.toFixed(2));
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        name: nextName,
        ...(body?.description !== undefined && {
          description: body.description ? String(body.description).trim() : null,
        }),
        ...(nextPrice !== undefined && { price: nextPrice }),
        ...(body?.currency && { currency: String(body.currency).trim().toUpperCase() }),
      },
    });

    return NextResponse.json(
      { message: "Produit mis à jour avec succès !", product },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Erreur lors de la mise à jour du produit :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}

// 4. SUPPRIMER UN PRODUIT OU SERVICE
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();

    if (!id) {
      return NextResponse.json(
        { error: "L'identifiant du produit est requis." },
        { status: 400 }
      );
    }

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Produit introuvable." },
        { status: 404 }
      );
    }

    await prisma.product.delete({ where: { id } });

    return NextResponse.json(
      { message: "Produit supprimé avec succès." },
      { status: 200 }
    );
  } catch (error: any) {
    if (error?.code === "P2003") {
      return NextResponse.json(
        { error: "Impossible de supprimer ce produit car il est lié à des lignes de facture." },
        { status: 409 }
      );
    }
    console.error("Erreur lors de la suppression du produit :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}