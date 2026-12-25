"use client";

import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import WhatsAppButton from "@/components/WhatsAppButton";
import { whatsappUrl } from "@/lib/config";
import { formatPrice } from "@/lib/format";
import type { PublicProduct } from "@/lib/public-products";

export default function ProductDetailClient({ product }: { product: PublicProduct }) {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="detail-grid">
          <div>
            <div className="detail-image-wrap">
              {product.images[0] ? (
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
            {product.images.length > 1 && (
              <div className="detail-thumbs">
                {product.images.slice(1).map((image) => (
                  <img key={image} src={image} alt="" loading="lazy" />
                ))}
              </div>
            )}
          </div>
          <div className="detail-copy">
            <p className="section-kicker">{product.category?.name}</p>
            <h1>{product.name}</h1>
            <p>{product.description}</p>
            <p className="product-price">{product.price === null ? "Contact for price" : formatPrice(product.price)}</p>
            <p className="product-availability">
              {product.quantity === null
                ? "Availability on request"
                : product.quantity > 0
                  ? `${product.quantity} units available`
                  : "Out of stock"}
            </p>
            <a
              className="button button-dark"
              href={whatsappUrl(`Hello ARK GLASS, I am interested in ${product.name}. Please share more details and pricing.`)}
              target="_blank"
              rel="noreferrer"
            >
              Enquire on WhatsApp
            </a>
            <p><Link href="/products">← Back to all products</Link></p>
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppButton message={`Hello ARK GLASS, I am interested in ${product.name}.`} />
    </>
  );
}
