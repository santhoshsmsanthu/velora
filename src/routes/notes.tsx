import { createFileRoute } from "@tanstack/react-router";
import { ContentModule } from "@/components/ContentModule";

export const Route = createFileRoute("/notes")({
  head: () => ({ meta: [{ title: "Notes — StudyVerse" }] }),
  component: () => <ContentModule table="notes" kind="notes" heading="Notes" subtitle="Capture, edit and review every idea" withContent />,
});
