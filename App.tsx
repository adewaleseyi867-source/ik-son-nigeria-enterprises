import React, { useEffect, useState } from "react";
import {
  Zap, Sun, BatteryCharging, Wrench, Video, Phone, MessageCircle, MapPin, Clock,
  ShieldCheck, BadgeCheck, CalendarClock, Award, ArrowRight, ArrowUpRight,
  Check, ChevronDown, Menu, X, Star, Home, Plug, Lightbulb, Timer, FileText
} from "lucide-react";

const PHONE_DISPLAY = "08027719101";
const PHONE_TEL = "tel:+2348027719101";
const WHATSAPP_URL = "https://wa.me/2348027719101";
const ADDRESS = "65 Tinubu St, Lagos";
const HOURS = "Mon – Sat · 8am – 5pm";

function waLink(message: string) {
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;
}
const GENERAL_WA = waLink("Hello Ik-Son, I want a quote for solar / electrical work");
const packageWa = (pkg: string) => waLink(`Hello Ik-Son, I want the ${pkg} package`);
const serviceWa = (service: string) => waLink(`Hello Ik-Son, I want a quote for ${service}`);

const services = [
  { icon: Zap, title: "House Wiring", desc: "Safe, neat wiring for new builds, renovations and extensions — done to a standard you can trust.", points: ["New house wiring", "Rewiring & upgrades", "Sockets, switches & DB boards"] },
  { icon: Sun, title: "Solar Panel & Inverter Installation", desc: "Solar systems sized for your home or shop, installed cleanly and tested before we leave.", points: ["Site assessment", "Panels, inverters & wiring", "Testing & handover"] },
  { icon: BatteryCharging, title: "Battery Sales", desc: "Dependable batteries matched to your inverter — with honest advice on capacity and care.", points: ["Capacity guidance", "Genuine stock", "Setup & replacement"] },
  { icon: Wrench, title: "Electrical Repairs", desc: "Fast fault-finding for trips, shocks, dead sockets, flickering lights and faulty breakers.", points: ["Fault tracing", "Breaker & socket repair", "Safety checks"] },
  { icon: Video, title: "CCTV & Security Wiring", desc: "Camera and security wiring that keeps cables tidy, power stable and footage reliable.", points: ["Camera points", "Cable runs & power", "DVR / NVR wiring"] },
];

const packages = [
  {
    name: "1.5KVA Basic",
    tag: "For smaller homes",
    desc: "Keep the essentials running when the grid drops.",
    features: ["Lights & fans", "TV & decoder", "Phones & laptops", "Small appliances"],
    note: "Best for 1–2 bedroom homes and small shops.",
  },
  {
    name: "3.5KVA Family",
    tag: "Most requested",
    desc: "A balanced system for everyday family life.",
    features: ["Lights, fans & TV", "Fridge / freezer", "Phones, laptops & Wi-Fi", "More backup time"],
    note: "Best for family homes that need steady backup.",
    featured: true,
  },
  {
    name: "5KVA Premium",
    tag: "For full comfort",
    desc: "More capacity for bigger loads and longer backup.",
    features: ["Full lighting & fans", "Fridge & home appliances", "TV, Wi-Fi & work setup", "Room for an air conditioner*"],
    note: "*Final load depends on your site check.",
  },
];

const whyUs = [
  { icon: ShieldCheck, title: "Licensed Electrician", desc: "Work carried out by a trained, licensed electrician — not guesswork." },
  { icon: BadgeCheck, title: "Genuine Materials", desc: "Real cables, breakers, panels and batteries from trusted sources." },
  { icon: CalendarClock, title: "Same Week Work", desc: "Most jobs are assessed and scheduled within the same week." },
  { icon: Award, title: "Warranty", desc: "Workmanship backed by warranty, with clear after-install support." },
];

const steps = [
  { n: "01", title: "Tell us what you need", desc: "Call, WhatsApp or send the quote form. Tell us your area, your load and what keeps failing." },
  { n: "02", title: "Free site check & clear quote", desc: "We visit, check your wiring and load, then give you a clear quote — no hidden extras." },
  { n: "03", title: "Install & test", desc: "We install neatly, test every point and walk you through your new system before we leave." },
];

const testimonials = [
  { quote: "They rewired the house neatly, labelled everything and tested each room with us. No more trips, no more guessing.", area: "Lagos Island", service: "House Wiring", initials: "LI" },
  { quote: "Our solar system now carries the house through outages. The team explained the battery, the loads and what to avoid.", area: "Ikeja", service: "Solar & Inverter", initials: "IK" },
  { quote: "Called for a fault that two others could not find. They traced it, fixed it the same visit and left the place tidy.", area: "Surulere", service: "Electrical Repairs", initials: "SU" },
];

