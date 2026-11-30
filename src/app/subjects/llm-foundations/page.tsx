import Link from "next/link";
import { Metadata } from "next";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "LLM Fundamentals | Epoch AI Platform",
  description: "Coming soon: foundational notes on large language models.",
};

export default function LLMFoundationsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Navbar />
      <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <span className="rounded-full border border-amber-500/50 bg-amber-500/10 px-4 py-1.5 text-sm font-semibold text-amber-700">
          Coming Soon
        </span>
        <h1 className="mt-6 font-display text-4xl font-bold tracking-tight sm:text-5xl">
          LLM Fundamentals
        </h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Foundational notes on tokenization, embeddings, transformer models, training, and inference are in development.
        </p>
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
