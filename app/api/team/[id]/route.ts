import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeDeptRole } from "@/lib/nexa-org";

function canManageTeam(actorRole?: string | null): boolean {
  const normalized = normalizeDeptRole(actorRole, "COMMERCIAL");
  return normalized === "OWNER_DG" || normalized === "HR";
}

async function countActiveOwners(organizationId: string, excludeMembershipId?: string) {
  const memberships = await prisma.membership.findMany({
    where: {
      organizationId,
      ...(excludeMembershipId ? { id: { not: excludeMembershipId } } : {}),
    },
    select: { id: true, role: true },
  });

  return memberships.filter((m) => normalizeDeptRole(m.role, "COMMERCIAL") === "OWNER_DG").length;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const actorRole = String(body?.actorRole || "").trim();
    const organizationId = String(body?.organizationId || "").trim();

    if (!canManageTeam(actorRole)) {
      return NextResponse.json(
        { error: "Accès refusé : seuls le DG et les RH peuvent modifier un membre." },
        { status: 403 }
      );
    }

    const existing = await prisma.membership.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!existing || (organizationId && existing.organizationId !== organizationId)) {
      return NextResponse.json(
        { error: "Membre introuvable." },
        { status: 404 }
      );
    }

    const currentRole = normalizeDeptRole(existing.role, "COMMERCIAL");
    const nextRole = body?.role ? normalizeDeptRole(body.role, "COMMERCIAL") : currentRole;
    const nextActive = typeof body?.active === "boolean" ? body.active : true;

    if (currentRole === "OWNER_DG") {
      const remainingOwners = await countActiveOwners(existing.organizationId, existing.id);
      if (remainingOwners === 0 && (nextRole !== "OWNER_DG" || !nextActive)) {
        return NextResponse.json(
          {
            error:
              "Action impossible : l'organisation doit conserver au moins un Directeur Général (OWNER_DG) actif.",
          },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.membership.update({
      where: { id },
      data: {
        ...(body?.role ? { role: nextRole } : {}),
      },
    });

    if (typeof body?.active === "boolean") {
      await prisma.employee
        .updateMany({
          where: {
            organizationId: existing.organizationId,
            userId: existing.userId,
          },
          data: { active: nextActive },
        })
        .catch(() => {});
    }

    return NextResponse.json(
      {
        member: {
          id: updated.id,
          userId: updated.userId,
          organizationId: updated.organizationId,
          name: existing.user?.name || existing.user?.email || "Membre",
          email: existing.user?.email || "",
          role: normalizeDeptRole(updated.role, "COMMERCIAL"),
          active: nextActive,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/team/[id] error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour du membre." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const actorRole = String(searchParams.get("actorRole") || "").trim();
    const organizationId = String(searchParams.get("organizationId") || "").trim();

    if (!canManageTeam(actorRole)) {
      return NextResponse.json(
        { error: "Accès refusé : seuls le DG et les RH peuvent retirer un membre." },
        { status: 403 }
      );
    }

    const existing = await prisma.membership.findUnique({
      where: { id },
    });

    if (!existing || (organizationId && existing.organizationId !== organizationId)) {
      return NextResponse.json(
        { error: "Membre introuvable." },
        { status: 404 }
      );
    }

    const currentRole = normalizeDeptRole(existing.role, "COMMERCIAL");

    if (currentRole === "OWNER_DG") {
      const remainingOwners = await countActiveOwners(existing.organizationId, existing.id);
      if (remainingOwners === 0) {
        return NextResponse.json(
          {
            error:
              "Action impossible : vous ne pouvez pas supprimer le dernier Directeur Général (OWNER_DG) de l'organisation.",
          },
          { status: 400 }
        );
      }
    }

    await prisma.employee
      .updateMany({
        where: {
          organizationId: existing.organizationId,
          userId: existing.userId,
        },
        data: { userId: null },
      })
      .catch(() => {});

    await prisma.membership.delete({
      where: { id },
    });

    return NextResponse.json({ deleted: true, id }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/team/[id] error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression du membre." },
      { status: 500 }
    );
  }
}