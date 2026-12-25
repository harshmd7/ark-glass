import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import WhatsAppButton from "@/components/WhatsAppButton";
import FeaturedProducts from "@/components/FeaturedProducts";
import { whatsappUrl } from "@/lib/config";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="hero-overlay" />
          <div className="hero-content">
            <p className="eyebrow">Glass. Light. Possibility.</p>
            <h1>Elevated spaces,<br /><em>crafted in glass.</em></h1>
            <p className="hero-copy">Explore premium glass and mirror solutions for contemporary homes and architectural interiors.</p>
            <div className="hero-actions">
              <Link className="button button-light" href="/products">Explore products</Link>
              <a className="button button-outline" href={whatsappUrl("Hello ARK GLASS, I would like to discuss a glass requirement.")} target="_blank" rel="noreferrer">WhatsApp us</a>
            </div>
          </div>
        </section>
        <FeaturedProducts />
        <section className="section">
          <p className="section-kicker">The ARK approach</p>
          <div className="intro-grid">
            <h2>Designed for clarity.<br />Built around your space.</h2>
            <p>From defining the right solution to coordinating the final finish, ARK GLASS helps bring refined glass and mirror elements into modern interiors.</p>
          </div>
          <div className="values-grid">
            <article><span>01</span><h3>Tailored solutions</h3><p>Product options selected around your room, purpose and desired finish.</p></article>
            <article><span>02</span><h3>Precise finish</h3><p>A considered approach to measurements, detailing and installation planning.</p></article>
            <article><span>03</span><h3>Direct consultation</h3><p>Speak directly with the ARK GLASS team about your requirement.</p></article>
          </div>
        </section>
        <section className="section dark-section">
          <p className="section-kicker">Our services</p>
          <h2>Glass solutions for<br />modern environments.</h2>
          <div className="services-grid">
            <article><span>01</span><h3>Glass & mirror</h3></article>
            <article><span>02</span><h3>Partitions & enclosures</h3></article>
            <article><span>03</span><h3>Custom interiors</h3></article>
          </div>
        </section>
        <section className="cta-section">
          <p className="section-kicker">Start a conversation</p>
          <h2>Have a requirement in mind?</h2>
          <a className="button button-dark" href={whatsappUrl("Hello ARK GLASS, I have a glass and mirror requirement.")} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </>
  );
}
