import Link from "next/link";
import Image from "next/image";
import ArticleCard from "./ArticleCard";
import RichText from "./RichText";
import { formatLongDate } from "@/lib/format";
import { absoluteUrl, articlePath, articleImageAlt, publishedIso } from "@/lib/seo";

// Editorial layout: same visual design as PoliticsAnalysisArticle (teal header band,
// hero photo, people list, sticky side rail) but built for articles whose body carries
// inline links. Internal links ("/path") navigate inside the site; https:// links open
// the cited source in a new tab. Every external link is also repeated in the Sources box,
// and `relatedReporting` ([{ label, href }]) fills the "Related reporting" rail with
// internal links. The "In this article" index only shows when the body has headings.
export default function PoliticsEditorialArticle({ article, keepReading = [] }) {
  const author = article.authorInfo;
  const content = article.content || [];
  const headings = content.flatMap((block, index) => (block?.type === "heading" ? [{ ...block, id: `section-${index}` }] : []));
  const related = article.relatedReporting || [];
  const shareUrl = encodeURIComponent(absoluteUrl(articlePath(article)));
  const shareTitle = encodeURIComponent(article.title);
  const hasRail = headings.length > 0 || related.length > 0;
  return (
    <article className="min-w-0 flex-1 bg-white text-ink">
      <header className="border-t-4 border-brand-teal bg-[#f4f7f8]">
        <div className="mx-auto max-w-[1140px] px-4 pb-8 pt-6 sm:px-8 sm:pb-12 sm:pt-10">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-soft">
            <Link href="/" className="hover:underline">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/${article.categoryInfo?.slug || "politics"}`} className="text-brand-teal hover:underline">{article.categoryInfo?.label || "Politics"}</Link>
          </nav>
          <div className="mt-7 max-w-[1010px] sm:mt-10">
            <p className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-teal"><span className="h-2 w-2 bg-brand-teal" aria-hidden="true" /> {article.subCategoryLabel || "Editorial"}</p>
            <h1 data-speakable className="mt-4 text-balance font-serif text-[2rem] font-black leading-[1.12] tracking-tight sm:text-5xl lg:text-[3.55rem]">{article.title}</h1>
            <p data-speakable className="mt-5 max-w-[880px] text-base leading-relaxed text-ink-soft sm:text-xl">{article.excerpt}</p>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-y border-hairline py-3">
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
              {author && <Link href={`/authors/${author.slug}`} className="flex items-center gap-2 font-bold hover:text-brand-teal"><Image src={`/images/${author.image}`} alt="" width={36} height={36} className="h-9 w-9 rounded-full object-cover" />{author.name}</Link>}
              <time dateTime={publishedIso(article)} className="text-ink-soft">{formatLongDate(article.date)}</time>
            </div>
            <div aria-label="Share article" className="flex items-center gap-3 text-xs font-bold text-brand-teal">
              <span className="text-ink-soft">Share</span>
              <a className="underline-offset-4 hover:underline" href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`} target="_blank" rel="noopener noreferrer">Facebook</a>
              <a className="underline-offset-4 hover:underline" href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareTitle}`} target="_blank" rel="noopener noreferrer">X</a>
              <a className="underline-offset-4 hover:underline" href={`mailto:?subject=${shareTitle}&body=${shareUrl}`}>Email</a>
            </div>
          </div>
        </div>
      </header>
      <div className="mx-auto w-full max-w-[1140px] px-4 sm:px-8">
        <figure className="mt-5 sm:mt-8">
          <Image src={`/images/${article.image}`} alt={articleImageAlt(article)} width={1600} height={900} priority sizes="(min-width: 1140px) 1076px, 100vw" className="h-auto w-full border border-hairline" />
          <figcaption className="mt-2 text-xs leading-relaxed text-neutral-600">{article.imageCaption}</figcaption>
        </figure>
        <div className={`mt-6 grid min-w-0 gap-8 ${hasRail ? "lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-12" : ""}`}>
          <div className={`min-w-0 ${hasRail ? "max-w-[780px]" : "mx-auto w-full max-w-[820px]"}`}>
            {article.people?.length > 0 && (
              <aside aria-labelledby="people-mentioned" className="mb-7 border-y border-hairline py-3">
                <h2 id="people-mentioned" className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-teal">People mentioned</h2>
                <ul className="mt-3 grid grid-cols-1 gap-x-4 gap-y-3 min-[360px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
                  {article.people.map((person) => (
                    <li key={person.name} className="flex min-w-0 items-center gap-2">
                      {person.image && <Image src={`/images/${person.image}`} alt="" width={40} height={40} className="h-9 w-9 shrink-0 rounded-full object-cover sm:h-10 sm:w-10" style={{ objectPosition: person.position || "center" }} />}
                      <div className="min-w-0"><span className="block break-words text-xs font-bold leading-snug">{person.name}</span><span className="block break-words text-[11px] leading-snug text-neutral-600">{person.role}</span></div>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
            {headings.length > 0 && (
              <nav aria-label="Article sections" className="mb-7 border-l-2 border-brand-teal bg-neutral-50 p-4 lg:hidden">
                <ChapterList headings={headings} />
              </nav>
            )}
            <div className="space-y-5 break-words text-[16px] leading-[1.85] text-ink sm:text-[18px]">
              {content.map((block, index) => {
                if (typeof block === "string") return <p key={index} className={index === 0 ? "border-l-4 border-brand-teal pl-4 font-serif text-[19px] font-medium leading-relaxed sm:text-[22px]" : ""}><RichText text={block} /></p>;
                if (block?.type === "heading") return <h2 key={index} id={`section-${index}`} className="mt-10 scroll-mt-28 border-t border-hairline pt-5 font-serif text-[1.5rem] font-bold leading-tight sm:text-[1.85rem]">{block.text}</h2>;
                return null;
              })}
            </div>
            {related.length > 0 && (
              <aside aria-labelledby="editorial-related-mobile" className="mt-9 border-t border-hairline pt-4 text-sm leading-relaxed lg:hidden">
                <h2 id="editorial-related-mobile" className="font-bold text-ink">Related reporting</h2>
                {related.map((item) => <Link key={item.href} href={item.href} className="mt-3 block text-brand-teal hover:underline">{item.label}</Link>)}
              </aside>
            )}
            {article.sources?.length > 0 && (
              <aside aria-labelledby="editorial-sources" className="mt-9 border-t-2 border-brand-teal bg-neutral-50 p-4 sm:p-6">
                <h2 id="editorial-sources" className="font-serif text-lg font-bold">Sources</h2>
                <ul className="mt-3 divide-y divide-hairline">
                  {article.sources.map((source) => (
                    <li key={source.url} className="py-3">
                      <span className="block text-[11px] font-bold uppercase tracking-wide text-neutral-600">{source.publisher}</span>
                      <a href={source.url} target="_blank" rel="noopener noreferrer" className="mt-1 block break-words text-sm font-semibold text-brand-teal underline underline-offset-4">{source.label}</a>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
            {article.topics?.length > 0 && <div className="mt-6 flex flex-wrap gap-2" aria-label="Article topics">{article.topics.map((topic) => <span key={topic} className="border border-hairline bg-white px-3 py-1 text-xs font-semibold text-ink-soft">{topic}</span>)}</div>}
          </div>
          {hasRail && (
            <aside className="hidden min-w-0 lg:block">
              <div className="sticky top-28 border-t-2 border-brand-teal pt-4">
                {headings.length > 0 && <nav aria-label="Article sections"><ChapterList headings={headings} /></nav>}
                {related.length > 0 && (
                  <div className={`${headings.length > 0 ? "mt-7 border-t border-hairline pt-4 " : ""}text-sm leading-relaxed`}>
                    <h2 className="font-bold text-ink">Related reporting</h2>
                    {related.map((item) => <Link key={item.href} href={item.href} className="mt-3 block text-brand-teal hover:underline">{item.label}</Link>)}
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
        {keepReading.length > 0 && <section aria-labelledby="editorial-keep-reading" className="mt-12 border-t-2 border-ink pb-12 pt-5"><h2 id="editorial-keep-reading" className="font-serif text-2xl font-bold">Keep reading</h2><div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{keepReading.map((item) => <ArticleCard key={`${item.category}/${item.slug}`} article={item} variant="grid" imageAspect="aspect-[4/3]" />)}</div></section>}
      </div>
    </article>
  );
}

function ChapterList({ headings }) {
  return <><h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-brand-teal">In this article</h2><ol className="mt-3 space-y-3">{headings.map((heading, index) => <li key={heading.id}><a href={`#${heading.id}`} className="flex gap-2 text-sm font-medium leading-snug text-ink hover:text-brand-teal hover:underline"><span aria-hidden="true" className="shrink-0 font-bold text-brand-teal">{String(index + 1).padStart(2, "0")}</span><span>{heading.text}</span></a></li>)}</ol></>;
}
