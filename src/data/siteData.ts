export const SITE_CONFIG = {
  // Replace canonicalDomain before deploying live to your final domain
  canonicalDomain: 'https://markmakecomputers.in',
  businessName: 'Mark Make Computers',
  tamilName: 'மார்க் மேக்',
  tagline:
    '30+ Years of Wholesale Computers, Printers, Toners, Inks & Security Solutions in Dharmapuri',
  experienceYears: '30+',
  category:
    'Computer Wholesaler, Laptop & Printer Dealer, Toner & Ink Distributor, CCTV & Security Solutions, Government & School IT Supplier, Computer Repair & Service',
  address: {
    street: 'No. 171, P R Srinivasa Rao Street, Opposite State Bank of India Town Branch, Bazaar',
    city: 'Dharmapuri',
    state: 'Tamil Nadu',
    postalCode: '636701',
    country: 'India',
    full: 'No. 171, P R Srinivasa Rao Street, Opposite State Bank of India Town Branch, Bazaar, Dharmapuri - 636701, Tamil Nadu, India',
  },
  geo: {
    latitude: 12.1211,
    longitude: 78.1582,
  },
  phoneDisplay: '+91 93444 10266',
  phoneHref: 'tel:+919344410266',
  whatsappDisplay: '+91 97905 55514',
  whatsappNumber: '919790555514',
  hours: 'Monday – Sunday, 9:00 AM – 9:00 PM',
  ratingValue: 4.9,
  reviewCount: 54,
  serviceAreas: [
    'Dharmapuri',
    'Harur',
    'Pappireddipatti',
    'Palacode',
    'Pennagaram',
    'Nallampalli',
    'Karimangalam',
    'Krishnagiri',
    'Hosur',
    'Salem',
  ],
  googleMapsEmbedUrl:
    'https://www.google.com/maps?q=No.+171,+P+R+Srinivasa+Rao+Street,+Opposite+State+Bank+of+India+Town+Branch,+Bazaar,+Dharmapuri,+Tamil+Nadu+636701&output=embed',
  googleMapsDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Mark+Make+Computers+171+P+R+Srinivasa+Rao+Street+Dharmapuri+636701',
  brands: {
    cctv: ['CP PLUS', 'Hikvision', 'Dahua'],
    computers: ['Lenovo', 'Dell', 'HP', 'Acer', 'HCL', 'ASUS'],
    printers: ['Epson', 'Canon', 'HP Laser', 'Samsung Toner'],
  },
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export type ProductCategory =
  | 'All'
  | 'Lenovo'
  | 'Dell'
  | 'HP'
  | 'Gaming Laptops'
  | 'Printers'
  | 'Toners & Inks'
  | 'Keyboards & Mice'
  | 'Accessories'
  | 'CCTV Kits';

export type ProductAccent = 'lime' | 'blue';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  tags: Exclude<ProductCategory, 'All'>[];
  accent: ProductAccent;
  brandLine: string;
  summary: string;
  image: string;
  imageAlt: string;
  badge: string;
  has3D: boolean;
  modelUrl?: string;
  posterUrl?: string;
  modelAlt?: string;
  specs: ProductSpec[];
  availability: string;
}

/**
 * Color coding by product domain:
 * - 'lime' -> Gaming hardware, peripherals, accessories (matches Mark Make logo lime)
 * - 'blue' -> Business laptops (Lenovo/Dell/HP), printers, toners/inks, CCTV security
 */
