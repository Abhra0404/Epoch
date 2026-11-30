import { getAllTopics } from "@/lib/topics";
import { NotesClientView } from "../machine-learning/NotesClientView";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Generative AI Notes | Epoch Platform",
  description: "Comprehensive notes on Intro to GenAI, RAG systems, Prompt Engineering, LangChain, Tool Calling, and Multimodal Generation.",
};

export default function GenerativeAISubjectPage() {
  const allTopics = getAllTopics();
  const topics = allTopics.filter((t) => t.subject === "generative-ai");
  const defaultSlug = topics[0]?.slug || "intro-to-genai";

  return <NotesClientView topics={topics} currentSlug={defaultSlug} subject="generative-ai" subjectTitle="Generative AI" />;
}
