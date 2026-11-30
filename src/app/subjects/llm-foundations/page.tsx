import Link from "next/link";
import { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "LLM Fundamentals | Epoch AI Platform",
  description: "Coming soon: foundational notes on large language models.",
};

export default function LLMFoundationsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 pt-10 text-center sm:px-6">
        <PageHeader
          eyebrow="Coming Soon"
          title="LLM Fundamentals"
          description="Foundational notes on tokenization, embeddings, transformer models, training, and inference are in development."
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
