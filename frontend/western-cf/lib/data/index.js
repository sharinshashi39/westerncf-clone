const pages = [
  {
    _id: "page_home",
    slug: "home",
    type: "page",
    title: "Home",
    status: "published",
    updatedAt: new Date("2026-12-20T09:00:00Z").toISOString(),
    seo: {
      title: "Best Study Abroad Consultants in Bangladesh | Western Consulting Firm",
      description: "Western Consulting Firm — expert guidance for your international education journey.",
      image: "/assets/img/White_Logo-Western-Consulting-Firm-Study-Abroad.png",
    },
    sections: [
      {
        id: "sec_hero",
        type: "hero",
        order: 1,
        visible: true,
        data: {
          eyebrow: "One-stop study abroad solution in Bangladesh",
          heading: "Scared of pursuing your study abroad dream",
          text: "At Western Consulting Firm, we're here to provide the solution to make your study abroad dream a reality...",
          image: "/assets/img/Westerncf-home-slide-uk.jpg",
          buttonLabel: "Take expert guidance | →",
          buttonLink: "/apply-now.html",
        },
      },
      {
        id: "sec_stats",
        type: "statistics",
        order: 2,
        visible: true,
        data: {
          title: "",
          items: [
            { icon: "♟", value: "600K+", label: "Social Media Reach" },
            { icon: "◎", value: "92%", label: "Our Visa Success Ratio" },
            { icon: "♛", value: "97%", label: "Positive Review" },
            { icon: "♜", value: "390+", label: "Connected Universities" },
          ],
        },
      },
      {
        id: "sec_features",
        type: "cards",
        order: 3,
        visible: true,
        data: {
          title: "",
          items: [
            { icon: "✎", heading: "Study without IELTS", text: "Now you can pursue higher studies abroad without IELTS in different destinations." },
            { icon: "★", heading: "Global Scholarships", text: "Explore attractive scholarship opportunities in USA, Australia, Europe and more." },
            { icon: "⛨", heading: "PR Opportunity", text: "Attractive PR opportunities are awaiting you. Consult with our expert guidance." },
            { icon: "⚑", heading: "Work Opportunity", text: "Part-time work opportunities for students are available around the world." },
          ],
        },
      },
    ],
  },
  {
    _id: "page_study-abroad",
    slug: "study-abroad",
    type: "page",
    title: "Study Abroad",
    status: "published",
    updatedAt: new Date("2026-12-20T09:00:00Z").toISOString(),
    seo: {
      title: "Study Abroad Destinations | Western Consulting Firm",
      description: "Explore study abroad destinations with Western Consulting Firm.",
      image: "/assets/img/Westerncf-home-slide-uk.jpg",
    },
    sections: [
      {
        id: "sec_hero",
        type: "hero",
        order: 1,
        visible: true,
        data: {
          eyebrow: "Study Abroad Destinations",
          heading: "Study in Australia from Bangladesh",
          text: "",
          image: "",
          buttonLabel: "See All Countries",
          buttonLink: "/countries.html",
        },
      },
    ],
  },
];

