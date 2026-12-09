import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { normalizeDeptRole } from "@/lib/nexa-org";
import { ensureCompanyHrBootstrap } from "@/lib/nexa-hr";

function canManageTeam(actorRole?: string | null): boolean {
  const normalized = normalizeDeptRole(actorRole, "COMMERCIAL");
  return normalized === "OWNER_DG" || normalized === "HR";
}

function buildSlug(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base || "org"}-${Date.now().toString().slice(-6)}`;
}

async function resolveOrCreateOrganization(params: {
  organizationId: string;
  organizationName?: string;
  actorEmail?: string;
}) {
  const { organizationId, organizationName, actorEmail } = params;

  let org = await prisma.organization.findUnique({
    where: { id: organizationId },
  });

  if (org) return org;

  if (actorEmail) {
    const actorUser = await prisma.user.findUnique({
      where: { email: actorEmail },
      include: {
        memberships: {
          include: { organization: true },
        },
      },
    });

    if (actorUser?.memberships?.length) {
      const matched =
        actorUser.memberships.find(
          (m) =>
            organizationName &&
            m.organization.name.toLowerCase() === organizationName.toLowerCase()
        ) || actorUser.memberships[0];

      if (matched?.organization) {
        return matched.organization;
      }
    }
  }

  const cleanName = (organizationName || "").trim();
  if (!cleanName && !organizationId.startsWith("org-")) {
    return null;
  }

  const finalName = cleanName || "Organisation Nexa";
  org = await prisma.organization.create({
    data: {
      id: organizationId,
      name: finalName,
      slug: buildSlug(finalName),
    },
  });

  if (actorEmail) {
    const actorUser = await prisma.user.findUnique({
      where: { email: actorEmail },
    });
    if (actorUser) {
      await prisma.membership.upsert({
        where: {
          userId_organizationId: {
            userId: actorUser.id,
            organizationId: org.id,
          },
        },
        update: {},
        create: {
          userId: actorUser.id,
          organizationId: org.id,
          role: "OWNER_DG",
        },
      });
    }
  }

  return org;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = String(searchParams.get("organizationId") || "").trim();

    if (!organizationId) {
      return NextResponse.json(
        { error: "organizationId est requis." },
        { status: 400 }
      );
    }

    const org = await prisma.organization.findUnique({
      where: { id: organizationId },
    });

    if (!org) {
      return NextResponse.json({ members: [] }, { status: 200 });
    }

    await ensureCompanyHrBootstrap(organizationId);

    const memberships = await prisma.membership.findMany({
      where: { organizationId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { id: "desc" },
    });

    const members = memberships.map((m) => ({
      id: m.id,
      userId: m.userId,
      organizationId: m.organizationId,
      name: m.user?.name || m.user?.email || "Membre",
      email: m.user?.email || "",
      role: normalizeDeptRole(m.role, "COMMERCIAL"),
      active: (m as { active?: boolean }).active !== false,
      createdAt: new Date().toISOString(),
    }));

    return NextResponse.json({ members }, { status: 200 });
  } catch (error) {
    console.error("GET /api/team error:", error);
    return NextResponse.json(
      { error: "Erreur lors du chargement de l'équipe." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const organizationId = String(body?.organizationId || "").trim();
    const organizationName = String(body?.organizationName || "").trim();
    const actorEmail = String(body?.actorEmail || "").trim().toLowerCase();
    const actorRole = String(body?.actorRole || "").trim();
    const employeeId = String(body?.employeeId || "").trim();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const phone = String(body?.phone || "").trim();
    const rawPassword = String(body?.password || "").trim();
    const assignedRole = normalizeDeptRole(body?.role, "COMMERCIAL");

    if (!canManageTeam(actorRole)) {
      return NextResponse.json(
        {
          error:
            "Accès refusé : seuls le Directeur Général (DG) et les RH peuvent enregistrer un membre et attribuer un rôle.",
        },
        { status: 403 }
      );
    }

    if (!organizationId || !email) {
      return NextResponse.json(
        { error: "organizationId et email sont requis." },
        { status: 400 }
      );
    }

    const org = await resolveOrCreateOrganization({
      organizationId,
      organizationName,
      actorEmail,
    });

    if (!org) {
      return NextResponse.json(
        { error: "Organisation introuvable." },
        { status: 404 }
      );
    }

    const activeOrgId = org.id;

    await ensureCompanyHrBootstrap(activeOrgId);

    const passwordHashToApply = rawPassword
      ? await hashPassword(rawPassword)
      : undefined;

    const displayName = name || email.split("@")[0];
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    const user = existingUser
      ? await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            ...(name ? { name } : {}),
            ...(passwordHashToApply ? { passwordHash: passwordHashToApply } : {}),
          },
        })
      : await prisma.user.create({
          data: {
            email,
            name: displayName,
            passwordHash:
              passwordHashToApply || (await hashPassword("Nexa@2026")),
          },
        });

    const existingMembership = await prisma.membership.findFirst({
      where: {
        userId: user.id,
        organizationId: activeOrgId,
      },
    });

    const membership = existingMembership
      ? await prisma.membership.update({
          where: { id: existingMembership.id },
          data: { role: assignedRole },
        })
      : await prisma.membership.create({
          data: {
            userId: user.id,
            organizationId: activeOrgId,
            role: assignedRole,
          },
        });

    const existingOrgEmployee = await prisma.employee.findFirst({
      where: {
        organizationId: activeOrgId,
        OR: [
          ...(employeeId ? [{ id: employeeId }] : []),
          { userId: user.id },
          { workEmail: user.email },
        ],
      },
    });

    const employeeUsingUserId = await prisma.employee.findUnique({
      where: { userId: user.id },
    });

    const canAttachUserId =
      !employeeUsingUserId || employeeUsingUserId.id === existingOrgEmployee?.id;

    if (existingOrgEmployee) {
      await prisma.employee.update({
        where: { id: existingOrgEmployee.id },
        data: {
          workEmail: user.email,
          ...(phone ? { workPhone: phone } : {}),
          ...(canAttachUserId ? { userId: user.id } : {}),
        },
      });
    } else {
      const workAddress = [org.name, org.address, org.city, org.zipCode]
        .filter(Boolean)
        .join(", ");

      await prisma.employee.create({
        data: {
          name: displayName,
          jobTitle:
            assignedRole === "COMMERCIAL"
              ? "Sales Representative"
              : assignedRole === "HR"
              ? "HR Officer"
              : assignedRole === "FINANCE"
              ? "Finance Officer"
              : assignedRole === "LOGISTICS"
              ? "Logistics Officer"
              : "Team Member",
          workEmail: user.email,
          workPhone: phone || null,
          workAddress: workAddress || null,
          contractType: "CDI",
          active: true,
          organizationId: activeOrgId,
          ...(canAttachUserId ? { userId: user.id } : {}),
        },
      });
    }

    return NextResponse.json(
      {
        member: {
          id: membership.id,
          userId: user.id,
          organizationId: activeOrgId,
          name: user.name || email,
          email: user.email,
          role: normalizeDeptRole(membership.role, "COMMERCIAL"),
          active: true,
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/team error:", error);
    return NextResponse.json(
      { error: "Erreur lors de l'ajout du membre." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const organizationId = String(body?.organizationId || "").trim();
    const memberId = String(body?.memberId || body?.id || "").trim();
    const actorRole = String(body?.actorRole || "").trim();
    const nextRole = normalizeDeptRole(body?.role, "COMMERCIAL");

    if (!canManageTeam(actorRole)) {
      return NextResponse.json(
        { error: "Action non autorisée pour ce rôle." },
        { status: 403 }
      );
    }

    if (!organizationId || !memberId || !body?.role) {
      return NextResponse.json(
        { error: "organizationId, memberId et role sont requis." },
        { status: 400 }
      );
    }

    const membership = await prisma.membership.findUnique({
      where: { id: memberId },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!membership || membership.organizationId !== organizationId) {
      return NextResponse.json(
        { error: "Membre introuvable dans cette organisation." },
        { status: 404 }
      );
    }

    if (normalizeDeptRole(membership.role, "COMMERCIAL") === "OWNER_DG" && nextRole !== "OWNER_DG") {
      const dgCount = await prisma.membership.count({
        where: { organizationId, role: "OWNER_DG" },
      });
      if (dgCount <= 1) {
        return NextResponse.json(
          { error: "Impossible de retirer le dernier Directeur Général (DG)." },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.membership.update({
      where: { id: memberId },
      data: { role: nextRole },
    });

    return NextResponse.json(
      {
        member: {
          id: updated.id,
          userId: updated.userId,
          organizationId: updated.organizationId,
          name: membership.user?.name || membership.user?.email || "Membre",
          email: membership.user?.email || "",
          role: normalizeDeptRole(updated.role, "COMMERCIAL"),
          active: true,
          createdAt: new Date().toISOString(),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/team error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour du rôle." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = String(searchParams.get("organizationId") || "").trim();
    const memberId = String(searchParams.get("memberId") || "").trim();
    const actorRole = String(searchParams.get("actorRole") || "").trim();

    if (!canManageTeam(actorRole)) {
      return NextResponse.json(
        { error: "Action non autorisée pour ce rôle." },
        { status: 403 }
      );
    }

    if (!organizationId || !memberId) {
      return NextResponse.json(
        { error: "organizationId et memberId sont requis." },
        { status: 400 }
      );
    }

    const membership = await prisma.membership.findUnique({
      where: { id: memberId },
    });

    if (!membership || membership.organizationId !== organizationId) {
      return NextResponse.json(
        { error: "Membre introuvable dans cette organisation." },
        { status: 404 }
      );
    }

    if (normalizeDeptRole(membership.role, "COMMERCIAL") === "OWNER_DG") {
      const dgCount = await prisma.membership.count({
        where: { organizationId, role: "OWNER_DG" },
      });
      if (dgCount <= 1) {
        return NextResponse.json(
          { error: "Impossible de supprimer le seul Directeur Général (DG)." },
          { status: 400 }
        );
      }
    }

    await prisma.employee
      .updateMany({
        where: {
          organizationId: membership.organizationId,
          userId: membership.userId,
        },
        data: { userId: null },
      })
      .catch(() => {});

    await prisma.membership.delete({
      where: { id: memberId },
    });

    return NextResponse.json(
      { message: "Membre supprimé de l'organisation." },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/team error:", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression du membre." },
      { status: 500 }
    );
  }
}