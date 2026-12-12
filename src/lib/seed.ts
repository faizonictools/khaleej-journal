import { count, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { inquiries, newsletterSubscribers, postViews, users } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { seedAdmins, seedInquiries, seedPostViews, seedSubscribers } from "@/lib/seed-content";

const DAY = 24 * 60 * 60 * 1000;

/**
 * Ensures runtime tables exist on a fresh PostgreSQL database so deployments on
 * Vercel/Neon/Railway/Render work immediately without running CLI migrations.
 * Kept in sync with src/db/schema.ts.
 */
async function ensureSchema(): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "users" (
      "id" serial PRIMARY KEY NOT NULL,
      "name" text NOT NULL,
      "email" text NOT NULL UNIQUE,
      "password_hash" text NOT NULL,
      "role" text DEFAULT 'admin' NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "sessions" (
      "token" text PRIMARY KEY NOT NULL,
      "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
      "expires_at" timestamp with time zone NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "post_views" (
      "slug" text PRIMARY KEY NOT NULL,
      "views" integer DEFAULT 0 NOT NULL,
      "updated_at" timestamp with time zone DEFAULT now() NOT NULL
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "newsletter_subscribers" (
      "id" serial PRIMARY KEY NOT NULL,
      "email" text NOT NULL UNIQUE,
      "name" text,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL
    )
  `);

  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "inquiries" (
      "id" serial PRIMARY KEY NOT NULL,
      "name" text NOT NULL,
      "email" text NOT NULL,
      "type" text DEFAULT 'general' NOT NULL,
      "subject" text NOT NULL,
      "message" text NOT NULL,
      "status" text DEFAULT 'new' NOT NULL,
      "created_at" timestamp with time zone DEFAULT now() NOT NULL
    )
  `);
}

/** Inserts initial view counts, admin account, newsletter subscribers and inquiries. Idempotent. */
export async function seedDemoData(): Promise<void> {
  await ensureSchema();
  const now = Date.now();

  // Initial article view counts (articles themselves live in Keystatic `src/content/posts/`).
  for (const [slug, views] of Object.entries(seedPostViews)) {
    await db
      .insert(postViews)
      .values({ slug, views })
      .onConflictDoNothing({ target: postViews.slug });
  }

  // Editorial admin account (supports optional ADMIN_EMAIL / ADMIN_PASSWORD overrides on deploy).
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  const adminsToSeed =
    envEmail && envPassword
      ? [{ name: "Editorial Admin", email: envEmail, password: envPassword, role: "admin" }]
      : seedAdmins;

  for (const admin of adminsToSeed) {
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, admin.email))
      .limit(1);
    if (existing) continue;

    await db
      .insert(users)
      .values({
        name: admin.name,
        email: admin.email,
        passwordHash: await hashPassword(admin.password),
        role: admin.role,
      })
      .onConflictDoNothing({ target: users.email });
  }

  // Sample newsletter readers.
  for (const sub of seedSubscribers) {
    await db
      .insert(newsletterSubscribers)
      .values({ name: sub.name, email: sub.email })
      .onConflictDoNothing({ target: newsletterSubscribers.email });
  }

  // Sample contact inquiries (only insert when table is empty).
  const [inqCount] = await db.select({ value: count() }).from(inquiries);
  if (Number(inqCount?.value ?? 0) === 0) {
    for (const item of seedInquiries) {
      await db.insert(inquiries).values({
        name: item.name,
        email: item.email,
        type: item.type,
        subject: item.subject,
        message: item.message,
        status: item.status,
        createdAt: new Date(now - item.daysAgo * DAY),
      });
    }
  }
}

let seeding: Promise<void> | null = null;

/** Creates runtime tables if missing and seeds demo data once per process when empty. */
export async function ensureSeeded(): Promise<void> {
  if (!seeding) {
    seeding = (async () => {
      await ensureSchema();
      const [row] = await db.select({ value: count() }).from(postViews);
      if (Number(row?.value ?? 0) === 0) {
        await seedDemoData();
      }
    })().catch((error) => {
      seeding = null;
      throw error;
    });
  }
  await seeding;
}
