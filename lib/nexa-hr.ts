import { prisma } from "@/lib/prisma";

export async function ensureCompanyHrBootstrap(organizationId: string) {
  if (!organizationId || organizationId === "org-default") {
    return null;
  }

  const org = await prisma.organization.findUnique({
    where: { id: organizationId },
    include: {
      memberships: {
        include: { user: true },
      },
    },
  });

  if (!org) return null;

  // 1. Créer automatiquement le département "Administration" s'il n'existe pas
  let adminDept = await prisma.department.findFirst({
    where: {
      organizationId,
      name: { equals: "Administration", mode: "insensitive" },
    },
  });

  if (!adminDept) {
    adminDept = await prisma.department.create({
      data: {
        name: "Administration",
        description: "Direction générale et administration centrale",
        organizationId,
      },
    });
  }

  // 2. Identifier le propriétaire / DG (OWNER_DG) et s'assurer qu'il possède sa fiche Employee initiale
  const ownerMembership =
    org.memberships.find((m) => m.role === "OWNER_DG") || org.memberships[0];

  if (ownerMembership?.user) {
    const ownerUser = ownerMembership.user;

    // S'assurer que le rôle du compte principal est bien OWNER_DG
    if (ownerMembership.role !== "OWNER_DG") {
      await prisma.membership.update({
        where: { id: ownerMembership.id },
        data: { role: "OWNER_DG" },
      });
    }

    // Chercher une fiche employé existante par userId ou workEmail
    let ceoEmployee = await prisma.employee.findFirst({
      where: {
        organizationId,
        OR: [
          { userId: ownerUser.id },
          ...(ownerUser.email
            ? [{ workEmail: { equals: ownerUser.email, mode: "insensitive" as const } }]
            : []),
        ],
      },
    });

    if (!ceoEmployee) {
      let ceoPosition = await prisma.jobPosition.findFirst({
        where: {
          organizationId,
          title: { equals: "Chief Executive Officer (CEO)", mode: "insensitive" },
        },
      });

      if (!ceoPosition) {
        ceoPosition = await prisma.jobPosition.create({
          data: {
            title: "Chief Executive Officer (CEO)",
            departmentId: adminDept.id,
            organizationId,
          },
        });
      }

      const fullAddress = [org.name, org.address, org.city, org.zipCode]
        .filter(Boolean)
        .join(", ");

      ceoEmployee = await prisma.employee.create({
        data: {
          name: ownerUser.name || ownerUser.email?.split("@")[0] || "CEO / Fondateur",
          jobTitle: "Chief Executive Officer (CEO)",
          workEmail: ownerUser.email,
          workPhone: org.phone || null,
          workAddress: fullAddress || null,
          contractType: "Permanent",
          active: true,
          organizationId,
          userId: ownerUser.id,
          departmentId: adminDept.id,
          jobPositionId: ceoPosition.id,
        },
      });
    } else if (!ceoEmployee.userId) {
      // Lier userId si la fiche existait déjà avec le même email
      ceoEmployee = await prisma.employee.update({
        where: { id: ceoEmployee.id },
        data: {
          userId: ownerUser.id,
          departmentId: ceoEmployee.departmentId || adminDept.id,
        },
      });
    }

    if (!adminDept.managerId && ceoEmployee) {
      await prisma.department.update({
        where: { id: adminDept.id },
        data: { managerId: ceoEmployee.id },
      });
    }
  }

  return adminDept;
}