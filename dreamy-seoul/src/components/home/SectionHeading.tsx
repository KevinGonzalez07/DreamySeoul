import Link from "next/link";
import { Sparkle } from "@/components/brand/Decorations";

type Props = {
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
};

export default function SectionHeading({ title, subtitle, href, linkLabel = "Ver todo" }: Props) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
      <div>
        <div className="flex items-center gap-2">
          <Sparkle className="h-4 w-4 text-dorado" />
          <h2 className="font-display text-3xl font-semibold text-ciruela">{title}</h2>
        </div>
        {subtitle && <p className="mt-1 text-tinta/80">{subtitle}</p>}
      </div>
      {href && (
        <Link href={href} className="text-sm font-bold text-ciruela hover:underline">
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}