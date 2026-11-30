import { getAllTopics, getTopicData } from "@/lib/topics";
import { NotesClientView } from "../../machine-learning/NotesClientView";
import { Metadata } from "next";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const topics = getAllTopics().filter((t) => t.subject === "agentic-ai");
  return topics.map((t) => ({
    slug: t.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopicData(slug);
  if (!topic) return { title: "Topic Not Found | Epoch" };

  return {
    title: `${topic.title} Notes | Epoch Agentic AI`,
    description: topic.learningOutcomes || `${topic.title} study notes and system workflows.`,
  };
}

export default async function AgenticAITopicPage({ params }: PageProps) {
  const { slug } = await params;
  const allTopics = getAllTopics();
  const topics = allTopics.filter((t) => t.subject === "agentic-ai");
  const topic = getTopicData(slug);

  if (!topic || topic.subject !== "agentic-ai") {
    notFound();
  }

  return <NotesClientView topics={topics} currentSlug={slug} subject="agentic-ai" subjectTitle="Agentic AI" />;
}
