import { getAllTopics } from "@/lib/topics";
import { NotesClientView } from "../machine-learning/NotesClientView";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Agentic AI Notes | Epoch Platform",
  description: "Comprehensive notes on LangGraph, workflows (sequential, parallel, conditional, iterative), human in the loop, orchestration, and multi-agent systems.",
};

export default function AgenticAISubjectPage() {
  const allTopics = getAllTopics();
  const topics = allTopics.filter((t) => t.subject === "agentic-ai");
  const defaultSlug = topics[0]?.slug || "langgraph";

  return <NotesClientView topics={topics} currentSlug={defaultSlug} subject="agentic-ai" subjectTitle="Agentic AI" />;
}
