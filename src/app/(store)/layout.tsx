import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PageTransitions } from "@/components/animations/page-transition";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <PageTransitions>{children}</PageTransitions>
      </main>
      <Footer />
    </div>
  );
}
