import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCmsPosts } from "@/lib/cms-store";
import { buildNextMetadata, getCategories } from "@/lib/site-data";
import { SmartImage } from "@/components/SmartImage";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategories().find((c) => c.slug === slug);
  if (!cat) return {};
  const metadata = await buildNextMetadata(`/category/${slug}/`, {
    description: `Browse articles in ${cat.name} from Crown Indian Cuisine Windang.`,
  });
  if (slug === "uncategorized") {
    return {
      ...metadata,
      robots: {
        index: false,
        follow: true,
      },
    };
  }
  return metadata;
}

export default async function CategoryArchivePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = getCategories().find((c) => c.slug === slug);
  if (!cat) notFound();

  const posts = (await getCmsPosts()).filter((p) => p.categories.includes(slug));

  return (
    <>
      <section className="bg-gradient-to-br from-[#0f1f14] to-[#1a2d1f] py-14 text-white">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold tracking-widest text-[#ff9c00] uppercase">Category</p>
          <h1 className="font-display mt-2 text-3xl sm:text-5xl">{cat.name}</h1>
          <p className="mt-3 text-sm text-white/80">{posts.length} articles</p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="overflow-hidden rounded-2xl border border-[#1a2d1f]/10 bg-white shadow-sm"
            >
              {post.featuredImage && (
                <Link href={`/${post.slug}/`} className="relative block aspect-[16/9] overflow-hidden">
                  <SmartImage
                    src={post.featuredImage}
                    alt={post.featuredImageAlt || post.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 400px"
                    className="object-cover"
                  />
                </Link>
              )}
              <div className="p-5">
                <h2 className="font-serif-heading text-xl text-[#0f1f14] hover:text-[#c77600]">
                  <Link href={`/${post.slug}/`}>{post.title}</Link>
                </h2>
                {post.description && (
                  <p className="mt-2 line-clamp-3 text-sm text-[#525c55]">{post.description}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
