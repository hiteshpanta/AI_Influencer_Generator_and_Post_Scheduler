import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import SchedulerPreview from "./components/SchedulerPreview";
import Pricing from "./components/Pricing";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export default async function Home() {
  let isAuthenticated = false;
  let userEmail: string | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        isAuthenticated = true;
        userEmail = user.email ?? null;
      }
    } catch {
      // Ignore auth check error on landing page if env vars are incomplete
    }
  }

  return (
    <div className="landing-wrapper">
      {/* 1. Header Navigation */}
      <Navbar isAuthenticated={isAuthenticated} userEmail={userEmail} />

      <main>
        {/* 2. Hero Section */}
        <Hero isAuthenticated={isAuthenticated} />

        {/* 3. Core Features */}
        <Features />

        {/* 4. Auto Post Scheduler Preview */}
        <SchedulerPreview />

        {/* 5. Pricing Plans */}
        <Pricing isAuthenticated={isAuthenticated} />

        {/* 6. Frequently Asked Questions */}
        <FAQ />
      </main>

      {/* 7. Footer */}
      <Footer />
    </div>
  );
}
