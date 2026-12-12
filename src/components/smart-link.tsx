import Link from "next/link";
import type { ReactNode } from "react";
import { isExternalHref } from "@/lib/shared";

type Props = {
  href: string;
  className?: string;
  children: ReactNode;
  rel?: string;
};

/**
 * Renders a Next.js <Link> for internal routes, a plain <a> for `/keystatic`
 * (so Keystatic loads without retaining the site's Tailwind stylesheet), and
 * a safe new-tab <a> for external URLs.
 */
export function SmartLink({ href, className, children, rel }: Props) {
  const target = href.trim() || "/";
  if (isExternalHref(target)) {
    return (
      <a href={target} target="_blank" rel={rel ?? "noopener noreferrer"} className={className}>
        {children}
      </a>
    );
  }
  if (target.startsWith("/keystatic")) {
    return (
      <a href={target} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={target} className={className}>
      {children}
    </Link>
  );
}
