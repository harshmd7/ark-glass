import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { AdminModel } from "@/lib/models";
import { createAdminSession } from "@/lib/auth";

const schema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

const attempts = new Map<string, { count: number; resetAt: number }>();

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  const state = attempts.get(ip);
  if (state && state.resetAt > Date.now() && state.count >= 5) {
    return NextResponse.json({ error: "Too many login attempts. Try again later." }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid login details" }, { status: 400 });
  }

  await connectDB();
  const admin = await AdminModel.findOne({ email: parsed.data.email.toLowerCase() });
  if (!admin) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
  const valid = await bcrypt.compare(parsed.data.password, admin.passwordHash);
  if (!valid) {
    const current = attempts.get(ip);
    attempts.set(ip, {
      count: (current && current.resetAt > Date.now() ? current.count : 0) + 1,
      resetAt: Date.now() + 15 * 60 * 1000,
    });
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
  attempts.delete(ip);
  await createAdminSession(admin._id.toString());
  return NextResponse.json({ ok: true });
}
