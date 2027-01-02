import Footer from "@/components/site/Footer";
import Liquid from "@/components/site/Liquid";
import Nav from "@/components/site/Nav";
import { loadContent, loadPages } from "@/lib/site-data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [content, pages] = await Promise.all([loadContent(), loadPages()]);
  return (
    <>
      <a href="#main" className="btn fixed left-4 top-4 z-[60] -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>
      <Nav logo={content.brandLogo} name={content.brandName} title={content.brandTitle} pages={pages} />
      <div id="main">{children}</div>
      <Footer pages={pages} />
      <Liquid />
    </>
  );
}
