import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Award,
  Building2,
  Cable,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Cpu,
  Droplets,
  GraduationCap,
  Landmark,
  Laptop,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Printer,
  ShieldCheck,
  Star,
  Wrench,
  X,
} from 'lucide-react';
import {
  ABOUT_HIGHLIGHTS,
  CCTV_COMPARISON,
  CCTV_SHOWCASE_ITEMS,
  FAQS,
  GAMING_TICKER_ITEMS,
  PRODUCTS,
  REVIEWS,
  SERVICES,
  SITE_CONFIG,
  buildWhatsAppUrl,
  type ProductCategory,
  type ProductItem,
} from './data/siteData';
import { BrandMark } from './components/BrandMark';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';

const CATEGORIES: ProductCategory[] = [
  'All',
  'Desktops',
  'Laptops',
  'Graphics Cards',
  'Monitors',
  'Printers',
  'CCTV Cameras',
  'Keyboards & Mice',
  'Accessories',
  'Toners & Inks',
  'Networking',
];

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#products', label: 'Catalog' },
  { href: '#cctv', label: 'CCTV' },
  { href: '#services', label: 'Services' },
  { href: '#faq', label: 'FAQ' },
  { href: '#contact', label: 'Contact' },
] as const;

const SERVICE_ICONS = [Wrench, Printer, Camera, Building2] as const;
const ABOUT_ICONS = [Award, Landmark, GraduationCap, Star] as const;

