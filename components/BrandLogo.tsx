import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  href?: string;
  compact?: boolean;
};

export function BrandLogo({ href = "/", compact = false }: BrandLogoProps) {
  const content = (
    <span className="inline-flex items-center gap-3">
      <span className="relative flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-soft ring-1 ring-slate-200">
        <Image
          src="/radar_emas_icon.webp"
          alt="Radar Emas"
          fill
          sizes="44px"
          className="object-cover"
          priority
        />
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block text-base font-bold text-ink">Radar Emas</span>
          <span className="mt-1 block text-xs font-semibold text-ink-soft">Pantau emas Indonesia</span>
        </span>
      )}
    </span>
  );

  if (!href) {
    return content;
  }

  return <Link href={href}>{content}</Link>;
}
