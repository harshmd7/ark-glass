import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { CategoryModel, ProductModel } from "@/lib/models";
import { getAdminSession } from "@/lib/auth";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  await connectDB();
  const categories = await CategoryModel.find().sort({ name: 1 }).lean();
  return NextResponse.json(categories);
}

export async function POST(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = z.object({ name: z.string().trim().min(2).max(80) }).safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Category name is required" }, { status: 400 });
  }
  await connectDB();
  try {
    const category = await CategoryModel.create({
      name: parsed.data.name,
      slug: slugify(parsed.data.name),
    });
    return NextResponse.json(category, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Category already exists" }, { status: 409 });
  }
}
