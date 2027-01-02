import { useState, useEffect } from "react";
import mug from "@/assets/p/baked-mug-khakhra-snack-packaging.jpg";
import kothmir from "@/assets/p/chatgpt-image-oct-27-2026-034554-pm.jpg";
import oats from "@/assets/p/premium-baked-oats-masala-khakhra-pouch.jpg";
import masala from "@/assets/p/premium-masala-khakhra-flat-lay.jpg";
import methi from "@/assets/p/shm-asal-methi-khakhra-packaging.jpg";
import farali from "@/assets/p/farali-khakhra-packaged-food-product.jpg";
import bajriMethiK from "@/assets/p/premium-bajri-methi-khakhra-packaging.jpg";
import chilli from "@/assets/p/premium-baked-chilli-garlic-khakhra.jpg";
import jeera from "@/assets/p/premium-jeera-khakhra-packaging.jpg";
import plain from "@/assets/p/premium-plain-khakhra-packaging-mockup.jpg";
import ragi from "@/assets/p/premium-ragi-khakhra-packaging-design.jpg";
import panipuri from "@/assets/p/shm-asal-baked-pani-puri-khakhra.jpg";
import jaggery from "@/assets/p/jaggery-bhakhri-rustic-product-display.jpg";
import bajriB from "@/assets/p/premium-bajri-bhakhri-packaging.jpg";
import bajriMethiB from "@/assets/p/premium-bajri-methi-bhakhri-packaging.jpg";
import barley from "@/assets/p/premium-barley-bhakhri-packaging.jpg";
import pepper from "@/assets/p/premium-black-pepper-bhakhri-packaging.jpg";
import faraliB from "@/assets/p/premium-farali-bhakhri-packaging.jpg";
import garlic from "@/assets/p/premium-garlic-bhakhri-packaging-render.jpg";

// Authentic High-Resolution Packaging Images from productsimage
import imgMethiBhakhri from "@/assets/productsimage/shm-methi-bhakhri.png";
import imgJeeraBhakhri from "@/assets/productsimage/shm-jeera-bhakhri.png";
import imgMasalaBhakhri from "@/assets/productsimage/shm-masala-bhakhri.png";
import imgPlainBhakhri from "@/assets/productsimage/shm-plain-bhakhri.png";
import imgKotmirMarchaBhakhri from "@/assets/productsimage/shm-kotmir-marcha-bhakhri.png";
import imgPavBhajiBhakhri from "@/assets/productsimage/shm-pav-bhaji-bhakhri.png";
import imgPaniPuriBhakhri from "@/assets/productsimage/shm-pani-puri-bhakhri.png";
import imgKokiBitesBhakhri from "@/assets/productsimage/shm-koki-bites-bhakhri.png";
import imgLolaBitesBhakhri from "@/assets/productsimage/shm-lola-bites-bhakhri.png";
import imgOnionPepperBhakhri from "@/assets/productsimage/shm-onion-pepper-bhakhri.png";
import imgRagiBhakhri from "@/assets/productsimage/shm-ragi-bhakhri.png";
import imgMoongBhakhri from "@/assets/productsimage/shm-moong-bhakhri.png";
import imgCurryPattaBhakhri from "@/assets/productsimage/shm-curry-patta-bhakhri.png";
import imgAuthenticFlavours from "@/assets/productsimage/shm-authentic-flavours.png";

// No-Salt Bhakhri
import imgNoSaltMethiBhakhri from "@/assets/productsimage/shm-no-salt-methi-bhakhri.png";
import imgNoSaltJeeraBhakhri from "@/assets/productsimage/shm-no-salt-jeera-bhakhri.png";
import imgNoSaltMasalaBhakhri from "@/assets/productsimage/shm-no-salt-masala-bhakhri.png";
import imgNoSaltBajariBhakhri from "@/assets/productsimage/shm-no-salt-bajari-bhakhri.png";

// Gluten-Free Bhakhri
import imgGfMethiBhakhri from "@/assets/productsimage/shm-gf-methi-bhakhri.png";
import imgGfJeeraBhakhri from "@/assets/productsimage/shm-gf-jeera-bhakhri.png";
import imgGfKotmirMarchaBhakhri from "@/assets/productsimage/shm-gf-kotmir-marcha-bhakhri.png";
import imgGfKokiBitesBhakhri from "@/assets/productsimage/shm-gf-koki-bites-bhakhri.png";
import imgGfOnionPepperBhakhri from "@/assets/productsimage/shm-gf-onion-pepper-bhakhri.png";

// Rotla
import imgBajariRotla from "@/assets/productsimage/shm-bajari-rotla.png";
import imgBajariGudRotla from "@/assets/productsimage/shm-bajari-gud-rotla.png";

// Khakhra
import imgBajraMethiKhakhra from "@/assets/productsimage/shm-bajri-methi-khakhra.png";
import imgLemonChilliKhakhra from "@/assets/productsimage/shm-lemon-chilli-khakhra.png";
import imgChorafaliKhakhra from "@/assets/productsimage/shm-chorafali-khakhra.png";
import imgJiraluKhakhra from "@/assets/productsimage/shm-jiralu-khakhra.png";

// Mobile Khakhra
import imgMobileJeeraAjwain from "@/assets/productsimage/shm-mobile-jeera-ajwain.png";
import imgMobileRagi from "@/assets/productsimage/shm-mobile-ragi.png";
import imgMobileKokiBite from "@/assets/productsimage/shm-mobile-koki-bite.png";
import imgMobileLasuniPalak from "@/assets/productsimage/shm-mobile-lasuni-palak.png";
import imgMobileJuvar from "@/assets/productsimage/shm-mobile-juvar.png";

export {
  imgMethiBhakhri,
  imgJeeraBhakhri,
  imgMasalaBhakhri,
  imgPlainBhakhri,
  imgBajariRotla,
  imgBajraMethiKhakhra,
  imgKokiBitesBhakhri,
  imgNoSaltMethiBhakhri,
  imgGfMethiBhakhri,
  imgMobileJeeraAjwain,
  imgAuthenticFlavours,
  methi,
};

export type Category =
  | "bhakhri"
  | "premium-bhakhri"
  | "no-salt-bhakhri"
  | "gluten-free-bhakhri"
  | "rotla"
  | "khakhra"
  | "mobile-khakhra"
  | string;

export interface CategoryMeta {
  id: Category;
  label: string;
  shortLabel: string;
  tagline: string;
  isPrime?: boolean;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "bhakhri",
    label: "Bhakhri (Our Prime Product)",
    shortLabel: "Bhakhri",
    tagline: "Our prime specialty — thick, hearty Bhakhris hand-pressed & slow-roasted on cast-iron tawas.",
    isPrime: true,
  },
  {
    id: "premium-bhakhri",
    label: "Premium Bhakhri",
    shortLabel: "Premium Bhakhri",
    tagline: "Artisan recipes with ancient millets, koki bites & rich botanicals.",
  },
  {
    id: "no-salt-bhakhri",
    label: "No-Salt Bhakhri",
    shortLabel: "No-Salt Bhakhri",
    tagline: "Zero added salt for heart wellness and low-sodium diets.",
  },
  {
    id: "gluten-free-bhakhri",
    label: "Gluten Free Bhakhri",
    shortLabel: "Gluten Free",
    tagline: "Wheat-free millets & grains rolled with care.",
  },
  {
    id: "rotla",
    label: "Rotla",
    shortLabel: "Rotla",
    tagline: "Authentic Kathiyawadi hearth-roasted bajari & desi gud rotlas.",
  },
  {
    id: "khakhra",
    label: "Round Khakhra (Baked or Roasted)",
    shortLabel: "Khakhra",
    tagline: "Thin, crisp discs baked or roasted — never fried.",
  },
  {
    id: "mobile-khakhra",
    label: "Mobile Khakhra",
    shortLabel: "Mobile Khakhra",
    tagline: "Compact pocket-sized discs designed for travel & snacking.",
  },
];

export type Product = {
  id?: string;
  slug: string;
  name: string;
  category: Category;
  image: string;
  gallery?: string[];
  tagline: string;
  description: string;
  notes: string[];
  features?: string[];
  price: number;
  salePrice?: number;
  weight: string;
  stock?: number;
  rating?: number;
  badge?: string;
  family?: string;
  sku?: string;
};

