import { createFileRoute } from "@tanstack/react-router";
import { ContentModule } from "@/components/ContentModule";

export const Route = createFileRoute("/papers")({
  head: () => ({ meta: [{ title: "Question Papers — StudyVerse" }] }),
  component: () => <ContentModule table="question_papers" kind="question_papers" heading="Question Papers" subtitle="Upload and revise past papers" withYear />,
});
