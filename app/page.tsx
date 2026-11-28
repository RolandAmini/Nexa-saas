"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  FileText,
  ShoppingBag,
  Users,
  Package,
  Truck,
  Globe,
  Megaphone,
  TrendingUp,
  Briefcase,
  LogIn,
  UserPlus,
  CheckCircle2,
  Send,
  MessageSquare,
  X,
  Sparkles,
  Languages,
} from "lucide-react";

const LOGO_SRC = "/nexalogo.jpg";

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.06,
      duration: 0.35,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

const COPY = {
  en: {
    nav: {
      tools: "B2B Tools",
      consultancy: "Consultancy & Web",
      visibility: "Visibility & Marketing",
      contact: "Advisory",
    },
    auth: {
      login: "Login",
      register: "Register",
    },
    hero: {
      titleStart: "Your B2B tools & your",
      titleHighlight: "digital growth",
      subtitle: "B2B operations, website creation & online marketing.",
      description:
        "Nexa brings together a B2B management suite to structure your business operations and a consultancy team to build your website, grow your online visibility, and drive your marketing.",
      pill: "B2B ERP + Web & Marketing",
      bannerBadge: "NEXA STUDIO & B2B",
      bannerText: "Need a website, online visibility, or B2B advisory?",
      bannerCta: "Request a consultation",
    },
    toolsSection: {
      tag: "B2B Tools Suite",
      title: "Everything to run your B2B business",
      subtitle:
        "Quotes, purchase orders, invoices, supplier purchases, B2B CRM, and delivery notes.",
      ctaCard: "Sign in to use",
      items: [
        {
          icon: FileText,
          title: "Sales, Quotes & Invoices",
          desc: "Quotes, purchase orders, multi-item invoices with VAT, M-Pesa / Airtel Money / Bank Transfer / Cash & PDF.",
          href: "/login",
        },
        {
          icon: ShoppingBag,
          title: "Purchases & Suppliers",
          desc: "Supplier purchase orders, receipt tracking, and procurement costs in USD, KES, and CDF.",
          href: "/login",
        },
        {
          icon: Users,
          title: "B2B Clients (CRM)",
          desc: "Client directory, full account history, and instant creation of quotes or purchase orders.",
          href: "/login",
        },
        {
          icon: Package,
          title: "Product Catalog",
          desc: "Structured catalog of products and services with pricing and currencies ready for billing.",
          href: "/login",
        },
        {
          icon: Truck,
          title: "Logistics & Deliveries",
          desc: "Preparation, dispatch, delivery confirmation, and printable PDF delivery notes.",
          href: "/login",
        },
        {
          icon: Briefcase,
          title: "Overview & Multi-Organization",
          desc: "Real-time metrics (collected revenue, active pipeline, purchases), shortcuts, and multi-organization management.",
          href: "/login",
        },
      ],
    },
    consultancySection: {
      tag: "Consultancy & Digital Agency",
      title: "Website creation, online marketing & visibility",
      subtitle:
        "Alongside our management tools, we help businesses build their website, launch online marketing, and stand out online.",
      ctaCard: "Request this service",
      items: [
        {
          icon: Globe,
          badge: "Web Creation",
          title: "Website & Platform Creation",
          desc: "Modern showcase websites, corporate sites, and web platforms that are fast, responsive, and built to convert.",
        },
        {
          icon: Megaphone,
          badge: "Online Marketing",
          title: "Digital Marketing & Acquisition",
          desc: "Online campaigns, targeted commercial content, and growth strategies to attract qualified B2B and B2C clients.",
        },
        {
          icon: TrendingUp,
          badge: "Visibility",
          title: "Online Visibility & Brand Presence",
          desc: "Strengthen your brand image, search presence, and visibility where customers look for your services.",
        },
        {
          icon: Briefcase,
          badge: "Consultancy",
          title: "Business Advisory & Digitalization",
          desc: "Strategic guidance, commercial workflow structuring, and deployment of your digital management tools.",
        },
      ],
    },
    contactSection: {
      tag: "Let's talk about your project",
      title: "Need a website, online visibility, or advisory?",
      subtitle:
        "Share your contact details and project needs. We will get back to you with a clear proposal.",
      bullets: [
        "Website creation & digital brand identity",
        "Online marketing & client acquisition",
        "Consultancy & Nexa B2B tools deployment",
      ],
      sentTitle: "Request sent",
      sentDesc:
        "Your request has been saved. We will follow up with a tailored proposal shortly.",
      sentAgain: "New request",
      nameLabel: "Name *",
      namePlaceholder: "Your name",
      companyLabel: "Company",
      companyPlaceholder: "Company name",
      contactLabel: "Phone / WhatsApp / Email *",
      contactPlaceholder: "+254 / +243 / email",
      serviceLabel: "Service",
      services: [
        {
          value: "Website & Platform Creation",
          label: "Website creation",
        },
        {
          value: "Digital Marketing & Acquisition",
          label: "Online marketing",
        },
        {
          value: "Online Visibility & Brand Presence",
          label: "Online visibility",
        },
        {
          value: "Business Advisory & Digitalization",
          label: "Consultancy & B2B tools",
        },
      ],
      messageLabel: "Message",
      messagePlaceholder: "Tell us about your website, campaign, or business needs...",
      submit: "Send request",
    },
    footer: {
      col1Title: "B2B Tools",
      col1Links: [
        { label: "Quotes & Invoicing", href: "#outils" },
        { label: "Purchases & Suppliers", href: "#outils" },
        { label: "B2B Clients (CRM)", href: "#outils" },
        { label: "Delivery Notes", href: "#outils" },
      ],
      accountTitle: "Account Access",
      col2Title: "Consultancy & Web",
      col2Links: [
        { label: "Website creation", href: "#consultancy" },
        { label: "Online marketing", href: "#visibilite" },
        { label: "Digital visibility & SEO", href: "#visibilite" },
        { label: "Advisory & digitalization", href: "#consultancy" },
        { label: "Request a quote", href: "#contact" },
      ],
      col3Title: "About us",
      col3Links: [
        { label: "Contact & Advisory", href: "#contact" },
        { label: "B2B Solutions", href: "#outils" },
        { label: "Agency & Studio", href: "#consultancy" },
      ],
      legalLeft: "Terms",
      legalRight: "Privacy",
      desc1:
        "Nexa is a B2B business suite and consultancy helping companies build websites, run online marketing, and grow their digital visibility.",
      desc2:
        "From quotes, invoices, and deliveries to online client acquisition, Nexa streamlines and structures your business growth.",
      poweredBy: "Platform & Consultancy powered by",
    },
    chat: {
      title: "Nexa Advisory & B2B",
      body: "Need a website, stronger online visibility, or access to B2B tools?",
      cta: "Request a consultation",
    },
  },
  fr: {
    nav: {
      tools: "Outils B2B",
      consultancy: "Consultancy & Web",
      visibility: "Visibilité & Marketing",
      contact: "Conseil",
    },
    auth: {
      login: "Login",
      register: "Register",
    },
    hero: {
      titleStart: "Vos outils B2B & votre",
      titleHighlight: "croissance digitale",
      subtitle: "Gestion B2B, création de site web & marketing en ligne.",
      description:
        "Nexa réunit une suite d'outils pour structurer votre entreprise B2B et une équipe consultancy pour créer votre site web, développer votre visibilité en ligne et accompagner votre marketing.",
      pill: "ERP B2B + Web & Marketing",
      bannerBadge: "NEXA STUDIO & B2B",
      bannerText: "Besoin d'un site web, de visibilité en ligne ou de conseil B2B ?",
      bannerCta: "Demander une consultation",
    },
    toolsSection: {
      tag: "Suite Outils B2B",
      title: "Tout pour faire tourner votre entreprise B2B",
      subtitle:
        "Devis, bons de commande, factures, achats fournisseurs, CRM clients et bons de livraison.",
      ctaCard: "Se connecter pour utiliser",
      items: [
        {
          icon: FileText,
          title: "Ventes, Devis & Factures",
          desc: "Devis, bons de commande, factures multi-produits avec TVA, M-Pesa / Airtel Money / Virement / Cash et PDF.",
          href: "/login",
        },
        {
          icon: ShoppingBag,
          title: "Achats & Fournisseurs",
          desc: "Bons d'achat fournisseurs, suivi des réceptions et coûts d'approvisionnement en USD, KES et CDF.",
          href: "/login",
        },
        {
          icon: Users,
          title: "Clients B2B (CRM)",
          desc: "Répertoire clients, historique complet par compte et création directe de devis ou bons de commande.",
          href: "/login",
        },
        {
          icon: Package,
          title: "Catalogue Produits",
          desc: "Référencement structuré de vos produits et prestations avec tarifs et devises prêts à facturer.",
          href: "/login",
        },
        {
          icon: Truck,
          title: "Logistique & Livraisons",
          desc: "Préparation, expédition, confirmation de réception et impression PDF des bons de livraison.",
          href: "/login",
        },
        {
          icon: Briefcase,
          title: "Pilotage & Multi-Organisation",
          desc: "Indicateurs en temps réel (CA encaissé, pipeline actif, achats), favoris et gestion multi-organisation.",
          href: "/login",
        },
      ],
    },
    consultancySection: {
      tag: "Consultancy & Agence Digitale",
      title: "Création de site web, marketing en ligne & visibilité",
      subtitle:
        "En plus de nos outils de gestion, nous accompagnons les entreprises pour créer leur site web, lancer leur marketing en ligne et gagner en visibilité.",
      ctaCard: "Demander cet accompagnement",
      items: [
        {
          icon: Globe,
          badge: "Création Web",
          title: "Création de Site Web & Plateformes",
          desc: "Sites vitrines modernes, sites corporate et plateformes web rapides, responsives et conçus pour convertir vos prospects.",
        },
        {
          icon: Megaphone,
          badge: "Marketing en Ligne",
          title: "Marketing Digital & Acquisition",
          desc: "Campagnes en ligne, contenus commerciaux ciblés et stratégies pour attirer des clients B2B et B2C qualifiés.",
        },
        {
          icon: TrendingUp,
          badge: "Visibilité",
          title: "Visibilité en Ligne & Présence Digitale",
          desc: "Renforcement de votre image de marque, référencement et présence active là où vos clients recherchent vos services.",
        },
        {
          icon: Briefcase,
          badge: "Consultancy",
          title: "Conseil & Structuration d'Entreprise",
          desc: "Accompagnement stratégique, organisation commerciale et mise en place de vos outils numériques de gestion.",
        },
      ],
    },
    contactSection: {
      tag: "Parlons de votre projet",
      title: "Besoin d'un site web, de visibilité en ligne ou de conseil ?",
      subtitle:
        "Laissez vos coordonnées et votre besoin. Nous vous répondons rapidement avec une proposition claire.",
      bullets: [
        "Création de site web & identité numérique",
        "Marketing en ligne & acquisition clients",
        "Consultancy & déploiement des outils B2B Nexa",
      ],
      sentTitle: "Demande envoyée",
      sentDesc:
        "Votre demande a bien été enregistrée. Nous reviendrons vers vous avec une proposition adaptée.",
      sentAgain: "Nouvelle demande",
      nameLabel: "Nom *",
      namePlaceholder: "Votre nom",
      companyLabel: "Entreprise",
      companyPlaceholder: "Nom de l'entreprise",
      contactLabel: "Téléphone / WhatsApp / Email *",
      contactPlaceholder: "+254 / +243 / email",
      serviceLabel: "Service",
      services: [
        {
          value: "Website & Platform Creation",
          label: "Création de site web",
        },
        {
          value: "Digital Marketing & Acquisition",
          label: "Marketing en ligne",
        },
        {
          value: "Online Visibility & Brand Presence",
          label: "Visibilité en ligne",
        },
        {
          value: "Business Advisory & Digitalization",
          label: "Consultancy & outils B2B",
        },
      ],
      messageLabel: "Message",
      messagePlaceholder: "Décrivez votre site web, votre campagne ou vos besoins...",
      submit: "Envoyer la demande",
    },
    footer: {
      col1Title: "Outils B2B",
      col1Links: [
        { label: "Devis & Facturation", href: "#outils" },
        { label: "Achats & Fournisseurs", href: "#outils" },
        { label: "Clients B2B (CRM)", href: "#outils" },
        { label: "Bons de Livraison", href: "#outils" },
      ],
      accountTitle: "Accès Compte",
      col2Title: "Consultancy & Web",
      col2Links: [
        { label: "Création de site web", href: "#consultancy" },
        { label: "Marketing en ligne", href: "#visibilite" },
        { label: "Visibilité digitale & SEO", href: "#visibilite" },
        { label: "Conseil & digitalisation", href: "#consultancy" },
        { label: "Demander un devis", href: "#contact" },
      ],
      col3Title: "À propos",
      col3Links: [
        { label: "Contact & Conseil", href: "#contact" },
        { label: "Solutions B2B", href: "#outils" },
        { label: "Agence & Studio", href: "#consultancy" },
      ],
      legalLeft: "Mentions",
      legalRight: "Confidentialité",
      desc1:
        "Nexa est une suite d'outils B2B et une entreprise de consultancy accompagnant les organisations dans la création de sites web, le marketing en ligne et la visibilité digitale.",
      desc2:
        "De la gestion des devis, factures et livraisons jusqu'à l'acquisition de clients en ligne, Nexa simplifie et structure votre croissance.",
      poweredBy: "Plateforme & Consultancy propulsés par",
    },
    chat: {
      title: "Nexa Conseil & B2B",
      body: "Besoin d'un site web, de booster votre visibilité en ligne ou d'accéder aux outils B2B ?",
      cta: "Demander une consultation",
    },
  },
} as const;