export const PRODUCT_IMAGE_PRESETS = [
  { label: "Methi Bhakhri Box", url: imgMethiBhakhri },
  { label: "Jeera Bhakhri Box", url: imgJeeraBhakhri },
  { label: "Masala Bhakhri Box", url: imgMasalaBhakhri },
  { label: "Plain Bhakhri Box", url: imgPlainBhakhri },
  { label: "Kotmir Marcha Bhakhri", url: imgKotmirMarchaBhakhri },
  { label: "Pav Bhaji Bhakhri", url: imgPavBhajiBhakhri },
  { label: "Pani Puri Bhakhri", url: imgPaniPuriBhakhri },
  { label: "Koki Bites Bhakhri", url: imgKokiBitesBhakhri },
  { label: "Lola Bites Bhakhri", url: imgLolaBitesBhakhri },
  { label: "Onion Pepper Bhakhri", url: imgOnionPepperBhakhri },
  { label: "Ragi Bhakhri", url: imgRagiBhakhri },
  { label: "Moong Bhakhri", url: imgMoongBhakhri },
  { label: "Curry Patta Bhakhri", url: imgCurryPattaBhakhri },
  { label: "No-Salt Methi Bhakhri", url: imgNoSaltMethiBhakhri },
  { label: "No-Salt Jeera Bhakhri", url: imgNoSaltJeeraBhakhri },
  { label: "No-Salt Masala Bhakhri", url: imgNoSaltMasalaBhakhri },
  { label: "No-Salt Bajari Bhakhri", url: imgNoSaltBajariBhakhri },
  { label: "Gluten-Free Methi Bhakhri", url: imgGfMethiBhakhri },
  { label: "Gluten-Free Jeera Bhakhri", url: imgGfJeeraBhakhri },
  { label: "Gluten-Free Kotmir Marcha", url: imgGfKotmirMarchaBhakhri },
  { label: "Gluten-Free Koki Bites", url: imgGfKokiBitesBhakhri },
  { label: "Gluten-Free Onion Pepper", url: imgGfOnionPepperBhakhri },
  { label: "Bajari Rotla", url: imgBajariRotla },
  { label: "Bajari Gud Rotla", url: imgBajariGudRotla },
  { label: "Methi Khakhra", url: methi },
  { label: "Jeera Khakhra", url: jeera },
  { label: "Masala Khakhra", url: masala },
  { label: "Kothmir Marcha Khakhra", url: kothmir },
  { label: "Plain Khakhra", url: plain },
  { label: "Pani Puri Khakhra", url: panipuri },
  { label: "Oats Masala Khakhra", url: oats },
  { label: "Ragi Khakhra", url: ragi },
  { label: "Bajari Methi Khakhra", url: imgBajraMethiKhakhra },
  { label: "Lemon Chilli Khakhra", url: imgLemonChilliKhakhra },
  { label: "Chorafali Khakhra", url: imgChorafaliKhakhra },
  { label: "Jiralu Khakhra", url: imgJiraluKhakhra },
  { label: "Mobile Jeera Ajwain", url: imgMobileJeeraAjwain },
  { label: "Mobile Raagi", url: imgMobileRagi },
  { label: "Mobile Koki Bite", url: imgMobileKokiBite },
  { label: "Mobile Lasuni Palak", url: imgMobileLasuniPalak },
  { label: "Mobile Juvar", url: imgMobileJuvar },
  { label: "Assorted Flavours", url: imgAuthenticFlavours },
  { label: "Garlic Bhakhri", url: garlic },
  { label: "Farali Bhakhri", url: faraliB },
  { label: "Black Pepper Bhakhri", url: pepper },
  { label: "Barley Bhakhri", url: barley },
  { label: "Jaggery Bhakhri", url: jaggery },
];

export const BHAKHRI_FEATURES = [
  "Our Prime Specialty",
  "Slow Roasted on Cast-Iron Tawa (Never Fried)",
  "Wholesome Stone-Ground Flour",
  "Quality Edible Vegetable Oil",
  "Zero Artificial Preservatives",
  "Sealed Fresh in Multi-Layer Pouches",
];

export const PREMIUM_BHAKHRI_FEATURES = [
  "Handcrafted Artisan Recipe",
  "Slow Roasted (Never Fried)",
  "Quality Edible Vegetable Oil",
  "Zero Artificial Colours or Preservatives",
];

export const NO_SALT_FEATURES = [
  "Zero Added Salt / Sodium",
  "Slow Tawa Roasted",
  "Heart & Wellness Conscious",
  "Whole Flour & Digestive Spices",
  "Zero Artificial Preservatives",
];

export const GLUTEN_FREE_FEATURES = [
  "Wheat-Free & Gluten-Free Flours",
  "Pure Nutrient-Dense Millets",
  "Slow Roasted on Dedicated Tawas",
  "Gentle on Digestion & Gut",
  "Zero Artificial Preservatives",
];

export const BAJARI_ROTLA_FEATURES = [
  "Authentic Kathiyawadi Hearth Roasted",
  "Thick & Satisfying Desi Texture",
  "Stone-Ground Bajari / Pearl Millet",
  "No Added Preservatives",
];

export const BAJARI_GUD_ROTLA_FEATURES = [
  "Authentic Kathiyawadi Hearth Roasted",
  "Thick & Satisfying Desi Texture",
  "Stone-Ground Bajari / Pearl Millet",
  "Naturally Sweetened with Desi Gud",
  "No Added Preservatives",
];

export const ROTLA_FEATURES = BAJARI_ROTLA_FEATURES;

export const KHAKHRA_FEATURES = [
  "Baked or Roasted (Not Fried)",
  "Thin, Crisp Discs",
  "Made with Whole Wheat Flour",
  "Pure Quality Edible Oil",
  "Zero Artificial Preservatives",
  "Multi-Layer Vacuum Freshness",
];

export const FARALI_KHAKHRA_FEATURES = [
  "Roasted (Not Fried)",
  "Rajgira, moraiyo, sago & potato",
  "Cumin seeds, green chilli & black pepper",
  "Vegetable oil & salt",
  "No onion, no garlic",
  "Vacuum sealed",
];

export const MOBILE_KHAKHRA_FEATURES = [
  "Compact Travel-Friendly Pocket Size",
  "Thin & Crunchy",
  "Mess-Free Snacking On-The-Go",
  "Zero Preservatives · Stays Crisp",
];

const makeItem = (
  slug: string,
  name: string,
  category: Category,
  image: string,
  tagline: string,
  description: string,
  notes: string[],
  features: string[],
  price: number,
  weight: string,
  badge: string,
  family: string,
  gallery?: string[],
): Product => ({
  id: slug,
  slug,
  name,
  category,
  image,
  gallery: gallery && gallery.length > 0 ? gallery : [image],
  tagline,
  description,
  notes,
  features,
  price,
  weight,
  stock: 40,
  rating: 4.9,
  badge,
  family,
  sku: `SHM-${slug.toUpperCase()}`,
});

