"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight, FileText, ShoppingBag, Users, Package, Truck, Briefcase, Globe,
  Megaphone, TrendingUp, LogIn, CheckCircle2, Send, MessageSquare, X, Languages,
  Check, Minus, Smartphone, ShieldCheck, Clock3, Menu,
} from "lucide-react";

const LOGO_SRC = "/nexalogo.jpg";
const INK = "#111111";
const GOLD = "#FFC300";

type Lang = "fr" | "en";

const TOOL_ICONS = [FileText, ShoppingBag, Users, Package, Truck, Briefcase];
const SERVICE_ICONS = [Globe, Megaphone, TrendingUp, Briefcase];
const SERVICE_VALUES = [
  "Website & Platform Creation",
  "Digital Marketing & Acquisition",
  "Online Visibility & Brand Presence",
  "Business Advisory & Digitalization",
];

const COPY = {
  fr: {
    nav: { product: "Produit", flow: "Comment ça marche", agency: "Agence & Web", contact: "Contact" },
    login: "Connexion",
    register: "Créer un compte",
    hero: {
      badge: "Suite de gestion B2B + agence digitale",
      title: "Devis, livraison, facture, paiement.",
      titleSoft: "Tout au même endroit.",
      sub: "Nexa remplace vos fichiers Excel, carnets et messages WhatsApp par un seul outil. Vous facturez plus vite, vous suivez chaque encaissement et vous savez toujours où en est votre activité.",
      cta1: "Commencer gratuitement",
      cta2: "Parler à un conseiller",
      proof: ["M-Pesa & Airtel Money", "USD · KES · CDF", "Factures PDF avec TVA"],
    },
    mock: {
      example: "Aperçu du tableau de bord",
      kpis: ["Encaissé ce mois", "Pipeline actif", "Achats fournisseurs"],
      rows: [
        { c: "Kivu Trading", d: "Facture #0142", a: "$4,820", s: "Payée", t: "ok" },
        { c: "Savanna Foods", d: "Devis #0087", a: "KES 312,000", s: "Envoyé", t: "wait" },
        { c: "Lubumbashi Mining", d: "Livraison #0033", a: "CDF 9.4M", s: "En route", t: "go" },
      ],
      toast: "Paiement M-Pesa reçu",
      toastSub: "Facture #0142 soldée",
    },
    why: {
      title: "Ce que Nexa change dans votre quotidien",
      sub: "Pas de nouvelle complexité : on remplace le désordre par un parcours simple, du premier devis à l'argent en caisse.",
      beforeTitle: "Sans Nexa",
      afterTitle: "Avec Nexa",
      before: [
        "Devis et factures refaits à la main, avec des erreurs de calcul",
        "Paiements mobile money notés à part, impossible de rapprocher",
        "Historique client éparpillé entre téléphones et fichiers",
        "Livraisons suivies par appels et messages",
        "Aucune vue claire du chiffre d'affaires réel",
      ],
      after: [
        "Documents prêts en quelques clics, TVA et totaux calculés pour vous",
        "M-Pesa, Airtel Money, virement et cash suivis sur chaque facture",
        "Une fiche par client avec tout l'historique et création directe de devis",
        "Bons de livraison PDF et statut de chaque expédition",
        "Chiffre encaissé, pipeline et achats en temps réel",
      ],
    },
    flow: {
      title: "Un parcours, de la demande au paiement",
      sub: "Chaque étape alimente la suivante. Vous ne ressaisissez rien.",
      steps: [
        { t: "Devis", d: "Créez un devis depuis la fiche client et le catalogue." },
        { t: "Commande", d: "Transformez-le en bon de commande en un clic." },
        { t: "Livraison", d: "Préparez, expédiez et imprimez le bon de livraison." },
        { t: "Facture", d: "Facturez en USD, KES ou CDF, avec TVA et PDF." },
        { t: "Encaissement", d: "Enregistrez le paiement et suivez les impayés." },
      ],
    },
    tools: {
      title: "Les modules, pensés pour le commerce B2B",
      sub: "Six outils qui partagent les mêmes données.",
      cta: "Ouvrir",
      items: [
        { t: "Ventes, devis & factures", d: "Devis, bons de commande et factures multi-produits avec TVA. Paiement par M-Pesa, Airtel Money, virement ou cash. Export PDF." },
        { t: "Achats & fournisseurs", d: "Bons d'achat, suivi des réceptions et coûts d'approvisionnement en USD, KES et CDF." },
        { t: "Clients B2B (CRM)", d: "Répertoire, historique complet par compte, création directe de devis." },
        { t: "Catalogue produits", d: "Produits et services avec prix et devises prêts à facturer." },
        { t: "Logistique & livraisons", d: "Préparation, expédition, confirmation de réception et bons PDF." },
        { t: "Pilotage multi-organisation", d: "CA encaissé, pipeline, achats en temps réel. Plusieurs sociétés dans un seul compte." },
      ],
    },
    trust: [
      { t: "Mis en route en une journée", d: "Créez votre compte, ajoutez vos clients et émettez votre première facture le jour même." },
      { t: "Pensé pour la région", d: "Mobile money, multi-devises et documents adaptés à vos pratiques commerciales." },
      { t: "Accompagnement humain", d: "Notre équipe vous aide à déployer l'outil et à former vos équipes." },
    ],
    agency: {
      title: "Besoin aussi d'être trouvé en ligne ?",
      sub: "L'équipe Nexa conçoit votre site, votre présence digitale et vos campagnes, pour que de nouveaux clients vous trouvent.",
      cta: "Demander ce service",
      items: [
        { t: "Site web & plateformes", d: "Sites vitrines et corporate rapides, adaptés au mobile, conçus pour convertir." },
        { t: "Marketing digital", d: "Campagnes et contenus ciblés pour attirer des clients B2B et B2C qualifiés." },
        { t: "Visibilité & image de marque", d: "Référencement et présence là où vos clients cherchent vos services." },
        { t: "Conseil & digitalisation", d: "Organisation commerciale et déploiement de vos outils de gestion." },
      ],
    },
    contact: {
      title: "Parlons de votre projet",
      sub: "Dites-nous ce dont vous avez besoin. Vous recevez une proposition claire, sans engagement.",
      bullets: ["Réponse personnalisée", "Démonstration des outils B2B", "Proposition web & marketing"],
      sentTitle: "Demande envoyée",
      sentDesc: "Votre demande est enregistrée. Nous revenons vers vous avec une proposition adaptée.",
      again: "Nouvelle demande",
      name: "Nom *", namePh: "Votre nom",
      company: "Entreprise", companyPh: "Nom de l'entreprise",
      contact: "Téléphone / WhatsApp / Email *", contactPh: "+254 / +243 / email",
      service: "Besoin",
      services: ["Création de site web", "Marketing en ligne", "Visibilité en ligne", "Conseil & outils B2B"],
      message: "Message", messagePh: "Décrivez votre activité et ce que vous souhaitez améliorer...",
      submit: "Envoyer la demande",
    },
    final: { title: "Prenez le contrôle de votre activité B2B", sub: "Créez votre compte et émettez votre premier devis aujourd'hui." },
    footer: {
      desc: "Nexa réunit une suite de gestion B2B et une équipe de consultancy pour structurer votre activité et développer votre visibilité en ligne.",
      product: "Produit", agency: "Agence", account: "Compte",
      productLinks: ["Ventes & factures", "Achats", "Clients (CRM)", "Livraisons"],
      agencyLinks: ["Site web", "Marketing", "Visibilité & SEO", "Demander un devis"],
      terms: "Mentions", privacy: "Confidentialité", by: "Propulsé par",
    },
    chat: { title: "Nexa Conseil", body: "Une question sur nos outils B2B ou un projet de site web ?", cta: "Demander une consultation" },
  },
  en: {
    nav: { product: "Product", flow: "How it works", agency: "Agency & Web", contact: "Contact" },
    login: "Login",
    register: "Create account",
    hero: {
      badge: "B2B management suite + digital agency",
      title: "Quote, deliver, invoice, get paid.",
      titleSoft: "All in one place.",
      sub: "Nexa replaces your spreadsheets, notebooks and WhatsApp threads with a single tool. Invoice faster, track every payment and always know where your business stands.",
      cta1: "Start for free",
      cta2: "Talk to an advisor",
      proof: ["M-Pesa & Airtel Money", "USD · KES · CDF", "PDF invoices with VAT"],
    },
    mock: {
      example: "Dashboard preview",
      kpis: ["Collected this month", "Active pipeline", "Supplier purchases"],
      rows: [
        { c: "Kivu Trading", d: "Invoice #0142", a: "$4,820", s: "Paid", t: "ok" },
        { c: "Savanna Foods", d: "Quote #0087", a: "KES 312,000", s: "Sent", t: "wait" },
        { c: "Lubumbashi Mining", d: "Delivery #0033", a: "CDF 9.4M", s: "On the way", t: "go" },
      ],
      toast: "M-Pesa payment received",
      toastSub: "Invoice #0142 settled",
    },
    why: {
      title: "What Nexa changes in your day-to-day",
      sub: "No added complexity: we replace the mess with a simple path from first quote to cash in hand.",
      beforeTitle: "Without Nexa",
      afterTitle: "With Nexa",
      before: [
        "Quotes and invoices redone by hand, with calculation errors",
        "Mobile money payments logged separately, hard to reconcile",
        "Client history scattered across phones and files",
        "Deliveries tracked through calls and messages",
        "No clear view of real revenue",
      ],
      after: [
        "Documents ready in a few clicks, VAT and totals calculated for you",
        "M-Pesa, Airtel Money, bank transfer and cash tracked on every invoice",
        "One record per client with full history and instant quote creation",
        "PDF delivery notes and the status of every shipment",
        "Collected revenue, pipeline and purchases in real time",
      ],
    },
    flow: {
      title: "One path, from request to payment",
      sub: "Each step feeds the next. You never re-enter anything.",
      steps: [
        { t: "Quote", d: "Create a quote from the client record and your catalog." },
        { t: "Order", d: "Turn it into a purchase order in one click." },
        { t: "Delivery", d: "Prepare, dispatch and print the delivery note." },
        { t: "Invoice", d: "Bill in USD, KES or CDF, with VAT and PDF." },
        { t: "Payment", d: "Record the payment and follow up on unpaid invoices." },
      ],
    },
    tools: {
      title: "Modules built for B2B commerce",
      sub: "Six tools sharing the same data.",
      cta: "Open",
      items: [
        { t: "Sales, quotes & invoices", d: "Quotes, purchase orders and multi-item invoices with VAT. Pay by M-Pesa, Airtel Money, bank transfer or cash. PDF export." },
        { t: "Purchases & suppliers", d: "Purchase orders, receipt tracking and procurement costs in USD, KES and CDF." },
        { t: "B2B clients (CRM)", d: "Directory, full history per account, instant quote creation." },
        { t: "Product catalog", d: "Products and services with pricing and currencies ready to bill." },
        { t: "Logistics & deliveries", d: "Preparation, dispatch, delivery confirmation and PDF notes." },
        { t: "Multi-organization overview", d: "Collected revenue, pipeline and purchases in real time. Several companies in one account." },
      ],
    },
    trust: [
      { t: "Up and running in a day", d: "Create your account, add your clients and issue your first invoice the same day." },
      { t: "Built for the region", d: "Mobile money, multi-currency and documents that fit local business practice." },
      { t: "Human support", d: "Our team helps you roll out the tool and train your staff." },
    ],
    agency: {
      title: "Need to be found online too?",
      sub: "The Nexa team designs your website, your digital presence and your campaigns, so new customers can find you.",
      cta: "Request this service",
      items: [
        { t: "Websites & platforms", d: "Fast, mobile-ready showcase and corporate sites built to convert." },
        { t: "Digital marketing", d: "Targeted campaigns and content to attract qualified B2B and B2C clients." },
        { t: "Visibility & brand", d: "Search presence and brand image where customers look for your services." },
        { t: "Advisory & digitalization", d: "Commercial workflow structuring and rollout of your management tools." },
      ],
    },
    contact: {
      title: "Let's talk about your project",
      sub: "Tell us what you need. You get a clear proposal, no commitment.",
      bullets: ["Tailored reply", "Demo of the B2B tools", "Web & marketing proposal"],
      sentTitle: "Request sent",
      sentDesc: "Your request is saved. We will follow up with a tailored proposal shortly.",
      again: "New request",
      name: "Name *", namePh: "Your name",
      company: "Company", companyPh: "Company name",
      contact: "Phone / WhatsApp / Email *", contactPh: "+254 / +243 / email",
      service: "Need",
      services: ["Website creation", "Online marketing", "Online visibility", "Consultancy & B2B tools"],
      message: "Message", messagePh: "Describe your business and what you want to improve...",
      submit: "Send request",
    },
    final: { title: "Take control of your B2B business", sub: "Create your account and issue your first quote today." },
    footer: {
      desc: "Nexa combines a B2B management suite with a consultancy team to structure your operations and grow your online visibility.",
      product: "Product", agency: "Agency", account: "Account",
      productLinks: ["Sales & invoices", "Purchases", "Clients (CRM)", "Deliveries"],
      agencyLinks: ["Website", "Marketing", "Visibility & SEO", "Request a quote"],
      terms: "Terms", privacy: "Privacy", by: "Powered by",
    },
    chat: { title: "Nexa Advisory", body: "Questions about our B2B tools or a website project?", cta: "Request a consultation" },
  },
} as const;

