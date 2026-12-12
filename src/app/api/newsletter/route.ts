import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  await ensureSeeded();
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : "";

  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 160) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  await db
    .insert(newsletterSubscribers)
    .values({ email, name: name || null })
    .onConflictDoNothing({ target: newsletterSubscribers.email });

  return Response.json({ ok: true });
}