export const initialProducts: Product[] = [
  /* ─────────────────────────────────────────────────────────────
     1. BHAKHRI (Our Prime Product) — 10 Flavours
     ───────────────────────────────────────────────────────────── */
  makeItem(
    "methi-bhakhri",
    "Methi Bhakhri",
    "bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Methi/1.jpg",
    "Fragrant kasuri methi in hearty roasted wheat",
    "Thick, hearty, and hand-pressed. Made from whole wheat flour kneaded with aromatic kasuri methi and slow-roasted on seasoned cast-iron tawas for satisfying crunch.",
    ["Kasuri Methi", "Whole Wheat", "Roasted Not Fried"],
    BHAKHRI_FEATURES,
    140,
    "200 g",
    "Prime Product",
    "Everyday Bhakhri",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Methi/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Methi/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Methi/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Methi/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Methi/7.jpg",
    ],
  ),
  makeItem(
    "jeera-bhakhri",
    "Jeera Bhakhri",
    "bhakhri",
    "/jeera%20bhakri/jeera%20bhakri%20(2).webp",
    "Warm notes of slow-roasted whole cumin seeds",
    "Hand-rolled and pricked for delicate blisters. Spiced with roasted cumin seeds that release soothing digestive warmth in every crunch.",
    ["Roasted Cumin", "Jain Sattvik", "Roasted Not Fried"],
    BHAKHRI_FEATURES,
    140,
    "200 g",
    "Jain Sattvik",
    "Everyday Bhakhri",
    [
      "/jeera%20bhakri/jeera%20bhakri%20(2).webp",
      "/jeera%20bhakri/jeera%20bhakri%20(1).webp",
      "/jeera%20bhakri/jeera%20bhakri%20(3).webp",
      "/jeera%20bhakri/jeera%20bhakri%20(4).webp",
      "/jeera%20bhakri/jeera%20bhakri%20(5).webp",
    ],
  ),
  makeItem(
    "masala-bhakhri",
    "Masala Bhakhri",
    "bhakhri",
    imgMasalaBhakhri,
    "Signature Kathiyawadi spiced whole wheat roast",
    "Richly blended with roasted coriander, cumin, turmeric, and dry ginger for an authentic Saurashtra tea-time experience.",
    ["Kathiyawadi Masala", "Warm & Savoury", "Roasted Not Fried"],
    BHAKHRI_FEATURES,
    140,
    "200 g",
    "Bestseller",
    "Everyday Bhakhri",
  ),
  makeItem(
    "plain-bhakhri",
    "Plain Bhakhri",
    "bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/PLAIN/1.jpg",
    "Clean wholesome roasted wheat disc",
    "Pure whole wheat dough lightly salted and roasted over seasoned tawas. Pair with fresh white butter (makhan), pickle, or hot masala chai.",
    ["Whole Wheat", "Everyday Classic", "Roasted Not Fried"],
    BHAKHRI_FEATURES,
    140,
    "200 g",
    "Heritage Classic",
    "Everyday Bhakhri",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/PLAIN/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/PLAIN/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/PLAIN/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/PLAIN/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/PLAIN/7.jpg",
    ],
  ),
  makeItem(
    "bajari-bhakhri",
    "Bajari Bhakhri",
    "bhakhri",
    "/bajari%20bhakri/bajari%20bhakri%20(2).webp",
    "Rustic Saurashtra pearl millet crunch",
    "Stone-ground bajra flour pressed by hand and roasted until nutty and golden. Wholesome rustic energy in every bite.",
    ["Desi Bajari", "Rustic Flavour", "Roasted Not Fried"],
    BHAKHRI_FEATURES,
    140,
    "200 g",
    "Village Recipe",
    "Millets & Grains",
    [
      "/bajari%20bhakri/bajari%20bhakri%20(2).webp",
      "/bajari%20bhakri/bajari%20bhakri%20(1).webp",
      "/bajari%20bhakri/bajari%20bhakri%20(3).webp",
      "/bajari%20bhakri/bajari%20bhakri%20(4).webp",
      "/bajari%20bhakri/bajari%20bhakri%20(5).webp",
    ],
  ),
  makeItem(
    "kotmir-marcha-bhakhri",
    "Kotmir Marcha Bhakhri",
    "bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Kotmir%20Marcha/1.jpg",
    "Garden-fresh coriander & lively green chilli",
    "Freshly harvested green coriander leaves finely chopped and kneaded with pungent green chilli for an aromatic, herbal punch.",
    ["Fresh Coriander", "Green Chilli", "Roasted Not Fried"],
    BHAKHRI_FEATURES,
    140,
    "200 g",
    "Herbal Zest",
    "Everyday Bhakhri",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Kotmir%20Marcha/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Kotmir%20Marcha/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Kotmir%20Marcha/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Kotmir%20Marcha/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Kotmir%20Marcha/7.jpg",
    ],
  ),
  makeItem(
    "garlic-bhakhri",
    "Garlic Bhakhri",
    "bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Garlic/1.jpg",
    "Bold roasted garlic warmth in every bite",
    "Kneaded with crushed golden-roasted garlic cloves and spices. Yields a deeply savory aroma that pairs delightfully with hot chai.",
    ["Roasted Garlic", "Bold Flavour", "Roasted Not Fried"],
    BHAKHRI_FEATURES,
    140,
    "200 g",
    "Rich Flavour",
    "Everyday Bhakhri",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Garlic/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Garlic/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Garlic/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Garlic/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Garlic/7.jpg",
    ],
  ),
  makeItem(
    "mari-black-pepper-bhakhri",
    "Mari (Black Pepper) Bhakhri",
    "bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Mari/1.jpg",
    "Cracked Malabar black pepper warmth",
    "Coarsely ground black peppercorns infused into hearty wheat dough. Digestive, invigorating, and deliciously peppery.",
    ["Malabar Pepper", "Digestive Warmth", "Roasted Not Fried"],
    BHAKHRI_FEATURES,
    140,
    "200 g",
    "Digestive Warmth",
    "Everyday Bhakhri",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Mari/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Mari/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Mari/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Mari/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Mari/7.jpg",
    ],
  ),
  makeItem(
    "pav-bhaji-bhakhri",
    "Pav Bhaji Bhakhri",
    "bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/PAV%20BHAJI/1.jpg",
    "Mumbai street-style spiced bhaji crunch",
    "Infused with authentic aromatic pav bhaji spices, dehydrated tomatoes, and herbs for a nostalgic chatpata bite.",
    ["Pav Bhaji Spices", "Chatpata Hit", "Roasted Not Fried"],
    BHAKHRI_FEATURES,
    140,
    "200 g",
    "Street Food Special",
    "Chatpata Specials",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/PAV%20BHAJI/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/PAV%20BHAJI/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/PAV%20BHAJI/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/PAV%20BHAJI/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/PAV%20BHAJI/7.jpg",
    ],
  ),
  makeItem(
    "pani-puri-bhakhri",
    "Pani Puri Bhakhri",
    "bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Pani%20Puri/1.jpg",
    "Zingy pudina and chatpata pani puri seasoning",
    "A creative fusion of authentic pani puri spices, tangy amchur, and roasted mint kneaded into hearty roasted bhakhri.",
    ["Pani Puri Zing", "Tangy Mint", "Roasted Not Fried"],
    BHAKHRI_FEATURES,
    140,
    "200 g",
    "Customer Favourite",
    "Chatpata Specials",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Pani%20Puri/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Pani%20Puri/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Pani%20Puri/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Pani%20Puri/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Pani%20Puri/7.jpg",
    ],
  ),

  /* ─────────────────────────────────────────────────────────────
     2. PREMIUM BHAKHRI — 11 Flavours
     ───────────────────────────────────────────────────────────── */
  makeItem(
    "bajari-methi-premium-bhakhri",
    "Bajari Methi Bhakhri",
    "premium-bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Bajari%20Methi/1.jpg",
    "Rustic pearl millet paired with fragrant fenugreek",
    "A seasonal Saurashtra delicacy bringing together hearty bajra flour with sun-dried kasuri methi for supreme nourishment.",
    ["Bajra & Methi", "Winter Classic", "Artisan Batch"],
    PREMIUM_BHAKHRI_FEATURES,
    150,
    "200 g",
    "Artisan Special",
    "Premium Specialty",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Bajari%20Methi/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Bajari%20Methi/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Bajari%20Methi/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Bajari%20Methi/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Bajari%20Methi/7.jpg",
    ],
  ),
  makeItem(
    "koki-bites-bhakhri",
    "Koki Bites Bhakhri",
    "premium-bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Koki%20Bites/1.jpg",
    "Sindhi koki inspired crisp roasted bites",
    "Layered with cracked spices, onions, coriander, and pomegranate seeds, roasted to golden perfection like authentic Sindhi Koki.",
    ["Koki Recipe", "Herb Spiced", "Tea-Time Hit"],
    PREMIUM_BHAKHRI_FEATURES,
    150,
    "200 g",
    "Chef Specialty",
    "Premium Specialty",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Koki%20Bites/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Koki%20Bites/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Koki%20Bites/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Koki%20Bites/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Koki%20Bites/7.jpg",
    ],
  ),
  makeItem(
    "lola-bites-bhakhri",
    "Lola Bites Bhakhri",
    "premium-bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Lola%20Bites/1.jpg",
    "Traditional festive sweet & savoury lola disc",
    "Inspired by festive Sindhi Lola, lightly sweetened and spiced with green cardamom and roasted seeds for a delicate melt-in-mouth crunch.",
    ["Lola Specialty", "Festive Delicacy", "Cardamom & Gud"],
    PREMIUM_BHAKHRI_FEATURES,
    150,
    "200 g",
    "Festive Exclusive",
    "Sweet & Savoury",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Lola%20Bites/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Lola%20Bites/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Lola%20Bites/3.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Lola%20Bites/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Lola%20Bites/5.jpg",
    ],
  ),
  makeItem(
    "onion-pepper-bhakhri",
    "Onion Pepper Bhakhri",
    "premium-bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Onion%20Pepper/1.jpg",
    "Caramelized onion notes with cracked black pepper",
    "Slow-caramelized onion flakes blended with coarse black pepper. Rich, savory, and deeply satisfying with evening tea.",
    ["Sweet Onion", "Black Pepper", "Rich Savory"],
    PREMIUM_BHAKHRI_FEATURES,
    150,
    "200 g",
    "Gourmet Savoury",
    "Premium Specialty",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Onion%20Pepper/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Onion%20Pepper/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Onion%20Pepper/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Onion%20Pepper/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Onion%20Pepper/7.jpg",
    ],
  ),
  makeItem(
    "barley-jav-bhakhri",
    "Barley (Jav) Bhakhri",
    "premium-bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Jav/1.jpg",
    "Nutrient-dense ancient barley grain goodness",
    "High in dietary fibre and beta-glucans. Stone-ground barley flour crafted into a wholesome, low-glycemic roasted bhakhri.",
    ["Pure Barley (Jav)", "Low GI", "Diet Friendly"],
    PREMIUM_BHAKHRI_FEATURES,
    150,
    "200 g",
    "Super Grain",
    "Ancient Grains",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Jav/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Jav/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Jav/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Jav/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Jav/7.jpg",
    ],
  ),
  makeItem(
    "raggi-nachni-bhakhri",
    "Raggi (Nachni) Bhakhri",
    "premium-bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/RAGGI/1.jpg",
    "Calcium-rich red finger millet artisanal roast",
    "Nutrient-dense ragi roasted into a satisfying earthy disc. Rich in natural calcium, iron, and slow-burning energy.",
    ["Ragi (Nachni)", "Calcium Rich", "Super Grain"],
    PREMIUM_BHAKHRI_FEATURES,
    150,
    "200 g",
    "Calcium Rich",
    "Millets & Grains",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/RAGGI/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/RAGGI/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/RAGGI/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/RAGGI/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/RAGGI/7.jpg",
    ],
  ),
  makeItem(
    "jaggery-bhakhri",
    "Jaggery Bhakhri",
    "premium-bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Jaggery/1.jpg",
    "Sweet desi jaggery infused crispy tea snack",
    "Kneaded with unrefined organic desi gud (jaggery) and toasted sesame seeds. The ideal sugar-free sweet bite for chai lovers.",
    ["Pure Desi Gud", "Refined Sugar-Free", "Sweet Crunch"],
    PREMIUM_BHAKHRI_FEATURES,
    150,
    "200 g",
    "Sweet Special",
    "Desi Gud Specials",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Jaggery/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Jaggery/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Jaggery/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Jaggery/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Jaggery/7.jpg",
    ],
  ),
  makeItem(
    "farali-bhakhri",
    "Farali Bhakhri",
    "premium-bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Farali/1.jpg",
    "Upvas-approved pure singhada & rajgira flours",
    "Prepared strictly for fasting days with rajgira, moraiyo, rock salt (sendha namak), and roasted cumin. Pure, pious, and crisp.",
    ["Upvas Friendly", "Sendha Namak", "Fasting Pure"],
    PREMIUM_BHAKHRI_FEATURES,
    150,
    "200 g",
    "Upvas Special",
    "Vrat Sattvik",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Farali/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Farali/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Farali/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Farali/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Farali/7.jpg",
    ],
  ),
  makeItem(
    "fafdi-ghatiya-bhakhri",
    "Fafdi Ghatiya Bhakhri",
    "premium-bhakhri",
    imgAuthenticFlavours,
    "Savory fafda spices baked to crisp perfection",
    "Captures the iconic Gujarati morning fafda flavour with carom seeds (ajwain), black pepper, and asafoetida in a roasted bhakhri.",
    ["Fafda Spices", "Ajwain Infused", "Snack Specialty"],
    PREMIUM_BHAKHRI_FEATURES,
    150,
    "200 g",
    "Gujarati Icon",
    "Premium Specialty",
  ),
  makeItem(
    "moong-bhakhri",
    "Moong Bhakhri",
    "premium-bhakhri",
    imgMoongBhakhri,
    "Protein-packed yellow moong flour roasted disc",
    "Wholesome yellow moong dal ground and spiced with cumin and ginger. Light on the stomach and rich in plant-based protein.",
    ["Moong Lentil", "High Protein", "Light Digestion"],
    PREMIUM_BHAKHRI_FEATURES,
    150,
    "200 g",
    "Protein Power",
    "Protein Rich",
  ),
  makeItem(
    "curry-patta-bhakhri",
    "Curry Patta Bhakhri",
    "premium-bhakhri",
    imgCurryPattaBhakhri,
    "Fragrant hand-picked curry leaves & mustard",
    "Infused with crisp sun-dried curry leaves, mustard seeds, and gentle green chillies for a revitalizing herbal aroma.",
    ["Curry Leaves", "Coastal Aroma", "Herbal Crunch"],
    PREMIUM_BHAKHRI_FEATURES,
    150,
    "200 g",
    "Aromatic Herb",
    "Botanical Herbs",
  ),

  /* ─────────────────────────────────────────────────────────────
     3. NO-SALT BHAKHRI (Zero Added Salt) — 4 Flavours
     ───────────────────────────────────────────────────────────── */
  makeItem(
    "no-salt-methi-bhakhri",
    "No-Salt Methi Bhakhri",
    "no-salt-bhakhri",
    imgNoSaltMethiBhakhri,
    "Pure fenugreek crunch with zero added salt",
    "Specially rolled for sodium-conscious patrons and blood pressure care, letting the natural herbal bitterness of methi shine.",
    ["Zero Added Salt", "Fenugreek Rich", "Heart Friendly"],
    NO_SALT_FEATURES,
    140,
    "200 g",
    "Zero Salt",
    "Wellness Range",
  ),
  makeItem(
    "no-salt-jeera-bhakhri",
    "No-Salt Jeera Bhakhri",
    "no-salt-bhakhri",
    imgNoSaltJeeraBhakhri,
    "Natural roasted cumin aromatics with zero salt",
    "Whole roasted cumin seeds provide rich digestive flavor without requiring a single grain of added salt.",
    ["Zero Added Salt", "Cumin Aromatic", "Diet Essential"],
    NO_SALT_FEATURES,
    140,
    "200 g",
    "Zero Salt",
    "Wellness Range",
  ),
  makeItem(
    "no-salt-masala-bhakhri",
    "No-Salt Masala Bhakhri",
    "no-salt-bhakhri",
    imgNoSaltMasalaBhakhri,
    "Herbal spice blend crafted without sodium",
    "Blended with black pepper, dry ginger, ajwain, and coriander seeds for a punchy, savory flavor without added sodium.",
    ["Zero Added Salt", "Herbal Spices", "Light & Crisp"],
    NO_SALT_FEATURES,
    140,
    "200 g",
    "Zero Salt",
    "Wellness Range",
  ),
  makeItem(
    "no-salt-bajari-bhakhri",
    "No-Salt Bajari Bhakhri",
    "no-salt-bhakhri",
    imgNoSaltBajariBhakhri,
    "Rustic pearl millet without added salt",
    "Wholesome Saurashtra pearl millet flour roasted slowly on iron tawas with zero added sodium.",
    ["Zero Added Salt", "Bajari", "Wholesome Grain"],
    NO_SALT_FEATURES,
    140,
    "200 g",
    "Zero Salt",
    "Wellness Range",
  ),

  /* ─────────────────────────────────────────────────────────────
     4. GLUTEN FREE BHAKHRI — 6 Flavours
     ───────────────────────────────────────────────────────────── */
  makeItem(
    "gluten-free-methi-bhakhri",
    "Gluten Free Methi Bhakhri",
    "gluten-free-bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Methi/1.jpg",
    "Wheat-free millet base with aromatic fenugreek",
    "Crafted from certified gluten-free millet flours and fragrant kasuri methi on dedicated tawas for maximum gut comfort.",
    ["Gluten-Free Flour", "Methi Leaves", "Gut Friendly"],
    GLUTEN_FREE_FEATURES,
    160,
    "200 g",
    "Gluten Free",
    "Gluten Free",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Methi/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Methi/5.jpg",
    ],
  ),
  makeItem(
    "gluten-free-jeera-bhakhri",
    "Gluten Free Jeera Bhakhri",
    "gluten-free-bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Jeera/1.jpg",
    "Wheat-free crunchy base tempered with cumin",
    "A blend of sorghum, pearl millet, and roasted cumin seeds, providing a crisp texture without gluten.",
    ["Gluten-Free Flour", "Roasted Cumin", "Digestive"],
    GLUTEN_FREE_FEATURES,
    160,
    "200 g",
    "Gluten Free",
    "Gluten Free",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Jeera/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Jeera/5.jpg",
    ],
  ),
  makeItem(
    "gluten-free-masala-bhakhri",
    "Gluten Free Masala Bhakhri",
    "gluten-free-bhakhri",
    "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Masala/1.jpg",
    "Spiced artisanal disc made without wheat",
    "Savory blend of roasted turmeric, coriander, cumin, and dry mango powder on a gluten-free multi-millet base.",
    ["Gluten-Free Flour", "Aromatic Spices", "Safe & Crisp"],
    GLUTEN_FREE_FEATURES,
    160,
    "200 g",
    "Gluten Free",
    "Gluten Free",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Masala/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Masala/5.jpg",
    ],
  ),
  makeItem(
    "gluten-free-kotmir-marcha-bhakhri",
    "Gluten Free Kotmir Marcha Bhakhri",
    "gluten-free-bhakhri",
    "/gulten%20free%20kothmir%20mobile%20khakra%20(19)/gulten%20free%20kothmir%20mobile%20khakra%20(12).webp",
    "Fresh herbs & green chilli on gluten-free base",
    "Hand-kneaded with garden coriander and green chilli on a pure gluten-free grain dough.",
    ["Gluten-Free Flour", "Fresh Coriander", "Spicy Herbs"],
    GLUTEN_FREE_FEATURES,
    160,
    "200 g",
    "Gluten Free",
    "Gluten Free",
    [
      "/gulten%20free%20kothmir%20mobile%20khakra%20(19)/gulten%20free%20kothmir%20mobile%20khakra%20(12).webp",
      "/gulten%20free%20kothmir%20mobile%20khakra%20(19)/gulten%20free%20kothmir%20mobile%20khakra%20(10).webp",
      "/gulten%20free%20kothmir%20mobile%20khakra%20(19)/gulten%20free%20kothmir%20mobile%20khakra%20(11).webp",
      "/gulten%20free%20kothmir%20mobile%20khakra%20(19)/gulten%20free%20kothmir%20mobile%20khakra%20(13).webp",
      "/gulten%20free%20kothmir%20mobile%20khakra%20(19)/gulten%20free%20kothmir%20mobile%20khakra%20(14).webp",
    ],
  ),
  makeItem(
    "gluten-free-koki-bites-bhakhri",
    "Gluten Free Koki Bites Bhakhri",
    "gluten-free-bhakhri",
    "/gulten%20free%20koki%20bites%20bhakri/gulten%20free%20koki%20bites%20bhakri%20(2).webp",
    "Wheat-free recreation of authentic spiced koki",
    "Crispy, spiced koki bites made with gut-friendly gluten-free grains, toasted seeds, and warming spices.",
    ["Gluten-Free Flour", "Traditional Spices", "Crunchy Bites"],
    GLUTEN_FREE_FEATURES,
    160,
    "200 g",
    "Gluten Free",
    "Gluten Free",
    [
      "/gulten%20free%20koki%20bites%20bhakri/gulten%20free%20koki%20bites%20bhakri%20(2).webp",
      "/gulten%20free%20koki%20bites%20bhakri/gulten%20free%20koki%20bites%20bhakri%20(4).webp",
      "/gulten%20free%20koki%20bites%20bhakri/gulten%20free%20koki%20bites%20bhakri%20(1).webp",
      "/gulten%20free%20koki%20bites%20bhakri/gulten%20free%20koki%20bites%20bhakri%20(3).webp",
      "/gulten%20free%20koki%20bites%20bhakri/gulten%20free%20koki%20bites%20bhakri%20(5).webp",
    ],
  ),
  makeItem(
    "gluten-free-onion-pepper-bhakhri",
    "Gluten Free Onion Pepper Bhakhri",
    "gluten-free-bhakhri",
    imgGfOnionPepperBhakhri,
    "Roasted onion & black pepper on gluten-free base",
    "Delightful caramelised onion sweetness and sharp black pepper crunch on a pure wheat-free canvas.",
    ["Gluten-Free Flour", "Roasted Onion", "Cracked Pepper"],
    GLUTEN_FREE_FEATURES,
    160,
    "200 g",
    "Gluten Free",
    "Gluten Free",
  ),

  /* ─────────────────────────────────────────────────────────────
     5. ROTLA — 2 Flavours
     ───────────────────────────────────────────────────────────── */
  makeItem(
    "bajari-rotla",
    "Bajari Rotla",
    "rotla",
    imgBajariRotla,
    "Thick traditional Kathiyawadi pearl millet rotla",
    "Hand-patted thick bajra disc slow-baked on open cast-iron hearth tawas. Deep, rustic, nutty flavor straight from Saurashtra.",
    ["Desi Bajari", "Thick Hearth Roast", "Authentic Village Style"],
    BAJARI_ROTLA_FEATURES,
    130,
    "200 g",
    "Village Specialty",
    "Kathiyawadi Rotla",
  ),
  makeItem(
    "bajari-gud-rotla",
    "Bajari Gud Rotla",
    "rotla",
    imgBajariGudRotla,
    "Rustic bajra rotla sweetened with desi jaggery",
    "Kneaded with pure melted desi jaggery and roasted bajari flour. A warm, nourishing winter favorite.",
    ["Bajra & Desi Gud", "Natural Jaggery", "Traditional Energy"],
    BAJARI_GUD_ROTLA_FEATURES,
    130,
    "200 g",
    "Desi Gud Rotla",
    "Kathiyawadi Rotla",
  ),

  /* ─────────────────────────────────────────────────────────────
     6. KHAKHRA (Round - BAKED) — 14 Flavours
     ───────────────────────────────────────────────────────────── */
  makeItem(
    "methi-khakhra",
    "Methi Khakhra",
    "khakhra",
    "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/METHI/1.jpg",
    "Earthy aroma of slow-baked kasuri fenugreek",
    "Paper-thin, hand-rolled and slow-roasted on cast-iron tawas to crisp perfection with aromatic kasuri methi.",
    ["Kasuri Methi", "Paper-Thin", "Baked"],
    [
      "Baked",
      "Wheat flour, edible oil & iodized salt",
      "Kasuri methi, red chilli & turmeric",
      "No onion, no garlic",
      "Vacuum sealed",
    ],
    120,
    "200 g",
    "Bestseller",
    "Whole Wheat Khakhra",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/METHI/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/METHI/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/METHI/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/METHI/5.jpg",
    ],
  ),
  makeItem(
    "jeera-khakhra",
    "Jeera Khakhra",
    "khakhra",
    "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/JEERA/1.jpg",
    "Warm aromatic notes of roasted cumin seeds",
    "Gossamer thin wheat disc roasted with hand-roasted cumin seeds. Authentic Jain sattvik breakfast pairing with morning chai.",
    ["Roasted Cumin", "Jain Sattvik", "Baked"],
    [
      "Baked",
      "Wheat flour, edible oil & iodized salt",
      "Cumin seeds & spices",
      "No onion, no garlic",
      "Vacuum sealed",
    ],
    120,
    "200 g",
    "Jain Sattvik",
    "Whole Wheat Khakhra",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/JEERA/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/JEERA/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/JEERA/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/JEERA/6.jpg",
    ],
  ),
  makeItem(
    "masala-khakhra",
    "Masala Khakhra",
    "khakhra",
    "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/MASALA/1.jpg",
    "Bold house spice blend with lively crunch",
    "Paper-thin and toasted until golden blisters form. Seasoned with an authentic Gujarat dry masala mix.",
    ["House Spices", "Zesty & Crisp", "Baked"],
    [
      "Baked",
      "Wheat flour, edible oil & iodized salt",
      "Cumin, red chilli, turmeric & spices",
      "No onion, no garlic",
      "Vacuum sealed",
    ],
    120,
    "200 g",
    "Top Crunch",
    "Whole Wheat Khakhra",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/MASALA/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/MASALA/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/MASALA/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/MASALA/6.jpg",
    ],
  ),
  makeItem(
    "kothmir-marcha-khakhra",
    "Kothmir Mircha Khakhra",
    "khakhra",
    "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/KOTHMIR/1.jpg",
    "Garden-fresh coriander and lively green chilli",
    "Crisp, green, and vibrant. Rolled with freshly ground coriander and spicy green chillies for a refreshing kick.",
    ["Fresh Coriander", "Green Chilli", "Baked"],
    [
      "Baked",
      "Wheat flour, vegetable oil & iodized salt",
      "Coriander, turmeric & spices",
      "No onion, no garlic",
      "Vacuum sealed",
    ],
    120,
    "200 g",
    "Zesty Green",
    "Whole Wheat Khakhra",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/KOTHMIR/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/KOTHMIR/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/KOTHMIR/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/KOTHMIR/6.jpg",
    ],
  ),
  makeItem(
    "pani-puri-khakhra",
    "Pani Puri Khakhra",
    "khakhra",
    "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/PANI%20PURI/1.jpg",
    "Tangy zing of street-side pani puri spices",
    "Infused with tangy dried mango, black salt, and refreshing mint for the authentic taste of street-side pani puri in crisp form.",
    ["Pani Puri Spices", "Street-Side Zing", "Baked"],
    [
      "Baked",
      "Whole wheat flour, vegetable oil & iodized salt",
      "Vegetables & spices",
      "No onion, no garlic",
      "Vacuum sealed",
    ],
    120,
    "200 g",
    "Customer Favourite",
    "Chatpata Khakhra",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/PANI%20PURI/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/PANI%20PURI/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/PANI%20PURI/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/PANI%20PURI/6.jpg",
    ],
  ),
  makeItem(
    "oats-masala-khakhra",
    "Oats Masala Khakhra",
    "khakhra",
    "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/OATS/1.jpg",
    "Hearty rolled oats with warming masala blend",
    "Wholesome rolled oats blended with whole wheat flour and toasted spices for high fibre and lasting fullness.",
    ["Rolled Oats", "High Fibre", "Baked"],
    [
      "Baked",
      "Whole wheat flour & oats",
      "Vegetable oil, iodized salt & cumin",
      "Red chilli, turmeric & spices",
      "No onion, no garlic",
      "Vacuum sealed",
    ],
    120,
    "200 g",
    "High Fibre",
    "Health & Fibre",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/OATS/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/OATS/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/OATS/5.jpg",
    ],
  ),
  makeItem(
    "ragi-khakhra",
    "Raagi (Nachni) Khakhra",
    "khakhra",
    "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/RAGGI/1.jpg",
    "Nutritious finger millet baked wafer-thin",
    "Rich in plant calcium and dietary fibre. Red ragi millet roasted into delicate, paper-thin crispy discs.",
    ["Ragi / Nachni", "Calcium Rich", "Baked"],
    [
      "Baked",
      "Whole wheat flour & raagi (nachni)",
      "Vegetable oil, iodized salt & turmeric",
      "Coriander leaves & spices",
      "No onion, no garlic",
      "Vacuum sealed",
    ],
    120,
    "200 g",
    "Superfood",
    "Millet Khakhra",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/RAGGI/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/RAGGI/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/RAGGI/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/RAGGI/6.jpg",
    ],
  ),
  makeItem(
    "bajri-methi-khakhra",
    "Bajari Methi Khakhra",
    "khakhra",
    "/methi%20khakra/methi%20khakra%20(2).webp",
    "Earthy bajari with aromatic methi",
    "Wholesome pearl millet flour combined with sun-dried methi leaves and slow-baked for a satisfying village-style crunch.",
    ["Pearl Millet", "Methi", "Baked"],
    [
      "Baked",
      "Whole wheat flour & millet (bajari)",
      "Vegetable oil, iodized salt & spices",
      "Methi leaves",
      "No onion, no garlic",
      "Vacuum sealed",
    ],
    120,
    "200 g",
    "Village Style",
    "Millet Khakhra",
    [
      "/methi%20khakra/methi%20khakra%20(2).webp",
      "/methi%20khakra/methi%20khakra%20(1).webp",
      "/methi%20khakra/methi%20khakra%20(3).webp",
      "/methi%20khakra/methi%20khakra%20(8).webp",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/BAJARI%20METHI/5.jpg",
    ],
  ),
  makeItem(
    "chilli-garlic-khakhra",
    "Chilly Garlic Khakhra",
    "khakhra",
    "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/CHILLI%20GARLIC/1.jpg",
    "Fiery red chilli punch paired with roasted garlic",
    "Zesty, spicy, and bold. Roasted on cast-iron tawas with garlic paste and coarse red chilli flakes.",
    ["Fiery Chilli", "Roasted Garlic", "Baked"],
    [
      "Baked",
      "Whole wheat flour, vegetable oil & iodized salt",
      "Garlic, red chilli & turmeric",
      "No onion (contains garlic)",
      "Vacuum sealed",
    ],
    120,
    "200 g",
    "Spicy Crunch",
    "Whole Wheat Khakhra",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/CHILLI%20GARLIC/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/CHILLI%20GARLIC/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/CHILLI%20GARLIC/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/CHILLI%20GARLIC/6.jpg",
    ],
  ),
  makeItem(
    "plain-khakhra",
    "Plain Khakhra",
    "khakhra",
    "/plain%20khakra/plain%20khakra%20(2).webp",
    "Clean wholesome wheat flavour baked crisp",
    "The purest expression of hand-rolled khakhra. Made with stone-ground whole wheat flour and light sea salt.",
    ["Whole Wheat", "Clean Taste", "Baked"],
    [
      "Baked",
      "Wheat flour, edible oil & iodized salt",
      "No onion, no garlic",
      "Vacuum sealed",
    ],
    120,
    "200 g",
    "Everyday Classic",
    "Whole Wheat Khakhra",
    [
      "/plain%20khakra/plain%20khakra%20(2).webp",
      "/plain%20khakra/plain%20khakra%20(1).webp",
      "/plain%20khakra/plain%20khakra%20(3).webp",
      "/plain%20khakra/plain%20khakra%20(4).webp",
      "/plain%20khakra/plain%20khakra%20(5).webp",
    ],
  ),
  makeItem(
    "farali-khakhra",
    "Farali Khakhra",
    "khakhra",
    "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/FARALI/1.jpg",
    "Fasting khakhra with rajgira, moraiyo, sago & potato",
    "Prepared for fasting days using rajgira, moraiyo, sago, potato, cumin seeds, green chilli, black pepper, vegetable oil, and salt (labelled Salt, not rock salt). Contains potato — not Jain.",
    ["Fasting Friendly", "No Onion, No Garlic", "Roasted (Not Fried)"],
    FARALI_KHAKHRA_FEATURES,
    120,
    "200 g",
    "Upvas Special",
    "Vrat Sattvik",
    [
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/FARALI/1.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/FARALI/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/FARALI/3.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/FARALI/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/FARALI/6.jpg",
    ],
  ),
  makeItem(
    "mug-khakhra",
    "Mug (Moong) Khakhra",
    "khakhra",
    "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/MUG/1.jpg",
    "Wholesome protein-rich mung bean wafer crunch",
    "Slow-roasted golden gossamer discs made with pure stone-ground yellow mung bean flour and whole wheat. A light, nutritious Jain-sattvik roasted crunch.",
    ["Pure Mung Dal", "Light Digestion", "Roasted (Not Fried)"],
    [
      "Roasted (Not Fried)",
      "Whole wheat flour & mung bean",
      "Vegetable oil, iodized salt & cumin",
      "Red chilli, turmeric & spices",
      "No onion, no garlic",
      "Vacuum sealed",
    ],
    120,
    "200 g",
    "Protein Rich",
    "Whole Wheat Khakhra",
    [
        "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/MUG/1.jpg",
        "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/MUG/2.jpg",
        "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/MUG/5.jpg",
        "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/MUG/6.jpg"
    ],
  ),
  makeItem(
    "lemon-chilli-khakhra",
    "Lemon Chilli Khakhra",
    "khakhra",
    imgLemonChilliKhakhra,
    "Zesty citrus tang paired with spicy green chilli",
    "A vibrant combination of bright citrus lemon flavor with the fiery warmth of green chillies in a gossamer-thin disc.",
    ["Lemon Tang", "Green Chilli", "Baked"],
    [
      "Baked",
      "Whole wheat flour",
      "Lemon & chilli flavour",
      "No artificial colours or preservatives",
    ],
    120,
    "200 g",
    "Tangy Zest",
    "Whole Wheat Khakhra",
  ),
  makeItem(
    "chorafali-khakhra",
    "Chorafali Khakhra",
    "khakhra",
    imgChorafaliKhakhra,
    "Festive spiced crispy chorafali crunch baked thin",
    "Recreates the iconic Diwali chorafali crunch with gram flour, black salt, and dry mango seasoning in a baked khakhra.",
    ["Chorafali Masala", "Gujarati Festive", "Baked"],
    [
      "Baked",
      "Whole wheat flour",
      "Chorafali flavour",
      "No artificial colours or preservatives",
    ],
    120,
    "200 g",
    "Festive Hit",
    "Specialty Khakhra",
  ),
  makeItem(
    "jiralu-khakhra",
    "Jiralu Khakhra",
    "khakhra",
    imgJiraluKhakhra,
    "Dusted with authentic Gujarati digestive jiralu",
    "Sprinkled with authentic Saurashtra jiralu powder — a therapeutic digestive blend of cumin, ginger, and rock salt.",
    ["Digestive Jiralu", "Aromatic Cumin", "Baked"],
    [
      "Baked",
      "Whole wheat flour",
      "Cumin (jeera) flavour",
      "No artificial colours or preservatives",
    ],
    120,
    "200 g",
    "Digestive Special",
    "Whole Wheat Khakhra",
  ),

  /* ─────────────────────────────────────────────────────────────
     7. MOBILE KHAKHRA (Mini / Pocket size) — 6 Flavours
     ───────────────────────────────────────────────────────────── */
  makeItem(
    "mobile-bajari-methi-khakhra",
    "Bajari Methi Mobile Khakhra",
    "mobile-khakhra",
    imgBajraMethiKhakhra,
    "Pocket-sized pearl millet & methi crunch",
    "Compact baked discs packed into portable pouches for snacking on the go.",
    ["Pocket Sized", "Bajari Methi", "On-The-Go"],
    ["Pocket-sized", "Bajari (pearl millet) & methi", "On-the-go snack", "Full ingredient label pending"],
    110,
    "150 g",
    "Pocket Khakhra",
    "Mobile Khakhra",
  ),
  makeItem(
    "mobile-jeera-ajwain-khakhra",
    "Jeera Ajwain Mobile Khakhra",
    "mobile-khakhra",
    imgMobileJeeraAjwain,
    "Bite-sized discs with cumin & carom seeds",
    "Compact baked discs flavoured with jeera and ajwain for travel and lunchboxes.",
    ["Pocket Sized", "Jeera Ajwain", "On-The-Go"],
    ["Pocket-sized", "Jeera (cumin) & ajwain", "On-the-go snack", "Full ingredient label pending"],
    110,
    "150 g",
    "Pocket Khakhra",
    "Mobile Khakhra",
  ),
  makeItem(
    "mobile-raagi-khakhra",
    "Raagi Mobile Khakhra",
    "mobile-khakhra",
    imgMobileRagi,
    "Crispy finger millet mini discs for snacking",
    "Bite-sized raagi discs packed into portable pouches for travel and office snacking.",
    ["Pocket Sized", "Raagi Millet", "On-The-Go"],
    ["Pocket-sized", "Raagi (finger millet)", "On-the-go snack", "Full ingredient label pending"],
    110,
    "150 g",
    "Pocket Khakhra",
    "Mobile Khakhra",
  ),
  makeItem(
    "mobile-koki-bite-khakhra",
    "Koki Bite Mobile Khakhra",
    "mobile-khakhra",
    imgMobileKokiBite,
    "Crunchy miniature spiced koki wafers",
    "Inspired by Sindhi koki, packed in compact discs with methi and traditional spices.",
    ["Pocket Sized", "Koki Spices", "Travel Friendly"],
    ["Pocket-sized", "Koki spices & methi", "On-the-go snack", "Full ingredient label pending"],
    110,
    "150 g",
    "Pocket Khakhra",
    "Mobile Khakhra",
  ),
  makeItem(
    "mobile-lasuni-palak-khakhra",
    "Lasuni Palak Mobile Khakhra",
    "mobile-khakhra",
    imgMobileLasuniPalak,
    "Spinach & garlic in bite-size discs",
    "Spinach (palak) and garlic kneaded into compact baked khakhras for snacking on the go.",
    ["Pocket Sized", "Spinach & Garlic", "Contains Garlic"],
    ["Pocket-sized", "Spinach (palak) & garlic", "Contains garlic", "Full ingredient label pending"],
    110,
    "150 g",
    "Pocket Khakhra",
    "Mobile Khakhra",
  ),
  makeItem(
    "mobile-juvar-khakhra",
    "Juvar Mobile Khakhra",
    "mobile-khakhra",
    imgMobileJuvar,
    "Sorghum (jowar) mini crispy discs",
    "White sorghum (juvar) baked into compact discs for easy travel and snacking.",
    ["Pocket Sized", "Juvar / Sorghum", "Light Crunch"],
    ["Pocket-sized", "Juvar (sorghum)", "On-the-go snack", "Full ingredient label pending"],
    110,
    "150 g",
    "Pocket Khakhra",
    "Mobile Khakhra",
  ),
];

