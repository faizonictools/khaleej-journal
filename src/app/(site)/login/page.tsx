import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/auth";
import { isPublicDeployment } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export const metadata = { title: "Editor sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const target = next && next.startsWith("/") ? next : "/admin";
  const user = await getCurrentUser();
  if (user?.role === "admin") redirect(target);

  return (
    <main className="mx-auto grid max-w-4xl gap-12 px-6 py-16 md:grid-cols-2 md:items-start">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">Editorial desk</p>
        <h1 className="mt-3 font-serif text-4xl font-bold text-ink-900">Inbox &amp; analytics sign in</h1>
        <p className="mt-4 text-ink-700">
          Sign in to review contact inquiries, newsletter subscribers and live article view counts. To write or edit
          articles, pages, menus and site settings, open{" "}
          <a href="/keystatic" className="font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-800">
            Keystatic CMS
          </a>
          .
        </p>

        {!isPublicDeployment() && (
          <div className="mt-8 rounded-2xl border border-gold-500/40 bg-gold-300/20 p-5 text-sm text-ink-900">
            <p className="font-semibold">Demo admin credentials</p>
            <p className="mt-2 text-ink-700">
              Email: <code className="font-mono">admin@khaleejjournal.ae</code>
            </p>
            <p className="mt-1 text-ink-700">
              Password: <code className="font-mono">Admin@2026</code>
            </p>
          </div>
        )}
      </div>

      <div className="rounded-3xl border border-ink-900/10 bg-white p-8 shadow-lg md:p-10">
        <AuthForm next={target} />
        <p className="mt-6 text-center text-xs text-ink-500">
          <Link href="/" className="hover:underline">
            ← Return to homepage
          </Link>
        </p>
      </div>
    </main>
  );
}
