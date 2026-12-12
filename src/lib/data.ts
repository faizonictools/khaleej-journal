import { count, desc, eq, sql, sum } from "drizzle-orm";
import { db } from "@/db";
import { inquiries, newsletterSubscribers, postViews } from "@/db/schema";
import { ensureSeeded } from "@/lib/seed";

export type InquiryRow = typeof inquiries.$inferSelect;
export type SubscriberRow = typeof newsletterSubscribers.$inferSelect;

/** Returns a map of `slug -> view count` for all tracked articles. */
export async function getAllPostViews(): Promise<Record<string, number>> {
  await ensureSeeded();
  const rows = await db.select({ slug: postViews.slug, views: postViews.views }).from(postViews);
  const map: Record<string, number> = {};
  for (const r of rows) map[r.slug] = Number(r.views);
  return map;
}

/** Atomically increments an article's view count (creates row if first view). */
export async function incrementPostView(slug: string): Promise<void> {
  await ensureSeeded();
  await db
    .insert(postViews)
    .values({ slug, views: 1, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: postViews.slug,
      set: {
        views: sql`${postViews.views} + 1`,
        updatedAt: new Date(),
      },
    });
}

export async function getInboxStats() {
  await ensureSeeded();
  const [totalViews] = await db.select({ value: sum(postViews.views) }).from(postViews);
  const [subscriberCount] = await db.select({ value: count() }).from(newsletterSubscribers);
  const [newInquiryCount] = await db
    .select({ value: count() })
    .from(inquiries)
    .where(eq(inquiries.status, "new"));
  const [totalInquiryCount] = await db.select({ value: count() }).from(inquiries);

  return {
    views: Number(totalViews?.value ?? 0),
    subscribers: Number(subscriberCount?.value ?? 0),
    newInquiries: Number(newInquiryCount?.value ?? 0),
    totalInquiries: Number(totalInquiryCount?.value ?? 0),
  };
}

export async function getRecentInquiries(limit = 30): Promise<InquiryRow[]> {
  await ensureSeeded();
  return db.select().from(inquiries).orderBy(desc(inquiries.createdAt)).limit(limit);
}

export async function getRecentSubscribers(limit = 50): Promise<SubscriberRow[]> {
  await ensureSeeded();
  return db
    .select()
    .from(newsletterSubscribers)
    .orderBy(desc(newsletterSubscribers.createdAt))
    .limit(limit);
}