export const PRODUCTS: ProductItem[] = [
  {
    id: 'lenovo-gaming-laptop',
    name: 'Lenovo LOQ / IdeaPad Series',
    category: 'Lenovo',
    tags: ['Lenovo', 'Gaming Laptops'],
    accent: 'lime',
    brandLine: 'Lenovo Authorized Dealer Range',
    summary:
      'Lenovo gaming, business, and student laptops backed by genuine warranty and wholesale pricing for individuals, schools, and offices in Dharmapuri.',
    image: '/images/product-gaming-laptop.webp',
    imageAlt: 'Studio view of a modern gaming laptop with backlit keyboard stocked at Mark Make Computers',
    badge: '3D Interactive',
    has3D: true,
    modelUrl: '/models/gaming-laptop.glb',
    posterUrl: '/images/product-gaming-laptop.webp',
    modelAlt: 'Interactive 3D model of a Lenovo gaming laptop',
    specs: [
      { label: 'GPU', value: 'NVIDIA RTX 3050 / 4050 / 4060' },
      { label: 'CPU', value: 'Intel Core i5 / i7 or Ryzen 5 / 7' },
      { label: 'RAM', value: '16 GB DDR4 / DDR5 (Upgradeable)' },
      { label: 'SSD', value: '512 GB / 1 TB NVMe PCIe Gen4' },
    ],
    availability: 'Ready stock · GST billing',
  },
  {
    id: 'dell-business-laptops',
    name: 'Dell Inspiron / Latitude & Monitors',
    category: 'Dell',
    tags: ['Dell', 'Gaming Laptops'],
    accent: 'blue',
    brandLine: 'Dell Business & Education Range',
    summary:
      'Reliable Dell laptops, OptiPlex desktops, and frameless LED monitors built for government departments, private schools, accountants, and daily office use.',
    image: '/images/product-dell-laptop.webp',
    imageAlt: 'Studio shot of a sleek silver business laptop paired with a frameless 24-inch desktop monitor',
    badge: 'Corporate IT',
    has3D: false,
    specs: [
      { label: 'Series', value: 'Inspiron · Vostro · Latitude · OptiPlex' },
      { label: 'CPU', value: 'Intel Core i3 / i5 / i7 Latest Gen' },
      { label: 'Displays', value: '14" / 15.6" Laptops & 22" / 24" Monitors' },
      { label: 'Ideal For', value: 'Govt Offices, Schools & Corporate Teams' },
    ],
    availability: 'Bulk tender orders welcome',
  },
  {
    id: 'hp-laptops-desktops',
    name: 'HP Pavilion / ProBook & Laser Series',
    category: 'HP',
    tags: ['HP', 'Printers'],
    accent: 'blue',
    brandLine: 'HP Laptops, Desktops & Office IT',
    summary:
      'Full range of HP everyday, gaming, and commercial laptops alongside HP LaserJet printers, original cartridges, and rapid component upgrades.',
    image: '/images/product-hp-laptop.webp',
    imageAlt: 'Studio shot of a dark-titanium business laptop and wireless mouse under cool blue rim lighting',
    badge: 'HP Range',
    has3D: false,
    specs: [
      { label: 'Systems', value: 'HP Pavilion · Victus · ProBook · AIO' },
      { label: 'Printers', value: 'LaserJet Mono & Multifunction Range' },
      { label: 'Supplies', value: 'HP 12A, 88A, 110A & Original Toners' },
      { label: 'Service', value: 'Upgrades, Battery & Hinge Repair' },
    ],
    availability: 'Same-day Dharmapuri pickup',
  },
  {
    id: 'epson-ecotank-printer',
    name: 'Epson EcoTank Ink-Tank Printers',
    category: 'Printers',
    tags: ['Printers'],
    accent: 'blue',
    brandLine: 'Epson EcoTank · L3310 · L6460 · M-Series',
    summary:
      'Ultra-low-cost printing Epson EcoTank color and monochrome printers with original ink bottles, Wi-Fi duplex options, and local head cleaning.',
    image: '/images/product-epson-printer.webp',
    imageAlt: 'Studio shot of a matte-black ink-tank multifunction printer on a dark pedestal',
    badge: 'Epson Stock',
    has3D: false,
    specs: [
      { label: 'Models', value: 'L3310, L3350, L6460, M1100, M2120, M3170' },
      { label: 'Functions', value: 'Print, Scan, Copy & Duplex Wi-Fi' },
      { label: 'Consumables', value: 'Original Epson 001 / 003 / 005 Ink Bottles' },
      { label: 'Best For', value: 'Schools, Offices, Xerox & CSC Centers' },
    ],
    availability: 'Ready stock in showroom',
  },
  {
    id: 'canon-printer-range',
    name: 'Canon PIXMA & imageCLASS Printers',
    category: 'Printers',
    tags: ['Printers'],
    accent: 'blue',
    brandLine: 'Canon Ink-Tank & Laser Series',
    summary:
      'Durable Canon ink-tank and mono laser printers trusted by government offices, clinics, and private schools for sharp text and bulk document output.',
    image: '/images/product-canon-printer.webp',
    imageAlt: 'Studio shot of a compact dark-gray laser office printer with white paper stack',
    badge: 'Canon Stock',
    has3D: false,
    specs: [
      { label: 'Models', value: 'PIXMA G-Series & imageCLASS Laser' },
      { label: 'Output', value: 'High-Yield Black & Vivid Color Print' },
      { label: 'Supplies', value: 'Canon GI-790 / GI-71 Inks & Toners' },
      { label: 'Support', value: 'Installation & Multi-Year Maintenance' },
    ],
    availability: 'GST wholesale quotes',
  },
  {
    id: 'laser-toner-cartridges',
    name: 'Laser Toner Cartridges (12A, 88A, Samsung)',
    category: 'Toners & Inks',
    tags: ['Toners & Inks', 'Printers', 'HP'],
    accent: 'blue',
    brandLine: 'HP · Samsung · Canon · Brother',
    summary:
      'High-yield original and premium compatible laser toner cartridges for offices, Xerox shops, government departments, and school computer labs.',
    image: '/images/product-toner-cartridges.webp',
    imageAlt: 'Studio shot of matte-black laser printer toner cartridges with cyan drum rollers',
    badge: 'Bulk Toners',
    has3D: false,
    specs: [
      { label: 'HP Models', value: '12A (Q2612A), 88A (CC388A), 110A, 166A' },
      { label: 'Samsung', value: 'MLT-D101S, MLT-D111S, D1043S, D203S' },
      { label: 'Canon', value: '325, 925, 303, 057 & Drum Units' },
      { label: 'Supply', value: 'Single Units, Dozen Packs & GST Tenders' },
    ],
    availability: 'Ready wholesale stock',
  },
  {
    id: 'epson-canon-ink-bottles',
    name: 'Epson & Canon Original Ink Bottles',
    category: 'Toners & Inks',
    tags: ['Toners & Inks', 'Printers'],
    accent: 'blue',
    brandLine: 'Genuine CMYK Refill Bottles',
    summary:
      'Smudge-free, clog-resistant genuine pigment and dye ink refill bottles for Epson EcoTank and Canon PIXMA G-series printers at wholesale rates.',
    image: '/images/product-ink-bottles.webp',
    imageAlt: 'Studio shot of four cyan, magenta, yellow, and black ink-tank printer refill bottles',
    badge: 'Genuine Ink',
    has3D: false,
    specs: [
      { label: 'Epson Inks', value: '001, 003, 005, 664, 774 (BK / C / M / Y)' },
      { label: 'Canon Inks', value: 'GI-790, GI-71, GI-70 (BK / C / M / Y)' },
      { label: 'Page Yield', value: 'High-Volume Low Cost Per Page' },
      { label: 'Packing', value: 'Individual Bottles & Full 4-Color Sets' },
    ],
    availability: 'In stock · Bulk discounts',
  },
  {
    id: 'mechanical-keyboard',
    name: 'Mechanical Gaming Keyboard',
    category: 'Keyboards & Mice',
    tags: ['Keyboards & Mice', 'Accessories'],
    accent: 'lime',
    brandLine: 'TKL / Full-Size RGB Series',
    summary:
      'Tactile mechanical keyboards built for esports, coding, and daily office workloads with durable double-shot keycaps and braided USB-C cables.',
    image: '/images/product-mechanical-keyboard.webp',
    imageAlt: 'Compact tenkeyless mechanical gaming keyboard with green accent keycaps',
    badge: '3D Interactive',
    has3D: true,
    modelUrl: '/models/mechanical-keyboard.glb',
    posterUrl: '/images/product-mechanical-keyboard.webp',
    modelAlt: 'Interactive 3D model of a mechanical gaming keyboard',
    specs: [
      { label: 'Switch Type', value: 'Red Linear / Blue Tactile Mechanical' },
      { label: 'Backlight', value: 'Per-Key / Multi-Zone RGB LED' },
      { label: 'Layout', value: 'TKL (87-Key) & Full-Size (104-Key)' },
      { label: 'Interface', value: 'Detachable Braided USB-C' },
    ],
    availability: 'Wholesale & single-unit pricing',
  },
  {
    id: 'gaming-mouse',
    name: 'Ergonomic Gaming Mouse',
    category: 'Keyboards & Mice',
    tags: ['Keyboards & Mice', 'Accessories'],
    accent: 'lime',
    brandLine: 'Wired & 2.4 GHz Wireless',
    summary:
      'Lightweight precision gaming mouse engineered for fast FPS tracking, smooth glides, and comfortable long gaming or design sessions.',
    image: '/images/product-gaming-mouse.webp',
    imageAlt: 'Matte black ergonomic wireless gaming mouse with green LED accent',
    badge: '3D Interactive',
    has3D: true,
    modelUrl: '/models/gaming-mouse.glb',
    posterUrl: '/images/product-gaming-mouse.webp',
    modelAlt: 'Interactive 3D model of an ergonomic gaming mouse',
    specs: [
      { label: 'DPI', value: 'Up to 16,000 DPI (On-the-fly)' },
      { label: 'Sensor', value: 'High-Precision Optical Sensor' },
      { label: 'Connectivity', value: 'USB Wired / 2.4 GHz Wireless' },
      { label: 'Weight', value: 'Lightweight Ergonomic Shell' },
    ],
    availability: 'In stock · Combo deals available',
  },
  {
    id: 'cctv-security-kit',
    name: 'CCTV Security Kit (Dome + Bullet + NVR)',
    category: 'CCTV Kits',
    tags: ['CCTV Kits'],
    accent: 'blue',
    brandLine: 'CP PLUS · Hikvision · Dahua',
    summary:
      'Complete 4, 8, and 16-channel surveillance kits including HD/IP cameras, DVR/NVR, SMPS/PoE switch, surveillance HDD, and clean concealed cabling.',
    image: '/images/product-cctv-kit.webp',
    imageAlt: 'White dome and bullet CCTV cameras paired with compact NVR recorder box',
    badge: '3D Interactive',
    has3D: true,
    modelUrl: '/models/cctv-camera.glb',
    posterUrl: '/images/product-cctv-kit.webp',
    modelAlt: 'Interactive 3D model of dome and bullet CCTV security cameras with NVR recorder',
    specs: [
      { label: 'Brands', value: 'CP PLUS, Hikvision, Dahua' },
      { label: 'Cameras', value: '2 MP / 4 MP / 5 MP Dome & Bullet' },
      { label: 'Night Vision', value: 'IR & Full-Color Low-Light Options' },
      { label: 'Viewing', value: 'Live Mobile App & Local Monitor' },
    ],
    availability: 'Supply + Dharmapuri installation',
  },
  {
    id: 'typec-hdmi-hubs-cables',
    name: 'Type-C Hubs, HDMI & VGA Cables',
    category: 'Accessories',
    tags: ['Accessories'],
    accent: 'lime',
    brandLine: '4K Display & Connectivity Essentials',
    summary:
      'High-speed HDMI, VGA, DisplayPort, USB 2.0/3.0 extension cables, and Type-C to HDTV 4K converters stocked for classrooms, offices, and projectors.',
    image: '/images/product-accessories-hub.webp',
    imageAlt: 'Studio shot of a USB-C multi-port hub, HDMI and DisplayPort cables, and SSD enclosure',
    badge: 'Accessories',
    has3D: false,
    specs: [
      { label: 'Adapters', value: 'Type-C to HDMI 4K · VGA to HDMI' },
      { label: 'Cables', value: '1.5m – 15m HDMI, VGA & USB Extension' },
      { label: 'Hubs', value: '4-in-1 / 7-in-1 USB 3.0 & Card Readers' },
      { label: 'Ideal For', value: 'Smart Boards, Projectors & Laptops' },
    ],
    availability: 'Bulk retail & school packs',
  },
  {
    id: 'ssd-ram-enclosures',
    name: 'RAM, NVMe SSD, SATA Cases & Chargers',
    category: 'Accessories',
    tags: ['Accessories', 'Lenovo', 'Dell', 'HP'],
    accent: 'lime',
    brandLine: 'Instant Speed & Storage Upgrades',
    summary:
      'Upgrade school, office, or gaming PCs fast with DDR4/DDR5 RAM, NVMe/SATA SSDs, USB 3.0 SATA HDD enclosures, and genuine laptop power adapters.',
    image: '/images/product-ssd-ram-kit.webp',
    imageAlt: 'Studio shot of an NVMe SSD, DDR5 RAM sticks, aluminum HDD enclosure, and laptop charger',
    badge: 'Upgrades',
    has3D: false,
    specs: [
      { label: 'Storage', value: '256 GB – 2 TB NVMe & SATA SSDs' },
      { label: 'Memory', value: '8 GB / 16 GB / 32 GB DDR4 & DDR5 RAM' },
      { label: 'Enclosures', value: '2.5" USB 3.0 Aluminum HDD Cases' },
      { label: 'Power', value: 'Chargers for Lenovo, Dell, HP & Acer' },
    ],
    availability: 'Same-hour fitting available',
  },
  {
    id: 'laptop-cooling-webcams-audio',
    name: 'Cooling Pads, Webcams & Headsets',
    category: 'Accessories',
    tags: ['Accessories', 'Gaming Laptops'],
    accent: 'lime',
    brandLine: 'Gaming, Online Class & Office Gear',
    summary:
      'Dual/quad-fan laptop cooling pads, Full-HD 1080p USB webcams, over-ear headsets, Wi-Fi dongles, spike busters, and protective laptop bags.',
    image: '/images/product-cooling-headset.webp',
    imageAlt: 'Studio shot of a laptop cooling pad, Full-HD USB webcam, and matte-black headset',
    badge: 'Peripherals',
    has3D: false,
    specs: [
      { label: 'Cooling', value: 'Dual/Quad-Fan Adjustable Laptop Stands' },
      { label: 'Audio/Video', value: '1080p Webcams & Noise-Cancel Headsets' },
      { label: 'Networking', value: 'Dual-Band Wi-Fi Routers & USB Dongles' },
      { label: 'Protection', value: 'UPS Units, Spike Busters & Cleaning Kits' },
    ],
    availability: 'Combo discounts on laptop buys',
  },
];

