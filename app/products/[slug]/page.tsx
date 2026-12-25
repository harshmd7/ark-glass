"use client";

import { useEffect, useState } from "react";
import { Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import WhatsAppButton from "@/components/WhatsAppButton";
import { whatsappUrl } from "@/lib/config";

type Product = {
  name: string;
  description: string;
  images?: string[];
  category?: { name: string } | null;
};

function ProductDetailContent() {
  const params = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch(`/api/products/${encodeURIComponent(params.slug)}`)
      .then(async (response) => response.ok ? response.json() : null)
      .then((value) => { setProduct(value); setLoading(false); })
      .catch(() => setLoading(false));
  }, [params.slug]);
  if (loading) return <><SiteHeader /><main className="empty-state">Loading product…</main><SiteFooter /></>;
  if (!product) return <><SiteHeader /><main className="empty-state"><h1>Product not found</h1><Link href="/products">Back to products</Link></main><SiteFooter /></>;
  return (
    <>
      <SiteHeader />
      <main>
        <section className="detail-grid">
          <div>
            <div className="detail-image-wrap">
              {product.images?.[0] ? (
                <>
                  <img
                    className="detail-image"
                    src={product.images[0]}
                    alt={product.name}
                    onError={(event) => {
                      event.currentTarget.hidden = true;
                      event.currentTarget.nextElementSibling?.classList.add("visible");
                    }}
                  />
                  <div className="image-placeholder" role="status">Image could not be loaded</div>
                </>
              ) : <div className="image-placeholder visible">No image uploaded yet</div>}
            </div>
            {product.images && product.images.length > 1 && <div className="detail-thumbs">{product.images.slice(1).map((image:string)=><img key={image} src={image} alt="" loading="lazy" />)}</div>}
          </div>
          <div className="detail-copy">
            <p className="section-kicker">{product.category?.name}</p>
            <h1>{product.name}</h1>
            <p>{product.description}</p>
            <a className="button button-dark" href={whatsappUrl(`Hello ARK GLASS, I am interested in ${product.name}. Please share more details and pricing.`)} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>
            <p><Link href="/products">← Back to all products</Link></p>
          </div>
        </section>
      </main>
      <SiteFooter /><WhatsAppButton message={`Hello ARK GLASS, I am interested in ${product.name}.`} />
    </>
  );
}

export default function ProductDetail() {
  return (
    <Suspense fallback={<main className="empty-state">Loading product…</main>}>
      <ProductDetailContent />
    </Suspense>
  );
}