export const PRODUCTS_STORAGE_KEY = "saihira_products_catalog_v12";
const DELETED_SLUGS_STORAGE_KEY = "saihira_deleted_product_slugs";

export interface RemoteProductsSnapshot {
  overrides?: Record<string, Partial<Product> & { slug?: string }>;
  deletedSlugs?: string[];
  stockBySlug?: Record<string, number>;
}

type ProductSyncAction =
  | { type: "upsert"; product: Product }
  | { type: "delete"; slug: string }
  | { type: "reset" };

let productSyncHandler: ((action: ProductSyncAction) => void) | null = null;

export function registerProductSyncHandler(handler: (action: ProductSyncAction) => void): void {
  productSyncHandler = handler;
}

function getDeletedProductSlugs(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(DELETED_SLUGS_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

function saveDeletedProductSlugs(slugs: Set<string>): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(DELETED_SLUGS_STORAGE_KEY, JSON.stringify([...slugs]));
}

export function applyRemoteProductsSnapshot(snapshot: RemoteProductsSnapshot): void {
  if (typeof window === "undefined") return;
  const deleted = new Set((snapshot.deletedSlugs ?? []).map(String));
  saveDeletedProductSlugs(deleted);

  const overrides = snapshot.overrides ?? {};
  const stockBySlug = snapshot.stockBySlug ?? {};

  const merged: Product[] = [];
  const seen = new Set<string>();

  for (const ip of initialProducts) {
    if (deleted.has(ip.slug)) continue;
    seen.add(ip.slug);
    const ov = overrides[ip.slug];
    const serverStock = stockBySlug[ip.slug];
    merged.push({
      ...ip,
      ...(ov ? ov : {}),
      // Keep bundled local image assets when override doesn't provide a custom image URL
      image: ov?.image ? ov.image : ip.image,
      gallery:
        ov?.gallery && Array.isArray(ov.gallery) && ov.gallery.length > 0
          ? ov.gallery
          : ip.gallery,
      price: ov?.price !== undefined ? Number(ov.price) : ip.price,
      stock:
        serverStock !== undefined
          ? Number(serverStock)
          : ov?.stock !== undefined
            ? Number(ov.stock)
            : ip.stock,
    });
  }

  for (const [slug, ov] of Object.entries(overrides)) {
    if (seen.has(slug) || deleted.has(slug) || !ov || !ov.name) continue;
    seen.add(slug);
    const serverStock = stockBySlug[slug];
    merged.unshift({
      id: ov.id || slug,
      slug,
      name: ov.name,
      category: (ov.category as Category) || "bhakhri",
      image: ov.image || plain,
      gallery: ov.gallery && ov.gallery.length > 0 ? ov.gallery : [ov.image || plain],
      tagline: ov.tagline || ov.name,
      description:
        ov.description || `Handcrafted, slow-roasted ${ov.name} prepared with authentic ingredients.`,
      notes: Array.isArray(ov.notes) ? ov.notes : ["Handmade", "Roasted", "Crisp"],
      price: Number(ov.price ?? 0),
      ...(ov.salePrice ? { salePrice: Number(ov.salePrice) } : {}),
      weight: ov.weight || "200 g",
      stock:
        serverStock !== undefined
          ? Number(serverStock)
          : ov.stock !== undefined
            ? Number(ov.stock)
            : 40,
      rating: ov.rating ? Number(ov.rating) : 4.9,
      badge: ov.badge || "New Arrival",
      family: ov.family || "Handcrafted Special",
      sku: ov.sku || `SHM-${slug.toUpperCase()}`,
    });
  }

  saveStoredProducts(merged);
}

let hasFetchedProductsFromServer = false;

export async function syncProductsFromServer(force = false): Promise<void> {
  if (typeof window === "undefined") return;
  if (hasFetchedProductsFromServer && !force) return;
  hasFetchedProductsFromServer = true;
  try {
    const res = await fetch("/api/products.php", {
      method: "GET",
      cache: "no-store",
    });
    const ct = res.headers.get("content-type") ?? "";
    if (!res.ok || !ct.includes("application/json")) return;
    const data = (await res.json()) as RemoteProductsSnapshot;
    applyRemoteProductsSnapshot(data);
  } catch {
    // Non-blocking fallback for local Vite dev without PHP
  }
}

/* ---------------- Dynamic Product Storage API ---------------- */

export function getStoredProducts(): Product[] {
  if (typeof window === "undefined") return initialProducts;
  try {
    const deleted = getDeletedProductSlugs();
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) {
      const initial = initialProducts.filter((ip) => !deleted.has(ip.slug));
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const seen = new Set<string>();
      const deduplicated: Product[] = [];
      for (const item of parsed) {
        const key = item.slug || item.id;
        if (key && !seen.has(key) && !deleted.has(key)) {
          seen.add(key);
          const canonical = initialProducts.find((ip) => ip.slug === key);
          if (canonical) {
            deduplicated.push({
              ...canonical,
              ...item,
              image: item.image || canonical.image,
              gallery: canonical.gallery && canonical.gallery.length > 0 ? canonical.gallery : (item.gallery || [canonical.image]),
              tagline: item.tagline || canonical.tagline,
              description: item.description || canonical.description,
              features: canonical.features,
              price: item.price ?? canonical.price,
              stock: item.stock ?? canonical.stock,
              weight: item.weight || canonical.weight,
            });
          } else {
            deduplicated.push(item);
          }
        }
      }
      // Make sure non-deleted initialProducts are always present
      for (const ip of initialProducts) {
        if (!seen.has(ip.slug) && !deleted.has(ip.slug)) {
          seen.add(ip.slug);
          deduplicated.push(ip);
        }
      }
      return deduplicated;
    }
    return initialProducts.filter((ip) => !deleted.has(ip.slug));
  } catch {
    return initialProducts;
  }
}

