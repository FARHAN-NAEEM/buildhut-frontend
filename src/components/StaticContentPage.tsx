import { blogPosts, StaticPageKey, staticPages } from "../lib/staticPages";

export default function StaticContentPage({ pageKey }: { pageKey: StaticPageKey }) {
  const page = staticPages[pageKey];

  return (
    <div className="min-h-screen bg-[#f6f8fb] text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-600">BuildHut Information</p>
          <h1 className="mt-2 text-3xl font-black md:text-4xl">{page.title}</h1>
          <p className="mt-3 max-w-3xl text-sm font-semibold leading-6 text-slate-600">{page.lead}</p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="space-y-4 text-sm leading-7 text-slate-700">
            {page.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          {pageKey === "blog" && (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {blogPosts.map((post) => (
                <article key={post.title} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                  <h2 className="text-base font-black text-slate-950">{post.title}</h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{post.excerpt}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
