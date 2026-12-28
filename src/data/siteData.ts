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
    networking: ['TP-Link'],
  },
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export type ProductCategory =
  | 'All'
  | 'Desktops'
  | 'Laptops'
  | 'Graphics Cards'
  | 'Monitors'
  | 'Printers'
  | 'CCTV Cameras'
  | 'Keyboards & Mice'
  | 'Accessories'
  | 'Toners & Inks'
  | 'Networking';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'All'>;
  tags: Exclude<ProductCategory, 'All'>[];
  brand: string;
  model: string;
  priceLabel: string;
  summary: string;
  image: string;
  imageAlt: string;
  has3D: boolean;
  modelUrl?: string;
  frameSequence?: string[];
  posterUrl?: string;
  modelAlt?: string;
  specs: ProductSpec[];
  availability: string;
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'gaming-office-desktop',
    name: 'Custom Gaming & Office Desktop PC',
    category: 'Desktops',
    tags: ['Desktops'],
    brand: 'Cooler Master · Intel · AMD',
    model: 'Mid-Tower Custom Build',
    priceLabel: 'Price on Request',
    summary:
      'Configurable desktop tower computers built for gaming, design, accounting, government offices, and school computer labs.',
    image: '/images/product-desktop-pc.webp',
    imageAlt: 'Tempered-glass mid-tower gaming desktop PC cabinet on light sage-grey background',
    has3D: true,
    modelUrl: '/models/desktop-pc.glb',
    posterUrl: '/images/product-desktop-pc.webp',
    modelAlt: 'Interactive 3D model of a mid-tower desktop computer',
    specs: [
      { label: 'Processors', value: 'Intel Core / AMD Ryzen (configurable)' },
      { label: 'Chassis', value: 'Tempered-glass mid-tower & office cases' },
      { label: 'Power Supply', value: 'Standard & Cooler Master SMPS up to 950W' },
      { label: 'Order Type', value: 'Single build & bulk lab supply' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'lenovo-gaming-laptop',
    name: 'Lenovo LOQ / IdeaPad Series',
    category: 'Laptops',
    tags: ['Laptops'],
    brand: 'Lenovo',
    model: 'LOQ / IdeaPad Range',
    priceLabel: 'Price on Request',
    summary:
      'Lenovo gaming, student, and everyday laptops available with GST billing for individual buyers, schools, and offices in Dharmapuri.',
    image: '/images/product-gaming-laptop.webp',
    imageAlt: 'Modern gaming laptop on light sage-grey studio background',
    has3D: true,
    modelUrl: '/models/gaming-laptop.glb',
    posterUrl: '/images/product-gaming-laptop.webp',
    modelAlt: 'Interactive 3D model of a gaming laptop',
    specs: [
      { label: 'Series', value: 'LOQ Gaming & IdeaPad Series' },
      { label: 'Usage', value: 'Gaming, college & daily productivity' },
      { label: 'Billing', value: 'GST invoice available' },
      { label: 'Pricing', value: 'Confirm configuration on WhatsApp' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'dell-business-laptops',
    name: 'Dell Inspiron / Latitude Laptops',
    category: 'Laptops',
    tags: ['Laptops'],
    brand: 'Dell',
    model: 'Inspiron · Vostro · Latitude',
    priceLabel: 'Price on Request',
    summary:
      'Business and education laptops from Dell suited for government departments, private schools, accountants, and office teams.',
    image: '/images/product-dell-laptop.webp',
    imageAlt: 'Silver business laptop and frameless monitor in sage-grey studio frame',
    has3D: true,
    modelUrl: '/models/business-laptop.glb',
    posterUrl: '/images/product-dell-laptop.webp',
    modelAlt: 'Interactive 3D model of a business laptop',
    specs: [
      { label: 'Series', value: 'Inspiron · Vostro · Latitude' },
      { label: 'Category', value: 'Business & education computing' },
      { label: 'Orders', value: 'Single unit & bulk tender supply' },
      { label: 'Pricing', value: 'Request quote by exact SKU' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'hp-laptops-desktops',
    name: 'HP Pavilion / ProBook Series',
    category: 'Laptops',
    tags: ['Laptops'],
    brand: 'HP',
    model: 'Pavilion · Victus · ProBook',
    priceLabel: 'Price on Request',
    summary:
      'HP everyday, gaming, and commercial laptops available alongside compatible HP toner supplies and local upgrade service.',
    image: '/images/product-hp-laptop.webp',
    imageAlt: 'HP business laptop displayed inside a soft sage-grey studio frame',
    has3D: true,
    modelUrl: '/models/business-laptop.glb',
    posterUrl: '/images/product-hp-laptop.webp',
    modelAlt: 'Interactive 3D model of an HP business laptop',
    specs: [
      { label: 'Series', value: 'Pavilion · Victus · ProBook' },
      { label: 'Support', value: 'Upgrades, battery & hinge repair' },
      { label: 'Orders', value: 'Retail & institutional quotes' },
      { label: 'Pricing', value: 'Confirm model on WhatsApp' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'rtx-graphics-card',
    name: 'GeForce RTX 4060 Series GPU',
    category: 'Graphics Cards',
    tags: ['Graphics Cards', 'Desktops'],
    brand: 'NVIDIA / Gigabyte',
    model: 'RTX 4060 Gaming Series',
    priceLabel: 'Price on Request',
    summary:
      'Dedicated triple-fan gaming and creator graphics cards stocked to order for custom gaming PCs, rendering, and video editing builds.',
    image: '/images/product-rtx-gpu.webp',
    imageAlt: 'Triple-fan RTX 4060 gaming graphics card on light sage-grey background',
    has3D: true,
    modelUrl: '/models/rtx-gpu.glb',
    posterUrl: '/images/product-rtx-gpu.webp',
    modelAlt: 'Interactive 3D model of a triple-fan gaming graphics card',
    specs: [
      { label: 'Lineup', value: 'RTX 3050 / 4060 Series options' },
      { label: 'Cooling', value: 'Multi-fan shroud cooling' },
      { label: 'Use Case', value: 'Gaming, 3D rendering & editing' },
      { label: 'Pricing', value: 'Live market rate on request' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'frameless-monitor-24',
    name: '24-Inch Frameless LED Monitor',
    category: 'Monitors',
    tags: ['Monitors', 'Desktops'],
    brand: 'Dell · LG',
    model: 'SE2425HM / 24" Class',
    priceLabel: 'Price on Request',
    summary:
      'Slim-bezel 24-inch office and high-refresh gaming monitors suited for workstations, computer labs, CCTV control desks, and dual-screen setups.',
    image: '/images/product-monitor-24.webp',
    imageAlt: 'Slim-bezel 24-inch desktop monitor on light sage-grey studio background',
    has3D: true,
    modelUrl: '/models/monitor-24.glb',
    posterUrl: '/images/product-monitor-24.webp',
    modelAlt: 'Interactive 3D model of a 24-inch frameless LED monitor',
    specs: [
      { label: 'Size Class', value: '24-inch (19" / 22" options also carried)' },
      { label: 'Design', value: 'Slim / frameless bezel' },
      { label: 'Use Case', value: 'Office, gaming & CCTV display' },
      { label: 'Orders', value: 'Single & bulk lab supply' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'epson-ecotank-printer',
    name: 'Epson EcoTank Ink-Tank Printers',
    category: 'Printers',
    tags: ['Printers'],
    brand: 'Epson',
    model: 'L3310 · L6460 · M-Series',
    priceLabel: 'Price on Request',
    summary:
      'Epson EcoTank color and monochrome printers stocked with genuine refill ink bottles and local head-cleaning support.',
    image: '/images/product-epson-printer.webp',
    imageAlt: 'Epson EcoTank multifunction printer inside a sage-grey studio frame',
    has3D: true,
    modelUrl: '/models/printer-ecotank.glb',
    posterUrl: '/images/product-epson-printer.webp',
    modelAlt: 'Interactive 3D model of an EcoTank multifunction printer',
    specs: [
      { label: 'Models', value: 'L3310, L3350, L6460, M1100, M2120, M3170' },
      { label: 'Functions', value: 'Print, scan, copy options' },
      { label: 'Inks', value: 'Epson 001 / 003 / 005 bottles' },
      { label: 'Ideal For', value: 'Schools, offices & CSC centers' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'canon-printer-range',
    name: 'Canon PIXMA & imageCLASS Printers',
    category: 'Printers',
    tags: ['Printers'],
    brand: 'Canon',
    model: 'PIXMA G / imageCLASS',
    priceLabel: 'Price on Request',
    summary:
      'Canon ink-tank and monochrome laser printers supplied to government offices, clinics, private schools, and retail shops.',
    image: '/images/product-canon-printer.webp',
    imageAlt: 'Canon laser office printer inside a sage-grey studio frame',
    has3D: true,
    modelUrl: '/models/printer-laser.glb',
    posterUrl: '/images/product-canon-printer.webp',
    modelAlt: 'Interactive 3D model of a compact office laser printer',
    specs: [
      { label: 'Series', value: 'PIXMA G-Series & imageCLASS Laser' },
      { label: 'Consumables', value: 'Canon GI-790 / GI-71 inks & toners' },
      { label: 'Support', value: 'Setup & maintenance service' },
      { label: 'Billing', value: 'GST wholesale invoicing' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'laser-toner-cartridges',
    name: 'Laser Toner Cartridges (12A, 88A, Samsung)',
    category: 'Toners & Inks',
    tags: ['Toners & Inks', 'Printers'],
    brand: 'HP · Samsung · Canon',
    model: '12A · 88A · MLT-D101S/D111S',
    priceLabel: 'Price on Request',
    summary:
      'Original and compatible laser toner cartridges stocked for offices, Xerox shops, government departments, and school computer labs.',
    image: '/images/product-toner-cartridges.webp',
    imageAlt: 'Laser printer toner cartridges inside a sage-grey studio frame',
    has3D: true,
    modelUrl: '/models/toner-cartridge.glb',
    posterUrl: '/images/product-toner-cartridges.webp',
    modelAlt: 'Interactive 3D model of a laser toner cartridge',
    specs: [
      { label: 'HP Range', value: '12A (Q2612A), 88A (CC388A), 110A, 166A' },
      { label: 'Samsung', value: 'MLT-D101S, D111S, D1043S, D203S' },
      { label: 'Canon', value: '325, 925, 303, 057' },
      { label: 'Orders', value: 'Single units & bulk packs' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'epson-canon-ink-bottles',
    name: 'Epson & Canon Original Ink Bottles',
    category: 'Toners & Inks',
    tags: ['Toners & Inks', 'Printers'],
    brand: 'Epson · Canon',
    model: '001/003/005 · GI-790/GI-71',
    priceLabel: 'Price on Request',
    summary:
      'Genuine CMYK ink-tank refill bottles for Epson EcoTank and Canon PIXMA G-series printers sold individually or as 4-color sets.',
    image: '/images/product-ink-bottles.webp',
    imageAlt: 'Four CMYK printer ink refill bottles inside a sage-grey studio frame',
    has3D: true,
    modelUrl: '/models/ink-bottles.glb',
    posterUrl: '/images/product-ink-bottles.webp',
    modelAlt: 'Interactive 3D model of four CMYK ink refill bottles',
    specs: [
      { label: 'Epson Codes', value: '001, 003, 005, 664, 774' },
      { label: 'Canon Codes', value: 'GI-790, GI-71, GI-70' },
      { label: 'Colors', value: 'Black, Cyan, Magenta, Yellow' },
      { label: 'Packing', value: 'Single bottle & 4-color set' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'cctv-security-kit',
    name: 'CCTV Security Kit (Dome + Bullet + NVR)',
    category: 'CCTV Cameras',
    tags: ['CCTV Cameras'],
    brand: 'CP PLUS · Hikvision · Dahua',
    model: '4 / 8 / 16-Channel Packages',
    priceLabel: 'Price on Request',
    summary:
      'Complete surveillance kits with dome and bullet cameras, DVR/NVR recorders, cabling, and Dharmapuri site installation.',
    image: '/images/product-cctv-kit.webp',
    imageAlt: 'Dome and bullet CCTV cameras with NVR box on light sage-grey background',
    has3D: true,
    modelUrl: '/models/cctv-camera.glb',
    posterUrl: '/images/product-cctv-kit.webp',
    modelAlt: 'Interactive 3D model of dome and bullet CCTV cameras with NVR',
    specs: [
      { label: 'Brands', value: 'CP PLUS, Hikvision, Dahua' },
      { label: 'Types', value: 'IP, Bullet, Dome, DVR & NVR' },
      { label: 'Night Vision', value: 'IR & Full-Color options' },
      { label: 'Services', value: 'Site survey, install & AMC' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'mechanical-keyboard',
    name: 'Mechanical Gaming Keyboard',
    category: 'Keyboards & Mice',
    tags: ['Keyboards & Mice', 'Accessories'],
    brand: 'Multi-Brand',
    model: 'TKL (87-Key) / Full-Size (104-Key)',
    priceLabel: 'Price on Request',
    summary:
      'Backlit mechanical gaming keyboards stocked in compact tenkeyless and full-size layouts for gaming and everyday typing.',
    image: '/images/product-mechanical-keyboard.webp',
    imageAlt: 'Compact mechanical gaming keyboard on light sage-grey studio background',
    has3D: true,
    modelUrl: '/models/mechanical-keyboard.glb',
    posterUrl: '/images/product-mechanical-keyboard.webp',
    modelAlt: 'Interactive 3D model of a mechanical gaming keyboard',
    specs: [
      { label: 'Layouts', value: 'TKL & Full-Size options' },
      { label: 'Backlight', value: 'LED / RGB backlit options' },
      { label: 'Interface', value: 'USB wired connectivity' },
      { label: 'Availability', value: 'Single & combo inquiries' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'gaming-mouse',
    name: 'Ergonomic Gaming Mouse',
    category: 'Keyboards & Mice',
    tags: ['Keyboards & Mice', 'Accessories'],
    brand: 'Multi-Brand',
    model: 'Wired & 2.4 GHz Wireless',
    priceLabel: 'Price on Request',
    summary:
      'Ergonomic optical gaming mice available in wired and wireless variants for precision cursor control and daily comfort.',
    image: '/images/product-gaming-mouse.webp',
    imageAlt: 'Matte-black ergonomic gaming mouse on light sage-grey studio background',
    has3D: true,
    modelUrl: '/models/gaming-mouse.glb',
    posterUrl: '/images/product-gaming-mouse.webp',
    modelAlt: 'Interactive 3D model of an ergonomic gaming mouse',
    specs: [
      { label: 'Type', value: 'Optical gaming mouse' },
      { label: 'Connectivity', value: 'USB wired / 2.4 GHz wireless' },
      { label: 'Profile', value: 'Ergonomic right-hand grip' },
      { label: 'Pricing', value: 'Confirm model on WhatsApp' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'typec-hdmi-hubs-cables',
    name: 'Type-C Hubs, HDMI & VGA Cables',
    category: 'Accessories',
    tags: ['Accessories'],
    brand: 'Multi-Brand',
    model: '4K Display & USB Connectivity',
    priceLabel: 'Price on Request',
    summary:
      'HDMI, VGA, DisplayPort, USB extension cables, and Type-C to HDMI converters stocked for offices, smart boards, and projectors.',
    image: '/images/product-accessories-hub.webp',
    imageAlt: 'USB-C hub, HDMI and DisplayPort cables inside a sage-grey studio frame',
    has3D: true,
    modelUrl: '/models/usb-hub-ssd.glb',
    posterUrl: '/images/product-accessories-hub.webp',
    modelAlt: 'Interactive 3D model of a USB-C hub and SSD enclosure',
    specs: [
      { label: 'Adapters', value: 'Type-C to HDMI · VGA to HDMI' },
      { label: 'Cables', value: 'HDMI, VGA & USB extension' },
      { label: 'Hubs', value: 'USB 3.0 multi-port hubs' },
      { label: 'Orders', value: 'Retail & institutional packs' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'ssd-ram-enclosures',
    name: 'Gaming RAM, NVMe SSD & HDD Cases',
    category: 'Accessories',
    tags: ['Accessories', 'Desktops'],
    brand: 'Multi-Brand',
    model: 'DDR4 / DDR5 · NVMe · SATA',
    priceLabel: 'Price on Request',
    summary:
      'Memory, SSD storage upgrades, external USB 3.0 SATA HDD enclosures, and replacement laptop power adapters.',
    image: '/images/product-ssd-ram-kit.webp',
    imageAlt: 'RAM, NVMe SSD, and external enclosure inside a sage-grey studio frame',
    has3D: true,
    modelUrl: '/models/usb-hub-ssd.glb',
    posterUrl: '/images/product-ssd-ram-kit.webp',
    modelAlt: 'Interactive 3D model of an SSD enclosure and USB hub',
    specs: [
      { label: 'Memory', value: 'DDR4 & DDR5 RAM modules' },
      { label: 'Storage', value: 'NVMe & SATA SSD options' },
      { label: 'Enclosures', value: '2.5" USB 3.0 HDD cases' },
      { label: 'Service', value: 'Installation available in store' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'laptop-cooling-webcams-audio',
    name: 'Cooling Pads, Webcams & Headsets',
    category: 'Accessories',
    tags: ['Accessories'],
    brand: 'Multi-Brand',
    model: 'Work, Class & Gaming Gear',
    priceLabel: 'Price on Request',
    summary:
      'Laptop cooling pads, USB webcams, over-ear headsets, surge protectors, and protective laptop backpacks.',
    image: '/images/product-cooling-headset.webp',
    imageAlt: 'Laptop cooling pad and accessories inside a sage-grey studio frame',
    has3D: false,
    specs: [
      { label: 'Cooling', value: 'Multi-fan laptop cooling stands' },
      { label: 'Video/Audio', value: 'USB webcams & headsets' },
      { label: 'Protection', value: 'UPS & spike busters' },
      { label: 'Pricing', value: 'Request exact model quote' },
    ],
    availability: 'Contact for stock',
  },
  {
    id: 'dual-band-wifi-router',
    name: 'Dual-Band Gigabit Wi-Fi Router',
    category: 'Networking',
    tags: ['Networking'],
    brand: 'TP-Link',
    model: 'Archer C6 / AX Series',
    priceLabel: 'Price on Request',
    summary:
      'High-coverage dual-band wireless routers, PoE switches, and LAN cabling supplied for homes, offices, schools, and CCTV networks.',
    image: '/images/product-wifi-router.webp',
    imageAlt: 'Four-antenna TP-Link Archer C6 dual-band Wi-Fi router on light sage-grey background',
    has3D: true,
    modelUrl: '/models/wifi-router.glb',
    posterUrl: '/images/product-wifi-router.webp',
    modelAlt: 'Interactive 3D model of a four-antenna dual-band Wi-Fi router',
    specs: [
      { label: 'Brand', value: 'TP-Link Archer series' },
      { label: 'Bands', value: 'Dual-band wireless (2.4 / 5 GHz)' },
      { label: 'Related Gear', value: 'PoE switches & Cat6 cables' },
      { label: 'Ideal For', value: 'Offices, schools & homes' },
    ],
    availability: 'Contact for stock',
  },
];

export const ABOUT_HIGHLIGHTS = [
  {
    metric: '30+',
    label: 'Years of Experience',
    description:
      'Three decades of hardware distribution, honest pricing, and dependable local after-sales support in Dharmapuri district.',
  },
  {
    metric: 'Govt.',
    label: 'Government Offices',
    description:
      'GST-compliant billing, tender documentation, computer supply, Epson/Canon printers, 12A/88A/Samsung toners, and AMC service.',
  },
  {
    metric: 'Schools',
    label: 'Educational Institutions',
    description:
      'End-to-end computer lab setups with Lenovo, Dell, HP desktops, projectors, biometric devices, cabling, and campus CCTV.',
  },
  {
    metric: '4.9★',
    label: '54 Verified Reviews',
    description:
      'Rated top in Bazaar, Dharmapuri for transparent wholesale quotes, genuine warranties, and rapid chip-level repairs.',
  },
] as const;

export const CCTV_SHOWCASE_ITEMS = [
  {
    id: 'cpplus-dome',
    brand: 'CP PLUS',
    type: 'IP Dome Camera',
    name: 'CP PLUS 2MP IP Dome Camera',
    model: 'CP-UNC-DA21L3C',
    image: '/images/cctv-cpplus-dome.webp',
    alt: 'CP PLUS 2MP IP dome security camera',
  },
  {
    id: 'cpplus-bullet',
    brand: 'CP PLUS',
    type: 'IP Bullet Camera',
    name: 'CP PLUS 4MP IP Bullet Camera',
    model: 'CP-UNC-TA41L3C',
    image: '/images/cctv-cpplus-bullet.webp',
    alt: 'CP PLUS 4MP outdoor IP bullet security camera',
  },
  {
    id: 'cpplus-dvr',
    brand: 'CP PLUS',
    type: 'DVR',
    name: 'CP PLUS 4-Ch Hybrid DVR',
    model: 'CP-UVR-0401E1V',
    image: '/images/cctv-cpplus-dvr.webp',
    alt: 'CP PLUS 4-channel hybrid digital video recorder DVR',
  },
  {
    id: 'cpplus-nvr',
    brand: 'CP PLUS',
    type: 'NVR',
    name: 'CP PLUS 8-Ch 4K NVR',
    model: 'CP-UNR-4K2082',
    image: '/images/cctv-cpplus-nvr.webp',
    alt: 'CP PLUS 8-channel 4K network video recorder NVR',
  },
  {
    id: 'hikvision-dome',
    brand: 'Hikvision',
    type: 'IP Dome Camera',
    name: 'Hikvision AcuSense IP Dome',
    model: 'DS-2CD2123G2-IS',
    image: '/images/cctv-hikvision-dome.webp',
    alt: 'Hikvision AcuSense fixed dome IP security camera',
  },
  {
    id: 'hikvision-bullet',
    brand: 'Hikvision',
    type: 'Bullet Camera',
    name: 'Hikvision AcuSense Bullet Camera',
    model: 'DS-2CD2023G2-IU',
    image: '/images/cctv-hikvision-bullet.webp',
    alt: 'Hikvision AcuSense outdoor bullet security camera',
  },
  {
    id: 'hikvision-nvr',
    brand: 'Hikvision',
    type: 'NVR',
    name: 'Hikvision 8-Ch 4K NVR',
    model: 'DS-7608NI Series',
    image: '/images/cctv-hikvision-nvr.webp',
    alt: 'Hikvision 8-channel 4K network video recorder NVR',
  },
  {
    id: 'dahua-bullet',
    brand: 'Dahua',
    type: 'Bullet Camera',
    name: 'Dahua 5MP WizSense Bullet',
    model: 'IPC-HFW2541S-S',
    image: '/images/cctv-dahua-bullet.webp',
    alt: 'Dahua 5MP WizSense IR bullet network camera',
  },
  {
    id: 'dahua-nvr',
    brand: 'Dahua',
    type: 'NVR',
    name: 'Dahua 16-Ch 4K WizSense NVR',
    model: 'DHI-NVR5216-16P-EI',
    image: '/images/cctv-dahua-nvr.webp',
    alt: 'Dahua 16-channel 4K PoE network video recorder NVR',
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
    description:
      'Motherboard diagnostics, SSD/RAM speed upgrades, hinge/screen replacements, keyboard swaps, and OS optimization for Lenovo, Dell, HP, Acer, and HCL systems.',
    tag: '30+ Yrs Expertise',
  },
  {
    title: 'Epson, Canon & Toner Supply',
    description:
      'EcoTank and laser printer sales, genuine Epson/Canon ink bottles, HP 12A/88A/Samsung toners, printhead cleaning, and scheduled office maintenance.',
    tag: 'Epson · Canon · 12A/88A',
  },
  {
    title: 'CCTV Installation, Cabling & AMC',
    description:
      'End-to-end site survey, clean concealed cabling, DVR/NVR configuration, mobile app live viewing setup, and Annual Maintenance Contracts across Dharmapuri.',
    tag: 'CP PLUS · Hikvision · Dahua',
  },
  {
    title: 'Govt Offices, Schools & Biometrics',
    description:
      'GST-invoiced bulk supply for government departments, private schools, and SMEs with computers, printers, biometric devices, networking, and UPS.',
    tag: 'Institutional IT',
  },
] as const;

export const GAMING_TICKER_ITEMS = [
  'Cooler Master SMPS 950W',
  'Gaming RAM (DDR4 / DDR5 RGB)',
  'Gaming CPU (Intel Core & Ryzen)',
  'Gaming Mouse',
  'Mechanical Gaming Keyboards',
  'Cooler Master Liquid Coolers',
  'NVMe Gen4 Gaming SSD',
  'RTX Graphics Cards',
  'Tempered-Glass Gaming Cabinets',
  '144Hz / 165Hz Gaming Monitors',
  'Gaming Headsets & Cooling Pads',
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
          'Mark Make Computers is a wholesale IT showroom located in Bazaar, Dharmapuri (opposite SBI Town Branch), with over 30 years of experience offering computers, laptops, printers, printer supplies, biometric devices, and CCTV solutions from leading brands to government offices, educational institutions, businesses, and individual customers.',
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
          ...SITE_CONFIG.brands.networking,
        ].map((name) => ({
          '@type': 'Brand',
          name,
        })),
        knowsAbout: [
          'Wholesale Computers in Dharmapuri',
          'Lenovo, Dell, HP, Acer and HCL Laptops',
          'Epson EcoTank and Canon Printers',
          'HP 12A (Q2612A) and 88A (CC388A) Toner Cartridges',
          'Samsung MLT-D101S and D111S Toner Cartridges',
          'Epson and Canon Original CMYK Ink Bottles',
          'Computer Accessories, RAM, NVMe SSD and Chargers',
          'CP PLUS, Hikvision and Dahua CCTV Installation',
          'Biometric Attendance and Access Control Devices',
          'Networking Routers and PoE Switches',
          'Government Office and Private School IT Hardware Supply',
          'Chip-Level Laptop, Desktop and Printer Repair',
        ],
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
          name: product.brand.split('·')[0].trim(),
        },
        model: product.model,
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