export const ABOUT_HIGHLIGHTS = [
  {
    metric: '30+',
    label: 'Years of Experience',
    accent: 'lime' as const,
    description:
      'Three decades of trusted hardware distribution, honest pricing, and dependable local after-sales support in Dharmapuri district.',
  },
  {
    metric: 'Govt.',
    label: 'Government Offices',
    accent: 'blue' as const,
    description:
      'GST-compliant billing, tender documentation, computer supply, Epson/Canon printers, 12A/88A/Samsung toners, and AMC service.',
  },
  {
    metric: 'Schools',
    label: 'Private Schools & Colleges',
    accent: 'blue' as const,
    description:
      'End-to-end computer lab setups with Lenovo, Dell, HP desktops, projectors, UPS backups, cabling, and campus CCTV surveillance.',
  },
  {
    metric: '4.9★',
    label: '54 Verified Reviews',
    accent: 'lime' as const,
    description:
      'Consistently rated top in Bazaar, Dharmapuri for transparent wholesale quotes, genuine warranties, and rapid chip-level repairs.',
  },
] as const;

export const CCTV_COMPARISON = [
  {
    brand: 'CP PLUS',
    bestUseCase: 'Value-focused homes, shops, farms & budget commercial sites',
    resolution: '2 MP, 2.4 MP, 4 MP, 5 MP HD & 4K IP',
    nightVision: 'IR up to 30m + Guard+ Full-Color LED options',
    idealFor: 'Retail stores, apartments, clinics & cost-efficient multi-camera kits',
  },
  {
    brand: 'Hikvision',
    bestUseCase: 'High-clarity commercial premises, warehouses & schools',
    resolution: '2 MP, 4 MP, 5 MP, 6 MP & 8 MP (4K) AcuSense',
    nightVision: 'EXIR 2.0 Smart IR + ColorVu 24/7 vivid color night vision',
    idealFor: 'Factories, educational campuses, offices & smart AI perimeter alerts',
  },
  {
    brand: 'Dahua',
    bestUseCase: 'Smart motion detection, active deterrence & large projects',
    resolution: '2 MP, 4 MP, 5 MP & 4K WizSense IP series',
    nightVision: 'Starlight low-light + Full-Color Dual Illuminator',
    idealFor: 'Jewelry showrooms, petrol bunks, institutional tenders & wide yards',
  },
] as const;

