import Link from "next/link";
import type { Category } from "@/lib/cms-types";

/**
 * The blog's second navigation: one tab per category the team created. Real links (shareable, crawlable),
 * the current one marked with aria-current, and a horizontal scroller on small screens instead of wrapping.
 */
export function BlogTopics({ categories, active, allLabel = "All articles" }: { categories: Category[]; active: string | null; allLabel?: string }) {
  if (!categories.length) return null;
  const tab = (current: boolean) =>
    `inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-[0.95rem] font-bold whitespace-nowrap transition-colors ${
      current ? "bg-navy text-white" : "text-navy hover:bg-ice hover:text-cobalt"
    }`;
  return (
    <nav aria-label="Blog topics" className="sticky top-(--header-h) z-20 border-b border-line bg-white/92 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="container">
        <ul role="list" className="-mx-1 flex gap-1 overflow-x-auto py-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <li>
            <Link href="/blog" className={tab(active === null)} aria-current={active === null ? "page" : undefined}>
              {allLabel}
            </Link>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <Link href={`/blog/category/${c.slug}`} className={tab(active === c.slug)} aria-current={active === c.slug ? "page" : undefined}>
                {c.title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
