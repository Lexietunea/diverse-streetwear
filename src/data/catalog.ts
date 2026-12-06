export type SizeCode = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'S/M' | 'L/XL' | 'OS';
export type ProductCategory = 'Tops' | 'Outerwear' | 'Bottoms' | 'Bags' | 'Headwear';
export type CurrencyCode = 'NGN' | 'USD' | 'GBP';
export type DesignFinish = 'logo' | 'graphic' | 'plain';
export type GarmentPlacement =
  | 'hoodie'
  | 'tee'
  | 'trouser'
  | 'jacket'
  | 'tote'
  | 'crossbody'
  | 'headwarmer'
  | 'cap';

export type TintClass =
  | 'tint-none'
  | 'tint-ash'
  | 'tint-charcoal'
  | 'tint-obsidian'
  | 'tint-navy'
  | 'tint-olive'
  | 'tint-umber'
  | 'tint-oxblood'
  | 'tint-sand'
  | 'tint-mist'
  | 'tint-sage'
  | 'tint-stone';

export const FINISH_LABELS: Record<DesignFinish, string> = {
  logo: 'Logo',
  graphic: 'Graphic',
  plain: 'Plain',
};

export const FINISH_DESCRIPTIONS: Record<DesignFinish, string> = {
  logo: 'Embroidered diverse emblem & wordmark',
  graphic: 'Signature architectural front brand graphic',
  plain: 'Clean unbranded heavyweight blank (no logo)',
};

export interface Colorway {
  id: string;
  name: string;
  hex: string;
  borderHex?: string;
  /** True when the base garment fabric is light so branding renders in obsidian thread */
  isLightFabric?: boolean;
  /** Optional alternate studio photo (e.g. true light vs true dark base) */
  imageOverride?: string;
  /** Calibrated CSS tint class defined in src/index.css */
  tintClass?: TintClass;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  subtitle: string;
  category: ProductCategory;
  collection: string;
  priceNgn: number;
  finishPricesNgn: Partial<Record<DesignFinish, number>>;
  availableFinishes: DesignFinish[];
  defaultFinish: DesignFinish;
  placement: GarmentPlacement;
  gsm: number;
  fit: string;
  tag?: string;
  description: string;
  careNotes: string[];
  details: string[];
  specs: ProductSpec[];
  sizes: SizeCode[];
  stock: Partial<Record<SizeCode, number>>;
  colorways: Colorway[];
  image: string;
  editorialImage: string;
  editorialObjectPosition?: string;
  modelNote: string;
  featuredRank: number;
  pairWith: string[];
}

export interface DeliveryOption {
  id: string;
  name: string;
  region: string;
  eta: string;
  feeNgn: number;
  freeEligible: boolean;
}

export interface PromoCode {
  code: string;
  description: string;
  type: 'percent' | 'free-lagos-delivery';
  value: number;
}

export interface LookbookEntry {
  id: string;
  index: string;
  title: string;
  location: string;
  caption: string;
  image: string;
  objectPosition: string;
  aspectClass: string;
  featured: boolean;
  items: {
    productId: string;
    colorwayId: string;
    sizeWorn: SizeCode;
    finish: DesignFinish;
    hotspot: { x: number; y: number };
  }[];
}

export interface HeroSlide {
  id: string;
  number: string;
  eyebrow: string;
  headline: string[];
  copy: string;
  emphasisWord?: string;
  ctaLabel: string;
  ctaAction: 'shop' | 'lookbook' | 'pdp';
  targetSlug?: string;
  image: string;
  imagePosition: string;
  caption: string;
}

export const FREE_DELIVERY_THRESHOLD_NGN = 150000;

export const CURRENCIES: Record<
  CurrencyCode,
  { symbol: string; label: string; rateFromNgn: number; decimals: number }
> = {
  NGN: { symbol: '₦', label: 'NGN (₦)', rateFromNgn: 1, decimals: 0 },
  USD: { symbol: '$', label: 'USD ($)', rateFromNgn: 1 / 1550, decimals: 0 },
  GBP: { symbol: '£', label: 'GBP (£)', rateFromNgn: 1 / 1960, decimals: 0 },
};

export function formatMoney(amountNgn: number, currency: CurrencyCode = 'NGN'): string {
  const cfg = CURRENCIES[currency];
  const converted = Math.round(amountNgn * cfg.rateFromNgn);
  return `${cfg.symbol}${converted.toLocaleString('en-US')}`;
}

export function getUnitPriceNgn(product: Product, finish?: DesignFinish): number {
  const resolved =
    finish && product.availableFinishes.includes(finish) ? finish : product.defaultFinish;
  return product.finishPricesNgn[resolved] ?? product.priceNgn;
}

export const MEDIA = {
  heroCampaign: '/src/assets/images/hero_campaign_wide_1796596618085.jpg',
  hoodieObsidian: '/src/assets/images/product_hoodie_obsidian_1796596619404.jpg',
  hoodieBone: '/src/assets/images/product_hoodie_bone_1796598081835.jpg',
  teeBone: '/src/assets/images/product_tee_bone_1796596620270.jpg',
  cargoSlate: '/src/assets/images/product_cargo_slate_1796596622882.jpg',
  jacketCharcoal: '/src/assets/images/product_jacket_charcoal_1796596624486.jpg',
  toteObsidian: '/src/assets/images/product_tote_obsidian_1796598075760.jpg',
  crossbodySlate: '/src/assets/images/product_crossbody_slate_1796598076260.jpg',
  headwarmerObsidian: '/src/assets/images/product_headwarmer_obsidian_1796598079339.jpg',
  headwarmerBone: '/src/assets/images/product_headwarmer_bone_1796598079661.jpg',
  capObsidian: '/src/assets/images/product_cap_obsidian_1796598081229.jpg',
  lookbookStreet: '/src/assets/images/lookbook_editorial_street_1796596624155.jpg',
} as const;

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-01',
    number: '01',
    eyebrow: 'Drop 01 · Branded & Plain Essentials',
    headline: ['Different', 'by nature.'],
    copy: 'DIVERSE is more than clothing. Choose embroidered logo pieces, bold graphic editions, or clean unbranded blanks — in your colour and size.',
    emphasisWord: 'DIVERSE',
    ctaLabel: 'Shop new drop',
    ctaAction: 'shop',
    image: MEDIA.heroCampaign,
    imagePosition: 'object-[68%_22%] md:object-[64%_22%]',
    caption: 'Core 480 GSM Hoodie, 280 GSM Tee & Pleated Utility Trousers — Lagos Study',
  },
  {
    id: 'slide-02',
    number: '02',
    eyebrow: 'Heavyweight Fleece · 480 GSM',
    headline: ['Built with', 'real weight.'],
    copy: 'Available in signature embroidered logo, statement brand graphic, or pure plain loopback cotton across six curated colours.',
    ctaLabel: 'Customize the hoodie',
    ctaAction: 'pdp',
    targetSlug: 'core-boxy-hoodie',
    image: MEDIA.lookbookStreet,
    imagePosition: 'object-[55%_25%]',
    caption: 'Cropped Work Jacket, Heavy Canvas Tote & Ribbed Headwarmers',
  },
  {
    id: 'slide-03',
    number: '03',
    eyebrow: 'Bags & Headwear · Now In Stock',
    headline: ['Quiet marks,', 'sharp form.'],
    copy: 'Structured 18oz canvas totes, matte crossbody slings, 6-panel twill caps, and heavyweight ribbed knit headwarmers.',
    ctaLabel: 'View lookbook',
    ctaAction: 'lookbook',
    image: MEDIA.heroCampaign,
    imagePosition: 'object-[78%_18%] scale-[1.06]',
    caption: 'Campaign Study 03 — Neutral Palette Rotation',
  },
];