export const SERVICES = [
  {
    title: 'Chip-Level Laptop & Desktop Repair',
    accent: 'lime' as const,
    description:
      'Motherboard diagnostics, SSD/RAM speed upgrades, hinge/screen replacements, keyboard swaps, and OS optimization for Lenovo, Dell, HP, Acer, and HCL systems.',
    tag: '30+ Yrs Expertise',
  },
  {
    title: 'Epson, Canon & Toner Supply',
    accent: 'blue' as const,
    description:
      'EcoTank and laser printer sales, genuine Epson/Canon ink bottles, HP 12A/88A/Samsung toners, printhead cleaning, and scheduled office maintenance.',
    tag: 'Epson · Canon · 12A/88A',
  },
  {
    title: 'CCTV Installation, Cabling & AMC',
    accent: 'blue' as const,
    description:
      'End-to-end site survey, clean concealed cabling, DVR/NVR configuration, mobile app live viewing setup, and Annual Maintenance Contracts across Dharmapuri.',
    tag: 'CP PLUS · Hikvision · Dahua',
  },
  {
    title: 'Govt Offices, Schools & Tenders',
    accent: 'lime' as const,
    description:
      'GST-invoiced bulk supply for government departments, private schools, colleges, and SMEs with bundled monitors, printers, UPS, and networking.',
    tag: 'Institutional IT',
  },
] as const;

