import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = new Set([
  "DRAFT",
  "SENT",
  "CONFIRMED",
  "PAID",
  "CANCELLED",
]);

function normalizeItems(items: unknown[]) {
  let totalAmount = 0;

  const formattedItems = items.map((raw: any) => {
    const quantity = Number(raw?.quantity);
    const unitPrice = Number(raw?.unitPrice);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      throw new Error("La quantité de chaque ligne doit être supérieure à 0.");
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new Error("Le prix unitaire de chaque ligne est invalide.");
    }

    const total = Number((quantity * unitPrice).toFixed(2));
    totalAmount = Number((totalAmount + total).toFixed(2));

    return {
      description: String(raw?.description || "Article").trim(),
      quantity,
      unitPrice,
      total,
      productId: raw?.productId ? String(raw.productId) : null,
    };
  });

  return { formattedItems, totalAmount };
}

// 1. LISTER LES DEVIS, COMMANDES & FACTURES
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organizationId")?.trim();
    const status = searchParams.get("status")?.trim().toUpperCase();

    if (!organizationId) {
      return NextResponse.json(
        { error: "L'identifiant de l'organisation est requis." },
        { status: 400 }
      );
    }

    const where: any = { organizationId };
    if (status && VALID_STATUSES.has(status)) {
      where.status = status;
    }

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        client: true,
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ invoices }, { status: 200 });
  } catch (error: any) {
    console.error("Erreur lors de la récupération des documents :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}

// 2. CRÉER UN DEVIS, BON DE COMMANDE OU FACTURE
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const invoiceNumber = String(body?.invoiceNumber || "").trim();
    const clientId = String(body?.clientId || "").trim();
    const organizationId = String(body?.organizationId || "").trim();
    const currency = String(body?.currency || "USD").trim().toUpperCase();
    const requestedStatus = String(body?.status || "DRAFT").trim().toUpperCase();
    const items = body?.items;

    if (!invoiceNumber || !clientId || !organizationId || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Informations incomplètes pour créer le document." },
        { status: 400 }
      );
    }

    const status = VALID_STATUSES.has(requestedStatus) ? requestedStatus : "DRAFT";
    const { formattedItems, totalAmount } = normalizeItems(items);

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber,
        currency,
        totalAmount,
        status,
        clientId,
        organizationId,
        items: {
          create: formattedItems,
        },
      },
      include: {
        client: true,
        items: {
          include: { product: true },
        },
      },
    });

    return NextResponse.json(
      { message: "Document créé avec succès !", invoice },
      { status: 201 }
    );
  } catch (error: any) {
    if (error?.message?.includes("quantité") || error?.message?.includes("prix unitaire")) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Ce numéro de document existe déjà dans cette organisation." },
        { status: 409 }
      );
    }
    console.error("Erreur lors de la création :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}

// 3. METTRE À JOUR UN DOCUMENT (Changement de statut / Remise en brouillon / Édition complète)
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const id = String(body?.id || "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "L'identifiant du document est requis." },
        { status: 400 }
      );
    }

    const existing = await prisma.invoice.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Document introuvable." },
        { status: 404 }
      );
    }

    const nextStatus = body?.status
      ? String(body.status).trim().toUpperCase()
      : undefined;

    if (nextStatus && !VALID_STATUSES.has(nextStatus)) {
      return NextResponse.json(
        { error: "Statut de document invalide." },
        { status: 400 }
      );
    }

    // Cas A : Édition complète d'un brouillon (mise à jour des lignes et du montant total)
    if (Array.isArray(body?.items) && body.items.length > 0) {
      const { formattedItems, totalAmount } = normalizeItems(body.items);

      const updatedInvoice = await prisma.$transaction(async (tx) => {
        await tx.invoiceItem.deleteMany({
          where: { invoiceId: id },
        });

        return tx.invoice.update({
          where: { id },
          data: {
            ...(body?.invoiceNumber && {
              invoiceNumber: String(body.invoiceNumber).trim(),
            }),
            ...(body?.clientId && { clientId: String(body.clientId).trim() }),
            ...(body?.currency && {
              currency: String(body.currency).trim().toUpperCase(),
            }),
            ...(nextStatus && { status: nextStatus }),
            totalAmount,
            items: {
              create: formattedItems,
            },
          },
          include: {
            client: true,
            items: {
              include: { product: true },
            },
          },
        });
      });

      return NextResponse.json({ invoice: updatedInvoice }, { status: 200 });
    }

    // Cas B : Changement de statut simple (ex: CONFIRMED -> DRAFT, SENT -> DRAFT, PAID -> DRAFT)
    if (!nextStatus) {
      return NextResponse.json(
        { error: "Le nouveau statut est requis." },
        { status: 400 }
      );
    }

    const updatedInvoice = await prisma.invoice.update({
      where: { id },
      data: { status: nextStatus },
      include: {
        client: true,
        items: {
          include: { product: true },
        },
      },
    });

    return NextResponse.json({ invoice: updatedInvoice }, { status: 200 });
  } catch (error: any) {
    if (error?.message?.includes("quantité") || error?.message?.includes("prix unitaire")) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error("Erreur mise à jour document :", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour le document." },
      { status: 500 }
    );
  }
}

// 4. SUPPRIMER UN DOCUMENT
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();

    if (!id) {
      return NextResponse.json(
        { error: "L'identifiant du document est requis." },
        { status: 400 }
      );
    }

    const existing = await prisma.invoice.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Document introuvable." },
        { status: 404 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.invoiceItem.deleteMany({ where: { invoiceId: id } });
      await tx.invoice.delete({ where: { id } });
    });

    return NextResponse.json(
      { message: "Document supprimé avec succès." },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Erreur suppression document :", error);
    return NextResponse.json(
      { error: "Impossible de supprimer le document." },
      { status: 500 }
    );
  }
}