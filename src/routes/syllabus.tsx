import { createFileRoute } from "@tanstack/react-router";
import { ContentModule } from "@/components/ContentModule";

export const Route = createFileRoute("/syllabus")({
  head: () => ({ meta: [{ title: "Syllabus — StudyVerse" }] }),
  component: () => <ContentModule table="syllabus" kind="syllabus" heading="Syllabus" subtitle="Organise your study plan by subject" />,
});