export const REVIEWS = [
  {
    author: 'Karthik Raj S.',
    role: 'Local Business Owner, Dharmapuri',
    rating: 5,
    quote:
      'Best wholesale pricing in Bazaar Dharmapuri for CCTV cameras, 12A/88A toner cartridges, and computer parts. Got 8 Hikvision cameras installed cleanly the same day.',
  },
  {
    author: 'Priya Dharshini M.',
    role: 'College Student, Dharmapuri',
    rating: 5,
    quote:
      'Purchased a Lenovo gaming laptop and mechanical keyboard here. Honest comparison of RAM/SSD specs and transparent billing right opposite SBI Town Branch.',
  },
  {
    author: 'Senthil Kumar V.',
    role: 'Private School IT Coordinator, Harur',
    rating: 5,
    quote:
      'Reliable partner for our bulk lab monitors, Epson & Canon printers, original ink bottles, and toner supplies. Their 30+ years of experience shows in every service call.',
  },
] as const;

export const FAQS = [
  {
    question: 'Where can I buy wholesale computer parts and gaming laptops in Dharmapuri?',
    answer:
      'You can buy wholesale computer parts and gaming laptops at Mark Make Computers, located at No. 171, P R Srinivasa Rao Street, Opposite State Bank of India Town Branch, Bazaar, Dharmapuri - 636701. With 30+ years of experience, we stock Lenovo, Dell, HP, Acer, and HCL laptops, motherboards, RAM, SSD/HDD, Epson & Canon printers, toners, and accessories.',
  },
  {
    question: 'Which toner cartridges and printer inks do you keep in stock?',
    answer:
      'We stock original and high-yield compatible laser toner cartridges including HP 12A (Q2612A), HP 88A (CC388A), 110A, Samsung MLT-D101S / D111S / D1043S, and Canon 325/925. For ink-tank printers, we carry genuine Epson (001, 003, 005, 664, 774) and Canon (GI-790, GI-71, GI-70) CMYK refill bottles.',
  },
  {
    question: 'Which CCTV brands does Mark Make Computers supply and install?',
    answer:
      'Mark Make Computers supplies, configures, and installs genuine CP PLUS, Hikvision, and Dahua CCTV security systems across Dharmapuri district. We offer 2 MP to 4K dome and bullet cameras, IR and full-color night vision kits, DVR/NVR recorders, surveillance hard drives, concealed cabling, and Annual Maintenance Contracts.',
  },
  {
    question: "What are Mark Make Computers' opening hours and exact location?",
    answer:
      'Mark Make Computers is open Monday through Sunday from 9:00 AM to 9:00 PM. Visit us at No. 171, P R Srinivasa Rao Street, Opposite State Bank of India Town Branch, Bazaar, Dharmapuri - 636701, Tamil Nadu, India. Call +91 93444 10266 or WhatsApp +91 97905 55514 for directions or stock checks.',
  },
  {
    question: 'Do you supply and service government offices, private schools, and bulk tenders?',
    answer:
      'Yes. Backed by 30+ years of experience, we serve government offices, private schools, colleges, SMEs, and institutional tenders across Dharmapuri, Harur, Palacode, Pennagaram, and Krishnagiri. We provide GST-invoiced Lenovo, Dell, and HP systems, Epson and Canon printers, bulk toners, ink bottles, computer lab installations, and CCTV AMC.',
  },
] as const;

