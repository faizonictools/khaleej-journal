import { eq } from "drizzle-orm";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, ctx: Ctx) {
  const user = await getCurrentUser();
  if (user?.role !== "admin") return Response.json({ error: "Admins only." }, { status: 403 });

  const { id } = await ctx.params;
  const inquiryId = Number(id);
  if (!Number.isInteger(inquiryId)) return Response.json({ error: "Invalid id." }, { status: 400 });

  const body = await req.json().catch(() => ({}));
  const status = typeof body?.status === "string" ? body.status : "";
  if (!["new", "read", "archived"].includes(status)) {
    return Response.json({ error: "Invalid status." }, { status: 400 });
  }

  await db.update(inquiries).set({ status }).where(eq(inquiries.id, inquiryId));
  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const user = await getCurrentUser();
  if (user?.role !== "admin") return Response.json({ error: "Admins only." }, { status: 403 });

  const { id } = await ctx.params;
  const inquiryId = Number(id);
  if (!Number.isInteger(inquiryId)) return Response.json({ error: "Invalid id." }, { status: 400 });

  await db.delete(inquiries).where(eq(inquiries.id, inquiryId));
  return Response.json({ ok: true });
}
