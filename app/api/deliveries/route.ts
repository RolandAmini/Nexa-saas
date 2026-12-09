import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const VALID_DELIVERY_STATUSES = new Set([
  "PREPARING",
  "IN_TRANSIT",
  "DELIVERED",
  "CANCELLED",
]);

// 1. LISTER LES BONS DE LIVRAISON
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get("organizationId")?.trim();
    const status = searchParams.get("status")?.trim().toUpperCase();

    if (!organizationId) {
      return NextResponse.json({ error: "Organisation requise." }, { status: 400 });
    }

    const where: any = { organizationId };
    if (status && VALID_DELIVERY_STATUSES.has(status)) {
      where.status = status;
    }

    const deliveries = await prisma.delivery.findMany({
      where,
      include: {
        client: true,
        invoice: {
          include: { items: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ deliveries }, { status: 200 });
  } catch (error) {
    console.error("Erreur récupération livraisons :", error);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

// 2. CRÉER UN BON DE LIVRAISON
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const deliveryNumber = String(body?.deliveryNumber || "").trim();
    const clientId = String(body?.clientId || "").trim();
    const organizationId = String(body?.organizationId || "").trim();
    const invoiceId = body?.invoiceId ? String(body.invoiceId).trim() : null;
    const carrier = body?.carrier ? String(body.carrier).trim() : null;
    const destination = body?.destination ? String(body.destination).trim() : null;
    const notes = body?.notes ? String(body.notes).trim() : null;
    const requestedStatus = body?.status ? String(body.status).trim().toUpperCase() : "PREPARING";

    if (!deliveryNumber || !clientId || !organizationId) {
      return NextResponse.json(
        { error: "Champs obligatoires manquants (numéro BL, client, organisation)." },
        { status: 400 }
      );
    }

    const status = VALID_DELIVERY_STATUSES.has(requestedStatus)
      ? requestedStatus
      : "PREPARING";

    const delivery = await prisma.delivery.create({
      data: {
        deliveryNumber,
        status,
        clientId,
        invoiceId,
        carrier,
        destination,
        notes,
        organizationId,
      },
      include: {
        client: true,
        invoice: {
          include: { items: true },
        },
      },
    });

    return NextResponse.json({ delivery }, { status: 201 });
  } catch (error: any) {
    if (error?.code === "P2002") {
      return NextResponse.json(
        { error: "Ce numéro de bon de livraison existe déjà." },
        { status: 409 }
      );
    }
    console.error("Erreur création livraison :", error);
    return NextResponse.json(
      { error: "Impossible de créer le bon de livraison." },
      { status: 500 }
    );
  }
}

// 3. METTRE À JOUR LE STATUT DE LIVRAISON (En préparation -> En transit -> Livré)
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const id = String(body?.id || "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "L'identifiant du bon de livraison est requis." },
        { status: 400 }
      );
    }

    const existing = await prisma.delivery.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Bon de livraison introuvable." },
        { status: 404 }
      );
    }

    const nextStatus = body?.status
      ? String(body.status).trim().toUpperCase()
      : undefined;

    if (nextStatus && !VALID_DELIVERY_STATUSES.has(nextStatus)) {
      return NextResponse.json(
        { error: "Statut de livraison invalide." },
        { status: 400 }
      );
    }

    const updated = await prisma.delivery.update({
      where: { id },
      data: {
        ...(nextStatus && { status: nextStatus }),
        ...(body?.carrier !== undefined && {
          carrier: body.carrier ? String(body.carrier).trim() : null,
        }),
        ...(body?.destination !== undefined && {
          destination: body.destination ? String(body.destination).trim() : null,
        }),
        ...(body?.notes !== undefined && {
          notes: body.notes ? String(body.notes).trim() : null,
        }),
      },
      include: {
        client: true,
        invoice: {
          include: { items: true },
        },
      },
    });

    return NextResponse.json({ delivery: updated }, { status: 200 });
  } catch (error) {
    console.error("Erreur mise à jour statut livraison :", error);
    return NextResponse.json({ error: "Erreur mise à jour statut." }, { status: 500 });
  }
}

// 4. SUPPRIMER UN BON DE LIVRAISON
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();

    if (!id) {
      return NextResponse.json(
        { error: "L'identifiant du bon de livraison est requis." },
        { status: 400 }
      );
    }

    const existing = await prisma.delivery.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Bon de livraison introuvable." },
        { status: 404 }
      );
    }

    await prisma.delivery.delete({ where: { id } });

    return NextResponse.json(
      { message: "Bon de livraison supprimé." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erreur suppression livraison :", error);
    return NextResponse.json(
      { error: "Impossible de supprimer le bon de livraison." },
      { status: 500 }
    );
  }
}