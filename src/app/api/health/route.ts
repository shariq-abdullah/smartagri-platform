import db from "@/lib/db";
import { accountsConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!accountsConfigured)
    return Response.json({ accounts: "setup-required" }, { status: 503 });
  try {
    await db.prepare("SELECT 1 FROM users LIMIT 1").get();
    return Response.json({ accounts: "ready" });
  } catch {
    return Response.json({ accounts: "storage-unavailable" }, { status: 503 });
  }
}
