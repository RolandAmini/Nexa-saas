import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth";
import { normalizeDeptRole, getDefaultRouteForRole } from "@/lib/nexa-org";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    // 1. Vérification des champs
    if (!email || !password) {
      return NextResponse.json(
        { error: "Veuillez renseigner votre email et votre mot de passe." },
        { status: 400 }
      );
    }

    // 2. Rechercher l'utilisateur et inclure ses organisations (multi-tenant)
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        memberships: {
          include: {
            organization: true,
          },
          orderBy: { id: "asc" },
        },
      },
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: "Email ou mot de passe incorrect." },
        { status: 401 }
      );
    }

    // 3. Vérifier le mot de passe haché
    const isPasswordValid = await verifyPassword(password, user.passwordHash);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Email ou mot de passe incorrect." },
        { status: 401 }
      );
    }

    // 4. Construire la liste des organisations actives du membre (source unique : Membership)
    const activeMemberships = user.memberships.filter(
      (m) => m.organization && (m as { active?: boolean }).active !== false
    );

    if (activeMemberships.length === 0) {
      return NextResponse.json(
        {
          error:
            user.memberships.length > 0
              ? "Votre accès à l'organisation est désactivé. Contactez votre administrateur."
              : "Aucun accès actif à une organisation. Contactez votre administrateur.",
        },
        { status: 403 }
      );
    }

    const organizations = activeMemberships.map((m) => {
      const normalizedRole = normalizeDeptRole(m.role, "COMMERCIAL");
      return {
        id: m.organization.id,
        name: m.organization.name,
        slug: m.organization.slug,
        logoUrl: m.organization.logoUrl || null,
        role: normalizedRole,
        defaultRoute: getDefaultRouteForRole(normalizedRole),
      };
    });

    const primaryRole = normalizeDeptRole(
      organizations[0]?.role,
      "COMMERCIAL"
    );

    const redirectTo = getDefaultRouteForRole(primaryRole);

    // 5. Succès : Retourner les données utilisateur, ses accès d'entreprise et sa route par défaut
    return NextResponse.json(
      {
        message: "Connexion réussie !",
        redirectTo,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: primaryRole,
          organizations,
        },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Erreur lors de la connexion :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur." },
      { status: 500 }
    );
  }
}