export type StaticPageKey =
  | "about"
  | "branches"
  | "warranty"
  | "repair"
  | "emi"
  | "glossary"
  | "blog"
  | "orderProcedure"
  | "returnPolicy"
  | "paymentMethod"
  | "terms"
  | "privacy"
  | "cookies"
  | "digitalPolicy";

const lorem =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer vitae justo sed arcu cursus placerat. Donec non sem sed erat gravida pretium at non ipsum.";

export const staticPages: Record<StaticPageKey, { title: string; lead: string; paragraphs: string[] }> = {
  about: {
    title: "About Us",
    lead: "We are a leading tech company providing quality products, builder tools and dependable customer support.",
    paragraphs: [lorem, "BuildHut focuses on practical technology shopping with clear product data, helpful service and a smooth checkout experience."],
  },
  branches: {
    title: "Branches",
    lead: "Our demo branch network helps customers browse products, availability and services across multiple regions.",
    paragraphs: [lorem, "Head Office: 221B Baker Street, London, UK. USA Office: 1600 Amphitheatre Parkway, California, USA."],
  },
  warranty: {
    title: "Warranty",
    lead: "Warranty support depends on manufacturer policy, product category and purchase documentation.",
    paragraphs: [lorem, "Please keep your invoice and product serial number ready when requesting warranty support."],
  },
  repair: {
    title: "Repair and Services",
    lead: "Our dummy repair desk covers diagnosis, parts support, installation and maintenance service requests.",
    paragraphs: [lorem, "Service timelines may vary based on product type, parts availability and warranty status."],
  },
  emi: {
    title: "EMI",
    lead: "Flexible installment options are available for selected demo products and eligible payment methods.",
    paragraphs: [lorem, "EMI terms, bank availability and processing charges are shown during checkout when applicable."],
  },
  glossary: {
    title: "Glossary",
    lead: "Common technology terms, product specifications and shopping phrases are explained here in simple language.",
    paragraphs: [lorem, "CPU, GPU, RAM, SSD, warranty, EMI and stock status are examples of glossary topics."],
  },
  blog: {
    title: "Blog",
    lead: "Read dummy buying guides, product tips and BuildHut updates.",
    paragraphs: [lorem, "Our blog content is placeholder data for design and route testing."],
  },
  orderProcedure: {
    title: "Order Procedure",
    lead: "Choose products, add them to cart, confirm your details and complete payment to place an order.",
    paragraphs: [lorem, "After confirmation, the support team shares order updates and delivery information."],
  },
  returnPolicy: {
    title: "Return, Refund & Cancellation",
    lead: "Return and refund requests are reviewed based on product condition, order status and policy terms.",
    paragraphs: [lorem, "Cancellation may be available before shipment or service processing begins."],
  },
  paymentMethod: {
    title: "Payment Method",
    lead: "BuildHut supports dummy examples for cash, card, bank transfer, mobile payment and EMI.",
    paragraphs: [lorem, "Available payment methods may vary by product, delivery region and order value."],
  },
  terms: {
    title: "Terms & Conditions",
    lead: "These dummy terms explain basic website usage, ordering rules and customer responsibilities.",
    paragraphs: [lorem, "By using BuildHut, customers agree to follow published policies and checkout instructions."],
  },
  privacy: {
    title: "Privacy Policy",
    lead: "This dummy privacy page explains how account, order and support information may be handled.",
    paragraphs: [lorem, "We use customer information only for order processing, service and communication examples in this demo."],
  },
  cookies: {
    title: "Cookie Policy",
    lead: "Cookies may be used to remember preferences, cart state and basic website analytics.",
    paragraphs: [lorem, "You can manage browser cookie settings at any time from your device or browser controls."],
  },
  digitalPolicy: {
    title: "Digital Commerce Policy 2026",
    lead: "This dummy digital commerce page outlines fair shopping, transparent pricing and customer support practices.",
    paragraphs: [lorem, "Policy content is placeholder text for the 2026 digital commerce route."],
  },
};

export const blogPosts = [
  {
    title: "How to Choose a Demo Laptop",
    excerpt: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse vitae risus nec lorem pretium cursus.",
  },
  {
    title: "PC Builder Buying Tips",
    excerpt: "Integer vitae justo sed arcu cursus placerat. Donec non sem sed erat gravida pretium at non ipsum.",
  },
  {
    title: "Offer Product Checklist",
    excerpt: "Praesent luctus, magna id varius luctus, erat metus pulvinar leo, sed tincidunt massa nisi id nibh.",
  },
];
