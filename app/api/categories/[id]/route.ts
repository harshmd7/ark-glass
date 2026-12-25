import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { CategoryModel, ProductModel } from "@/lib/models";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const parsed = z.object({ name: z.string().trim().min(2).max(80) }).safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  await connectDB();
  const slug = parsed.data.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const category = await CategoryModel.findByIdAndUpdate(id, { name: parsed.data.name, slug }, { new: true, runValidators: true });
  return category ? NextResponse.json(category) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await getAdminSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  await connectDB();
  if (await ProductModel.exists({ category: id })) {
    return NextResponse.json({ error: "Move or delete products in this category first" }, { status: 409 });
  }
  const category = await CategoryModel.findByIdAndDelete(id);
  return category ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
