import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth";
import { ensureCompanyHrBootstrap } from "@/lib/nexa-hr";

function toSlug(input: string): string {
  const clean = String(input || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${clean || "entreprise"}-${Date.now().toString().slice(-6)}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");
    const name = String(body?.name || "").trim();
    const organizationName = String(body?.organizationName || "").trim();
    const rawSlug = String(body?.organizationSlug || "").trim();

    // 1. Vérification des champs obligatoires
    if (!email || !password || !organizationName) {
      return NextResponse.json(
        {
          error:
            "Veuillez renseigner l'email, le mot de passe et le nom de l'entreprise.",
        },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Le mot de passe doit contenir au moins 6 caractères." },
        { status: 400 }
      );
    }

    // 2. Vérifier si l'utilisateur existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Cet email est déjà utilisé." },
        { status: 400 }
      );
    }

    // 3. Hacher le mot de passe et préparer un slug unique
    const passwordHash = await hashPassword(password);
    const finalName = name || email.split("@")[0];
    const finalSlug = rawSlug ? toSlug(rawSlug) : toSlug(organizationName);

    // 4. Créer l'utilisateur, son organisation et son rôle OWNER_DG en une transaction atomique
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email,
          name: finalName,
          passwordHash,
        },
      });

      const organization = await tx.organization.create({
        data: {
          name: organizationName,
          slug: finalSlug,
        },
      });

      const membership = await tx.membership.create({
        data: {
          userId: user.id,
          organizationId: organization.id,
          role: "OWNER_DG",
        },
      });

      return { user, organization, membership };
    });

    // 5. Initialiser la structure RH de base (Administration, poste CEO et fiche employé du DG)
    await ensureCompanyHrBootstrap(result.organization.id);

    return NextResponse.json(
      {
        message: "Compte et organisation créés avec succès !",
        userId: result.user.id,
        organizationId: result.organization.id,
        role: "OWNER_DG",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Erreur lors de l'inscription :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}