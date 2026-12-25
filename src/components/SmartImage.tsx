import Image from "next/image";

export function SmartImage({
  src,
  alt,
  width = 800,
  height = 600,
  sizes = "(max-width: 768px) 100vw, 50vw",
  fill = false,
  priority = false,
  className = "",
}: {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  sizes?: string;
  fill?: boolean;
  priority?: boolean;
  className?: string;
}) {
  const cleanSrc = (src || "").trim();
  if (!cleanSrc) return null;

  const isSvgOrData =
    cleanSrc.startsWith("data:") ||
    cleanSrc.startsWith("blob:") ||
    cleanSrc.startsWith("http://") ||
    cleanSrc.toLowerCase().endsWith(".svg");

  if (fill) {
    return (
      <Image
        src={cleanSrc}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={isSvgOrData}
        className={className}
      />
    );
  }

  return (
    <Image
      src={cleanSrc}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      unoptimized={isSvgOrData}
      className={className}
    />
  );
}
