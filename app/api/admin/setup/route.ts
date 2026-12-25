import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { AdminModel } from "@/lib/models";

export async function POST(request: Request) {
  const setupKey = request.headers.get("x-setup-key");
  if (!process.env.ADMIN_SETUP_KEY || setupKey !== process.env.ADMIN_SETUP_KEY) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const schema = z.object({ email: z.email(), password: z.string().min(12) });
  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "A valid email and 12-character password are required" }, { status: 400 });
  }
  await connectDB();
  if (await AdminModel.countDocuments()) {
    return NextResponse.json({ error: "Admin account already exists" }, { status: 409 });
  }
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await AdminModel.create({ email: parsed.data.email.toLowerCase(), passwordHash });
  return NextResponse.json({ ok: true });
}