export default function HomePage() {
  const [logoError, setLogoError] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [lang, setLang] = useState<"fr" | "en">("en");

  const t = COPY[lang];

  // Consultancy / inquiry form
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [topic, setTopic] = useState<string>(COPY.en.contactSection.services[0].value);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim()) return;

    try {
      const existing = JSON.parse(localStorage.getItem("nexa_consultancy_leads") || "[]");
      localStorage.setItem(
        "nexa_consultancy_leads",
        JSON.stringify([
          {
            id: `lead-${Date.now()}`,
            name: name.trim(),
            company: company.trim(),
            contact: contact.trim(),
            need: topic,
            message: message.trim(),
            createdAt: new Date().toISOString(),
          },
          ...existing,
        ])
      );
    } catch {
      // Ignore local storage errors
    }

    setSubmitted(true);
    setName("");
    setCompany("");
    setContact("");
    setMessage("");
  };

  return (
    <div lang={lang} className="min-h-screen bg-white text-[#111111] flex flex-col">
      {/* Top bar */}
      <header className="w-full border-b border-[#8A939B]/20 bg-white sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            {!logoError ? (
              <img
                src={LOGO_SRC}
                alt="Nexa Logo"
                onError={() => setLogoError(true)}
                className="h-12 max-w-[180px] object-contain"
              />
            ) : (
              <span className="text-xl font-black tracking-tight text-[#111111]">nexa</span>
            )}
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-[#111111]/80">
            <a href="#outils" className="hover:text-[#111111] transition-colors">
              {t.nav.tools}
            </a>
            <a href="#consultancy" className="hover:text-[#111111] transition-colors">
              {t.nav.consultancy}
            </a>
            <a href="#visibilite" className="hover:text-[#111111] transition-colors">
              {t.nav.visibility}
            </a>
            <a href="#contact" className="hover:text-[#111111] transition-colors">
              {t.nav.contact}
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold text-[#111111] hover:bg-[#111111]/5 border border-[#8A939B]/30 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t.auth.login}</span>
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#111111] hover:bg-[#262626] text-white text-xs font-extrabold transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5 text-[#FFC300]" />
              <span>{t.auth.register}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero section */}
      <section className="relative pt-14 pb-20 px-6 bg-white overflow-hidden">
        <div className="max-w-5xl mx-auto text-center relative">
          <motion.div
            custom={0}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="space-y-4"
          >
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-[#111111] leading-[1.12]">
              {t.hero.titleStart}{" "}
              <span className="relative inline-block px-2">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-1 h-4 sm:h-5 bg-[#FFC300] -z-10 rounded-sm transform -rotate-1"
                />
                <span className="relative">{t.hero.titleHighlight}</span>
              </span>
              .
            </h1>

            <p className="text-xl sm:text-2xl font-bold text-[#111111]/85">{t.hero.subtitle}</p>

            <p className="text-sm sm:text-base text-[#8A939B] max-w-2xl mx-auto pt-1 leading-relaxed">
              {t.hero.description}
            </p>
          </motion.div>

          {/* Login & Register buttons + badge */}
          <motion.div
            custom={1}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="mt-8 flex flex-wrap items-center justify-center gap-3 relative"
          >
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#111111] hover:bg-[#262626] text-white text-sm font-extrabold transition-colors shadow-xs"
            >
              <LogIn className="w-4 h-4 text-[#FFC300]" />
              <span>{t.auth.login}</span>
            </Link>

            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FFC300] hover:bg-[#f2b800] text-[#111111] border border-[#FFC300] text-sm font-extrabold transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>{t.auth.register}</span>
            </Link>

            <div className="hidden sm:flex items-center gap-1.5 text-xs font-extrabold text-[#111111] bg-[#FFC300]/25 border border-[#8A939B]/25 px-3 py-1.5 rounded-full ml-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.hero.pill}</span>
            </div>
          </motion.div>
        </div>

        {/* Hero banner */}
        <div className="mt-14 max-w-4xl mx-auto">
          <div className="rounded-2xl border border-[#8A939B]/30 bg-[#FAFAFA] px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3 text-xs sm:text-sm">
              <span className="px-2.5 py-0.5 rounded-md bg-[#FFC300] text-[#111111] font-black text-xs">
                {t.hero.bannerBadge}
              </span>
              <span className="font-bold text-[#111111]">{t.hero.bannerText}</span>
            </div>
            <a
              href="#contact"
              className="text-xs font-extrabold text-[#111111] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>{t.hero.bannerCta}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* Section 1: B2B Tools */}
      <section id="outils" className="py-16 px-6 bg-[#111111] text-white scroll-mt-16">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#FFC300]">
                {t.toolsSection.tag}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                {t.toolsSection.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#8A939B] mt-1">{t.toolsSection.subtitle}</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-extrabold text-[#FFC300]">
              <Link href="/login" className="hover:underline">
                {t.auth.login}
              </Link>
              <span>•</span>
              <Link href="/register" className="hover:underline inline-flex items-center gap-1">
                <span>{t.auth.register}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {t.toolsSection.items.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.title}
                  href={tool.href}
                  className="bg-white text-[#111111] border border-[#8A939B]/30 hover:border-[#FFC300] rounded-2xl p-6 transition-all flex flex-col justify-between gap-4 group shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FFC300]/25 text-[#111111] flex items-center justify-center group-hover:bg-[#FFC300] transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-extrabold text-[#111111]">{tool.title}</h3>
                    <p className="text-xs text-[#8A939B] leading-relaxed">{tool.desc}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#111111]">
                    <span>{t.toolsSection.ctaCard}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 2: Consultancy, Web, Marketing & Visibility */}
      <section id="consultancy" className="py-16 px-6 bg-[#FAFAFA] text-[#111111] scroll-mt-16">
        <div id="visibilite" className="max-w-7xl mx-auto space-y-8 scroll-mt-16">
          <div>
            <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#FFC300]/30 text-[#111111] uppercase">
              {t.consultancySection.tag}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#111111] mt-2">
              {t.consultancySection.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#8A939B] mt-1 max-w-2xl">
              {t.consultancySection.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {t.consultancySection.items.map((offer) => {
              const Icon = offer.icon;
              return (
                <div
                  key={offer.title}
                  className="bg-white border border-[#8A939B]/30 rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-[#111111] text-[#FFC300] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#111111]/5 text-[#111111]">
                        {offer.badge}
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#111111]">{offer.title}</h3>
                    <p className="text-xs text-[#8A939B] leading-relaxed">{offer.desc}</p>
                  </div>

                  <a
                    href="#contact"
                    onClick={() => setTopic(offer.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#111111] hover:underline"
                  >
                    <span>{t.consultancySection.ctaCard}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Contact & consultancy form */}
      <section id="contact" className="py-16 px-6 bg-white text-[#111111] scroll-mt-16">
        <div className="max-w-5xl mx-auto border border-[#8A939B]/30 rounded-2xl p-6 sm:p-8 bg-white shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 space-y-3">
            <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#FFC300]/30 text-[#111111] uppercase">
              {t.contactSection.tag}
            </span>
            <h2 className="text-2xl font-black text-[#111111] leading-tight">
              {t.contactSection.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#8A939B] leading-relaxed">
              {t.contactSection.subtitle}
            </p>
            <div className="pt-2 space-y-2 text-xs font-bold text-[#111111]">
              {t.contactSection.bullets.map((bullet) => (
                <p key={bullet} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#111111]" />
                  <span>{bullet}</span>
                </p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 rounded-xl bg-[#FAFAFA] border border-[#8A939B]/25 space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                <h3 className="text-base font-extrabold text-[#111111]">
                  {t.contactSection.sentTitle}
                </h3>
                <p className="text-xs text-[#8A939B] max-w-sm">{t.contactSection.sentDesc}</p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 rounded-lg bg-[#111111] text-[#FFC300] text-xs font-extrabold cursor-pointer"
                >
                  {t.contactSection.sentAgain}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">
                      {t.contactSection.nameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={t.contactSection.namePlaceholder}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">
                      {t.contactSection.companyLabel}
                    </label>
                    <input
                      type="text"
                      placeholder={t.contactSection.companyPlaceholder}
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">
                      {t.contactSection.contactLabel}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={t.contactSection.contactPlaceholder}
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">
                      {t.contactSection.serviceLabel}
                    </label>
                    <select
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                    >
                      {t.contactSection.services.map((srv) => (
                        <option key={srv.value} value={srv.value}>
                          {srv.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    {t.contactSection.messageLabel}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={t.contactSection.messagePlaceholder}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#111111]/5 border border-[#8A939B]/30 text-sm text-[#111111] focus:outline-none focus:border-[#111111] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FFC300] hover:bg-[#f2b800] text-[#111111] text-xs font-extrabold transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{t.contactSection.submit}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#111111] text-white">
        <div className="max-w-7xl mx-auto px-6 pt-12 pb-10">
          <div className="flex justify-center mb-10">
            <Link href="/" className="inline-flex items-center gap-2.5">
              {!logoError ? (
                <img
                  src={LOGO_SRC}
                  alt="Nexa Logo"
                  onError={() => setLogoError(true)}
                  className="h-12 max-w-[180px] object-contain"
                />
              ) : (
                <span className="w-9 h-9 rounded-xl bg-[#FFC300] text-[#111111] font-black text-lg flex items-center justify-center">
                  N
                </span>
              )}
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs">
              <div className="space-y-6">
                <div className="space-y-2.5">
                  <h3 className="font-extrabold text-sm text-white">{t.footer.col1Title}</h3>
                  <ul className="space-y-2 text-[#8A939B]">
                    {t.footer.col1Links.map((link) => (
                      <li key={link.label}>
                        <a href={link.href} className="hover:text-white transition-colors">
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h3 className="font-extrabold text-sm text-white">{t.footer.accountTitle}</h3>
                  <ul className="space-y-2 text-[#8A939B]">
                    <li>
                      <Link href="/login" className="hover:text-[#FFC300] transition-colors">
                        {t.auth.login}
                      </Link>
                    </li>
                    <li>
                      <Link href="/register" className="hover:text-[#FFC300] transition-colors">
                        {t.auth.register}
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="font-extrabold text-sm text-white">{t.footer.col2Title}</h3>
                <ul className="space-y-2 text-[#8A939B]">
                  {t.footer.col2Links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="hover:text-white transition-colors">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2.5 col-span-2 sm:col-span-1">
                <h3 className="font-extrabold text-sm text-white">{t.footer.col3Title}</h3>
                <ul className="space-y-2 text-[#8A939B]">
                  {t.footer.col3Links.map((link) => (
                    <li key={link.label}>
                      <a href={link.href} className="hover:text-white transition-colors">
                        {link.label}
                      </a>
                    </li>
                  ))}
                  <li className="pt-2 text-[11px] text-[#8A939B]/80">
                    <Link href="/login" className="hover:text-white">
                      {t.footer.legalLeft}
                    </Link>{" "}
                    •{" "}
                    <Link href="/register" className="hover:text-white">
                      {t.footer.legalRight}
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="pb-4 border-b border-white/15 flex items-center justify-between gap-3">
                <label
                  htmlFor="nexa-lang"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs font-bold text-white cursor-pointer"
                >
                  <Languages className="w-3.5 h-3.5 text-[#FFC300]" />
                  <select
                    id="nexa-lang"
                    value={lang}
                    onChange={(e) => setLang(e.target.value as "fr" | "en")}
                    className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="en" className="bg-[#111111] text-white">
                      English
                    </option>
                    <option value="fr" className="bg-[#111111] text-white">
                      Français
                    </option>
                  </select>
                </label>
              </div>

              <div className="space-y-3 text-xs text-[#8A939B] leading-relaxed">
                <p>{t.footer.desc1}</p>
                <p>{t.footer.desc2}</p>
              </div>

              <div className="flex items-center gap-4 pt-1 text-xs font-bold text-white/80">
                <a href="#consultancy" className="hover:text-[#FFC300] transition-colors">
                  Web
                </a>
                <a href="#visibilite" className="hover:text-[#FFC300] transition-colors">
                  Marketing
                </a>
                <a href="#outils" className="hover:text-[#FFC300] transition-colors">
                  B2B
                </a>
                <a href="#contact" className="hover:text-[#FFC300] transition-colors">
                  Contact
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#0a0a0a] border-t border-white/10 py-3.5 px-6 text-xs text-white/80">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-2 text-center">
            <span>{t.footer.poweredBy}</span>
            <span className="inline-flex items-center gap-1.5 font-black text-white">
              {!logoError && (
                <img
                  src={LOGO_SRC}
                  alt="Nexa Logo"
                  onError={() => setLogoError(true)}
                  className="h-4 w-auto object-contain"
                />
              )}
              <span className="text-[#FFC300]">nexa</span>
            </span>
          </div>
        </div>
      </footer>

      {/* Floating chat button */}
      <div className="fixed bottom-5 right-5 z-40">
        {chatOpen && (
          <div className="mb-3 w-72 rounded-2xl bg-white border border-[#8A939B]/40 shadow-xl p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#8A939B]/20 pb-2">
              <span className="font-extrabold text-[#111111]">{t.chat.title}</span>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                className="text-[#8A939B] hover:text-[#111111] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[#8A939B] leading-relaxed">{t.chat.body}</p>
            <div className="flex flex-col gap-2">
              <a
                href="#contact"
                onClick={() => setChatOpen(false)}
                className="w-full py-2 px-3 rounded-xl bg-[#FFC300] text-[#111111] font-extrabold text-center"
              >
                {t.chat.cta}
              </a>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  className="py-2 px-3 rounded-xl bg-[#111111] text-white font-bold text-center"
                >
                  {t.auth.login}
                </Link>
                <Link
                  href="/register"
                  className="py-2 px-3 rounded-xl bg-[#111111]/10 text-[#111111] font-extrabold text-center"
                >
                  {t.auth.register}
                </Link>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setChatOpen(!chatOpen)}
          aria-label="Nexa Assistant"
          className="w-13 h-13 rounded-full bg-[#111111] hover:bg-[#262626] text-[#FFC300] shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer ml-auto"
        >
          <MessageSquare className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}