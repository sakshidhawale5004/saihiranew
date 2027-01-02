import { describe, it, expect } from "vitest";
import { initialProducts, getStoredProducts } from "@/lib/products";
import fs from "fs";
import path from "path";

describe("Product Images and Gallery Verification", () => {
  it("should have valid images and non-empty gallery for all products", () => {
    const products = initialProducts;
    expect(products.length).toBeGreaterThanOrEqual(53);

    let wetransferImagesCount = 0;
    let studioImagesCount = 0;

    for (const p of products) {
      expect(p.image).toBeDefined();
      expect(p.image.length).toBeGreaterThan(0);
      expect(p.gallery).toBeDefined();
      expect(Array.isArray(p.gallery)).toBe(true);
      expect(p.gallery!.length).toBeGreaterThanOrEqual(1);

      for (const imgUrl of p.gallery!) {
        if (imgUrl.startsWith("/")) {
          const decoded = decodeURIComponent(imgUrl);
          const fullPath = imgUrl.startsWith("/src/")
            ? path.resolve("." + decoded)
            : path.resolve("public" + decoded);
          expect(fs.existsSync(fullPath)).toBe(true);

          if (imgUrl.startsWith("/wetransfer_bhakhris_2026-11-12_0630")) {
            wetransferImagesCount++;
          } else if (!imgUrl.startsWith("/src/")) {
            studioImagesCount++;
          }
        }
      }
    }

    // Verify wetransfer and new studio photos
    expect(wetransferImagesCount).toBeGreaterThanOrEqual(115);
    expect(studioImagesCount).toBeGreaterThanOrEqual(20);
  });

  it("should cap every product gallery at 5 images or fewer", () => {
    for (const p of initialProducts) {
      expect(p.gallery?.length ?? 0, p.slug).toBeLessThanOrEqual(5);
    }
  });

  it("should exclude removed misleading images, map Methi/Bajari Methi correctly, and keep per-product ticks accurate", () => {
    const removedUrls = [
      "/wetransfer_bhakhris_2026-11-12_0630/Methi/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/PLAIN/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Kotmir%20Marcha/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Mari/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/PAV%20BHAJI/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Pani%20Puri/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Bajari%20Methi/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Koki%20Bites/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Lola%20Bites/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Onion%20Pepper/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Jav/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Jaggery/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Garlic/5.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/CHILLI%20GARLIC/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/FARALI/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Khakhras/OATS/6.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Methi/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Methi/3.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Methi/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Jeera/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Jeera/3.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Jeera/4.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Masala/2.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Masala/3.jpg",
      "/wetransfer_bhakhris_2026-11-12_0630/Gluten%20Free%20Bhakhri/Masala/4.jpg",
    ];
    for (const p of initialProducts) {
      for (const bad of removedUrls) {
        expect(p.gallery).not.toContain(bad);
      }
    }
    const farali = initialProducts.find((p) => p.slug === "farali-khakhra");
    expect(farali?.features?.some((f) => /whole wheat/i.test(f))).toBe(false);
    expect(farali?.features).toContain("Roasted (Not Fried)");

    const mug = initialProducts.find((p) => p.slug === "mug-khakhra");
    expect(mug?.features).toContain("Roasted (Not Fried)");

    const bajariRotla = initialProducts.find((p) => p.slug === "bajari-rotla");
    expect(bajariRotla?.features?.some((f) => /desi gud/i.test(f))).toBe(false);

    const bajariGudRotla = initialProducts.find((p) => p.slug === "bajari-gud-rotla");
    expect(bajariGudRotla?.features?.some((f) => /desi gud/i.test(f))).toBe(true);

    const koki = initialProducts.find((p) => p.slug === "koki-bites-bhakhri");
    expect(koki?.features?.some((f) => /ancient millets/i.test(f))).toBe(false);

    const mobileRagi = initialProducts.find((p) => p.slug === "mobile-raagi-khakhra");
    expect(mobileRagi?.features?.some((f) => /wheat/i.test(f))).toBe(false);
  });

  it("should preserve gallery array in getStoredProducts", () => {
    const stored = getStoredProducts();
    const methi = stored.find((p) => p.slug === "methi-bhakhri");
    expect(methi).toBeDefined();
    expect(methi?.gallery?.length).toBe(5);

    // Verify trimmed galleries
    const koki = stored.find((p) => p.slug === "gluten-free-koki-bites-bhakhri");
    expect(koki?.gallery?.length).toBe(5);

    const methiKhakhra = stored.find((p) => p.slug === "methi-khakhra");
    expect(methiKhakhra?.image).toBe("/wetransfer_bhakhris_2026-11-12_0630/Khakhras/METHI/1.jpg");
    expect(methiKhakhra?.gallery?.length).toBe(4);

    const bajariMethiKhakhra = stored.find((p) => p.slug === "bajri-methi-khakhra");
    expect(bajariMethiKhakhra?.image).toBe("/methi%20khakra/methi%20khakra%20(2).webp");
    expect(bajariMethiKhakhra?.gallery?.length).toBe(5);

    const plainKhakhra = stored.find((p) => p.slug === "plain-khakhra");
    expect(plainKhakhra?.gallery?.length).toBe(5);

    const bajari = stored.find((p) => p.slug === "bajari-bhakhri");
    expect(bajari?.gallery?.length).toBe(5);

    const kotmir = stored.find((p) => p.slug === "gluten-free-kotmir-marcha-bhakhri");
    expect(kotmir?.gallery?.length).toBe(5);

    const jeera = stored.find((p) => p.slug === "jeera-bhakhri");
    expect(jeera?.gallery?.length).toBe(5);
  });
});
