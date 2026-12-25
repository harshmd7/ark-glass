import Link from "next/link";
import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import WhatsAppButton from "@/components/WhatsAppButton";
export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about the ARK GLASS approach to architectural glass and mirror solutions.",
  alternates: { canonical: "/about" },
};

export default function AboutPage(){
  return <><SiteHeader /><main>
    <section className="page-hero"><p className="section-kicker">About ARK GLASS</p><h1>Precision in every<br />reflection.</h1></section>
    <section className="section"><div className="intro-grid"><h2>A considered approach<br />to glass interiors.</h2><p>ARK GLASS presents glass and mirror solutions for residential and commercial environments. Every requirement begins with understanding the space, the desired finish and the practical needs of the project.</p></div></section>
    <section className="section dark-section"><p className="section-kicker">Our expertise</p><h2>Clarity, detail and<br />direct collaboration.</h2><div className="values-grid"><article><span>01</span><h3>Consultation</h3><p>Discuss requirements, dimensions and preferred finishes directly with the team.</p></article><article><span>02</span><h3>Material selection</h3><p>Explore suitable glass and mirror options for the intended application.</p></article><article><span>03</span><h3>Project delivery</h3><p>Coordinate the agreed specification and next steps for implementation.</p></article></div></section>
    <section className="cta-section"><p className="section-kicker">Speak with us</p><h2>Let’s discuss your space.</h2><Link className="button button-dark" href="/contact">Get in touch</Link></section>
  </main><SiteFooter /><WhatsAppButton /></>
}
