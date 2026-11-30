"use client";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ChevronLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { getPaperBySlug, reproductionIdeas } from "@/lib/research/data";
import { PageHeader } from "@/components/ui/PageHeader";

export default function ReproductionsPage() {
  const ideas = reproductionIdeas.map((idea) => {
    const paper = getPaperBySlug(idea.paperSlug);
    if (!paper) {
      throw new Error(`Unknown paper slug in reproduction ideas: ${idea.paperSlug}`);
    }

    return { ...idea, paper };
  });

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-8">
          <Link href="/research" className="hover:text-foreground transition-colors">
            Research
          </Link>
          <ChevronLeft className="h-3 w-3 rotate-180" />
          <span className="text-foreground font-semibold">Reproduction ideas</span>
        </nav>

        <PageHeader
          eyebrow="Research"
          title="Reproduction Ideas"
          description="Use these paper and dataset suggestions to plan an independent reproduction. They are ideas, not completed implementations or reported results."
        />

        <section className="mt-12 space-y-4 pb-16">
          {ideas.map((idea) => (
            <div
              key={idea.paperSlug}
              className="paper-card p-6"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground font-mono">
                  {idea.paper.area}
                </span>
                <span className="text-[10px] text-muted-foreground">·</span>
                <span className="text-[10px] font-semibold text-muted-foreground">
                  {idea.paper.difficulty}
                </span>
              </div>

              <h3 className="font-display text-lg font-bold text-foreground">
                {idea.paper.title}
              </h3>

              <div className="mt-4 inline-block p-3 rounded-xl bg-secondary border border-border">
                <p className="text-[10px] text-muted-foreground">Suggested dataset</p>
                <p className="text-xs font-bold text-foreground font-mono">{idea.suggestedDataset}</p>
              </div>

              <div className="mt-4">
                <Link
                  href={`/research/papers/${idea.paper.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground hover:text-accent transition-colors"
                >
                  Read source paper{" "}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          ))}
        </section>
      </main>

      <Footer />
    </div>
  );
}
