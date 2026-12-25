import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { ProductModel, CategoryModel } from "@/lib/models";
import { getAdminSession } from "@/lib/auth";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function GET(request: Request) {
  await connectDB();
  const url = new URL(request.url);
  const includeHidden = url.searchParams.get("includeHidden") === "true" && Boolean(await getAdminSession());
  const category = url.searchParams.get("category");
  const search = url.searchParams.get("search");
  const featured = url.searchParams.get("featured");
  const query: Record<string, unknown> = includeHidden ? {} : { visible: true };
  if (featured === "true") query.featured = true;
  if (search) query.name = { $regex: search, $options: "i" };
  if (category) {
    const categoryDoc = await CategoryModel.findOne({ slug: category });
    if (categoryDoc) query.category = categoryDoc._id;
  }
  const products = await ProductModel.find(query).populate("category", "name slug").sort({ createdAt: -1 }).lean();
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = z.object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().min(10).max(5000),
    price: z.number().finite().min(0),
    quantity: z.number().int().min(0),
    category: z.string().min(1),
    images: z.array(z.url()).max(10).default([]),
    featured: z.boolean().default(false),
    visible: z.boolean().default(true),
  }).safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid product details" }, { status: 400 });
  await connectDB();
  if (!(await CategoryModel.exists({ _id: parsed.data.category }))) {
    return NextResponse.json({ error: "Category not found" }, { status: 400 });
  }
  try {
    const product = await ProductModel.create({ ...parsed.data, slug: slugify(parsed.data.name) });
    return NextResponse.json(product, { status: 201 });
  } catch {
    return NextResponse.json({ error: "A product with this name already exists" }, { status: 409 });
  }
}
