import ServicePage from "../../../components/services/ServicePage";
import content from "../../../components/services/services-content.json";

const SLUG = "health-awareness-community-wellbeing";

export const metadata = {
  title: "Training & Professional Development Institutional Capacity Development Health Awareness & Community Wellbeing Women Empowerment & Gender Development Research, Consultancy & Project Management | Western Consulting Firm",
};

export default function Page() {
  const data = content.find((c) => c.slug === SLUG);
  return <ServicePage data={data} />;
}
