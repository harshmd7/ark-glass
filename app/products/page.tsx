"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import WhatsAppButton from "@/components/WhatsAppButton";
import { whatsappUrl } from "@/lib/config";
import { formatPrice } from "@/lib/format";

type Product = { _id:string; name:string; slug:string; description:string; price?:number; quantity?:number; images:string[]; category:{name:string;slug:string} };
type Category = { _id:string; name:string; slug:string };

export default function ProductsPage() {
  const [products,setProducts] = useState<Product[]>([]);
  const [categories,setCategories] = useState<Category[]>([]);
  const [search,setSearch] = useState("");
  const [category,setCategory] = useState("");
  useEffect(() => {
    fetch("/api/categories").then(r=>r.json()).then(setCategories).catch(()=>setCategories([]));
  },[]);
  useEffect(() => {
    const params = new URLSearchParams();
    if(search) params.set("search",search);
    if(category) params.set("category",category);
    fetch(`/api/products?${params}`).then(r=>r.json()).then(setProducts).catch(()=>setProducts([]));
  },[search,category]);
  return (
    <>
      <SiteHeader />
      <main>
        <section className="page-hero"><p className="section-kicker">The collection</p><h1>Glass partitions,<br />mirrors & more.</h1></section>
        <div className="catalog-toolbar">
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products" aria-label="Search products" />
          <select value={category} onChange={e=>setCategory(e.target.value)} aria-label="Filter by category">
            <option value="">All categories</option>
            {categories.map(c=><option key={c._id} value={c.slug}>{c.name}</option>)}
          </select>
        </div>
        <section className="catalog-grid">
          {products.length ? products.map(product=>(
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
                <small>{product.category?.name || "Uncategorised"}</small>
                <h2>{product.name}</h2>
                <p>{product.description.slice(0,110)}{product.description.length>110?"…":""}</p>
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
                  <a href={whatsappUrl(`Hello ARK GLASS, I am interested in ${product.name}. Please share more details and pricing.`)} target="_blank" rel="noreferrer">Enquire</a>
                </div>
              </div>
            </article>
          )) : <div className="empty-state"><h2>No products available</h2><p>Our collection is being updated. Please check back soon.</p></div>}
        </section>
      </main>
      <SiteFooter /><WhatsAppButton />
    </>
  );
}
