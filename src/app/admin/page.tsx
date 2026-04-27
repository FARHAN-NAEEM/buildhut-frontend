import Link from "next/link";

const dashboardLinks = [
  {
    key: "product-upload",
    href: "/admin/products/add",
    title: "Product Upload",
    description: "Create products with gallery, overview, specification and branch stock.",
  },
  {
    key: "product-management",
    href: "/admin/products",
    title: "Product Management",
    description: "Search, filter, duplicate and manage catalog products.",
  },
  {
    key: "offer-new-arrival",
    href: "/admin/products",
    title: "Offers & New Arrivals",
    description: "Select products, set offer prices, enable offers and mark latest arrivals.",
  },
  {
    key: "category-management",
    href: "/admin/categories",
    title: "Category Management",
    description: "Maintain nested categories, SEO, sorting and active state.",
  },
  {
    key: "branch-zone",
    href: "/admin/branches",
    title: "Branch & Zone",
    description: "Manage availability zones used in product stock publishing.",
  },
  {
    key: "builder-product-setup",
    href: "/admin/products/add",
    title: "Builder Product Setup",
    description: "Tag products as PC or CC builder components and add compatibility fields.",
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6">
          <p className="text-xs font-bold uppercase tracking-widest text-blue-600">BuildHut Admin</p>
          <h1 className="mt-1 text-3xl font-black">Product Catalog Dashboard</h1>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-4 px-4 py-6 md:grid-cols-4">
        {dashboardLinks.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
          >
            <h2 className="text-xl font-black">{item.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
            <span className="mt-5 inline-block rounded bg-blue-600 px-3 py-2 text-sm font-black text-white">Open</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
