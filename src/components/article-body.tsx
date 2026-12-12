import Markdoc, { type Config, type Node as MarkdocNode } from "@markdoc/markdoc";
import Link from "next/link";
import React, { type ReactNode } from "react";
import { isExternalHref, sanitizeHttpUrl } from "@/lib/shared";

function Callout({
  tone = "tip",
  title,
  body,
}: {
  tone?: "tip" | "note" | "warning";
  title?: string;
  body: string;
}) {
  const styles: Record<string, { box: string; title: string; icon: string }> = {
    tip: {
      box: "border-teal-700/40 bg-teal-700/5",
      title: "text-teal-800",
      icon: "💡",
    },
    note: {
      box: "border-gold-500/50 bg-sand-100",
      title: "text-ink-900",
      icon: "📌",
    },
    warning: {
      box: "border-amber-500/50 bg-amber-50",
      title: "text-amber-900",
      icon: "⚠️",
    },
  };
  const s = styles[tone] ?? styles.tip;
  return (
    <div className={`my-6 rounded-2xl border-l-4 p-5 ${s.box}`}>
      {title && (
        <p className={`mb-1.5 flex items-center gap-2 text-sm font-bold ${s.title}`}>
          <span aria-hidden>{s.icon}</span>
          {title}
        </p>
      )}
      <p className="!mb-0 whitespace-pre-line text-sm leading-6 text-ink-700">{body}</p>
    </div>
  );
}

function CtaBox({
  eyebrow,
  title,
  description,
  buttonLabel = "Learn more",
  buttonUrl,
  sponsored = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  buttonLabel?: string;
  buttonUrl: string;
  sponsored?: boolean;
}) {
  const safeUrl = sanitizeHttpUrl(buttonUrl);
  return (
    <div className="my-7 flex flex-col gap-4 rounded-2xl border border-gold-500/40 bg-sand-100 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        {eyebrow && (
          <p className="!mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">
            {eyebrow}
          </p>
        )}
        <p className="!mb-1 font-serif text-lg font-bold text-ink-900">{title}</p>
        {description && <p className="!mb-0 text-sm leading-6 text-ink-700">{description}</p>}
      </div>
      {safeUrl && (
        <a
          href={safeUrl}
          target="_blank"
          rel={sponsored ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}
          className="shrink-0 rounded-xl bg-teal-700 px-5 py-2.5 text-center text-sm font-semibold !text-white !no-underline shadow-sm hover:bg-teal-800"
        >
          {buttonLabel}
        </a>
      )}
    </div>
  );
}

function buildLinkComponent(sponsorNofollow: boolean) {
  return function ArticleLink({
    href = "",
    title,
    children,
  }: {
    href?: string;
    title?: string;
    children?: ReactNode;
  }) {
    if (!href) return <>{children}</>;
    if (href.startsWith("/") || href.startsWith("#")) {
      return (
        <Link href={href} title={title}>
          {children}
        </Link>
      );
    }
    if (!isExternalHref(href)) return <>{children}</>;
    const safe = href.startsWith("mailto:") || href.startsWith("tel:") ? href : sanitizeHttpUrl(href);
    if (!safe) return <>{children}</>;
    return (
      <a
        href={safe}
        title={title}
        target="_blank"
        rel={sponsorNofollow ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}
      >
        {children}
      </a>
    );
  };
}

const markdocConfig: Config = {
  nodes: {
    link: {
      render: "ArticleLink",
      attributes: {
        href: { type: String, required: true },
        title: { type: String },
      },
    },
  },
  tags: {
    callout: {
      render: "Callout",
      attributes: {
        tone: { type: String, default: "tip" },
        title: { type: String },
        body: { type: String, required: true },
      },
    },
    ctaBox: {
      render: "CtaBox",
      attributes: {
        eyebrow: { type: String },
        title: { type: String, required: true },
        description: { type: String },
        buttonLabel: { type: String, default: "Learn more" },
        buttonUrl: { type: String, required: true },
        sponsored: { type: Boolean, default: false },
      },
    },
  },
};

export function ArticleBody({
  node,
  sponsorNofollow = false,
}: {
  node: MarkdocNode;
  sponsorNofollow?: boolean;
}) {
  const renderable = Markdoc.transform(node, markdocConfig);
  const ArticleLink = buildLinkComponent(sponsorNofollow);

  return (
    <div className="article-body">
      {Markdoc.renderers.react(renderable, React, {
        components: {
          ArticleLink,
          Callout,
          CtaBox,
        },
      })}
    </div>
  );
}