const settings = {
  _id: "settings_site",
  siteName: "Western Consulting Firm",
  logo: "/assets/img/White_Logo-Western-Consulting-Firm-Study-Abroad.png",
  favicon: "/favicon.ico",
  topBar: {
    openingTime: "10:00 AM - 6:00 PM",
    locationLink: "https://goo.gl/maps/WYgqi9Xtks7JLmC39",
    locationLabel: "Our Location",
    ctaLabel: "Book Free Counseling",
    ctaLink: "/request-for-guidance.html",
  },
  header: {
    logo: "/assets/img/Logo-Western-Consulting-Firm-Study-Abroad.png",
    contactPhone: "(+880)1324737771",
    contactLabel: "Contact Us",
  },
  footer: {
    about: "Western Consulting Firm is a trusted and progressive higher education admission services provider. With a strong mission, vision, and values.",
    logo: "/assets/img/White_Logo-Western-Consulting-Firm-Study-Abroad.png",
    copyright: "Copyright © 2024 Western Consulting Firm. All Rights Reserved",
    menuLinks: [
      { label: "Home", url: "/index.html" },
      { label: "About Us", url: "/who-we-are.html" },
      { label: "Our Services", url: "/training-professional-development.html" },
      { label: "Study Abroad", url: "/study-in-australia-from-bangladesh.html" },
      { label: "Inquiries", url: "/student-inquiries.html" },
      { label: "Blog", url: "/blog.html" },
      { label: "Contact", url: "/contact.html" },
    ],
    legalLinks: [
      { label: "Privacy Policy", url: "/privacy-policy.html" },
      { label: "Terms and Conditions", url: "/terms-and-conditions.html" },
      { label: "Return Policy", url: "/return-policy.html" },
      { label: "Refund Policy", url: "/refund-policy.html" },
    ],
    contact: {
      address: "House # 29, M-A Road No 6, Dhaka 1205, Bangladesh",
      phone: "+880 1324-737771",
      whatsapp: "https://wa.me/8801324737771",
      email: "info@westerncf.com",
    },
    socialLinks: [
      { label: "Facebook", url: "https://www.facebook.com/WesternConsultingFirm", icon: "facebook" },
      { label: "YouTube", url: "https://www.youtube.com/@westernconsultingfirm", icon: "youtube" },
      { label: "Instagram", url: "https://www.instagram.com/westerncfbd", icon: "instagram" },
      { label: "TikTok", url: "https://www.tiktok.com/@western.consultin", icon: "tiktok" },
      { label: "LinkedIn", url: "https://www.linkedin.com/company/westernconsultingfirm/", icon: "linkedin" },
    ],
  },
  offices: [
    { city: "Dhaka", address: "Bashati Legacy, House 29, Road 6, Dhanmondi, Dhaka 1205", phone: "01324737771", email: "info@westerncf.com", mapLink: "https://goo.gl/maps/WYgqi9Xtks7JLmC39" },
    { city: "Toronto", address: "", phone: "", email: "", mapLink: "" },
    { city: "Dubai", address: "", phone: "", email: "", mapLink: "" },
  ],
  seo: {
    defaultTitle: "Western Consulting Firm — Study Abroad Consultants in Bangladesh",
    defaultDescription: "Expert guidance for your international education journey.",
  },
};

const users = [
  { _id: "user_1", name: "Admin User", email: "admin@westerncf.com", role: "Super Admin", avatar: "" },
];

const submissions = [
  { _id: "sub_1", name: "Rahim Khan", email: "rahim@example.com", phone: "01712345678", type: "Student Inquiry", status: "unread", createdAt: new Date("2026-12-21T10:00:00Z").toISOString() },
  { _id: "sub_2", name: "Karim Ali", email: "karim@example.com", phone: "01812345678", type: "Partnership", status: "read", createdAt: new Date("2026-12-20T14:00:00Z").toISOString() },
];

const appointments = [
  { _id: "apt_1", name: "Sara Islam", email: "sara@example.com", phone: "01912345678", date: "2026-12-28", time: "10:00 AM", status: "pending" },
];

const generateId = () => "id_" + Math.random().toString(36).slice(2, 11);

export function getPages() {
  return JSON.parse(JSON.stringify(pages));
}

export function getPage(slug) {
  const p = pages.find((x) => x.slug === slug);
  return p ? JSON.parse(JSON.stringify(p)) : null;
}

export function savePage(page) {
  const existing = pages.findIndex((x) => x._id === page._id);
  const now = new Date().toISOString();
  const doc = { ...page, updatedAt: now };
  if (existing >= 0) {
    pages[existing] = doc;
  } else {
    doc._id = doc._id || generateId();
    doc.createdAt = now;
    pages.push(doc);
  }
  return JSON.parse(JSON.stringify(doc));
}

export function deletePage(slug) {
  const i = pages.findIndex((x) => x.slug === slug);
  if (i < 0) return false;
  pages.splice(i, 1);
  return true;
}

export function getSettings() {
  return JSON.parse(JSON.stringify(settings));
}

export function saveSettings(next) {
  Object.assign(settings, next);
  return JSON.parse(JSON.stringify(settings));
}

export function getUsers() {
  return JSON.parse(JSON.stringify(users));
}

export function getSubmissions() {
  return JSON.parse(JSON.stringify(submissions));
}

export function getAppointments() {
  return JSON.parse(JSON.stringify(appointments));
}

export function verifyUser(email, password) {
  return email === "admin@westerncf.com" && password === "Admin@12345"
    ? JSON.parse(JSON.stringify(users[0]))
    : null;
}

export { generateId };
