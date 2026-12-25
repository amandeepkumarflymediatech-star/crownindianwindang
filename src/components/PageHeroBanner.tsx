import { SmartImage } from "./SmartImage";

export function PageHeroBanner({
  title,
  subtitle,
  badge,
  backgroundImage,
  children,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  backgroundImage: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-[#1a2d1f] py-20 text-white sm:py-32">
      <SmartImage
        src={backgroundImage}
        alt={title}
        fill
        priority
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative mx-auto max-w-[1140px] px-5 text-left">
        {badge && (
          <p className="mb-2 text-xs font-semibold tracking-widest text-[#FF9C00] uppercase">
            {badge}
          </p>
        )}
        <h1 className="font-display break-words text-3xl leading-tight text-white uppercase underline decoration-1 underline-offset-8 sm:text-[52px] sm:leading-[62px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
