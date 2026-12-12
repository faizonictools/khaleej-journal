import type { ReactNode } from "react";

/**
 * Minimal root layout shared by both the public site (`(site)`) and `/keystatic`.
 * Styling and site chrome live inside `src/app/(site)/layout.tsx` so Keystatic's
 * own admin UI renders cleanly without Tailwind CSS resets or the blog header/footer.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