export function buildJsonLdGraph() {
  const baseUrl = SITE_CONFIG.canonicalDomain;
  const businessId = `${baseUrl}/#localbusiness`;
  const modelProducts = PRODUCTS.filter((p) => p.has3D && p.modelUrl);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['ComputerStore', 'LocalBusiness'],
        '@id': businessId,
        name: SITE_CONFIG.businessName,
        alternateName: SITE_CONFIG.tamilName,
        description:
          '30+ years of experience in wholesale computers, Lenovo/Dell/HP/Acer/HCL laptops, Epson & Canon printers, 12A/88A/Samsung toner cartridges, Epson & Canon ink bottles, accessories, government office & private school IT supply, chip-level repair, and CP PLUS / Hikvision / Dahua CCTV solutions in Bazaar, Dharmapuri.',
        url: baseUrl,
        telephone: SITE_CONFIG.phoneDisplay,
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'sales',
            telephone: SITE_CONFIG.phoneDisplay,
          },
          {
            '@type': 'ContactPoint',
            contactType: 'WhatsApp',
            telephone: SITE_CONFIG.whatsappDisplay,
            url: `https://wa.me/${SITE_CONFIG.whatsappNumber}`,
          },
        ],
        image: [
          `${baseUrl}/images/mark-make-storefront.webp`,
          `${baseUrl}/images/og-mark-make-computers.webp`,
        ],
        logo: `${baseUrl}/images/mark-make-logo.webp`,
        priceRange: '₹₹',
        currenciesAccepted: 'INR',
        paymentAccepted: 'Cash, UPI, Bank Transfer, Card',
        address: {
          '@type': 'PostalAddress',
          streetAddress: SITE_CONFIG.address.street,
          addressLocality: SITE_CONFIG.address.city,
          addressRegion: SITE_CONFIG.address.state,
          postalCode: SITE_CONFIG.address.postalCode,
          addressCountry: 'IN',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: SITE_CONFIG.geo.latitude,
          longitude: SITE_CONFIG.geo.longitude,
        },
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday',
            ],
            opens: '09:00',
            closes: '21:00',
          },
        ],
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: String(SITE_CONFIG.ratingValue),
          reviewCount: String(SITE_CONFIG.reviewCount),
          bestRating: '5',
          worstRating: '1',
        },
        areaServed: SITE_CONFIG.serviceAreas.map((name) => ({
          '@type': 'City',
          name,
        })),
        brand: [
          ...SITE_CONFIG.brands.cctv,
          ...SITE_CONFIG.brands.computers,
          ...SITE_CONFIG.brands.printers,
        ].map((name) => ({
          '@type': 'Brand',
          name,
        })),
        hasMap: SITE_CONFIG.googleMapsDirectionsUrl,
      },
      {
        '@type': 'WebSite',
        '@id': `${baseUrl}/#website`,
        url: baseUrl,
        name: SITE_CONFIG.businessName,
        description: SITE_CONFIG.tagline,
        publisher: { '@id': businessId },
        inLanguage: 'en-IN',
      },
      {
        '@type': 'FAQPage',
        '@id': `${baseUrl}/#faq`,
        mainEntity: FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
      ...modelProducts.map((product) => ({
        '@type': 'Product',
        '@id': `${baseUrl}/#product-${product.id}`,
        name: product.name,
        description: product.summary,
        image: `${baseUrl}${product.image}`,
        category: product.category,
        brand: {
          '@type': 'Brand',
          name: product.brandLine.split(' ')[0].trim(),
        },
        offers: {
          '@type': 'Offer',
          url: `${baseUrl}/#products`,
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
          seller: { '@id': businessId },
        },
        subjectOf: {
          '@type': '3DModel',
          name: `${product.name} — Interactive 3D Model`,
          encodingFormat: 'model/gltf-binary',
          contentUrl: `${baseUrl}${product.modelUrl}`,
          image: `${baseUrl}${product.posterUrl ?? product.image}`,
        },
      })),
    ],
  };
}
