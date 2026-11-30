import { getAllTopics } from "@/lib/topics";
import { NotesClientView } from "../machine-learning/NotesClientView";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Computer Vision Notes | Epoch Platform",
  description: "Beginner-friendly comprehensive notes on CNNs, residual connections, Vision Transformers (ViT), image segmentation, object detection, and diffusion models.",
};

export default function ComputerVisionSubjectPage() {
  const allTopics = getAllTopics();
  const topics = allTopics.filter((t) => t.subject === "computer-vision");
  const defaultSlug = topics[0]?.slug || "convolutional-networks";

  return <NotesClientView topics={topics} currentSlug={defaultSlug} subject="computer-vision" subjectTitle="Computer Vision" />;
}
