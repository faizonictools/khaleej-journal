import { makeRouteHandler } from "@keystatic/next/route-handler";
import config, { isGithubStorage } from "../../../../../keystatic.config";
import { isPublicDeployment } from "@/lib/site-url";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

let cachedHandler: ReturnType<typeof makeRouteHandler> | null = null;

function getHandler(): ReturnType<typeof makeRouteHandler> | null {
  if (isPublicDeployment() && !isGithubStorage) {
    return null;
  }
  if (!cachedHandler) {
    cachedHandler = makeRouteHandler({ config });
  }
  return cachedHandler;
}

export async function GET(req: Request) {
  try {
    const handler = getHandler();
    if (!handler) {
      return Response.json(
        { error: "Keystatic GitHub mode is not configured on this deployment." },
        { status: 403 },
      );
    }
    return await handler.GET(req);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Keystatic configuration error.";
    return Response.json({ error: message }, { status: 503 });
  }
}

export async function POST(req: Request) {
  try {
    const handler = getHandler();
    if (!handler) {
      return Response.json(
        { error: "Keystatic GitHub mode is not configured on this deployment." },
        { status: 403 },
      );
    }
    return await handler.POST(req);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Keystatic configuration error.";
    return Response.json({ error: message }, { status: 503 });
  }
}
