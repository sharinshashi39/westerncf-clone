import ServicePage from "../../../components/services/ServicePage";
import content from "../../../components/services/services-content.json";

const SLUG = "training-professional-development";

export const metadata = {
  title: "Training & Professional Development | Western Consulting Firm",
};

export default function TrainingPage() {
  const data = content.find((c) => c.slug === SLUG);
  return <ServicePage data={data} />;
}