const HOODIE_COLORWAYS_DARK_FIRST: Colorway[] = [
  { id: 'obsidian', name: 'Obsidian', hex: '#141416', isLightFabric: false, imageOverride: MEDIA.hoodieObsidian, tintClass: 'tint-none' },
  { id: 'bone', name: 'Chalk Bone', hex: '#ECE8DF', borderHex: '#C9C4B8', isLightFabric: true, imageOverride: MEDIA.hoodieBone, tintClass: 'tint-none' },
  { id: 'washed-ash', name: 'Washed Ash', hex: '#4B4C50', isLightFabric: false, imageOverride: MEDIA.hoodieObsidian, tintClass: 'tint-ash' },
  { id: 'slate-navy', name: 'Slate Navy', hex: '#1F2B3A', isLightFabric: false, imageOverride: MEDIA.hoodieObsidian, tintClass: 'tint-navy' },
  { id: 'forest-olive', name: 'Forest Olive', hex: '#2F382B', isLightFabric: false, imageOverride: MEDIA.hoodieObsidian, tintClass: 'tint-olive' },
  { id: 'oxblood', name: 'Oxblood', hex: '#3D2227', isLightFabric: false, imageOverride: MEDIA.hoodieObsidian, tintClass: 'tint-oxblood' },
];

const HOODIE_COLORWAYS_LIGHT_FIRST: Colorway[] = [
  { id: 'bone', name: 'Chalk Bone', hex: '#ECE8DF', borderHex: '#C9C4B8', isLightFabric: true, imageOverride: MEDIA.hoodieBone, tintClass: 'tint-none' },
  { id: 'warm-sand', name: 'Warm Sand', hex: '#D8CEBC', borderHex: '#BEB39F', isLightFabric: true, imageOverride: MEDIA.hoodieBone, tintClass: 'tint-sand' },
  { id: 'sage-stone', name: 'Sage Stone', hex: '#CBD0C5', borderHex: '#B1B7AA', isLightFabric: true, imageOverride: MEDIA.hoodieBone, tintClass: 'tint-sage' },
  { id: 'cool-mist', name: 'Cool Mist', hex: '#CFD5DA', borderHex: '#B4BCC2', isLightFabric: true, imageOverride: MEDIA.hoodieBone, tintClass: 'tint-mist' },
  { id: 'obsidian', name: 'Obsidian', hex: '#141416', isLightFabric: false, imageOverride: MEDIA.hoodieObsidian, tintClass: 'tint-none' },
  { id: 'dark-umber', name: 'Dark Umber', hex: '#30251F', isLightFabric: false, imageOverride: MEDIA.hoodieObsidian, tintClass: 'tint-umber' },
];

const TEE_COLORWAYS: Colorway[] = [
  { id: 'bone', name: 'Chalk Bone', hex: '#EDEAE1', borderHex: '#CFCBC0', isLightFabric: true, tintClass: 'tint-none' },
  { id: 'warm-sand', name: 'Warm Sand', hex: '#D8CEBC', borderHex: '#BEB39F', isLightFabric: true, tintClass: 'tint-sand' },
  { id: 'sage-stone', name: 'Sage Stone', hex: '#CBD0C5', borderHex: '#B1B7AA', isLightFabric: true, tintClass: 'tint-sage' },
  { id: 'cool-mist', name: 'Cool Mist', hex: '#CFD5DA', borderHex: '#B4BCC2', isLightFabric: true, tintClass: 'tint-mist' },
  { id: 'stone-grey', name: 'Stone Grey', hex: '#B9B9B4', borderHex: '#9E9E98', isLightFabric: true, tintClass: 'tint-stone' },
];

const HEADWARMER_COLORWAYS_DARK_FIRST: Colorway[] = [
  { id: 'obsidian', name: 'Obsidian', hex: '#141416', isLightFabric: false, imageOverride: MEDIA.headwarmerObsidian, tintClass: 'tint-none' },
  { id: 'bone', name: 'Chalk Bone', hex: '#EAE5D8', borderHex: '#C7C1B2', isLightFabric: true, imageOverride: MEDIA.headwarmerBone, tintClass: 'tint-none' },
  { id: 'slate-navy', name: 'Slate Navy', hex: '#1F2B3A', isLightFabric: false, imageOverride: MEDIA.headwarmerObsidian, tintClass: 'tint-navy' },
  { id: 'forest-olive', name: 'Forest Olive', hex: '#2F382B', isLightFabric: false, imageOverride: MEDIA.headwarmerObsidian, tintClass: 'tint-olive' },
  { id: 'oxblood', name: 'Oxblood', hex: '#3D2227', isLightFabric: false, imageOverride: MEDIA.headwarmerObsidian, tintClass: 'tint-oxblood' },
  { id: 'warm-sand', name: 'Warm Sand', hex: '#D6CCB9', borderHex: '#B8AE9A', isLightFabric: true, imageOverride: MEDIA.headwarmerBone, tintClass: 'tint-sand' },
];

