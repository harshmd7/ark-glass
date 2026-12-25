"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { whatsappUrl } from "@/lib/config";
import { formatPrice } from "@/lib/format";

type Product = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price?: number;
  quantity?: number;
  images?: string[];
  featured: boolean;
  category?: { name: string } | null;
};

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let active = true;
    fetch("/api/products")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load products");
        const result: unknown = await response.json();
        if (!Array.isArray(result)) throw new Error("Unexpected products response");
        return result as Product[];
      })
      .then((items) => {
        if (!active) return;
        const featured = items.filter((product) => product.featured);
        setProducts((featured.length ? featured : items).slice(0, 3));
        setStatus("ready");
      })
      .catch(() => {
        if (active) setStatus("error");
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="section featured-products">
      <div className="featured-products-header">
        <div>
          <p className="section-kicker">From the collection</p>
          <h2>Glass partitions, mirrors & more.</h2>
        </div>
        <Link className="featured-products-link" href="/products">View all products</Link>
      </div>
      {status === "loading" && <p className="products-state">Loading products…</p>}
      {status === "error" && <p className="products-state">Products could not be loaded. Please try again later.</p>}
      {status === "ready" && products.length === 0 && (
        <p className="products-state">Our collection is being updated. Please check back soon.</p>
      )}
      {products.length > 0 && (
        <div className="home-products-grid">
          {products.map((product) => (
            <article className="product-card" key={product._id}>
              <div className="product-image">
                {product.images?.[0] ? (
                  <>
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.hidden = true;
                        event.currentTarget.nextElementSibling?.classList.add("visible");
                      }}
                    />
                    <div className="image-placeholder" role="status">Image could not be loaded</div>
                  </>
                ) : <div className="image-placeholder visible">No image uploaded yet</div>}
              </div>
              <div className="product-body">
                <small>{product.category?.name || "ARK GLASS"}</small>
                <h3>{product.name}</h3>
                <p>{product.description.slice(0, 110)}{product.description.length > 110 ? "…" : ""}</p>
                <p className="product-price">{typeof product.price === "number" ? formatPrice(product.price) : "Contact for price"}</p>
                <p className="product-availability">
                  {typeof product.quantity !== "number"
                    ? "Availability on request"
                    : product.quantity > 0
                      ? `${product.quantity} units available`
                      : "Out of stock"}
                </p>
                <div className="product-actions">
                  <Link href={`/products/${product.slug}`}>View details</Link>
                  <a
                    href={whatsappUrl(`Hello ARK GLASS, I am interested in ${product.name}. Please share more details and pricing.`)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Enquire
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
