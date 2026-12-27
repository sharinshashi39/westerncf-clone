"use client";
import { use } from "react";
import AdminPlaceholder from "../../../../admin-panel/components/ui/AdminPlaceholder";

const PAGE_NAMES = {
  index: "Home",
  "who-we-are": "Who we are",
  team: "Team",
  "immigration-expert": "Immigration Expert",
  "training-professional-development": "Training & Professional Development",
  "institutional-capacity-development": "Institutional Capacity Development",
  "health-awareness-community-wellbeing": "Health Awareness & Community Wellbeing",
  "women-empowerment-gender-development": "Women Empowerment & Gender Development",
  "research-consultancy-project-management": "Research, Consultancy & Project Management",
  "international-education-consultancy": "International Education Consultancy",
  "student-inquiries": "Student Inquiries",
  "b2b-partnership": "Partnership",
  blog: "Blog",
  contact: "Contact",
};

function humanName(slug) {
  if (PAGE_NAMES[slug]) return PAGE_NAMES[slug];
  return String(slug || "")
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function PageRoute({ params }) {
  const { slug } = use(params);
  return <AdminPlaceholder title={humanName(slug)} />;
}