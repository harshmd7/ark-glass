import { cache } from "react";
import { connection } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { ProductModel } from "@/lib/models";

export type PublicProduct = {
  name: string;
  slug: string;
  description: string;
  price: number | null;
  quantity: number | null;
  images: string[];
  category: { name: string } | null;
};

export const getPublicProduct = cache(async (slug: string): Promise<PublicProduct | null> => {
  await connection();
  await connectDB();

  const product = await ProductModel.findOne({ slug, visible: true })
    .select("name slug description price quantity images category")
    .populate<{ category: { name: string } | null }>("category", "name")
    .lean();

  if (!product) return null;
  return {
    name: product.name,
    slug: product.slug,
    description: product.description,
    price: typeof product.price === "number" ? product.price : null,
    quantity: typeof product.quantity === "number" ? product.quantity : null,
    images: product.images ?? [],
    category: product.category ? { name: product.category.name } : null,
  };
});

export async function getPublicProductSlugs() {
  await connection();
  await connectDB();

  const products = await ProductModel.find({ visible: true })
    .select("slug updatedAt")
    .lean();
  return products.map(({ slug, updatedAt }) => ({ slug, updatedAt }));
}
