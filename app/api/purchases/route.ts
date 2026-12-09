import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID_PO_STATUSES = new Set([
  "DRAFT",
  "SENT",
  "CONFIRMED",
  "RECEIVED",
  "CANCELLED",
]);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organizationId")?.trim();
    const status = searchParams.get("status")?.trim().toUpperCase();

    if (!organizationId) {
      return NextResponse.json({ error: "Organization ID requis" }, { status: 400 });
    }

    const where: any = { organizationId };
    if (status && VALID_PO_STATUSES.has(status)) {
      where.status = status;
    }

    const purchaseOrders = await prisma.purchaseOrder.findMany({
      where,
      include: { supplier: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ purchaseOrders }, { status: 200 });
  } catch (error) {
    console.error("Erreur récupération PO :", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const poNumber = String(body?.poNumber || "").trim();
    const supplierId = String(body?.supplierId || "").trim();
    const organizationId = String(body?.organizationId || "").trim();
    const currency = String(body?.currency || "USD").trim().toUpperCase();
    const notes = body?.notes ? String(body.notes).trim() : null;
    const requestedStatus = String(body?.status || "DRAFT").trim().toUpperCase();
    const amount = Number(body?.totalAmount);

    if (!poNumber || !supplierId || !organizationId) {
      return NextResponse.json(
        { error: "Numéro de bon d'achat, fournisseur et organisation sont requis." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(amount) || amount < 0) {
      return NextResponse.json(
        { error: "Le montant total doit être un nombre positif ou nul." },
        { status: 400 }
      );
    }

    const status = VALID_PO_STATUSES.has(requestedStatus) ? requestedStatus : "DRAFT";

    const purchaseOrder = await prisma.purchaseOrder.create({
      data: {
        poNumber,
        supplierId,
        organizationId,
        currency,
        totalAmount: Number(amount.toFixed(2)),
        notes,
        status,
      },
      include: { supplier: true },
    });

    return NextResponse.json({ purchaseOrder }, { status: 201 });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Ce numéro de bon d'achat existe déjà." },
        { status: 409 }
      );
    }
    if (error?.code === "P2003") {
      return NextResponse.json(
        { error: "Fournisseur ou organisation introuvable." },
        { status: 400 }
      );
    }
    console.error("Erreur création PO :", error);
    return NextResponse.json(
      { error: "Erreur lors de la création du bon d'achat." },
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
        { error: "L'identifiant du bon d'achat est requis." },
        { status: 400 }
      );
    }

    const existing = await prisma.purchaseOrder.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Bon d'achat introuvable." },
        { status: 404 }
      );
    }

    const nextStatus = body?.status ? String(body.status).trim().toUpperCase() : undefined;
    if (nextStatus && !VALID_PO_STATUSES.has(nextStatus)) {
      return NextResponse.json(
        { error: "Statut de bon d'achat invalide." },
        { status: 400 }
      );
    }

    let nextTotalAmount: number | undefined;
    if (body?.totalAmount !== undefined) {
      const parsedAmount = Number(body.totalAmount);
      if (!Number.isFinite(parsedAmount) || parsedAmount < 0) {
        return NextResponse.json(
          { error: "Montant total invalide." },
          { status: 400 }
        );
      }
      nextTotalAmount = Number(parsedAmount.toFixed(2));
    }

    const purchaseOrder = await prisma.purchaseOrder.update({
      where: { id },
      data: {
        ...(nextStatus && { status: nextStatus }),
        ...(nextTotalAmount !== undefined && { totalAmount: nextTotalAmount }),
        ...(body?.currency && { currency: String(body.currency).trim().toUpperCase() }),
        ...(body?.notes !== undefined && {
          notes: body.notes ? String(body.notes).trim() : null,
        }),
      },
      include: { supplier: true },
    });

    return NextResponse.json({ purchaseOrder }, { status: 200 });
  } catch (error) {
    console.error("Erreur mise à jour PO :", error);
    return NextResponse.json(
      { error: "Impossible de mettre à jour le bon d'achat." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();

    if (!id) {
      return NextResponse.json(
        { error: "L'identifiant du bon d'achat est requis." },
        { status: 400 }
      );
    }

    const existing = await prisma.purchaseOrder.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Bon d'achat introuvable." },
        { status: 404 }
      );
    }

    await prisma.purchaseOrder.delete({ where: { id } });

    return NextResponse.json(
      { message: "Bon d'achat supprimé avec succès." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erreur suppression PO :", error);
    return NextResponse.json(
      { error: "Impossible de supprimer le bon d'achat." },
      { status: 500 }
    );
  }
}