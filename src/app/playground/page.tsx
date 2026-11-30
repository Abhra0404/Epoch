"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  Play,
  ArrowRight,
  ArrowUpRight,
  Clock,
  BarChart3,
  Brain,
  Sparkles,
  Eye,
  MessageSquare,
  BookOpen,
  Code2,
  FlaskConical,
  Compass,
} from "lucide-react";
import Link from "next/link";
import {
  experiments,
  categories,
  getFeaturedExperiment,
  type Category,
} from "@/lib/playground/data";

const categoryIcons: Record<Category, React.ElementType> = {
  "Machine Learning": BarChart3,
  "Deep Learning": Brain,
  NLP: MessageSquare,
  "Computer Vision": Eye,
  "Generative AI": Sparkles,
};

const difficultyColor: Record<string, string> = {
  Beginner: "text-emerald-600 dark:text-emerald-400",
  Intermediate: "text-amber-600 dark:text-amber-400",
  Advanced: "text-rose-600 dark:text-rose-400",
};

export default function PlaygroundPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const featured = getFeaturedExperiment();

  const filtered =
    activeCategory === "All"
      ? experiments.filter((e) => !e.featured)
      : experiments.filter(
          (e) => !e.featured && e.category === activeCategory
        );

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* ═══════════════════════════════════════════════
            HERO
        ═══════════════════════════════════════════════ */}
        <section className="text-center max-w-3xl mx-auto py-8">
          <span className="inline-block rounded-full bg-foreground/5 border border-foreground/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-muted-foreground mb-5">
            Interactive Lab
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
            Build intuition by doing.
          </h1>
          <p className="mt-5 text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Tune parameters, watch algorithms respond in real time, and connect
            every experiment back to the theory behind it.
          </p>
        </section>

        {/* ═══════════════════════════════════════════════
            CATEGORY FILTERS
        ═══════════════════════════════════════════════ */}
        <section className="mt-6 flex items-center justify-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveCategory("All")}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
              activeCategory === "All"
                ? "bg-foreground text-background"
                : "bg-foreground/5 text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                activeCategory === cat
                  ? "bg-foreground text-background"
                  : "bg-foreground/5 text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </section>

        {/* ═══════════════════════════════════════════════
            FEATURED EXPERIMENT
        ═══════════════════════════════════════════════ */}
        {activeCategory === "All" && featured && (
          <section className="mt-12">
            <Link
              href={`/playground/${featured.slug}`}
              className="block paper-card-elevated p-8 sm:p-10 group hover:border-foreground/20 transition-all"
            >
              <div className="flex items-center gap-2 mb-4">
                <span className="rounded-full bg-foreground px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-background">
                  Featured
                </span>
                <span className="rounded-full bg-foreground/5 border border-foreground/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {featured.category}
                </span>
                <span className="rounded-full bg-foreground/5 border border-foreground/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <Clock className="h-2.5 w-2.5" />
                  {featured.duration}
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight group-hover:text-accent transition-colors">
                {featured.title}
              </h2>

              <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl">
                {featured.longDescription}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {featured.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-foreground/5 border border-foreground/10 px-2 py-0.5 text-[10px] font-semibold text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2.5 text-xs font-bold text-background group-hover:bg-foreground/90 transition-colors">
                  <Play className="h-3.5 w-3.5" />
                  Open Playground
                  <ArrowRight className="h-3 w-3" />
                </span>
                <span className={`text-xs font-semibold ${difficultyColor[featured.difficulty]}`}>
                  {featured.difficulty}
                </span>
              </div>
            </Link>
          </section>
        )}

        {/* ═══════════════════════════════════════════════
            EXPERIMENT GRID
        ═══════════════════════════════════════════════ */}
        <section className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              {activeCategory === "All" ? "Explore Playgrounds" : activeCategory}
            </h2>
            <span className="text-xs font-mono text-muted-foreground">
              {filtered.length} experiment{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((exp) => {
              const Icon = categoryIcons[exp.category];
              return (
                <Link
                  key={exp.slug}
                  href={`/playground/${exp.slug}`}
                  className="paper-card p-6 group hover:border-foreground/20 transition-all flex flex-col justify-between min-h-[220px]"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground font-mono">
                        {exp.category}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>

                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-secondary mb-3">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>

                    <h3 className="font-display text-base font-bold tracking-tight group-hover:text-accent transition-colors">
                      {exp.title}
                    </h3>

                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                      {exp.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-semibold ${difficultyColor[exp.difficulty]}`}>
                        {exp.difficulty}
                      </span>
                      <span className="text-[10px] text-muted-foreground">·</span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                        <Clock className="h-2.5 w-2.5" />
                        {exp.duration}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-foreground flex items-center gap-1">
                      Open <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-sm text-muted-foreground">
                No experiments in this category yet.
              </p>
            </div>
          )}
        </section>

        {/* ═══════════════════════════════════════════════
            CONNECT BACK TO EPOCH
        ═══════════════════════════════════════════════ */}
        <section className="mt-20 pb-16">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              From question to validated solution
            </h2>
            <p className="mt-3 text-sm text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Follow a repeatable loop: ground your idea in prior work, learn the
              concepts, test a hypothesis, evaluate the evidence, and build on
              what you discover.
            </p>
          </div>

          <div className="paper-card-elevated p-6 sm:p-8">
            <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                  The experiment loop
                </p>
                <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-foreground">
                  A typical experiment flow
                </h3>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-muted-foreground sm:text-right">
                Each step connects to a place where you can explore, test, or
                apply what you learn.
              </p>
            </div>

            <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              {[
                {
                  label: "Explore",
                  desc: "Review prior work and find the open question.",
                  href: "/research",
                  action: "Browse research",
                  icon: Compass,
                },
                {
                  label: "Learn",
                  desc: "Build the theory and understand key concepts.",
                  href: "/learn",
                  action: "Open notes",
                  icon: BookOpen,
                },
                {
                  label: "Design",
                  desc: "Set a hypothesis, baseline, and success metric.",
                  href: "/playground",
                  action: "Plan an experiment",
                  icon: Sparkles,
                },
                {
                  label: "Experiment",
                  desc: "Change inputs and observe the system response.",
                  href: "/playground",
                  action: "Open the lab",
                  icon: FlaskConical,
                },
                {
                  label: "Evaluate",
                  desc: "Compare results, check limitations, and iterate.",
                  href: "/playground",
                  action: "Review experiments",
                  icon: BarChart3,
                },
                {
                  label: "Build",
                  desc: "Turn validated insights into a working project.",
                  href: "/projects",
                  action: "Explore projects",
                  icon: Code2,
                },
              ].map((item, index) => {
                const Icon = item.icon;
                return (
                  <li key={item.label} className="min-w-0">
                    <Link
                      href={item.href}
                      className="group flex h-full min-h-48 flex-col rounded-2xl border border-border bg-card/70 p-4 transition-all hover:-translate-y-0.5 hover:border-accent/40 hover:bg-card hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold tracking-wider text-muted-foreground">
                          STEP {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-secondary/70 transition-colors group-hover:border-accent/30 group-hover:bg-accent/5">
                          <Icon className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-accent" />
                        </span>
                      </div>
                      <h4 className="mt-4 text-sm font-bold text-foreground transition-colors group-hover:text-accent">
                        {item.label}
                      </h4>
                      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                        {item.desc}
                      </p>
                      <span className="mt-auto flex items-center gap-1 pt-4 text-[10px] font-bold text-muted-foreground transition-colors group-hover:text-accent">
                        {item.action}
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
