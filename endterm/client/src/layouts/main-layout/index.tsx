import { Suspense } from "react";
import { Outlet } from "react-router";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { PageLoader } from "@/components/ui/spinner";
import { ScrollToTop } from "@/components/layout/scroll-to-top";

export function MainLayout() {
  return (
    <div className="w-full min-h-dvh flex flex-col bg-neutral-950 text-white">
      <ScrollToTop />
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
