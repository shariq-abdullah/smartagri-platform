import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/db";
import { setSession, accountsConfigured, accountsMessage } from "@/lib/auth";
export async function POST(req: Request) {
  try {
    const { name, email, password } =
      (await req.json().catch(() => null)) || {};
    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      typeof email !== "string" ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      typeof password !== "string" ||
      password.length < 8
    )
      return NextResponse.json(
        {
          error:
            "Enter a name, valid email and password with at least 8 characters.",
        },
        { status: 400 },
      );
    if (!accountsConfigured)
      return NextResponse.json({ error: accountsMessage }, { status: 503 });
    const result = await db
      .prepare("INSERT INTO users(email,name,password_hash) VALUES(?,?,?)")
      .run(
        email.toLowerCase().trim(),
        name.trim(),
        await bcrypt.hash(password, 12),
      );
    await setSession(Number(result.lastInsertRowid));
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (
      String(e).includes("UNIQUE") ||
      (e as { code?: string })?.code === "23505"
    )
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 },
      );
    return NextResponse.json({ error: accountsMessage }, { status: 503 });
  }
}