export function saveStoredProducts(list: Product[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent("saihira:products-updated", { detail: list }));
    if ("BroadcastChannel" in window) {
      try {
        const bc = new BroadcastChannel("saihira_sync_bus");
        bc.postMessage({ type: "products-updated" });
        bc.close();
      } catch (err) {
        void err;
      }
    }
  } catch (e) {
    console.error("Failed to save products to localStorage:", e);
  }
}

export function addProduct(p: Partial<Product> & { name: string; price: number }): Product {
  const current = getStoredProducts();
  const baseSlug =
    p.slug ||
    p.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  let slug = baseSlug;
  let counter = 1;
  while (current.some((item) => item.slug === slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }
  const id = p.id || `prod-${Date.now().toString().slice(-6)}`;

  const created: Product = {
    id,
    slug,
    name: p.name,
    category: p.category || "bhakhri",
    image: p.image || plain,
    gallery: p.gallery && p.gallery.length > 0 ? p.gallery : [p.image || plain],
    tagline: p.tagline || p.name,
    description:
      p.description || `Handcrafted, slow-roasted ${p.name} prepared with authentic ingredients.`,
    notes: Array.isArray(p.notes)
      ? p.notes
      : typeof p.notes === "string"
        ? (p.notes as string)
            .split(/[·,]+/)
            .map((s: string) => s.trim())
            .filter(Boolean)
        : ["Handmade", "Roasted", "Crisp"],
    price: Number(p.price),
    salePrice: p.salePrice ? Number(p.salePrice) : undefined,
    weight: p.weight || "200 g",
    stock: p.stock !== undefined ? Number(p.stock) : 40,
    rating: p.rating ? Number(p.rating) : 4.9,
    badge: p.badge || "New Arrival",
    family: p.family || "Handcrafted Special",
    sku: p.sku || `SHM-${slug.toUpperCase()}`,
  };

  const updated = [created, ...current];
  saveStoredProducts(updated);
  const deleted = getDeletedProductSlugs();
  if (deleted.delete(created.slug)) saveDeletedProductSlugs(deleted);
  productSyncHandler?.({ type: "upsert", product: created });
  return created;
}

export function updateProduct(slugOrId: string, updates: Partial<Product>): Product | null {
  const current = getStoredProducts();
  let updatedProduct: Product | null = null;
  const updated = current.map((p) => {
    if (p.slug === slugOrId || p.id === slugOrId) {
      const merged: Product = {
        ...p,
        ...updates,
        notes: Array.isArray(updates.notes)
          ? updates.notes
          : typeof updates.notes === "string"
            ? (updates.notes as string)
                .split(/[·,]+/)
                .map((s: string) => s.trim())
                .filter(Boolean)
            : p.notes,
      };
      updatedProduct = merged;
      return merged;
    }
    return p;
  });

  if (updatedProduct) {
    saveStoredProducts(updated);
    productSyncHandler?.({ type: "upsert", product: updatedProduct });
  }
  return updatedProduct;
}

export function deleteProduct(slugOrId: string): boolean {
  const current = getStoredProducts();
  const target = current.find((p) => p.slug === slugOrId || p.id === slugOrId);
  const filtered = current.filter((p) => p.slug !== slugOrId && p.id !== slugOrId);
  if (filtered.length !== current.length) {
    const slug = target?.slug || slugOrId;
    const deleted = getDeletedProductSlugs();
    deleted.add(slug);
    saveDeletedProductSlugs(deleted);
    saveStoredProducts(filtered);
    productSyncHandler?.({ type: "delete", slug });
    return true;
  }
  return false;
}

export function resetProductsCatalog(): Product[] {
  saveDeletedProductSlugs(new Set());
  saveStoredProducts(initialProducts);
  productSyncHandler?.({ type: "reset" });
  return initialProducts;
}

export function useProducts(): Product[] {
  const [list, setList] = useState<Product[]>(getStoredProducts());

  useEffect(() => {
    const sync = () => setList(getStoredProducts());
    window.addEventListener("saihira:products-updated", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);

    let bc: BroadcastChannel | null = null;
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      try {
        bc = new BroadcastChannel("saihira_sync_bus");
        bc.onmessage = () => sync();
      } catch (err) {
        void err;
      }
    }

    return () => {
      window.removeEventListener("saihira:products-updated", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
      if (bc) bc.close();
    };
  }, []);

  return list;
}

// Backward compatibility export
export const products: Product[] = initialProducts;

export const getProduct = (slug: string): Product | undefined => {
  return (
    getStoredProducts().find((p) => p.slug === slug || p.id === slug) ||
    initialProducts.find((p) => p.slug === slug)
  );
};

export const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;
