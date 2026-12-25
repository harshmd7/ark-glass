"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const links = [
    ["Products", "/products"],
    ["About", "/about"],
    ["Contact", "/contact"],
  ];
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="ARK GLASS home">
        <Image src="/ark-glass-logo.jpg" width={1080} height={1080} sizes="68px" className="brand-logo" alt="ARK GLASS" preload />
      </Link>
      <nav className={open ? "nav-links open" : "nav-links"} aria-label="Main navigation">
        {links.map(([label, href]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>
        ))}
      </nav>
      <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
    </header>
  );
}
