import Link from "next/link";
import { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "MLOps & Production Systems | Epoch AI Platform",
  description:
    "Coming soon: Foundational notes on containerization, feature stores, experiment tracking, model monitoring, and deployment.",
};

export default function MLOpsSubjectPage() {
  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 pt-10 text-center sm:px-6">
        <PageHeader
          eyebrow="Coming Soon"
          title="MLOps & Production Systems"
          description="Foundational notes on containerization, feature stores, experiment tracking, model monitoring, and deployment are in development."
        />
        <Link
          href="/learn"
          className="mt-8 rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-secondary"
        >
          Back to Learn Hub
        </Link>
      </main>
      <Footer />
    </div>
  );
}
