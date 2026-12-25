import type { Metadata } from "next";

const description =
  "Browse ARK GLASS products, including glass partitions, shower enclosures, designer mirrors and glass railings.";

export const metadata: Metadata = {
  title: "Glass Partitions, Shower Enclosures & Mirrors",
  description,
  alternates: { canonical: "/products" },
  openGraph: {
    type: "website",
    title: "Glass Partitions, Shower Enclosures & Mirrors | ARK GLASS",
    description,
    url: "/products",
  },
};

export default function ProductsLayout({ children }: LayoutProps<"/products">) {
  return children;
}
