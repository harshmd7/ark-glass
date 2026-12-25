import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { ProductModel } from "@/lib/models";
import { getAdminSession } from "@/lib/auth";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  await connectDB();
  const { id } = await context.params;
  const query = /^[a-f\d]{24}$/i.test(id) ? { $or: [{ _id: id }, { slug: id }], visible: true } : { slug: id, visible: true };
  const product = await ProductModel.findOne(query).populate("category", "name slug").lean();
  return product ? NextResponse.json(product) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const parsed = z.object({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().min(10).max(5000).optional(),
    price: z.number().finite().min(0).optional(),
    quantity: z.number().int().min(0).optional(),
    category: z.string().optional(),
    images: z.array(z.url()).max(10).optional(),
    featured: z.boolean().optional(),
    visible: z.boolean().optional(),
  }).safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid product details" }, { status: 400 });
  await connectDB();
  const updates: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.name) updates.slug = parsed.data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const product = await ProductModel.findByIdAndUpdate(id, updates, { new: true, runValidators: true }).populate("category", "name slug");
  return product ? NextResponse.json(product) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  await connectDB();
  const product = await ProductModel.findByIdAndDelete(id);
  return product ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
