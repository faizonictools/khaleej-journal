import { getReader } from "@/lib/cms";
import { incrementPostView } from "@/lib/data";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ slug: string }> };

export async function POST(_req: Request, ctx: Ctx) {
  const { slug } = await ctx.params;
  if (!slug || slug.length > 120 || !/^[a-z0-9-]+$/i.test(slug)) {
    return Response.json({ ok: false }, { status: 400 });
  }

  // Only count views for real, published Keystatic articles.
  const entry = await getReader().collections.posts.read(slug);
  if (!entry || entry.status !== "published") {
    return Response.json({ ok: false }, { status: 404 });
  }

  await incrementPostView(slug);
  return Response.json({ ok: true });
}
