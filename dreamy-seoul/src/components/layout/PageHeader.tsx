import { Sparkle, CrescentMoon } from "@/components/brand/Decorations";

type Props = { title: string; subtitle?: string };

export default function PageHeader({ title, subtitle }: Props) {
  return (
    <div className="bg-dreamy relative overflow-hidden border-b border-lila-suave">
      <Sparkle className="absolute right-[15%] top-6 h-4 w-4 text-dorado" />
      <CrescentMoon className="absolute right-[6%] top-8 h-7 w-7 text-rosa" />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-4xl font-semibold text-ciruela">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl text-tinta/80">{subtitle}</p>}
      </div>
    </div>
  );
}