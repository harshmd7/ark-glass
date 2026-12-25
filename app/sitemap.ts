import type { MetadataRoute } from "next";
import { getPublicProductSlugs } from "@/lib/public-products";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getSiteUrl();
  const products = await getPublicProductSlugs();
  const staticPages = ["", "/products", "/about", "/contact"];

  return [
    ...staticPages.map((path) => ({
      url: new URL(path, base).toString(),
      changeFrequency: path === "/products" ? "weekly" as const : "monthly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...products.map(({ slug, updatedAt }) => ({
      url: new URL(`/products/${encodeURIComponent(slug)}`, base).toString(),
      lastModified: updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