const faqs = [
  { q: "How long does installation take?", a: "Most repairs are same-visit. House wiring depends on the size of the property. A typical solar and inverter install is completed in 1–2 days after your site check and materials are confirmed." },
  { q: "Do you give a warranty?", a: "Yes. Workmanship is covered by warranty. Product warranty depends on the specific panel, inverter or battery supplied, and we will confirm it in writing in your quote." },
  { q: "Can I buy a battery without a full system?", a: "Yes. We sell batteries separately and can help you check whether a battery matches your existing inverter before you buy." },
  { q: "Do you work outside Lagos Island?", a: "Yes. We are based on Lagos Island and regularly work across Lagos, including Ikeja, Surulere and surrounding areas. Share your location in the quote form and we will confirm scheduling." },
  { q: "How do I get a free quote?", a: "Use the quote form below, call 08027719101, or WhatsApp us. Share your area, your property type and what you want to power, and we will arrange a site check and a clear quote." },
];

type Lead = { id: string; name: string; area: string; service: string; package: string; need: string; details: string; created_at?: string };

async function callApi(action: string, args: Record<string, unknown>) {
  const res = await fetch("actions", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, args }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(json.error || `Request failed (${res.status})`);
  return json.data;
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedPackage, setSelectedPackage] = useState("3.5KVA Family");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [area, setArea] = useState("");
  const [service, setService] = useState("Solar Panel & Inverter Installation");
  const [need, setNeed] = useState("Home");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  const [formSaved, setFormSaved] = useState(false);
  const [savedCount, setSavedCount] = useState<number | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsNote, setLeadsNote] = useState("");

  async function reloadRecords() {
    try {
      const data = await callApi("records.list", { collection: "quote_requests" });
      const records = Array.isArray(data?.records) ? data.records : [];
      setSavedCount(records.length);
      const parsed: Lead[] = records.slice(0, 6).map((r: any) => ({
        id: String(r?.id ?? ""),
        name: String(r?.value?.name ?? ""),
        area: String(r?.value?.area ?? r?.value?.location ?? ""),
        service: String(r?.value?.service ?? ""),
        package: String(r?.value?.package ?? ""),
        need: String(r?.value?.need ?? ""),
        details: String(r?.value?.details ?? ""),
        created_at: String(r?.created_at ?? ""),
      })).filter((l: Lead) => l.name || l.area);
      setLeads(parsed);
      setLeadsNote("");
    } catch {
      setLeadsNote("Leads list could not be loaded right now.");
    }
  }

  useEffect(() => { reloadRecords(); }, []);

  function scrollToQuote() {
    document.getElementById("quote")?.scrollIntoView({ behavior: "smooth" });
  }

  function chooseServiceAndScroll(svc: string) {
    setService(svc);
    setFormSaved(false);
    scrollToQuote();
  }

  function choosePackage(pkg: string) {
    setSelectedPackage(pkg);
    setFormSaved(false);
  }

  const formWhatsappText = `Hello Ik-Son, I want a quote for solar / electrical work.\nName: ${name.trim() || "Not provided"}\nPhone: ${phone.trim() || "Not provided"}\nLocation: ${area.trim() || "Not provided"}\nNeed: ${need}\nService: ${service}\nPackage: ${selectedPackage}\nDetails: ${details.trim() || "Please contact me for a free quote."}`;
  const formWhatsappHref = waLink(formWhatsappText);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Never block on validation or on a save failure: always open WhatsApp
    // with the form data and show the success message on the page.
    setBusy(true);
    setFormSaved(true);
    const value = {
      name: name.trim() || "Not provided",
      phone: phone.trim() || "Not provided",
      area: area.trim() || "Not provided",
      location: area.trim() || "Not provided",
      need,
      service,
      package: selectedPackage,
      details: details.trim(),
      created_label: "Website quote request",
    };
    const idempotency_key = `quote-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    try {
      await callApi("records.create", { collection: "quote_requests", value, idempotency_key });
      await reloadRecords();
    } catch {
      // Save failed (e.g. preview without backend) — WhatsApp still carries the request.
      // Do not show an error; the success message below stays visible.
    } finally {
      setBusy(false);
    }
    // Open WhatsApp in a new tab as part of this submit action.
    window.open(formWhatsappHref, "_blank", "noopener");
  }

  return (
    <div data-safe-area-inset-root style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)", minHeight: "100dvh", background: "var(--navy)" }} className="overflow-x-clip">
      {/* Header */}
      <header data-safe-area-sticky-top style={{ top: "var(--safe-area-inset-top)" }} className="sticky z-40 bg-[#071226]/95 backdrop-blur border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <a href="#top" className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 shrink-0 rounded-xl bg-[var(--yellow)] grid place-items-center text-[#071226] font-display font-extrabold text-lg">IK</span>
            <span className="leading-tight min-w-0">
              <span className="block text-white font-display font-bold text-[15px] sm:text-base [overflow-wrap:anywhere]">Ik-Son Nigeria Enterprises</span>
              <span className="block text-[11px] tracking-[0.14em] uppercase text-yellow-300/90">Electrician · Solar · Lagos</span>
            </span>
          </a>
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-white/80">
            <a href="#top" className="hover:text-white">Home</a>
            <a href="#services" className="hover:text-white">Services</a>
            <a href="#packages" className="hover:text-white">Packages</a>
            <a href="#why" className="hover:text-white">Why Us</a>
            <a href="#quote" className="hover:text-white">Contact</a>
          </nav>
          <div className="flex items-center gap-2">
            <a href={PHONE_TEL} className="hidden md:inline-flex items-center gap-2 bg-white text-[#071226] px-4 py-2.5 rounded-full text-sm font-bold"><Phone size={16} /> {PHONE_DISPLAY}</a>
            <a href="#quote" className="hidden sm:inline-flex items-center gap-1.5 bg-[var(--yellow)] text-[#071226] px-4 py-2.5 rounded-full text-sm font-extrabold">Get Free Quote <ArrowRight size={16} /></a>
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close menu" : "Open menu"} className="lg:hidden w-10 h-10 grid place-items-center rounded-full border border-white/20 text-white">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
        {menuOpen && (
          <nav className="lg:hidden border-t border-white/10 px-4 py-3 flex flex-col gap-1 text-white font-semibold">
            <a href="#top" onClick={() => setMenuOpen(false)} className="py-2.5">Home</a>
            <a href="#services" onClick={() => setMenuOpen(false)} className="py-2.5">Services</a>
            <a href="#packages" onClick={() => setMenuOpen(false)} className="py-2.5">Packages</a>
            <a href="#why" onClick={() => setMenuOpen(false)} className="py-2.5">Why Us</a>
            <a href="#quote" onClick={() => setMenuOpen(false)} className="py-2.5">Contact</a>
            <a href={PHONE_TEL} className="py-2.5 text-yellow-300">Call {PHONE_DISPLAY}</a>
            <a href={GENERAL_WA} target="_blank" rel="noopener" className="py-2.5 text-emerald-300">WhatsApp Us</a>
          </nav>
        )}
      </header>

      <main id="top">
        {/* HERO */}
        <section className="relative bg-[var(--navy)] text-white overflow-hidden">
          <div className="hero-grid absolute inset-0" aria-hidden="true" />
          <div className="absolute -top-24 right-0 w-72 h-72 bg-orange-500/25 blur-[90px] rounded-full" aria-hidden="true" />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-12 sm:pt-16 sm:pb-20 grid lg:grid-cols-[1.15fr_.85fr] gap-10 items-center">
            <div>
              <p className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3 py-1.5 text-xs sm:text-sm font-bold text-yellow-200"><span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> Now booking · Lagos · {HOURS}</p>
              <h1 className="font-display font-extrabold leading-[0.98] mt-5 text-[clamp(2.6rem,9vw,4.8rem)] [overflow-wrap:anywhere]">Power That<br /><span className="text-[var(--yellow)]">Never Fails</span> You</h1>
              <p className="mt-4 text-lg sm:text-xl text-white/85 font-semibold max-w-xl">Expert Electrician &amp; Solar Installation in Lagos</p>
              <p className="mt-3 text-white/70 leading-relaxed max-w-xl">From neat house wiring to solar that carries your home through outages — genuine materials, clear quotes and work that is tested before we leave.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={PHONE_TEL} className="inline-flex items-center gap-2 bg-[var(--yellow)] text-[#071226] px-5 py-3.5 rounded-full font-extrabold shadow-lg"><Phone size={18} /> Call Now</a>
                <a href={GENERAL_WA} target="_blank" rel="noopener" className="inline-flex items-center gap-2 bg-[#1FA855] text-white px-5 py-3.5 rounded-full font-extrabold"><MessageCircle size={18} /> WhatsApp</a>
                <a href="#quote" className="inline-flex items-center gap-2 border border-white/30 text-white px-5 py-3.5 rounded-full font-extrabold">Get Free Quote <ArrowRight size={18} /></a>
              </div>
              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75">
                <span className="flex items-center gap-2"><MapPin size={16} className="text-yellow-300" /> {ADDRESS}</span>
                <span className="flex items-center gap-2"><Clock size={16} className="text-yellow-300" /> {HOURS}</span>
              </div>
            </div>

            <div className="bg-white text-[#071226] rounded-[22px] p-5 sm:p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold tracking-widest uppercase text-orange-600">Free site check</p>
                  <h2 className="font-display text-2xl font-bold leading-tight mt-1">What do you need<br />power for?</h2>
                </div>
                <span className="w-11 h-11 shrink-0 rounded-full bg-yellow-100 grid place-items-center text-orange-600"><Plug size={22} /></span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {["House wiring", "Solar + inverter", "Battery", "Repairs", "CCTV wiring", "New building"].map((t) => (
                  <button key={t} type="button" onClick={() => chooseServiceAndScroll(t === "Battery" ? "Battery Sales" : t === "Repairs" ? "Electrical Repairs" : t === "CCTV wiring" ? "CCTV & Security Wiring" : t === "House wiring" ? "House Wiring" : "Solar Panel & Inverter Installation")} className={`text-left px-3 py-3 rounded-xl border font-bold text-sm ${service.includes(t.split(" ")[0]) ? "bg-[#071226] text-white border-[#071226]" : "bg-[#F3F5F8] border-transparent"}`}>{t}</button>
                ))}
              </div>
              <div className="mt-5 bg-[#FFF7D6] border border-yellow-200 rounded-xl p-4 flex gap-3">
                <Lightbulb className="text-orange-600 shrink-0" size={20} />
                <p className="text-sm leading-relaxed [overflow-wrap:anywhere]"><strong>Not sure what size you need?</strong> Tell us what you want to run — lights, fridge, TV, fans — and we will size it properly on your site check.</p>
              </div>
              <a href="#quote" className="mt-4 w-full inline-flex justify-center items-center gap-2 bg-[#071226] text-white py-3.5 rounded-full font-extrabold">Start my free quote <ArrowUpRight size={18} /></a>
            </div>
          </div>
        </section>

        {/* TRUST STRIP */}
        <section className="bg-[var(--yellow)] text-[#071226]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap gap-x-8 gap-y-2 justify-center sm:justify-between text-sm font-extrabold">
            <span className="flex items-center gap-2"><ShieldCheck size={18} /> Licensed Electrician</span>
            <span className="flex items-center gap-2"><BadgeCheck size={18} /> Genuine Materials</span>
            <span className="flex items-center gap-2"><CalendarClock size={18} /> Same Week Work</span>
            <span className="flex items-center gap-2"><Award size={18} /> Warranty</span>
          </div>
        </section>

        {/* SERVICES */}
        <section id="services" className="bg-[var(--surface-2)] py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-xl">
                <h2 className="font-display text-[clamp(1.8rem,6vw,2.8rem)] font-extrabold leading-tight">Everything your building<br />needs to stay powered</h2>
                <p className="text-[#5B6B82] mt-3 leading-relaxed">One team for wiring, solar, batteries, repairs and security — so you don’t have to chase different artisans.</p>
              </div>
              <a href="#quote" className="inline-flex items-center gap-2 font-extrabold text-[#071226]">Get a quote <span className="w-9 h-9 rounded-full bg-[var(--yellow)] grid place-items-center"><ArrowRight size={18} /></span></a>
            </div>
            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {services.map((s) => (
                <article key={s.title} className="card-hover bg-white rounded-3xl p-5 sm:p-6 border border-[#DCE3EC] flex flex-col">
                  <span className="w-12 h-12 rounded-2xl bg-[#071226] text-[var(--yellow)] grid place-items-center"><s.icon size={24} /></span>
                  <h3 className="font-display text-lg font-bold mt-4 [overflow-wrap:anywhere]">{s.title}</h3>
                  <p className="text-[#5B6B82] text-sm leading-relaxed mt-2">{s.desc}</p>
                  <ul className="mt-4 space-y-2 flex-1">
                    {s.points.map((p) => <li key={p} className="flex gap-2 text-sm font-semibold"><Check size={17} className="text-emerald-600 shrink-0 mt-0.5" /> {p}</li>)}
                  </ul>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button type="button" onClick={() => chooseServiceAndScroll(s.title)} className="inline-flex items-center gap-1.5 bg-[#071226] text-white px-4 py-2.5 rounded-full text-sm font-extrabold">Get Free Quote <ArrowRight size={15} /></button>
                    <a href={serviceWa(s.title)} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 bg-[#1FA855] text-white px-4 py-2.5 rounded-full text-sm font-extrabold"><MessageCircle size={15} /> WhatsApp Us</a>
                  </div>
                </article>
              ))}
              <article className="bg-[#071226] text-white rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
                <div>
                  <span className="w-12 h-12 rounded-2xl bg-[var(--yellow)] text-[#071226] grid place-items-center"><Phone size={24} /></span>
                  <h3 className="font-display text-xl font-bold mt-4">Not sure which service fits?</h3>
                  <p className="text-white/70 text-sm leading-relaxed mt-2">Describe the fault or the project. We will tell you honestly what it needs — and what it does not.</p>
                </div>
                <div className="mt-6 flex flex-wrap gap-2">
                  <a href={PHONE_TEL} className="bg-white text-[#071226] px-4 py-2.5 rounded-full text-sm font-extrabold">Call {PHONE_DISPLAY}</a>
                  <a href={GENERAL_WA} target="_blank" rel="noopener" className="bg-[#1FA855] px-4 py-2.5 rounded-full text-sm font-extrabold">WhatsApp us</a>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* PACKAGES */}
        <section id="packages" className="bg-white py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="font-display text-[clamp(1.8rem,6vw,2.8rem)] font-extrabold leading-tight">Solar packages, sized for real life</h2>
              <p className="text-[#5B6B82] mt-3">Choose a starting point. Your final system is confirmed after a free site check — so you pay for what you actually need.</p>
            </div>
            <div className="mt-9 grid md:grid-cols-3 gap-4 items-stretch">
              {packages.map((p) => (
                <article key={p.name} className={`rounded-[24px] p-5 sm:p-6 border flex flex-col ${p.featured ? "bg-[#071226] text-white border-[#071226] glow md:-mt-3 md:mb-[-12px]" : "bg-[#F8FAFC] border-[#DCE3EC]"}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${p.featured ? "bg-[var(--yellow)] text-[#071226]" : "bg-white border border-[#DCE3EC]"}`}>{p.tag}</span>
                    <Sun size={22} className={p.featured ? "text-yellow-300" : "text-orange-500"} />
                  </div>
                  <h3 className="font-display text-2xl font-extrabold mt-4">{p.name}</h3>
                  <p className={`text-sm leading-relaxed mt-2 ${p.featured ? "text-white/75" : "text-[#5B6B82]"}`}>{p.desc}</p>
                  <ul className="mt-5 space-y-2.5 flex-1">
                    {p.features.map((f) => <li key={f} className="flex gap-2 text-sm font-semibold"><Check size={17} className="text-emerald-500 shrink-0 mt-0.5" /> {f}</li>)}
                  </ul>
                  <p className={`text-xs leading-relaxed mt-4 ${p.featured ? "text-white/60" : "text-[#5B6B82]"}`}>{p.note}</p>
                  <a href={packageWa(p.name)} target="_blank" rel="noopener" onClick={() => choosePackage(p.name)} className={`mt-5 w-full inline-flex justify-center items-center gap-2 py-3.5 rounded-full font-extrabold ${p.featured ? "bg-[var(--yellow)] text-[#071226]" : "bg-[#071226] text-white"}`}>Get Quote on WhatsApp — {p.name}</a>
                  <a href="#quote" onClick={() => choosePackage(p.name)} className={`mt-2 w-full inline-flex justify-center items-center gap-2 py-3 rounded-full font-bold text-sm border ${p.featured ? "border-white/30 text-white" : "border-[#DCE3EC] text-[#071226]"}`}>Or get free quote in form</a>
                </article>
              ))}
            </div>
            <p className="text-center text-sm text-[#5B6B82] mt-8">Every package includes a site check, clear quote and testing. Final capacity depends on your load and roof / space.</p>
          </div>
        </section>

        {/* WHY + HOW */}
        <section id="why" className="bg-[var(--navy)] text-white py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-10">
            <div>
              <h2 className="font-display text-[clamp(1.8rem,6vw,2.8rem)] font-extrabold leading-tight">Why Lagos trusts<br /><span className="text-[var(--yellow)]">Ik-Son</span></h2>
              <p className="text-white/70 mt-3 leading-relaxed max-w-md">Electrical work is safety work. We treat your home, shop and family like our own — tidy, tested and documented.</p>
              <div className="mt-7 grid sm:grid-cols-2 gap-3">
                {whyUs.map((w) => (
                  <div key={w.title} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                    <w.icon size={26} className="text-yellow-300" />
                    <h3 className="font-bold mt-3">{w.title}</h3>
                    <p className="text-white/65 text-sm leading-relaxed mt-1">{w.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white text-[#071226] rounded-[24px] p-5 sm:p-7">
              <p className="text-xs font-extrabold tracking-widest uppercase text-orange-600 flex items-center gap-2"><Timer size={16} /> How it works</p>
              <h3 className="font-display text-2xl font-bold mt-2">From first call to lights that stay on</h3>
              <div className="mt-6 space-y-5">
                {steps.map((s) => (
                  <div key={s.n} className="flex gap-4">
                    <span className="font-display font-extrabold text-2xl text-orange-500 shrink-0 w-10">{s.n}</span>
                    <div className="border-b border-[#E6EBF1] pb-5 flex-1">
                      <h4 className="font-bold">{s.title}</h4>
                      <p className="text-sm text-[#5B6B82] leading-relaxed mt-1">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#quote" className="inline-flex items-center gap-2 bg-[#071226] text-white px-5 py-3 rounded-full font-extrabold">Start with step 1 <ArrowRight size={16} /></a>
                <a href={PHONE_TEL} className="inline-flex items-center gap-2 border border-[#DCE3EC] px-5 py-3 rounded-full font-extrabold">Call {PHONE_DISPLAY}</a>
              </div>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section id="reviews" className="bg-[var(--surface-2)] py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-[clamp(1.8rem,6vw,2.8rem)] font-extrabold leading-tight">Work our neighbours<br />can point to</h2>
                <p className="text-[#5B6B82] mt-2">Feedback from recent jobs across Lagos.</p>
              </div>
              <div className="flex items-center gap-1 text-amber-500" aria-label="Rated 5 out of 5"><Star size={18} fill="currentColor" /><Star size={18} fill="currentColor" /><Star size={18} fill="currentColor" /><Star size={18} fill="currentColor" /><Star size={18} fill="currentColor" /><span className="text-[#071226] font-bold text-sm ml-1">5.0</span></div>
            </div>
            <div className="mt-8 grid md:grid-cols-3 gap-4">
              {testimonials.map((t) => (
                <figure key={t.area} className="bg-white rounded-3xl border border-[#DCE3EC] p-5 sm:p-6 flex flex-col">
                  <div className="flex gap-1 text-amber-500"><Star size={15} fill="currentColor" /><Star size={15} fill="currentColor" /><Star size={15} fill="currentColor" /><Star size={15} fill="currentColor" /><Star size={15} fill="currentColor" /></div>
                  <blockquote className="mt-4 leading-relaxed flex-1 [overflow-wrap:anywhere]">“{t.quote}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span className="w-10 h-10 rounded-full bg-[#071226] text-[var(--yellow)] grid place-items-center font-display font-bold text-sm">{t.initials}</span>
                    <span><span className="block font-bold text-sm">{t.area}</span><span className="block text-xs text-[#5B6B82]">{t.service}</span></span>
                    <span className="ml-auto text-xs font-bold bg-[#FFF7D6] border border-yellow-200 px-2 py-1 rounded-full flex items-center gap-1"><MapPin size={12} /> {t.area}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="bg-white py-14 sm:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h2 className="font-display text-[clamp(1.8rem,6vw,2.8rem)] font-extrabold text-center">Questions, answered clearly</h2>
            <div className="mt-8 space-y-3">
              {faqs.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={f.q} className={`rounded-2xl border ${open ? "border-[#071226] bg-[#F8FAFC]" : "border-[#DCE3EC]"}`}>
                    <button type="button" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 font-bold">
                      <span className="[overflow-wrap:anywhere]">{f.q}</span>
                      <span className={`shrink-0 w-8 h-8 rounded-full grid place-items-center ${open ? "bg-[var(--yellow)]" : "bg-[#F3F5F8]"}`}><ChevronDown size={18} className={open ? "rotate-180" : ""} /></span>
                    </button>
                    {open && <p className="px-5 pb-5 text-[#5B6B82] leading-relaxed text-sm sm:text-base">{f.a}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* QUOTE / CONTACT */}
        <section id="quote" className="bg-[var(--navy)] text-white py-14 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[.9fr_1.1fr] gap-8 items-start">
            <div>
              <p className="text-yellow-300 font-extrabold tracking-widest uppercase text-xs flex items-center gap-2"><FileText size={16} /> Free quote</p>
              <h2 className="font-display text-[clamp(2rem,7vw,3.2rem)] font-extrabold leading-tight mt-3">Tell us what<br />you need today</h2>
              <p className="text-white/70 leading-relaxed mt-3 max-w-md">Fill this in and we will save your request and follow up. Or send the same details straight to WhatsApp.</p>
              <div className="mt-7 space-y-3">
                <a href={PHONE_TEL} className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4"><span className="w-11 h-11 rounded-full bg-[var(--yellow)] text-[#071226] grid place-items-center shrink-0"><Phone size={20} /></span><span><span className="block text-xs text-white/60 font-bold uppercase tracking-wider">Call / WhatsApp</span><span className="block font-extrabold text-lg">{PHONE_DISPLAY}</span></span><ArrowUpRight className="ml-auto text-white/50" size={18} /></a>
                <div className="flex gap-4 bg-white/5 border border-white/10 rounded-2xl p-4"><span className="w-11 h-11 rounded-full bg-white/10 grid place-items-center shrink-0"><MapPin size={20} /></span><span><span className="block text-xs text-white/60 font-bold uppercase tracking-wider">Visit us</span><span className="block font-bold">{ADDRESS}</span></span></div>
                <div className="flex gap-4 bg-white/5 border border-white/10 rounded-2xl p-4"><span className="w-11 h-11 rounded-full bg-white/10 grid place-items-center shrink-0"><Clock size={20} /></span><span><span className="block text-xs text-white/60 font-bold uppercase tracking-wider">Hours</span><span className="block font-bold">{HOURS}</span><span className="block text-sm text-white/60">Sunday — closed</span></span></div>
              </div>
              {savedCount !== null && <p className="mt-5 text-sm text-white/60">Quote requests saved through this form: <strong className="text-white">{savedCount}</strong></p>}
              {leadsNote && <p className="mt-2 text-sm text-amber-200">{leadsNote}</p>}
              {leads.length > 0 && (
                <div className="mt-5 bg-white/5 border border-white/10 rounded-2xl p-4">
                  <h3 className="font-bold text-white">Leads list</h3>
                  <p className="text-xs text-white/60 mt-1">Recent requests saved from this form.</p>
                  <ul className="mt-3 space-y-3">
                    {leads.map((l) => (
                      <li key={l.id} className="border-b border-white/10 pb-3 last:border-0 last:pb-0">
                        <p className="font-bold text-sm [overflow-wrap:anywhere]">{l.name} · {l.area}</p>
                        <p className="text-xs text-white/65 [overflow-wrap:anywhere]">{l.need}{l.service ? ` · ${l.service}` : ""}{l.package ? ` · ${l.package}` : ""}</p>
                        {l.details && <p className="text-xs text-white/60 mt-1 [overflow-wrap:anywhere]">{l.details}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="bg-white text-[#071226] rounded-[24px] p-5 sm:p-7 shadow-2xl">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-xl font-bold">Get Free Quote</h3>
                <span className="text-xs font-extrabold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full">No obligation</span>
              </div>
              <div className="mt-5 grid sm:grid-cols-2 gap-3">
                <label className="block"><span className="text-sm font-bold">Full name *</span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Adaeze O." className="mt-1.5 w-full border border-[#DCE3EC] rounded-xl px-3.5 py-3 bg-[#F8FAFC]" /></label>
                <label className="block"><span className="text-sm font-bold">Phone / WhatsApp *</span><input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="080..." className="mt-1.5 w-full border border-[#DCE3EC] rounded-xl px-3.5 py-3 bg-[#F8FAFC]" /></label>
                <label className="block"><span className="text-sm font-bold">Location *</span><input value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. Lagos Island" className="mt-1.5 w-full border border-[#DCE3EC] rounded-xl px-3.5 py-3 bg-[#F8FAFC]" /></label>
                <label className="block"><span className="text-sm font-bold">Need</span><select value={need} onChange={(e) => setNeed(e.target.value)} className="mt-1.5 w-full border border-[#DCE3EC] rounded-xl px-3.5 py-3 bg-[#F8FAFC]"><option>Home</option><option>Shop</option><option>Office</option><option>Battery Only</option></select></label>
                <label className="block sm:col-span-2"><span className="text-sm font-bold">Service needed</span><select value={service} onChange={(e) => setService(e.target.value)} className="mt-1.5 w-full border border-[#DCE3EC] rounded-xl px-3.5 py-3 bg-[#F8FAFC]"><option>House Wiring</option><option>Solar Panel &amp; Inverter Installation</option><option>Battery Sales</option><option>Electrical Repairs</option><option>CCTV &amp; Security Wiring</option></select></label>
              </div>
              <div className="mt-3">
                <span className="text-sm font-bold">Package you are interested in</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {packages.map((p) => (
                    <button type="button" key={p.name} onClick={() => setSelectedPackage(p.name)} aria-pressed={selectedPackage === p.name} className={`px-3.5 py-2.5 rounded-full text-sm font-bold border ${selectedPackage === p.name ? "bg-[#071226] text-white border-[#071226]" : "bg-white border-[#DCE3EC]"}`}>{p.name}</button>
                  ))}
                </div>
              </div>
              <label className="block mt-3"><span className="text-sm font-bold">What should we power / fix?</span><textarea value={details} onChange={(e) => setDetails(e.target.value)} rows={4} placeholder="e.g. 3-bedroom flat. Lights, 2 fans, fridge, TV. Power goes out often." className="mt-1.5 w-full border border-[#DCE3EC] rounded-xl px-3.5 py-3 bg-[#F8FAFC] resize-y [overflow-wrap:anywhere]" /></label>

              {formSaved && <p role="status" className="mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm rounded-xl px-3.5 py-3">Opening WhatsApp... Your request is ready{ name.trim() ? `, ${name.trim()}` : ""} — your details for {selectedPackage} in {area.trim() || "your location"} are pre-filled in WhatsApp. Your request was also saved to the leads list.</p>}

              <button type="submit" disabled={busy} className="mt-5 w-full bg-[var(--yellow)] text-[#071226] py-4 rounded-full font-extrabold disabled:opacity-60">{busy ? "Opening WhatsApp…" : "Submit — Send on WhatsApp"}</button>
              <a href={formWhatsappHref} target="_blank" rel="noopener" className="mt-2.5 w-full inline-flex justify-center items-center gap-2 bg-[#1FA855] text-white py-3.5 rounded-full font-extrabold"><MessageCircle size={18} /> Send the same details on WhatsApp</a>
              <p className="mt-3 text-xs text-center text-[#5B6B82]">Saving here keeps your request with Ik-Son. WhatsApp opens a chat with your details pre-filled.</p>
            </form>
          </div>
        </section>
      </main>

      <footer className="bg-[#050D1D] text-white/70 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid sm:grid-cols-3 gap-8">
          <div>
            <p className="text-white font-display font-bold">Ik-Son Nigeria Enterprises</p>
            <p className="text-sm leading-relaxed mt-2">Expert electrician &amp; solar installation in Lagos. Safe work, genuine materials, clear quotes.</p>
          </div>
          <div className="text-sm">
            <p className="text-white font-bold">Contact</p>
            <p className="mt-2">{ADDRESS}</p>
            <p className="mt-1"><a href={PHONE_TEL} className="underline underline-offset-4">{PHONE_DISPLAY}</a> · <a href={GENERAL_WA} target="_blank" rel="noopener" className="underline underline-offset-4">WhatsApp</a></p>
            <p className="mt-1">{HOURS}</p>
          </div>
          <div className="text-sm">
            <p className="text-white font-bold">Services</p>
            <p className="mt-2 leading-relaxed">House Wiring · Solar &amp; Inverter · Battery Sales<br />Electrical Repairs · CCTV &amp; Security Wiring</p>
            <a href="#quote" className="inline-flex mt-3 text-[var(--yellow)] font-extrabold">Get Free Quote <ArrowRight size={16} className="ml-1" /></a>
          </div>
        </div>
        <div className="border-t border-white/10 py-4 text-center text-xs sm:text-sm">© {new Date().getFullYear()} Ik-Son Nigeria Enterprises · Powered by Voltariq Studio</div>
      </footer>

      {/* Sticky WhatsApp */}
      <a href={GENERAL_WA} target="_blank" rel="noopener" aria-label="Chat on WhatsApp" className="fixed bottom-4 right-4 z-50 flex items-center gap-2 bg-[#1FA855] text-white pl-3 pr-4 py-3 rounded-full font-extrabold shadow-2xl border-2 border-white"><MessageCircle size={22} fill="currentColor" /><span className="text-sm">WhatsApp</span></a>
    </div>
  );
}
