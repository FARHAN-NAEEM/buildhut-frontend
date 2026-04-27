export default function CustomerServicePage() {
  return (
    <div className="min-h-screen bg-[#f6f8fb] text-slate-950">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-600">BuildHut Support</p>
          <h1 className="mt-2 text-3xl font-black md:text-4xl">Customer Service</h1>
          <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">Welcome to our Customer Service page.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-4 py-8 sm:px-6 md:grid-cols-3 lg:px-8">
        <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-black">Terms & Conditions</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae justo sed arcu cursus placerat.</p>
        </article>
        <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-black">Return Policy</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Returns are reviewed based on product condition and invoice details.</p>
        </article>
        <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-black">Support Information</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">For any help contact us at support@example.com.</p>
        </article>
      </section>
    </div>
  );
}