const STATUS: Record<string, string> = {
  ok: "bg-emerald-50 text-emerald-700",
  wait: "bg-amber-50 text-amber-700",
  go: "bg-sky-50 text-sky-700",
};

function Logo({ onError, failed, dark = false }: { onError: () => void; failed: boolean; dark?: boolean }) {
  return failed ? (
    <span className={`text-xl font-black tracking-tight ${dark ? "text-white" : "text-[#111]"}`}>nexa</span>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={LOGO_SRC} alt="Nexa" onError={onError} className="h-10 max-w-[150px] object-contain" />
  );
}

function DashboardMock({ t }: { t: (typeof COPY)["en"] | (typeof COPY)["fr"] }) {
  const kpiValues = ["$18,640", "$42,300", "$9,120"];
  return (
    <div className="relative">
      <div className="absolute -inset-6 rounded-[2rem] bg-[#FFC300]/20 blur-3xl" aria-hidden="true" />
      <div className="relative rounded-2xl border border-black/10 bg-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.35)] overflow-hidden">
        <div className="flex items-center gap-1.5 px-4 py-3 border-b border-black/5 bg-[#FAFAFA]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#111]/15" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#111]/15" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#111]/15" />
          <span className="ml-3 text-[11px] font-semibold text-[#8A939B]">{t.mock.example}</span>
        </div>
        <div className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-3 gap-2.5">
            {t.mock.kpis.map((k, i) => (
              <div key={k} className={`rounded-xl p-3 ${i === 0 ? "bg-[#111] text-white" : "bg-[#F5F5F5]"}`}>
                <p className={`text-[10px] font-semibold leading-tight ${i === 0 ? "text-white/60" : "text-[#8A939B]"}`}>{k}</p>
                <p className="mt-1.5 text-base sm:text-lg font-black tracking-tight">{kpiValues[i]}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-black/5 divide-y divide-black/5">
            {t.mock.rows.map((r) => (
              <div key={r.d} className="flex items-center justify-between gap-3 px-3.5 py-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{r.c}</p>
                  <p className="text-[11px] text-[#8A939B]">{r.d}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-extrabold tabular-nums">{r.a}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS[r.t]}`}>{r.s}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.9, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -left-3 sm:-left-8 -bottom-6 flex items-center gap-3 rounded-xl bg-white border border-black/10 shadow-xl px-4 py-3"
      >
        <span className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center">
          <Smartphone className="w-4 h-4" />
        </span>
        <span>
          <p className="text-xs font-extrabold">{t.mock.toast}</p>
          <p className="text-[11px] text-[#8A939B]">{t.mock.toastSub}</p>
        </span>
      </motion.div>
    </div>
  );
}

export default function HomePage() {
  const [logoError, setLogoError] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lang, setLang] = useState<Lang>("fr");
  const [year, setYear] = useState(2026);
  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);
  const t = COPY[lang];

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [topic, setTopic] = useState<string>(SERVICE_VALUES[0]);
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
      // ignore storage errors
    }
    setSubmitted(true);
    setName(""); setCompany(""); setContact(""); setMessage("");
  };

  const input =
    "w-full px-3.5 py-2.5 rounded-lg bg-white border border-black/15 text-sm text-[#111] placeholder:text-[#8A939B] focus:outline-none focus:border-[#111] focus:ring-2 focus:ring-[#FFC300]/60";
  const btnPrimary =
    "inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#FFC300] hover:bg-[#f2b800] text-[#111] text-sm font-extrabold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]";
  const btnGhost =
    "inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg border border-black/20 hover:border-[#111] text-[#111] text-sm font-extrabold transition-colors";

  const navLinks = [
    { href: "#produit", label: t.nav.product },
    { href: "#parcours", label: t.nav.flow },
    { href: "#agence", label: t.nav.agency },
    { href: "#contact", label: t.nav.contact },
  ];

  return (
    <div lang={lang} className="nx min-h-screen bg-white text-[#111] flex flex-col">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Instrument+Sans:wght@400;500;600;700&display=swap');
        .nx { font-family: 'Instrument Sans', system-ui, sans-serif; }
        .nx h1, .nx h2, .nx h3, .nx .display { font-family: 'Bricolage Grotesque', 'Instrument Sans', system-ui, sans-serif; letter-spacing: -0.02em; }
        html { scroll-behavior: smooth; }
        @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } .nx * { animation: none !important; transition: none !important; } }
      `}</style>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-black/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" aria-label="Nexa">
            <Logo failed={logoError} onError={() => setLogoError(true)} />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#111]/75">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-[#111] transition-colors">{l.label}</a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center rounded-lg border border-black/15 p-0.5 text-xs font-bold" role="group" aria-label="Language">
              {(["fr", "en"] as Lang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`px-2.5 py-1.5 rounded-md cursor-pointer ${lang === l ? "bg-[#111] text-white" : "text-[#111]/60 hover:text-[#111]"}`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <Link href="/login" className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold hover:bg-black/5 transition-colors">
              <LogIn className="w-3.5 h-3.5" />
              {t.login}
            </Link>
            <Link href="/register" className="inline-flex items-center px-4 py-2.5 rounded-lg bg-[#111] hover:bg-[#262626] text-white text-xs font-extrabold transition-colors">
              {t.register}
            </Link>
            <button
              type="button"
              className="md:hidden p-2 rounded-lg hover:bg-black/5 cursor-pointer"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden border-t border-black/10 bg-white px-5 py-4 space-y-3 text-sm font-semibold">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMenuOpen(false)} className="block py-1">{l.label}</a>
            ))}
            <div className="flex items-center gap-3 pt-2">
              <Link href="/login" className="font-bold">{t.login}</Link>
              <button type="button" onClick={() => setLang(lang === "fr" ? "en" : "fr")} className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                <Languages className="w-3.5 h-3.5" /> {lang === "fr" ? "English" : "Français"}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative px-5 sm:px-6 pt-14 sm:pt-20 pb-24 overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 opacity-[0.5]"
          style={{
            backgroundImage: "radial-gradient(#11111114 1px, transparent 1px)",
            backgroundSize: "22px 22px",
            maskImage: "linear-gradient(to bottom, black 40%, transparent)",
            WebkitMaskImage: "linear-gradient(to bottom, black 40%, transparent)",
          }}
        />
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-3 py-1.5 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-[#FFC300]" />
              {t.hero.badge}
            </span>
            <h1 className="mt-6 text-4xl sm:text-5xl xl:text-6xl font-extrabold leading-[1.05]">
              {t.hero.title}{" "}
              <span className="relative inline-block">
                <span aria-hidden="true" className="absolute inset-x-0 bottom-1 h-3 sm:h-4 bg-[#FFC300] -z-10 -rotate-1" />
                {t.hero.titleSoft}
              </span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#111]/70 leading-relaxed max-w-xl">{t.hero.sub}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className={btnPrimary}>
                {t.hero.cta1} <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#contact" className={btnGhost}>{t.hero.cta2}</a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-[#111]/70">
              {t.hero.proof.map((p) => (
                <li key={p} className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" /> {p}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6 pb-6 pl-0 sm:pl-6"
          >
            <DashboardMock t={t} />
          </motion.div>
        </div>
      </section>

      {/* Before / After */}
      <section className="px-5 sm:px-6 py-20 bg-[#FAFAFA] border-y border-black/5">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">{t.why.title}</h2>
            <p className="mt-3 text-[#111]/65 leading-relaxed">{t.why.sub}</p>
          </div>
          <div className="mt-10 grid md:grid-cols-2 gap-5">
            <div className="rounded-2xl border border-black/10 bg-white p-7">
              <h3 className="text-lg font-extrabold text-[#8A939B]">{t.why.beforeTitle}</h3>
              <ul className="mt-5 space-y-3.5">
                {t.why.before.map((x) => (
                  <li key={x} className="flex gap-3 text-sm text-[#111]/60 leading-relaxed">
                    <Minus className="w-4 h-4 mt-0.5 shrink-0 text-[#8A939B]" /> {x}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-[#111] text-white p-7">
              <h3 className="text-lg font-extrabold text-[#FFC300]">{t.why.afterTitle}</h3>
              <ul className="mt-5 space-y-3.5">
                {t.why.after.map((x) => (
                  <li key={x} className="flex gap-3 text-sm text-white/85 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#FFC300]" /> {x}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow */}
      <section id="parcours" className="px-5 sm:px-6 py-20 scroll-mt-16">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">{t.flow.title}</h2>
            <p className="mt-3 text-[#111]/65">{t.flow.sub}</p>
          </div>
          <ol className="mt-12 grid sm:grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-10">
            {t.flow.steps.map((s, i) => (
              <li key={s.t} className="relative">
                <div className="flex items-center gap-3">
                  <span className="display w-9 h-9 rounded-full bg-[#111] text-[#FFC300] text-sm font-extrabold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span aria-hidden="true" className={`hidden lg:block h-px flex-1 bg-black/15 ${i === 4 ? "lg:hidden" : ""}`} />
                </div>
                <h3 className="mt-4 text-lg font-extrabold">{s.t}</h3>
                <p className="mt-1.5 text-sm text-[#111]/65 leading-relaxed">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Modules */}
      <section id="produit" className="px-5 sm:px-6 py-20 bg-[#FAFAFA] border-y border-black/5 scroll-mt-16">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">{t.tools.title}</h2>
              <p className="mt-3 text-[#111]/65">{t.tools.sub}</p>
            </div>
            <Link href="/register" className="inline-flex items-center gap-1.5 text-sm font-extrabold hover:underline shrink-0">
              {t.register} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-6 gap-4">
            {t.tools.items.map((tool, i) => {
              const Icon = TOOL_ICONS[i];
              const feature = i === 0;
              return (
                <Link
                  key={tool.t}
                  href="/login"
                  className={`group rounded-2xl p-6 flex flex-col justify-between gap-6 transition-colors border ${
                    feature
                      ? "md:col-span-4 bg-[#FFC300] border-[#FFC300] text-[#111]"
                      : i === 1
                      ? "md:col-span-2 bg-white border-black/10 hover:border-[#111]"
                      : "md:col-span-2 bg-white border-black/10 hover:border-[#111]"
                  }`}
                >
                  <div>
                    <span className={`w-10 h-10 rounded-lg flex items-center justify-center ${feature ? "bg-[#111] text-[#FFC300]" : "bg-[#FFC300]/30"}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <h3 className="mt-4 text-xl font-extrabold">{tool.t}</h3>
                    <p className={`mt-2 text-sm leading-relaxed max-w-md ${feature ? "text-[#111]/80" : "text-[#111]/65"}`}>{tool.d}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                    {t.tools.cta}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="mt-14 grid md:grid-cols-3 gap-8 border-t border-black/10 pt-10">
            {t.trust.map((x, i) => {
              const Icon = [Clock3, ShieldCheck, Users][i];
              return (
                <div key={x.t} className="flex gap-4">
                  <Icon className="w-5 h-5 mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-base font-extrabold">{x.t}</h3>
                    <p className="mt-1 text-sm text-[#111]/65 leading-relaxed">{x.d}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Agency */}
      <section id="agence" className="px-5 sm:px-6 py-20 bg-[#111] text-white scroll-mt-16">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">{t.agency.title}</h2>
            <p className="mt-4 text-white/65 leading-relaxed">{t.agency.sub}</p>
            <a href="#contact" className={`${btnPrimary} mt-8`}>{t.hero.cta2}</a>
          </div>
          <div className="lg:col-span-8 grid sm:grid-cols-2 gap-px bg-white/10 rounded-2xl overflow-hidden border border-white/10">
            {t.agency.items.map((o, i) => {
              const Icon = SERVICE_ICONS[i];
              return (
                <div key={o.t} className="bg-[#111] p-6 flex flex-col justify-between gap-6">
                  <div>
                    <Icon className="w-6 h-6 text-[#FFC300]" />
                    <h3 className="mt-4 text-lg font-extrabold">{o.t}</h3>
                    <p className="mt-2 text-sm text-white/60 leading-relaxed">{o.d}</p>
                  </div>
                  <a
                    href="#contact"
                    onClick={() => setTopic(SERVICE_VALUES[i])}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FFC300] hover:underline"
                  >
                    {t.agency.cta} <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="px-5 sm:px-6 py-20 scroll-mt-16">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight">{t.contact.title}</h2>
            <p className="mt-4 text-[#111]/65 leading-relaxed">{t.contact.sub}</p>
            <ul className="mt-6 space-y-3 text-sm font-semibold">
              {t.contact.bullets.map((b) => (
                <li key={b} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {b}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-black/10 bg-[#FAFAFA] p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 flex flex-col items-center text-center gap-3" role="status">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                <h3 className="text-lg font-extrabold">{t.contact.sentTitle}</h3>
                <p className="text-sm text-[#111]/65 max-w-sm">{t.contact.sentDesc}</p>
                <button type="button" onClick={() => setSubmitted(false)} className="mt-2 px-4 py-2 rounded-lg bg-[#111] text-[#FFC300] text-xs font-extrabold cursor-pointer">
                  {t.contact.again}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="f-name" className="block text-xs font-bold mb-1.5">{t.contact.name}</label>
                    <input id="f-name" required className={input} placeholder={t.contact.namePh} value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="f-company" className="block text-xs font-bold mb-1.5">{t.contact.company}</label>
                    <input id="f-company" className={input} placeholder={t.contact.companyPh} value={company} onChange={(e) => setCompany(e.target.value)} />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="f-contact" className="block text-xs font-bold mb-1.5">{t.contact.contact}</label>
                    <input id="f-contact" required className={input} placeholder={t.contact.contactPh} value={contact} onChange={(e) => setContact(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="f-service" className="block text-xs font-bold mb-1.5">{t.contact.service}</label>
                    <select id="f-service" className={input} value={topic} onChange={(e) => setTopic(e.target.value)}>
                      {SERVICE_VALUES.map((v, i) => (
                        <option key={v} value={v}>{t.contact.services[i]}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="f-msg" className="block text-xs font-bold mb-1.5">{t.contact.message}</label>
                  <textarea id="f-msg" rows={4} className={`${input} resize-none`} placeholder={t.contact.messagePh} value={message} onChange={(e) => setMessage(e.target.value)} />
                </div>
                <button type="submit" className={`${btnPrimary} cursor-pointer`}>
                  <Send className="w-4 h-4" /> {t.contact.submit}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 sm:px-6 pb-20">
        <div className="max-w-6xl mx-auto rounded-3xl bg-[#FFC300] px-6 sm:px-12 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">{t.final.title}</h2>
            <p className="mt-2 text-[#111]/75">{t.final.sub}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link href="/register" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#111] hover:bg-[#262626] text-white text-sm font-extrabold transition-colors">
              {t.register} <ArrowRight className="w-4 h-4 text-[#FFC300]" />
            </Link>
            <Link href="/login" className="inline-flex items-center px-6 py-3.5 rounded-lg border border-[#111]/30 hover:border-[#111] text-sm font-extrabold transition-colors">
              {t.login}
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#111] text-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 pt-14 pb-10 grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5 space-y-4">
            <Link href="/" aria-label="Nexa"><Logo dark failed={logoError} onError={() => setLogoError(true)} /></Link>
            <p className="text-sm text-white/60 leading-relaxed max-w-sm">{t.footer.desc}</p>
          </div>
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
            <div>
              <h3 className="font-extrabold">{t.footer.product}</h3>
              <ul className="mt-3 space-y-2 text-white/60">
                {t.footer.productLinks.map((l) => (
                  <li key={l}><a href="#produit" className="hover:text-white transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-extrabold">{t.footer.agency}</h3>
              <ul className="mt-3 space-y-2 text-white/60">
                {t.footer.agencyLinks.map((l, i) => (
                  <li key={l}><a href={i === 3 ? "#contact" : "#agence"} className="hover:text-white transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-extrabold">{t.footer.account}</h3>
              <ul className="mt-3 space-y-2 text-white/60">
                <li><Link href="/login" className="hover:text-[#FFC300] transition-colors">{t.login}</Link></li>
                <li><Link href="/register" className="hover:text-[#FFC300] transition-colors">{t.register}</Link></li>
                <li className="pt-1">
                  <button type="button" onClick={() => setLang(lang === "fr" ? "en" : "fr")} className="inline-flex items-center gap-1.5 hover:text-white cursor-pointer">
                    <Languages className="w-3.5 h-3.5 text-[#FFC300]" /> {lang === "fr" ? "English" : "Français"}
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 px-5 sm:px-6 text-xs text-white/60">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>© {year} Nexa. {t.footer.by} <span className="font-extrabold text-[#FFC300]">nexa</span></span>
            <span className="flex gap-4">
              <Link href="/terms" className="hover:text-white">{t.footer.terms}</Link>
              <Link href="/privacy" className="hover:text-white">{t.footer.privacy}</Link>
            </span>
          </div>
        </div>
      </footer>

      {/* Floating assistant */}
      <div className="fixed bottom-5 right-5 z-40">
        {chatOpen && (
          <div className="mb-3 w-72 rounded-2xl bg-white border border-black/10 shadow-2xl p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-black/10 pb-2">
              <span className="font-extrabold">{t.chat.title}</span>
              <button type="button" onClick={() => setChatOpen(false)} aria-label="Close" className="text-[#8A939B] hover:text-[#111] cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[#111]/65 leading-relaxed">{t.chat.body}</p>
            <a href="#contact" onClick={() => setChatOpen(false)} className="block w-full py-2.5 rounded-lg bg-[#FFC300] text-[#111] font-extrabold text-center">
              {t.chat.cta}
            </a>
            <div className="grid grid-cols-2 gap-2">
              <Link href="/login" className="py-2 rounded-lg bg-[#111] text-white font-bold text-center">{t.login}</Link>
              <Link href="/register" className="py-2 rounded-lg bg-black/5 font-extrabold text-center">{t.register}</Link>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setChatOpen(!chatOpen)}
          aria-label="Nexa Assistant"
          className="ml-auto w-12 h-12 rounded-full bg-[#111] hover:bg-[#262626] text-[#FFC300] shadow-lg flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
        >
          <MessageSquare className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}