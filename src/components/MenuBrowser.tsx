import type { CmsMenuCategory } from "@/lib/cms-types";
import { SmartImage } from "./SmartImage";

export function MenuBrowser({ categories }: { categories: CmsMenuCategory[] }) {
  return (
    <div className="mx-auto max-w-[1000px] space-y-12">
      {categories.map((cat) => {
        const isOdd = cat.items.length % 2 === 1;
        return (
          <section key={cat.id} id={cat.id}>
            <div className="mb-6 text-center">
              <h3 className="font-display text-xl tracking-wide text-[#1A2D1F] uppercase sm:text-2xl">
                {cat.title}
              </h3>
              {cat.subtitle && (
                <p className="mx-auto mt-1.5 max-w-2xl text-xs text-[#54595F]">
                  {cat.subtitle}
                </p>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {cat.items.map((item, idx) => {
                const centerLast = isOdd && idx === cat.items.length - 1;
                const hasImage = Boolean(item.image);
                return (
                  <article
                    key={item.id}
                    className={`flex items-start gap-3 rounded-xl border border-[#1A2D1F]/15 bg-white px-4 py-3.5 shadow-2xs transition hover:border-[#FF9C00]/60 sm:items-center sm:gap-4 ${
                      centerLast ? "md:col-span-2 md:mx-auto md:w-[calc(50%-0.5rem)]" : ""
                    }`}
                  >
                    {hasImage && (
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#1A2D1F]/5 sm:h-16 sm:w-16">
                        <SmartImage
                          src={item.image}
                          alt={item.alt || item.name}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className={`min-w-0 flex-1 ${!hasImage ? "text-center" : ""}`}>
                      <div className="flex items-baseline justify-between gap-2">
                        <h4 className="font-serif-heading min-w-0 text-[15px] font-semibold text-[#1A2D1F] sm:text-base">
                          {item.name}
                        </h4>
                        <span className="hidden border-b border-dotted border-[#1A2D1F]/45 sm:block sm:min-w-[16px] sm:flex-1" />
                        {item.price && (
                          <span className="shrink-0 font-serif-heading text-[15px] font-semibold text-[#1A2D1F] sm:text-base">
                            {item.price}
                          </span>
                        )}
                      </div>

                      {item.description && (
                        <p className="mt-1 text-xs leading-relaxed text-[#54595F]">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
