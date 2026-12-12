import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { getContactPage } from "@/lib/cms";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  await ensureSeeded();
  const body = await req.json().catch(() => null);
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

  const name = str(body?.name, 100);
  const email = str(body?.email, 160).toLowerCase();
  const type = str(body?.type, 40);
  const subject = str(body?.subject, 160);
  const message = str(body?.message, 4000);

  if (name.length < 2) return Response.json({ error: "Please enter your name." }, { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const contactConfig = await getContactPage();
  const allowedTypes = contactConfig.inquiryTopics.map((t) => t.value);
  if (!allowedTypes.includes(type)) {
    return Response.json({ error: "Please choose a valid inquiry topic." }, { status: 400 });
  }
  if (subject.length < 3) {
    return Response.json({ error: "Please add a short subject line." }, { status: 400 });
  }
  if (message.length < 10) {
    return Response.json({ error: "Please write a slightly longer message." }, { status: 400 });
  }

  await db.insert(inquiries).values({
    name,
    email,
    type,
    subject,
    message,
    status: "new",
  });

  return Response.json({ ok: true });
}
