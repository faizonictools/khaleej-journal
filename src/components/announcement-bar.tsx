import { SmartLink } from "@/components/smart-link";

type Props = {
  enabled: boolean;
  text: string;
  linkLabel: string;
  linkHref: string;
  style: "gold" | "teal" | "dark";
};

const STYLES: Record<Props["style"], string> = {
  gold: "bg-gold-500 text-ink-900",
  teal: "bg-teal-800 text-teal-50",
  dark: "bg-ink-900 text-gold-300",
};

export function AnnouncementBar({ enabled, text, linkLabel, linkHref, style }: Props) {
  if (!enabled || !text.trim()) return null;

  return (
    <div className={`${STYLES[style] ?? STYLES.gold} px-4 py-2 text-center text-xs font-medium`}>
      <span>{text}</span>
      {linkLabel && linkHref && (
        <>
          {" "}
          <SmartLink href={linkHref} className="font-bold underline underline-offset-2 hover:opacity-80">
            {linkLabel} →
          </SmartLink>
        </>
      )}
    </div>
  );
}