export function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('All');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquiryTopic, setInquiryTopic] = useState('Lenovo / Dell / HP Laptop or Desktop');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'All') return PRODUCTS;
    return PRODUCTS.filter(
      (p) => p.category === activeCategory || p.tags.includes(activeCategory),
    );
  }, [activeCategory]);

  const handleEnquireFromModal = (product: ProductItem) => {
    setInquiryTopic(product.category);
    setInquiryMessage(
      `Inquiry for: ${product.name} (${product.brand} — ${product.model}). Please share pricing and stock availability.`,
    );
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInquirySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const composed = [
      `Hello ${SITE_CONFIG.businessName},`,
      `Name: ${inquiryName || 'Customer'}`,
      `Phone: ${inquiryPhone || 'Not provided'}`,
      `Inquiry: ${inquiryTopic}`,
      inquiryMessage ? `Details: ${inquiryMessage}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    setFormSubmitted(true);
    window.open(buildWhatsAppUrl(composed), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0B1F3A] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Header — Navy / Blue / White / Subtle Green */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            aria-label="Mark Make Computers home"
          >
            <BrandMark size={38} />
            <div className="leading-tight">
              <span className="block font-display text-base font-bold tracking-tight text-[#0B1F3A] sm:text-lg">
                Mark Make
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-[#1D4ED8]">
                Computers · 30+ Years
              </span>
            </div>
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-[#475569] transition hover:text-[#1D4ED8]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 sm:flex">
            <a
              href={SITE_CONFIG.phoneHref}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#1D4ED8]"
              aria-label={`Call Mark Make Computers at ${SITE_CONFIG.phoneDisplay}`}
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span className="hidden xl:inline">{SITE_CONFIG.phoneDisplay}</span>
              <span className="xl:hidden">Call</span>
            </a>
            <a
              href={buildWhatsAppUrl(
                'Hello Mark Make Computers, I would like a wholesale quote or stock check.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#15803D]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center rounded-xl border border-[#CBD5E1] bg-white p-2 text-[#0B1F3A] lg:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div id="mobile-nav" className="border-t border-[#E2E8F0] bg-white px-4 pb-5 pt-3 lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                >
                  {link.label}
                </a>
              ))}
            </nav>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a
                href={SITE_CONFIG.phoneHref}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1F3A] px-3 py-2.5 text-sm font-semibold text-white"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Call Now
              </a>
              <a
                href={buildWhatsAppUrl(
                  'Hello Mark Make Computers, I would like pricing and availability.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#16A34A] px-3 py-2.5 text-sm font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="main-content">
        {/* Hero Section */}
        <section id="top" className="bg-gradient-to-b from-white via-[#F8FAFC] to-[#F1F5F3] pb-16 pt-12 sm:pb-20 sm:pt-16">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <div className="lg:col-span-6">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-1.5 text-xs font-semibold text-[#0B1F3A]">
                <span className="inline-flex items-center gap-1 text-[#15803D]">
                  <Star className="h-3.5 w-3.5 fill-[#16A34A] text-[#16A34A]" aria-hidden="true" />
                  {SITE_CONFIG.ratingValue}★ ({SITE_CONFIG.reviewCount} Reviews)
                </span>
                <span aria-hidden="true" className="text-[#94A3B8]">•</span>
                <span className="text-[#1D4ED8]">30+ Years Experience</span>
                <span aria-hidden="true" className="text-[#94A3B8]">•</span>
                <span>Bazaar, Dharmapuri</span>
              </div>

              <h1 className="mt-5 text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-[#0B1F3A] sm:text-5xl lg:text-[3.5rem]">
                Your one-stop destination for IT solutions
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#475569] sm:text-lg">
                Mark Make Computers is a wholesale IT showroom located in Bazaar, Dharmapuri
                (opposite SBI Town Branch), with over 30 years of experience offering computers,
                laptops, printers, printer supplies, biometric devices, and CCTV solutions from
                leading brands to government offices, educational institutions, businesses, and
                individual customers.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={buildWhatsAppUrl(
                    'Hello Mark Make Computers, please share today’s wholesale price list.',
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#15803D] sm:text-base"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  WhatsApp for Wholesale Quote
                </a>
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1D4ED8] sm:text-base"
                >
                  <Phone className="h-5 w-5" aria-hidden="true" />
                  Call {SITE_CONFIG.phoneDisplay}
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#475569] sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#1D4ED8]" aria-hidden="true" />
                  Opposite SBI Town Branch, Dharmapuri
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                  Mon–Sun: 9:00 AM – 9:00 PM
                </span>
              </div>
            </div>

            {/* Hero Studio Hardware Visual */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-[#CBD5E1] bg-[#F1F5F3] shadow-lg shadow-[#0B1F3A]/8">
                <img
                  src="/images/hero-showroom.webp"
                  alt="Studio display of a laptop, mechanical keyboard, gaming mouse, and frameless desktop monitor at Mark Make Computers"
                  width={1280}
                  height={800}
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white/95 px-4 py-3 shadow-sm backdrop-blur">
                  <div className="flex items-center gap-2.5">
                    <BrandMark size={30} />
                    <div>
                      <p className="font-display text-xs font-bold text-[#0B1F3A]">
                        Interactive 360° Hardware Showroom
                      </p>
                      <p className="text-[11px] text-[#475569]">
                        Rotate, zoom &amp; compare every product category
                      </p>
                    </div>
                  </div>
                  <a
                    href="#products"
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#1E40AF]"
                  >
                    Explore 360°
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Navy Executive Trust Bar */}
          <div className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 gap-6 rounded-2xl bg-[#0B1F3A] p-6 text-white shadow-md md:grid-cols-4 md:gap-8">
              {[
                { label: 'Heritage', value: '30+ Years Experience', sub: 'Govt Offices & Institutions' },
                { label: 'Google Rating', value: '4.9 / 5 Stars', sub: '54 Verified Local Reviews' },
                { label: 'Printers & Supplies', value: 'Epson · Canon · 12A/88A', sub: 'Samsung Toners & CMYK Inks' },
                { label: 'CCTV Partners', value: 'CP PLUS · Hikvision · Dahua', sub: 'Sales, Setup & AMC' },
              ].map((stat) => (
                <div key={stat.label} className="border-l-2 border-[#3B82F6] pl-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#93C5FD]">
                    {stat.label}
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-white sm:text-base">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs text-[#CBD5E1]">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About Section */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="border-t border-[#E2E8F0] bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  About Mark Make Computers
                </span>
                <h2 id="about-heading" className="mt-3 text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
                  30+ Years of Hardware Trust for Government Offices &amp; Private Schools
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#475569]">
                  For more than three decades, Mark Make Computers has been Dharmapuri’s dependable
                  wholesale destination opposite State Bank of India Town Branch in Bazaar, known
                  for transparent pricing, genuine warranties, and prompt local after-sales service.
                </p>
                <p className="mt-3 text-base leading-relaxed text-[#475569]">
                  We supply government offices, public departments, private schools, colleges, and
                  local enterprises with GST-compliant billing, bulk computer lab installations,
                  Lenovo, Dell, and HP systems, Epson and Canon printers, 12A/88A/Samsung toner
                  cartridges, biometric devices, original ink bottles, and campus CCTV security.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      'Hello Mark Make Computers, we need a quotation for our office / school / institutional IT requirement.',
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#15803D]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Request Institutional Quote
                  </a>
                  <a
                    href="#products"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#0B1F3A] bg-white px-5 py-3 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#EFF6FF] hover:text-[#1D4ED8] hover:border-[#1D4ED8]"
                  >
                    Explore Hardware Catalog
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
                {ABOUT_HIGHLIGHTS.map((item, idx) => {
                  const Icon = ABOUT_ICONS[idx];
                  return (
                    <article
                      key={item.label}
                      className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition hover:border-[#1D4ED8]/60 hover:bg-white hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-3xl font-bold text-[#0B1F3A]">
                          {item.metric}
                        </span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-[#0B1F3A]">{item.label}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                        {item.description}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Slow Right-to-Left Gaming Accessories & Hardware Ticker */}
        <section
          aria-label="Gaming accessories and PC hardware highlights"
          className="marquee-wrapper overflow-hidden border-y border-[#1E3A5F] bg-[#0B1F3A] py-3.5 text-white"
        >
          <div className="marquee-track">
            <ul className="flex shrink-0 items-center gap-8 pr-8 font-display text-sm font-semibold tracking-wide sm:text-[15px]">
              {GAMING_TICKER_ITEMS.map((item) => (
                <li key={item} className="inline-flex shrink-0 items-center gap-8 whitespace-nowrap">
                  <span>{item}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" aria-hidden="true" />
                </li>
              ))}
            </ul>
            <ul
              aria-hidden="true"
              className="flex shrink-0 items-center gap-8 pr-8 font-display text-sm font-semibold tracking-wide sm:text-[15px]"
            >
              {GAMING_TICKER_ITEMS.map((item) => (
                <li key={`dup-${item}`} className="inline-flex shrink-0 items-center gap-8 whitespace-nowrap">
                  <span>{item}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4ADE80]" aria-hidden="true" />
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Interactive 360° Product Catalog */}
        <section
          id="products"
          aria-labelledby="products-heading"
          className="bg-[#F8FAFC] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-5">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                  <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
                  10 Hardware Categories · Interactive 360° Viewer
                </span>
                <h2 id="products-heading" className="mt-3 text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
                  Interactive Hardware Showroom &amp; Wholesale Catalog
                </h2>
                <p className="mt-2.5 text-base text-[#475569]">
                  Every product is presented on a consistent light sage-grey studio stage with an
                  on-demand interactive 360-degree viewer supporting drag rotation, zoom, and reset
                  controls across desktops, laptops, GPUs, monitors, printers, CCTV, peripherals,
                  toners, and networking equipment.
                </p>
              </div>

              {/* Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter product categories"
                className="flex flex-wrap gap-2"
              >
                {CATEGORIES.map((category) => {
                  const active = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(category)}
                      className={`rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                        active
                          ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white shadow-xs'
                          : 'border-[#CBD5E1] bg-white text-[#0B1F3A] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-9 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={(item) => setSelectedProduct(item)}
                />
              ))}
            </div>

            {/* Supplies & Hardware Highlights Strip */}
            <div className="mt-10 grid gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                  <Cpu className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B1F3A]">Desktops, GPUs &amp; Laptops</h3>
                  <p className="mt-1 text-xs text-[#475569]">
                    Custom towers, RTX graphics cards, Lenovo, Dell, HP, Acer, and HCL.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                  <Printer className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B1F3A]">12A, 88A &amp; Samsung Toners</h3>
                  <p className="mt-1 text-xs text-[#475569]">
                    HP Q2612A, CC388A, 110A, Samsung MLT-D101S/D111S, and Canon 325/925.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                  <Droplets className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B1F3A]">Epson &amp; Canon Ink Bottles</h3>
                  <p className="mt-1 text-xs text-[#475569]">
                    Genuine 001/003/005/664/774 and GI-790/GI-71 CMYK refills.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EDF7F1] text-[#15803D]">
                  <Cable className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B1F3A]">Accessories &amp; Networking</h3>
                  <p className="mt-1 text-xs text-[#475569]">
                    USB-C hubs, cables, RAM/SSD upgrades, Wi-Fi routers, and PoE switches.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CCTV & Security Solutions + Continuous Right-to-Left Product Carousel */}
        <section
          id="cctv"
          aria-labelledby="cctv-heading"
          className="border-t border-[#E2E8F0] bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Authorized Security Hardware
                </span>
                <h2 id="cctv-heading" className="mt-3 text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
                  CCTV &amp; Security Solutions: CP PLUS, Hikvision &amp; Dahua
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#475569]">
                  Protect your home, retail shop, private school, government office, farm, or
                  warehouse in Dharmapuri district with genuine HD and IP surveillance systems. We
                  supply complete kits, clean concealed cabling, DVR/NVR setup, and smartphone
                  remote-view configuration.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  {SITE_CONFIG.brands.cctv.map((brand) => (
                    <div
                      key={brand}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-sm font-bold tracking-tight text-[#0B1F3A]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                      {brand}
                    </div>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppUrl(
                      'Hello Mark Make Computers, I would like a free CCTV site survey & quote in Dharmapuri (CP PLUS / Hikvision / Dahua).',
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#16A34A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#15803D]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Request CCTV Site Survey
                  </a>
                  <a
                    href={SITE_CONFIG.phoneHref}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1D4ED8]"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Talk to CCTV Specialist
                  </a>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-[#F1F5F3] p-2 shadow-sm">
                  <img
                    src="/images/cctv-brands-showcase.webp"
                    alt="Minimalist display of white dome and bullet CCTV surveillance cameras beside a multi-camera live security monitor"
                    width={1280}
                    height={720}
                    loading="lazy"
                    className="aspect-[16/9] w-full rounded-2xl object-cover"
                  />
                </div>
              </div>
            </div>

            {/* Continuous Right-to-Left CCTV Product Showcase Carousel */}
            <div className="mt-12">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-[#0B1F3A] sm:text-xl">
                    Featured CCTV Cameras, DVRs &amp; NVRs
                  </h3>
                  <p className="mt-1 text-sm text-[#475569]">
                    CP PLUS, Hikvision, and Dahua individual hardware lineup — hover to pause.
                  </p>
                </div>
                <span className="inline-flex items-center rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                  IP · Bullet · Dome · DVR · NVR
                </span>
              </div>

              <div className="cctv-carousel-wrapper relative overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F1F5F3] py-6">
                <div className="cctv-carousel-track">
                  {[0, 1].map((loopIndex) => (
                    <ul
                      key={loopIndex}
                      aria-hidden={loopIndex === 1 ? true : undefined}
                      className="flex shrink-0 items-stretch gap-5 pr-5"
                    >
                      {CCTV_SHOWCASE_ITEMS.map((item) => (
                        <li
                          key={`${loopIndex}-${item.id}`}
                          className="flex w-[220px] shrink-0 flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs transition hover:border-[#1D4ED8] hover:shadow-md sm:w-[250px]"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E2E8F0] bg-[#F1F5F3]">
                            <img
                              src={item.image}
                              alt={item.alt}
                              width={600}
                              height={450}
                              loading="lazy"
                              className="h-full w-full object-contain p-3 transition duration-300 hover:scale-105"
                            />
                            <span className="absolute left-2.5 top-2.5 rounded-full bg-[#0B1F3A] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                              {item.type}
                            </span>
                          </div>
                          <div className="flex flex-1 flex-col justify-between p-4 text-center">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                              {item.brand}
                            </p>
                            <p className="mt-1 font-display text-sm font-bold leading-snug text-[#0B1F3A]">
                              {item.name}
                            </p>
                            <p className="mt-1 text-xs text-[#475569]">{item.model}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ))}
                </div>
              </div>
            </div>

            {/* Structured Comparison Table */}
            <div className="mt-12 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-xs">
              <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
                <h3 className="text-lg font-bold text-[#0B1F3A]">
                  CP PLUS vs. Hikvision vs. Dahua — Quick Buying Comparison
                </h3>
                <p className="mt-1 text-sm text-[#475569]">
                  Compare night vision, camera resolution, and ideal Dharmapuri use cases side by
                  side.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead className="bg-[#0B1F3A] text-xs font-bold uppercase tracking-wider text-white">
                    <tr>
                      <th scope="col" className="px-6 py-3.5">Brand</th>
                      <th scope="col" className="px-6 py-3.5">Best Use Case</th>
                      <th scope="col" className="px-6 py-3.5">Resolution Options</th>
                      <th scope="col" className="px-6 py-3.5">Night Vision</th>
                      <th scope="col" className="px-6 py-3.5">Ideal For</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {CCTV_COMPARISON.map((row) => (
                      <tr key={row.brand} className="hover:bg-[#F8FAFC]">
                        <th scope="row" className="px-6 py-4 font-bold text-[#1D4ED8]">
                          {row.brand}
                        </th>
                        <td className="px-6 py-4 text-[#0F172A]">{row.bestUseCase}</td>
                        <td className="px-6 py-4 text-[#475569]">{row.resolution}</td>
                        <td className="px-6 py-4 text-[#475569]">{row.nightVision}</td>
                        <td className="px-6 py-4 text-[#475569]">{row.idealFor}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Services & Institutional Supply */}
        <section
          id="services"
          aria-labelledby="services-heading"
          className="border-t border-[#E2E8F0] bg-[#F1F5F3] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                Repairs, AMC &amp; Institutional IT
              </span>
              <h2 id="services-heading" className="mt-3 text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
                Repair Service &amp; Government / School IT Supply
              </h2>
              <p className="mt-2.5 text-base text-[#475569]">
                Backed by 30+ years of experience, from single-laptop chip-level diagnostics to
                GST-invoiced computer labs, toner contracts, and tenders across Dharmapuri district.
              </p>
            </div>

            <div className="mt-9 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {SERVICES.map((service, index) => {
                const Icon = SERVICE_ICONS[index];
                return (
                  <article
                    key={service.title}
                    className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs transition hover:border-[#1D4ED8] hover:shadow-md"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#1D4ED8]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="mt-4 text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
                      {service.tag}
                    </span>
                    <h3 className="mt-1.5 text-lg font-bold text-[#0B1F3A]">{service.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#475569]">
                      {service.description}
                    </p>
                    <a
                      href={buildWhatsAppUrl(
                        `Hello Mark Make Computers, I would like details about: ${service.title}.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:underline"
                    >
                      Enquire on WhatsApp
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Customer Reviews & FAQ */}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="border-t border-[#E2E8F0] bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EDF7F1] px-3 py-1 text-xs font-semibold text-[#15803D]">
                  <Star className="h-3.5 w-3.5 fill-[#16A34A] text-[#16A34A]" aria-hidden="true" />
                  {SITE_CONFIG.ratingValue} / 5 Stars · {SITE_CONFIG.reviewCount} Google Reviews
                </span>
                <h2 className="mt-3 text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
                  Trusted by Dharmapuri Customers &amp; Institutions
                </h2>
              </div>
              <a
                href={SITE_CONFIG.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:underline"
              >
                View us on Google Maps
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {REVIEWS.map((review) => (
                <article
                  key={review.author}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6"
                >
                  <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-[#16A34A] text-[#16A34A]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <blockquote className="mt-3 text-sm leading-relaxed text-[#0F172A]">
                    “{review.quote}”
                  </blockquote>
                  <p className="mt-4 text-sm font-bold text-[#0B1F3A]">{review.author}</p>
                  <p className="text-xs text-[#475569]">{review.role}</p>
                </article>
              ))}
            </div>

            {/* FAQ Accordion (word-for-word synced with FAQPage JSON-LD) */}
            <div className="mx-auto mt-16 max-w-4xl">
              <div className="text-center">
                <h2 id="faq-heading" className="text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
                  Frequently Asked Questions
                </h2>
                <p className="mt-2.5 text-base text-[#475569]">
                  Quick answers about our 30+ years experience, Lenovo/Dell/HP laptops, Epson and
                  Canon printers, toner cartridges, ink bottles, CCTV brands, and institutional supply.
                </p>
              </div>

              <div className="mt-8 space-y-3">
                {FAQS.map((faq, idx) => (
                  <details
                    key={faq.question}
                    open={idx === 0}
                    className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4 transition open:border-[#1D4ED8] open:bg-white open:shadow-xs"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-bold text-[#0B1F3A]">
                      <span>{faq.question}</span>
                      <ChevronDown
                        className="faq-chevron h-5 w-5 shrink-0 text-[#1D4ED8] transition-transform duration-200"
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="mt-3 border-t border-[#E2E8F0] pt-3 text-sm leading-relaxed text-[#475569] sm:text-[15px]">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact, Map & Inquiry Form */}
        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="border-t border-[#E2E8F0] bg-[#F8FAFC] py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Visit Our Showroom
                </span>
                <h2 id="contact-heading" className="mt-3 text-3xl font-bold text-[#0B1F3A] sm:text-4xl">
                  Contact Mark Make Computers
                </h2>
                <p className="mt-3 text-base text-[#475569]">
                  Walk in for live demos, toner and ink pickups, repairs, or message us on WhatsApp
                  for wholesale and government or school tender quotes.
                </p>

                <address className="mt-6 space-y-4 not-italic">
                  <div className="flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                      <MapPin className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                        Showroom Address
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-[#0F172A]">
                        {SITE_CONFIG.address.full}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                        Phone &amp; WhatsApp
                      </p>
                      <a
                        href={SITE_CONFIG.phoneHref}
                        className="mt-1 block text-base font-bold text-[#0B1F3A] hover:text-[#1D4ED8]"
                      >
                        Call: {SITE_CONFIG.phoneDisplay}
                      </a>
                      <a
                        href={buildWhatsAppUrl(
                          'Hello Mark Make Computers, I would like a quote or stock check.',
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 block text-sm font-semibold text-[#15803D] hover:underline"
                      >
                        WhatsApp: {SITE_CONFIG.whatsappDisplay}
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                        Opening Hours
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#0F172A]">
                        {SITE_CONFIG.hours}
                      </p>
                    </div>
                  </div>
                </address>

                {/* Quick WhatsApp Inquiry Form */}
                <form
                  onSubmit={handleInquirySubmit}
                  className="mt-6 space-y-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs"
                >
                  <h3 className="text-base font-bold text-[#0B1F3A]">
                    Send a Quick Wholesale / Institutional Inquiry
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label htmlFor="inq-name" className="block text-xs font-semibold text-[#0B1F3A]">
                        Your Name
                      </label>
                      <input
                        id="inq-name"
                        type="text"
                        required
                        value={inquiryName}
                        onChange={(e) => setInquiryName(e.target.value)}
                        placeholder="e.g., Arjun Kumar"
                        className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                      />
                    </div>
                    <div>
                      <label htmlFor="inq-phone" className="block text-xs font-semibold text-[#0B1F3A]">
                        Phone Number
                      </label>
                      <input
                        id="inq-phone"
                        type="tel"
                        required
                        value={inquiryPhone}
                        onChange={(e) => setInquiryPhone(e.target.value)}
                        placeholder="+91 98XXX XXXXX"
                        className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="inq-topic" className="block text-xs font-semibold text-[#0B1F3A]">
                      Requirement Type
                    </label>
                    <select
                      id="inq-topic"
                      value={inquiryTopic}
                      onChange={(e) => setInquiryTopic(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                    >
                      <option>Lenovo / Dell / HP Laptop or Desktop</option>
                      <option>Desktops</option>
                      <option>Laptops</option>
                      <option>Graphics Cards</option>
                      <option>Monitors</option>
                      <option>Printers</option>
                      <option>Toners &amp; Inks</option>
                      <option>CCTV Cameras</option>
                      <option>Keyboards &amp; Mice</option>
                      <option>Accessories</option>
                      <option>Networking</option>
                      <option>Government Office / Private School Tender Quote</option>
                      <option>Laptop / Desktop / Printer Repair</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="inq-msg" className="block text-xs font-semibold text-[#0B1F3A]">
                      Product / Quantity Details
                    </label>
                    <textarea
                      id="inq-msg"
                      rows={3}
                      value={inquiryMessage}
                      onChange={(e) => setInquiryMessage(e.target.value)}
                      placeholder="Share brand preference, toner model (12A/88A/Samsung), quantity, or issue..."
                      className="mt-1 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#1D4ED8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/15"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#15803D]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Send via WhatsApp
                  </button>
                  {formSubmitted && (
                    <p className="text-center text-xs font-medium text-[#15803D]">
                      WhatsApp chat opened with your inquiry details. Thank you!
                    </p>
                  )}
                </form>
              </div>

              {/* Google Map Embed */}
              <div className="flex flex-col gap-5 lg:col-span-7">
                <div className="h-[460px] overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm lg:h-full lg:min-h-[560px]">
                  <iframe
                    src={SITE_CONFIG.googleMapsEmbedUrl}
                    title="Google Map location of Mark Make Computers at Bazaar, Dharmapuri"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Navy Executive Footer */}
      <footer className="bg-[#071529] py-12 text-[#CBD5E1]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="flex items-center gap-2.5">
                <BrandMark size={38} />
                <div>
                  <p className="font-display text-lg font-bold text-white">
                    {SITE_CONFIG.businessName}
                  </p>
                  <p className="text-xs font-medium text-[#93C5FD]">
                    {SITE_CONFIG.tamilName} · 30+ Years Experience
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">{SITE_CONFIG.tagline}.</p>
              <p className="mt-3 text-xs leading-relaxed text-white">
                {SITE_CONFIG.address.full}
              </p>
              <p className="mt-2 text-xs text-[#93C5FD]">
                {SITE_CONFIG.hours} · {SITE_CONFIG.ratingValue}★ ({SITE_CONFIG.reviewCount} Google
                Reviews)
              </p>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Quick Links</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className="text-[#CBD5E1] hover:text-white hover:underline">
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="/llms.txt" className="text-[#CBD5E1] hover:text-white hover:underline">
                    AI Summary (llms.txt)
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Primary Brands &amp; Direct Line
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-[#CBD5E1]">
                Computers: {SITE_CONFIG.brands.computers.join(', ')}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">
                Printers and Toners: {SITE_CONFIG.brands.printers.join(', ')} (12A, 88A, Samsung,
                CMYK Inks)
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">
                CCTV: {SITE_CONFIG.brands.cctv.join(', ')}
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <a
                  href={SITE_CONFIG.phoneHref}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
                >
                  <Phone className="h-3.5 w-3.5 text-[#93C5FD]" aria-hidden="true" />
                  {SITE_CONFIG.phoneDisplay}
                </a>
                <a
                  href={buildWhatsAppUrl('Hello Mark Make Computers, I need a quote.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#16A34A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#15803D]"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  WhatsApp: {SITE_CONFIG.whatsappDisplay}
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-[#94A3B8] sm:flex-row">
            <p>
              © {new Date().getFullYear()} {SITE_CONFIG.businessName}. All rights reserved.
            </p>
            <p>Serving Retail, Government Offices &amp; Private Schools across Dharmapuri District</p>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Call/WhatsApp Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-2 border-t border-[#E2E8F0] bg-white sm:hidden">
        <a
          href={SITE_CONFIG.phoneHref}
          className="flex items-center justify-center gap-2 bg-[#0B1F3A] py-3 text-sm font-bold text-white"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Call Now
        </a>
        <a
          href={buildWhatsAppUrl(
            'Hello Mark Make Computers, please share wholesale pricing and availability.',
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 bg-[#16A34A] py-3 text-sm font-bold text-white"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>
      </div>

      {/* Interactive Product Detail & 360° Showcase Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onEnquire={handleEnquireFromModal}
      />
    </div>
  );
}
