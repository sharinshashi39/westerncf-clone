import AdminPlaceholder from "../../../admin-panel/components/ui/AdminPlaceholder";

export default async function SectionPage({ params }) {
  const { section } = await params;
  const title = section.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return <AdminPlaceholder title={title} />;
}
