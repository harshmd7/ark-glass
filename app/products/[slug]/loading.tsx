import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export default function LoadingProduct() {
  return (
    <>
      <SiteHeader />
      <main className="empty-state" aria-busy="true">
        <p>Loading product…</p>
      </main>
      <SiteFooter />
    </>
  );
}