const HEADWARMER_COLORWAYS_LIGHT_FIRST: Colorway[] = [
  { id: 'bone', name: 'Chalk Bone', hex: '#EAE5D8', borderHex: '#C7C1B2', isLightFabric: true, imageOverride: MEDIA.headwarmerBone, tintClass: 'tint-none' },
  { id: 'warm-sand', name: 'Warm Sand', hex: '#D6CCB9', borderHex: '#B8AE9A', isLightFabric: true, imageOverride: MEDIA.headwarmerBone, tintClass: 'tint-sand' },
  { id: 'sage-stone', name: 'Sage Stone', hex: '#CBD0C5', borderHex: '#B1B7AA', isLightFabric: true, imageOverride: MEDIA.headwarmerBone, tintClass: 'tint-sage' },
  { id: 'obsidian', name: 'Obsidian', hex: '#141416', isLightFabric: false, imageOverride: MEDIA.headwarmerObsidian, tintClass: 'tint-none' },
  { id: 'washed-ash', name: 'Washed Ash', hex: '#4B4C50', isLightFabric: false, imageOverride: MEDIA.headwarmerObsidian, tintClass: 'tint-ash' },
  { id: 'dark-umber', name: 'Dark Umber', hex: '#30251F', isLightFabric: false, imageOverride: MEDIA.headwarmerObsidian, tintClass: 'tint-umber' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'div-hoodie-01',
    slug: 'core-boxy-hoodie',
    sku: 'DIV-E01-HD',
    name: 'Core Logo Hoodie',
    subtitle: 'Embroidered diverse mark · Double-lined hood',
    category: 'Tops',
    collection: 'The Essentials',
    priceNgn: 85000,
    finishPricesNgn: { logo: 85000, graphic: 92000, plain: 75000 },
    availableFinishes: ['logo', 'graphic', 'plain'],
    defaultFinish: 'logo',
    placement: 'hoodie',
    gsm: 480,
    fit: 'Boxy drop-shoulder',
    tag: 'Signature',
    description:
      'Cut from custom-milled 480 GSM unbrushed loopback cotton that holds its boxy structure without slouching. Finished with high-density satin-stitch diverse embroidery at center chest — or switch between the statement Graphic print and a completely Plain blank.',
    careNotes: [
      'Machine wash cold (30°C) inside out with similar tones',
      'Use mild detergent; do not bleach or dry clean',
      'Reshape and dry flat to preserve boxy length',
      'Steam on medium heat; avoid ironing directly over embroidery',
    ],
    details: [
      '100% ring-spun combed organic cotton (480 GSM)',
      'Zero-drawstring crossover double-layered hood',
      'Available in Logo Embroidered, Brand Graphic, or Plain blank',
      'Pre-shrunk with enzyme soft-wash finish (< 1.5% variance)',
      'Flatlock reinforced shoulder and armhole seams',
    ],
    specs: [
      { label: 'Fabric Weight', value: '480 GSM Loopback' },
      { label: 'Composition', value: '100% Combed Cotton' },
      { label: 'Silhouette', value: 'Cropped Boxy Fit' },
      { label: 'Branding', value: 'Logo / Graphic / Plain' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    stock: { XS: 4, S: 9, M: 14, L: 6, XL: 6, XXL: 3 },
    colorways: HOODIE_COLORWAYS_DARK_FIRST,
    image: MEDIA.hoodieObsidian,
    editorialImage: MEDIA.heroCampaign,
    editorialObjectPosition: 'object-[54%_24%]',
    modelNote: 'Model is 186 cm (6\'1") wearing size L for a relaxed boxy drape.',
    featuredRank: 1,
    pairWith: ['div-cargo-03', 'div-headwarmer-09', 'div-tote-05'],
  },
  {
    id: 'div-hoodie-plain',
    slug: 'plain-heavyweight-hoodie',
    sku: 'DIV-B01-HD',
    name: 'Plain Boxy Hoodie',
    subtitle: 'Unbranded blank · 480 GSM loopback',
    category: 'Tops',
    collection: 'Plain Blanks',
    priceNgn: 75000,
    finishPricesNgn: { plain: 75000, logo: 85000, graphic: 92000 },
    availableFinishes: ['plain', 'logo', 'graphic'],
    defaultFinish: 'plain',
    placement: 'hoodie',
    gsm: 480,
    fit: 'Boxy drop-shoulder',
    tag: 'Plain blank',
    description:
      'Pure architectural fleece with zero external branding. Identical 480 GSM custom loopback fabric, double-lined drawstring-free hood, and wide 2×2 ribbing as our flagship hoodie — made for minimalists who prefer clean unbranded layers.',
    careNotes: [
      'Machine wash cold (30°C) with similar tones',
      'Dry flat on a clean surface to preserve hem elasticity',
      'Medium steam to refresh cotton pile',
    ],
    details: [
      'Zero external logos or tags (removable interior care satin)',
      '100% combed heavyweight loopback cotton (480 GSM)',
      'Structured drop shoulders and double-layered hood',
      'Option to add subtle diverse Logo or Graphic finish on demand',
    ],
    specs: [
      { label: 'Fabric Weight', value: '480 GSM Loopback' },
      { label: 'Composition', value: '100% Combed Cotton' },
      { label: 'Silhouette', value: 'Cropped Boxy Fit' },
      { label: 'Finish', value: 'Plain (No Logo)' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    stock: { XS: 8, S: 14, M: 18, L: 12, XL: 9, XXL: 5 },
    colorways: HOODIE_COLORWAYS_LIGHT_FIRST,
    image: MEDIA.hoodieBone,
    editorialImage: MEDIA.heroCampaign,
    editorialObjectPosition: 'object-[54%_24%]',
    modelNote: 'Unisex boxy pattern. Size down once for a closer shoulder fit.',
    featuredRank: 2,
    pairWith: ['div-headwarmer-plain', 'div-cargo-03', 'div-tee-plain'],
  },
  {
    id: 'div-hoodie-graphic',
    slug: 'statement-graphic-hoodie',
    sku: 'DIV-G01-HD',
    name: 'Nature Graphic Hoodie',
    subtitle: 'Puff-print brand emblem · Different by nature',
    category: 'Tops',
    collection: 'The Essentials',
    priceNgn: 92000,
    finishPricesNgn: { graphic: 92000, logo: 85000, plain: 75000 },
    availableFinishes: ['graphic', 'logo', 'plain'],
    defaultFinish: 'graphic',
    placement: 'hoodie',
    gsm: 480,
    fit: 'Boxy drop-shoulder',
    tag: 'Limited print',
    description:
      'Our architectural Drop 01 statement piece. Features the enlarged diverse emblem framed with clean hairline typography and water-based raised matte puff-print ink across the chest. Switch to obsidian or bone to invert the print contrast.',
    careNotes: [
      'Wash cold inside out on gentle cycle to protect matte puff ink',
      'Never iron directly over front graphic artwork',
      'Air dry flat in shade',
    ],
    details: [
      'Raised water-based matte puff-print brand artwork',
      '480 GSM heavyweight combed loopback cotton',
      'Double-lined structured hood without drawstrings',
      'Also customizable to minimal Logo or Plain blank',
    ],
    specs: [
      { label: 'Fabric Weight', value: '480 GSM Loopback' },
      { label: 'Print Spec', value: 'Matte Puff Screenprint' },
      { label: 'Silhouette', value: 'Boxy Drop-Shoulder' },
      { label: 'Edition', value: 'Drop 01 Branded' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    stock: { XS: 3, S: 6, M: 10, L: 5, XL: 4, XXL: 0 },
    colorways: [
      HOODIE_COLORWAYS_LIGHT_FIRST[0],
      HOODIE_COLORWAYS_DARK_FIRST[0],
      HOODIE_COLORWAYS_DARK_FIRST[2],
      HOODIE_COLORWAYS_DARK_FIRST[3],
      HOODIE_COLORWAYS_LIGHT_FIRST[1],
      HOODIE_COLORWAYS_DARK_FIRST[4],
    ],
    image: MEDIA.hoodieBone,
    editorialImage: MEDIA.heroCampaign,
    editorialObjectPosition: 'object-[54%_24%]',
    modelNote: 'Model is 186 cm (6\'1") wearing size L.',
    featuredRank: 3,
    pairWith: ['div-cargo-03', 'div-crossbody-08', 'div-cap-06'],
  },
  {
    id: 'div-tee-02',
    slug: 'heavy-core-tee',
    sku: 'DIV-E01-TS',
    name: 'Signature Brand Tee',
    subtitle: 'Mock-rib collar · Embroidered diverse crest',
    category: 'Tops',
    collection: 'The Essentials',
    priceNgn: 42000,
    finishPricesNgn: { logo: 42000, graphic: 46000, plain: 35000 },
    availableFinishes: ['logo', 'graphic', 'plain'],
    defaultFinish: 'logo',
    placement: 'tee',
    gsm: 280,
    fit: 'Relaxed oversized',
    tag: 'Signature',
    description:
      'Knitted at 280 GSM with a crisp dry hand-feel that resists clinging in warm climates. Finished with our centered diverse mark and tight 3 cm mock-rib collar — toggle effortlessly between Logo, full Graphic design, or Plain.',
    careNotes: [
      'Wash cold on gentle cycle with similar light tones',
      'Hang dry in shade or dry flat',
      'Warm iron on reverse side if crisp press is desired',
    ],
    details: [
      '100% long-staple dry-hand cotton jersey (280 GSM)',
      'Thick 3 cm double-stitched high mock-rib crewneck',
      'High-density embroidered diverse emblem on chest',
      'Dropped shoulder with elbow-grazing half sleeve',
    ],
    specs: [
      { label: 'Fabric Weight', value: '280 GSM Jersey' },
      { label: 'Composition', value: '100% Carded Cotton' },
      { label: 'Collar', value: '3.0 cm Mock-Rib' },
      { label: 'Branding', value: 'Logo / Graphic / Plain' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    stock: { XS: 7, S: 16, M: 19, L: 11, XL: 6, XXL: 4 },
    colorways: TEE_COLORWAYS,
    image: MEDIA.teeBone,
    editorialImage: MEDIA.heroCampaign,
    editorialObjectPosition: 'object-[68%_28%]',
    modelNote: 'Model is 174 cm (5\'8") wearing size M for a structured boxy fit.',
    featuredRank: 4,
    pairWith: ['div-cargo-03', 'div-jacket-04', 'div-tote-05'],
  },
  {
    id: 'div-tee-plain',
    slug: 'plain-core-tee',
    sku: 'DIV-B01-TS',
    name: 'Plain Heavyweight Tee',
    subtitle: 'Unbranded blank · 3 cm mock-rib collar',
    category: 'Tops',
    collection: 'Plain Blanks',
    priceNgn: 35000,
    finishPricesNgn: { plain: 35000, logo: 42000, graphic: 46000 },
    availableFinishes: ['plain', 'logo', 'graphic'],
    defaultFinish: 'plain',
    placement: 'tee',
    gsm: 280,
    fit: 'Relaxed oversized',
    tag: 'Plain blank',
    description:
      'Our clean unbranded 280 GSM rotation tee built for daily layering under jackets or solo wear. Zero external branding, crisp elevated mock-rib neck, and structured half-length sleeves in five muted neutral dyes.',
    careNotes: [
      'Wash cold with like colours',
      'Hang dry in shade; reshape neckline while damp',
    ],
    details: [
      'Completely blank unbranded front and back',
      '280 GSM breathable dry-hand combed jersey',
      '3 cm mock-rib collar engineered against stretching',
      'Available in five muted mineral garment dyes',
    ],
    specs: [
      { label: 'Fabric Weight', value: '280 GSM Jersey' },
      { label: 'Composition', value: '100% Carded Cotton' },
      { label: 'Collar', value: '3.0 cm Mock-Rib' },
      { label: 'Finish', value: 'Plain (No Logo)' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    stock: { XS: 10, S: 22, M: 25, L: 18, XL: 12, XXL: 7 },
    colorways: [
      TEE_COLORWAYS[1],
      TEE_COLORWAYS[0],
      TEE_COLORWAYS[2],
      TEE_COLORWAYS[3],
      TEE_COLORWAYS[4],
    ],
    image: MEDIA.teeBone,
    editorialImage: MEDIA.heroCampaign,
    editorialObjectPosition: 'object-[68%_28%]',
    modelNote: 'Cut for a boxy oversized drape. Take your usual size.',
    featuredRank: 5,
    pairWith: ['div-jacket-04', 'div-cargo-03', 'div-headwarmer-plain'],
  },
  {
    id: 'div-cargo-03',
    slug: 'wide-leg-utility-trouser',
    sku: 'DIV-E01-TR',
    name: 'Pleated Utility Trouser',
    subtitle: 'Double front pleat · Thigh logo or plain',
    category: 'Bottoms',
    collection: 'The Essentials',
    priceNgn: 78000,
    finishPricesNgn: { logo: 78000, plain: 72000 },
    availableFinishes: ['logo', 'plain'],
    defaultFinish: 'logo',
    placement: 'trouser',
    gsm: 360,
    fit: 'Relaxed wide-leg',
    tag: 'Restocked',
    description:
      'Tailored double-pleat structure meets rugged streetwear weight. Cut from 360 GSM brushed cotton twill with a subtle tonal diverse emblem embroidered below the left pocket — or choose the completely Plain edition for office-to-street versatility.',
    careNotes: [
      'Machine wash cold, fasten zip and button beforehand',
      'Line dry naturally; do not tumble dry',
      'Press along pleat crease on low steam if preferred',
    ],
    details: [
      '360 GSM dense brushed cotton-twill weave',
      'Available with embroidered left-thigh emblem or Plain finish',
      'Concealed YKK matte-black metal zip fly + inner drawcord',
      'Deep angled slant pockets + twin welt rear pockets',
    ],
    specs: [
      { label: 'Fabric Weight', value: '360 GSM Twill' },
      { label: 'Composition', value: '98% Cotton · 2% Elastane' },
      { label: 'Leg Opening', value: '26.5 cm (Size L)' },
      { label: 'Branding', value: 'Logo / Plain' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: { S: 6, M: 10, L: 7, XL: 5, XXL: 3 },
    colorways: [
      { id: 'slate', name: 'Charcoal Slate', hex: '#3D3F42', isLightFabric: false, tintClass: 'tint-none' },
      { id: 'obsidian', name: 'Pitch Black', hex: '#161618', isLightFabric: false, tintClass: 'tint-obsidian' },
      { id: 'olive', name: 'Washed Olive', hex: '#3D4438', isLightFabric: false, tintClass: 'tint-olive' },
      { id: 'navy', name: 'Deep Navy', hex: '#233041', isLightFabric: false, tintClass: 'tint-navy' },
      { id: 'umber', name: 'Dark Umber', hex: '#382D26', isLightFabric: false, tintClass: 'tint-umber' },
    ],
    image: MEDIA.cargoSlate,
    editorialImage: MEDIA.lookbookStreet,
    editorialObjectPosition: 'object-[54%_72%]',
    modelNote: 'Model is 184 cm (6\'0") with 32" waist wearing size M.',
    featuredRank: 6,
    pairWith: ['div-jacket-04', 'div-hoodie-01', 'div-tee-02'],
  },
  {
    id: 'div-jacket-04',
    slug: 'cropped-canvas-work-jacket',
    sku: 'DIV-E01-JK',
    name: 'Cropped Canvas Work Jacket',
    subtitle: 'Enzyme washed · Woven chest mark',
    category: 'Outerwear',
    collection: 'The Essentials',
    priceNgn: 125000,
    finishPricesNgn: { logo: 125000, graphic: 132000, plain: 118000 },
    availableFinishes: ['logo', 'graphic', 'plain'],
    defaultFinish: 'logo',
    placement: 'jacket',
    gsm: 440,
    fit: 'Boxy cropped',
    tag: 'Low stock',
    description:
      'Individually garment-dyed and enzyme-washed for subtle highs and lows along every felled seam. Sits squarely at the hip with a concealed two-way zip placket, structured spread collar, and your choice of tonal woven left-chest logo, dual Graphic edition, or clean Plain canvas.',
    careNotes: [
      'Spot clean lightly between wears to preserve wash patina',
      'Cold gentle wash separately; color develops naturally over time',
      'Hang dry on wide wooden hanger',
    ],
    details: [
      '440 GSM heavy duck cotton canvas exterior',
      '100% breathable brushed cotton poplin body lining',
      'Concealed storm placket with two-way gunmetal YKK zipper',
      'Two deep angled welt pockets + interior passport pocket',
    ],
    specs: [
      { label: 'Shell Weight', value: '440 GSM Duck Canvas' },
      { label: 'Lining', value: 'Cotton Poplin' },
      { label: 'Closure', value: 'Two-Way YKK Zip' },
      { label: 'Branding', value: 'Logo / Graphic / Plain' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    stock: { S: 3, M: 4, L: 2, XL: 2, XXL: 0 },
    colorways: [
      { id: 'washed-charcoal', name: 'Washed Charcoal', hex: '#3A3B3D', isLightFabric: false, tintClass: 'tint-none' },
      { id: 'pitch-black', name: 'Pitch Black', hex: '#161618', isLightFabric: false, tintClass: 'tint-obsidian' },
      { id: 'iron-ash', name: 'Iron Ash', hex: '#5D5F62', isLightFabric: false, tintClass: 'tint-ash' },
      { id: 'earth-slate', name: 'Weathered Umber', hex: '#433830', isLightFabric: false, tintClass: 'tint-umber' },
      { id: 'field-olive', name: 'Field Olive', hex: '#3A4235', isLightFabric: false, tintClass: 'tint-olive' },
      { id: 'slate-navy', name: 'Midnight Navy', hex: '#222F3F', isLightFabric: false, tintClass: 'tint-navy' },
    ],
    image: MEDIA.jacketCharcoal,
    editorialImage: MEDIA.lookbookStreet,
    editorialObjectPosition: 'object-[52%_32%]',
    modelNote: 'Model is 184 cm (6\'0") wearing size L over the Heavyweight Core Tee.',
    featuredRank: 7,
    pairWith: ['div-cargo-03', 'div-tote-05', 'div-headwarmer-09'],
  },
  {
    id: 'div-tote-05',
    slug: 'monolith-canvas-tote',
    sku: 'DIV-E01-TB',
    name: 'Monolith 18oz Canvas Tote',
    subtitle: 'Heavyweight duck canvas · Fits 16" laptop',
    category: 'Bags',
    collection: 'Studio Carry',
    priceNgn: 38000,
    finishPricesNgn: { logo: 38000, graphic: 42000, plain: 32000 },
    availableFinishes: ['logo', 'graphic', 'plain'],
    defaultFinish: 'logo',
    placement: 'tote',
    gsm: 510,
    fit: 'Structured carry',
    tag: 'New photo',
    description:
      'Architectural daily carry crafted from 18oz (510 GSM) cotton duck canvas with full-length box-stitched woven shoulder straps. Stands upright on its reinforced base with an internal padded 16-inch laptop sleeve — available in Logo, Graphic print, or Plain canvas.',
    careNotes: [
      'Spot clean with cool water and soft bristle brush',
      'Do not machine wash or tumble dry',
    ],
    details: [
      '18oz (510 GSM) structured heavy cotton duck canvas',
      'Centered diverse mark between twin vertical webbing straps',
      'Internal suspended 16" laptop pocket + matte key clasp',
      'Two sizes: Standard (M · 18L) and Weekender (L · 26L)',
    ],
    specs: [
      { label: 'Canvas Weight', value: '510 GSM (18 oz)' },
      { label: 'Capacity', value: '18L (M) / 26L (L)' },
      { label: 'Laptop Sleeve', value: 'Up to 16 inch' },
      { label: 'Branding', value: 'Logo / Graphic / Plain' },
    ],
    sizes: ['M', 'L'],
    stock: { M: 14, L: 9 },
    colorways: [
      { id: 'obsidian', name: 'Obsidian', hex: '#141416', isLightFabric: false, tintClass: 'tint-none' },
      { id: 'washed-ash', name: 'Washed Ash', hex: '#4B4C50', isLightFabric: false, tintClass: 'tint-ash' },
      { id: 'olive-drab', name: 'Field Olive', hex: '#353D30', isLightFabric: false, tintClass: 'tint-olive' },
      { id: 'slate-navy', name: 'Slate Navy', hex: '#1F2B3A', isLightFabric: false, tintClass: 'tint-navy' },
      { id: 'dark-umber', name: 'Espresso', hex: '#30241E', isLightFabric: false, tintClass: 'tint-umber' },
    ],
    image: MEDIA.toteObsidian,
    editorialImage: MEDIA.lookbookStreet,
    editorialObjectPosition: 'object-[46%_48%]',
    modelNote: 'Choose M (38×34 cm) for daily studio carry or L (46×40 cm) for travel.',
    featuredRank: 8,
    pairWith: ['div-crossbody-08', 'div-jacket-04', 'div-tee-02'],
  },
  {
    id: 'div-crossbody-08',
    slug: 'transit-crossbody-bag',
    sku: 'DIV-E01-CB',
    name: 'Transit Crossbody Bag',
    subtitle: 'Weather-resistant flap · Concealed zip pocket',
    category: 'Bags',
    collection: 'Studio Carry',
    priceNgn: 52000,
    finishPricesNgn: { logo: 52000, plain: 46000 },
    availableFinishes: ['logo', 'plain'],
    defaultFinish: 'logo',
    placement: 'crossbody',
    gsm: 420,
    fit: 'Adjustable sling',
    tag: 'New arrival',
    description:
      'Compact architectural messenger bag pairing a matte water-repellent rubberized storm flap with dense 420 GSM ballistic cotton canvas. Holds an 11-inch tablet, camera, wallet, and phone effortlessly with an adjustable wide herringbone strap.',
    careNotes: [
      'Wipe matte storm flap gently with a damp microfiber cloth',
      'Keep away from harsh solvents and heat sources',
    ],
    details: [
      'Matte water-resistant top flap with hidden magnetic snap',
      'Quick-access front YKK zip pocket under the flap',
      'Stitched diverse woven label patch (or clean Plain flap)',
      'Adjustable 3.8 cm webbing crossbody strap (72–136 cm)',
    ],
    specs: [
      { label: 'Body Material', value: '420 GSM Canvas & PU' },
      { label: 'Capacity', value: '6.5 Liters' },
      { label: 'Dimensions', value: '27 × 20 × 9 cm' },
      { label: 'Branding', value: 'Logo Patch / Plain' },
    ],
    sizes: ['OS'],
    stock: { OS: 11 },
    colorways: [
      { id: 'obsidian', name: 'Matte Black', hex: '#171719', isLightFabric: false, tintClass: 'tint-none' },
      { id: 'charcoal', name: 'Charcoal Slate', hex: '#3D3F42', isLightFabric: false, tintClass: 'tint-charcoal' },
      { id: 'olive', name: 'Dark Olive', hex: '#333A2E', isLightFabric: false, tintClass: 'tint-olive' },
      { id: 'navy', name: 'Midnight Navy', hex: '#1F2B3A', isLightFabric: false, tintClass: 'tint-navy' },
      { id: 'umber', name: 'Dark Umber', hex: '#2F241F', isLightFabric: false, tintClass: 'tint-umber' },
    ],
    image: MEDIA.crossbodySlate,
    editorialImage: MEDIA.lookbookStreet,
    editorialObjectPosition: 'object-[48%_45%]',
    modelNote: 'One size with quick-release adjustable strap.',
    featuredRank: 9,
    pairWith: ['div-hoodie-01', 'div-cargo-03', 'div-headwarmer-09'],
  },
  {
    id: 'div-headwarmer-09',
    slug: 'core-ribbed-headwarmer',
    sku: 'DIV-E01-HW',
    name: 'Core Ribbed Headwarmer',
    subtitle: 'Woven diverse cuff patch · Heavy knit beanie',
    category: 'Headwear',
    collection: 'Headwarmers',
    priceNgn: 22000,
    finishPricesNgn: { logo: 22000, plain: 18000 },
    availableFinishes: ['logo', 'plain'],
    defaultFinish: 'logo',
    placement: 'headwarmer',
    gsm: 380,
    fit: 'Cuffed stretch knit',
    tag: 'New arrival',
    description:
      'Chunky 2×2 ribbed knit headwarmer (beanie) spun from breathable combed cotton-blend yarn so it feels plush without itching. Features a thick turn-up cuff stitched with the woven diverse emblem patch — or flip to Plain anytime.',
    careNotes: [
      'Hand wash cold with mild soap and gently squeeze out water',
      'Dry flat to maintain ribbed recovery and cuff fold',
    ],
    details: [
      'Heavy gauge 2×2 ribbed combed cotton-blend knit (zero itch)',
      'Deep adjustable turn-up cuff for fisherman or full-ear wear',
      'Signature stitched diverse emblem patch centered on cuff',
      'Available in six colours across S/M and L/XL stretch fits',
    ],
    specs: [
      { label: 'Knit Weight', value: '380 GSM Rib Knit' },
      { label: 'Composition', value: '85% Cotton · 15% Wool' },
      { label: 'Cuff Height', value: '7.5 cm Adjustable' },
      { label: 'Branding', value: 'Woven Patch / Plain' },
    ],
    sizes: ['S/M', 'L/XL'],
    stock: { 'S/M': 16, 'L/XL': 14 },
    colorways: HEADWARMER_COLORWAYS_DARK_FIRST,
    image: MEDIA.headwarmerObsidian,
    editorialImage: MEDIA.heroCampaign,
    editorialObjectPosition: 'object-[54%_18%]',
    modelNote: 'S/M fits 54–57 cm · L/XL fits 58–62 cm (generous stretch for locs/braids).',
    featuredRank: 10,
    pairWith: ['div-hoodie-01', 'div-jacket-04', 'div-crossbody-08'],
  },
  {
    id: 'div-headwarmer-plain',
    slug: 'plain-ribbed-headwarmer',
    sku: 'DIV-B01-HW',
    name: 'Plain Ribbed Headwarmer',
    subtitle: 'Unbranded knit beanie · Soft turn-up cuff',
    category: 'Headwear',
    collection: 'Plain Blanks',
    priceNgn: 18000,
    finishPricesNgn: { plain: 18000, logo: 22000 },
    availableFinishes: ['plain', 'logo'],
    defaultFinish: 'plain',
    placement: 'headwarmer',
    gsm: 380,
    fit: 'Cuffed stretch knit',
    tag: 'Plain blank',
    description:
      'Minimalist unbranded ribbed headwarmer in our signature soft matte cotton knit. No exterior label or patch — just clean vertical ribbing and warm-to-cool weather comfort. Pick Chalk Bone, Warm Sand, Sage, or deep dark tones.',
    careNotes: [
      'Hand wash cold separately and reshape while damp',
      'Lay flat to dry away from direct heat',
    ],
    details: [
      'Clean unbranded cuff with zero external patches',
      'Dense 2×2 ribbed knit holds shape after daily wear',
      'Soft breathable cotton blend suited for all-day comfort',
      'Roomy L/XL option works comfortably over braids and locs',
    ],
    specs: [
      { label: 'Knit Weight', value: '380 GSM Rib Knit' },
      { label: 'Composition', value: '85% Cotton · 15% Wool' },
      { label: 'Profile', value: 'Mid Fisherman Cuff' },
      { label: 'Finish', value: 'Plain (No Logo)' },
    ],
    sizes: ['S/M', 'L/XL'],
    stock: { 'S/M': 20, 'L/XL': 18 },
    colorways: HEADWARMER_COLORWAYS_LIGHT_FIRST,
    image: MEDIA.headwarmerBone,
    editorialImage: MEDIA.lookbookStreet,
    editorialObjectPosition: 'object-[52%_20%]',
    modelNote: 'S/M fits 54–57 cm · L/XL fits 58–62 cm.',
    featuredRank: 11,
    pairWith: ['div-hoodie-plain', 'div-tee-plain', 'div-tote-05'],
  },
  {
    id: 'div-cap-06',
    slug: 'edition-01-twill-cap',
    sku: 'DIV-E01-CP',
    name: 'Edition 01 — 6-Panel Cap',
    subtitle: 'Brushed cotton twill · 3D logo or plain',
    category: 'Headwear',
    collection: 'Headwear',
    priceNgn: 28000,
    finishPricesNgn: { logo: 28000, plain: 24000 },
    availableFinishes: ['logo', 'plain'],
    defaultFinish: 'logo',
    placement: 'cap',
    gsm: 320,
    fit: 'Unstructured low-crown',
    description:
      'Relaxed six-panel silhouette in garment-washed brushed cotton twill with a pre-curved brim and raised satin-stitch diverse embroidery across the front crown. Toggle to Plain for a clean low-key everyday cap.',
    careNotes: [
      'Hand wipe sweatband with damp microfiber cloth',
      'Air dry upright away from direct heat',
    ],
    details: [
      '320 GSM brushed Japanese-style cotton twill',
      '3D satin-stitch embroidered diverse mark (or Plain crown)',
      'Adjustable self-fabric strap with matte gunmetal clasp',
      '6 stitched ventilation eyelets + cotton herringbone taping',
    ],
    specs: [
      { label: 'Fabric Weight', value: '320 GSM Twill' },
      { label: 'Crown Height', value: '11.5 cm (Low)' },
      { label: 'Hardware', value: 'Matte Gunmetal Clasp' },
      { label: 'Branding', value: 'Embroidered / Plain' },
    ],
    sizes: ['S/M', 'L/XL'],
    stock: { 'S/M': 14, 'L/XL': 12 },
    colorways: [
      { id: 'obsidian', name: 'Obsidian', hex: '#141416', isLightFabric: false, tintClass: 'tint-none' },
      { id: 'washed-ash', name: 'Washed Ash', hex: '#4B4C50', isLightFabric: false, tintClass: 'tint-ash' },
      { id: 'slate-navy', name: 'Slate Navy', hex: '#1F2B3A', isLightFabric: false, tintClass: 'tint-navy' },
      { id: 'forest-olive', name: 'Forest Olive', hex: '#2F382B', isLightFabric: false, tintClass: 'tint-olive' },
      { id: 'oxblood', name: 'Oxblood', hex: '#3D2227', isLightFabric: false, tintClass: 'tint-oxblood' },
      { id: 'dark-umber', name: 'Dark Umber', hex: '#30251F', isLightFabric: false, tintClass: 'tint-umber' },
    ],
    image: MEDIA.capObsidian,
    editorialImage: MEDIA.heroCampaign,
    editorialObjectPosition: 'object-[56%_22%]',
    modelNote: 'Adjustable rear strap. S/M (54–57 cm) · L/XL (58–62 cm).',
    featuredRank: 12,
    pairWith: ['div-hoodie-01', 'div-tee-02', 'div-tote-05'],
  },
];

export const DELIVERY_OPTIONS: DeliveryOption[] = [
  {
    id: 'lagos-island',
    name: 'Lagos Island / Lekki / VI',
    region: 'Same-day or next-day courier',
    eta: '1–2 business days',
    feeNgn: 4500,
    freeEligible: true,
  },
  {
    id: 'lagos-mainland',
    name: 'Lagos Mainland',
    region: 'Dedicated rider dispatch',
    eta: '1–2 business days',
    feeNgn: 3500,
    freeEligible: true,
  },
  {
    id: 'abuja-ph',
    name: 'Abuja & Port Harcourt Express',
    region: 'Air express door delivery',
    eta: '2–3 business days',
    feeNgn: 8500,
    freeEligible: true,
  },
  {
    id: 'nationwide',
    name: 'Nationwide Door Delivery',
    region: 'All other Nigerian states',
    eta: '3–5 business days',
    feeNgn: 10000,
    freeEligible: true,
  },
  {
    id: 'intl-dhl',
    name: 'International DHL Express',
    region: 'UK, US, EU, Canada & Ghana',
    eta: '4–7 business days',
    feeNgn: 45000,
    freeEligible: false,
  },
  {
    id: 'studio-pickup',
    name: 'Victoria Island Studio Pickup',
    region: 'Akin Adesola, Victoria Island, Lagos',
    eta: 'Ready within 4 hours',
    feeNgn: 0,
    freeEligible: true,
  },
];

export const PROMO_CODES: PromoCode[] = [
  {
    code: 'FIRST10',
    description: '10% off your first Essentials order',
    type: 'percent',
    value: 10,
  },
  {
    code: 'DROP01',
    description: 'Complimentary Lagos courier delivery',
    type: 'free-lagos-delivery',
    value: 0,
  },
];

export const LOOKBOOK_ENTRIES: LookbookEntry[] = [
  {
    id: 'look-01',
    index: '01',
    title: 'Brutalist Duo — Monolith Study',
    location: 'Victoria Island, Lagos',
    caption:
      'Core Logo 480 GSM Obsidian Hoodie paired alongside the 280 GSM Chalk Bone Core Tee and double-pleated Charcoal Slate trousers.',
    image: MEDIA.heroCampaign,
    objectPosition: 'object-[62%_22%]',
    aspectClass: 'aspect-[16/10] lg:aspect-auto lg:h-full',
    featured: true,
    items: [
      { productId: 'div-hoodie-01', colorwayId: 'obsidian', sizeWorn: 'L', finish: 'logo', hotspot: { x: 52, y: 38 } },
      { productId: 'div-tee-02', colorwayId: 'bone', sizeWorn: 'M', finish: 'logo', hotspot: { x: 66, y: 42 } },
      { productId: 'div-cargo-03', colorwayId: 'slate', sizeWorn: 'M', finish: 'plain', hotspot: { x: 54, y: 69 } },
    ],
  },
  {
    id: 'look-02',
    index: '02',
    title: 'Afternoon Transit — Courtyard',
    location: 'Ikoyi, Lagos',
    caption:
      'Enzyme-washed Cropped Canvas Work Jacket layered cleanly with the Monolith 18oz Canvas Tote and wide-leg utility trousers.',
    image: MEDIA.lookbookStreet,
    objectPosition: 'object-[50%_20%]',
    aspectClass: 'aspect-[3/4]',
    featured: false,
    items: [
      { productId: 'div-jacket-04', colorwayId: 'washed-charcoal', sizeWorn: 'L', finish: 'logo', hotspot: { x: 58, y: 46 } },
      { productId: 'div-tote-05', colorwayId: 'obsidian', sizeWorn: 'M', finish: 'logo', hotspot: { x: 44, y: 54 } },
      { productId: 'div-cargo-03', colorwayId: 'slate', sizeWorn: 'M', finish: 'logo', hotspot: { x: 54, y: 74 } },
    ],
  },
  {
    id: 'look-03',
    index: '03',
    title: 'Studio Carry — Everyday Bags',
    location: 'Archive 03',
    caption:
      'Heavy 18oz duck canvas totes and weather-resistant crossbody slings crafted for studio commutes — available branded or plain.',
    image: MEDIA.toteObsidian,
    objectPosition: 'object-center',
    aspectClass: 'aspect-[3/4]',
    featured: false,
    items: [
      { productId: 'div-tote-05', colorwayId: 'obsidian', sizeWorn: 'M', finish: 'logo', hotspot: { x: 50, y: 58 } },
      { productId: 'div-crossbody-08', colorwayId: 'obsidian', sizeWorn: 'OS', finish: 'logo', hotspot: { x: 50, y: 80 } },
    ],
  },
  {
    id: 'look-04',
    index: '04',
    title: 'Headwarmers — Heavy Rib Knit',
    location: 'Archive 04',
    caption:
      'Soft zero-itch 380 GSM ribbed knit headwarmers in both woven-patch Logo editions and unbranded Plain neutrals.',
    image: MEDIA.headwarmerObsidian,
    objectPosition: 'object-center',
    aspectClass: 'aspect-[3/4]',
    featured: false,
    items: [
      { productId: 'div-headwarmer-09', colorwayId: 'obsidian', sizeWorn: 'L/XL', finish: 'logo', hotspot: { x: 50, y: 62 } },
      { productId: 'div-headwarmer-plain', colorwayId: 'bone', sizeWorn: 'S/M', finish: 'plain', hotspot: { x: 50, y: 36 } },
    ],
  },
];

export interface SizeChartRow {
  size: SizeCode;
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  sleeveCm: number;
}

export const TOPS_SIZE_CHART: SizeChartRow[] = [
  { size: 'XS', chestCm: 56, lengthCm: 64, shoulderCm: 53, sleeveCm: 58 },
  { size: 'S', chestCm: 59, lengthCm: 66, shoulderCm: 55, sleeveCm: 60 },
  { size: 'M', chestCm: 62, lengthCm: 69, shoulderCm: 57, sleeveCm: 62 },
  { size: 'L', chestCm: 65, lengthCm: 71, shoulderCm: 59, sleeveCm: 63.5 },
  { size: 'XL', chestCm: 68, lengthCm: 74, shoulderCm: 61, sleeveCm: 65 },
  { size: 'XXL', chestCm: 71, lengthCm: 76, shoulderCm: 63, sleeveCm: 66.5 },
];

export interface BottomsSizeRow {
  size: SizeCode;
  waistIn: string;
  waistCm: number;
  inseamCm: number;
  legOpenCm: number;
}

export const BOTTOMS_SIZE_CHART: BottomsSizeRow[] = [
  { size: 'S', waistIn: '28–30"', waistCm: 76, inseamCm: 76, legOpenCm: 24.5 },
  { size: 'M', waistIn: '31–32"', waistCm: 81, inseamCm: 77.5, legOpenCm: 25.5 },
  { size: 'L', waistIn: '33–34"', waistCm: 86, inseamCm: 79, legOpenCm: 26.5 },
  { size: 'XL', waistIn: '35–36"', waistCm: 91, inseamCm: 80.5, legOpenCm: 27.5 },
  { size: 'XXL', waistIn: '37–39"', waistCm: 96, inseamCm: 81.5, legOpenCm: 28.5 },
];

export interface CartQuoteLine {
  productId: string;
  size: SizeCode;
  colorwayId: string;
  finish?: DesignFinish;
  quantity: number;
}

export interface ComputedQuote {
  subtotalNgn: number;
  discountNgn: number;
  deliveryFeeNgn: number;
  totalNgn: number;
  appliedPromo: string | null;
  promoMessage: string | null;
  freeDeliveryApplied: boolean;
}

export function calculateAuthoritativeQuote(
  lines: CartQuoteLine[],
  deliveryId: string,
  promoInput?: string
): ComputedQuote {
  let subtotalNgn = 0;

  for (const line of lines) {
    const product = PRODUCTS.find((p) => p.id === line.productId);
    if (!product) continue;
    const qty = Math.max(1, Math.min(20, Math.floor(Number(line.quantity) || 0)));
    const unitPrice = getUnitPriceNgn(product, line.finish);
    subtotalNgn += unitPrice * qty;
  }

  const delivery = DELIVERY_OPTIONS.find((d) => d.id === deliveryId) ?? DELIVERY_OPTIONS[0];
  let discountNgn = 0;
  let deliveryFeeNgn = subtotalNgn === 0 ? 0 : delivery.feeNgn;
  let appliedPromo: string | null = null;
  let promoMessage: string | null = null;
  let freeDeliveryApplied = false;

  if (subtotalNgn >= FREE_DELIVERY_THRESHOLD_NGN && delivery.freeEligible && delivery.feeNgn > 0) {
    deliveryFeeNgn = 0;
    freeDeliveryApplied = true;
  }

  const cleanedCode = (promoInput ?? '').trim().toUpperCase();
  if (cleanedCode) {
    const promo = PROMO_CODES.find((c) => c.code === cleanedCode);
    if (promo) {
      appliedPromo = promo.code;
      if (promo.type === 'percent') {
        discountNgn = Math.round((subtotalNgn * promo.value) / 100);
        promoMessage = `${promo.code} applied — ${promo.value}% off`;
      } else if (promo.type === 'free-lagos-delivery') {
        if (delivery.id === 'lagos-island' || delivery.id === 'lagos-mainland') {
          deliveryFeeNgn = 0;
          freeDeliveryApplied = true;
          promoMessage = `${promo.code} applied — free Lagos delivery`;
        } else {
          promoMessage = `${promo.code} applies to Lagos courier delivery`;
        }
      }
    }
  }

  const totalNgn = Math.max(0, subtotalNgn - discountNgn + deliveryFeeNgn);

  return {
    subtotalNgn,
    discountNgn,
    deliveryFeeNgn,
    totalNgn,
    appliedPromo,
    promoMessage,
    freeDeliveryApplied,
  };
}
