export const loggedInAdmin = {
  name: "Admin User",
  role: "Administrator",
  email: "",
  initials: "AU",
};

export const countrySlugs = [
  "study-in-australia-from-bangladesh",
  "study-in-canada",
  "study-in-china",
  "study-in-cyprus-from-bangladesh",
  "study-in-denmark-from-bangladesh",
  "study-in-dubai",
  "study-in-finland-from-bangladesh",
  "study-in-france",
  "study-in-greece-from-bangladesh",
  "study-in-hungary",
  "study-in-ireland",
  "study-in-malaysia-from-bangladesh",
  "study-in-malta-from-bangladesh",
  "study-in-netherlands",
  "study-in-new-zealand",
  "study-in-sweden-from-bangladesh",
  "study-in-uk",
];

export const countryLabels = [
  "Study in Australia",
  "Study in Canada",
  "Study in China",
  "Study in Cyprus",
  "Study in Denmark",
  "Study in Dubai",
  "Study in Finland",
  "Study in France",
  "Study in Greece",
  "Study in Hungary",
  "Study in Ireland",
  "Study in Malaysia",
  "Study in Malta",
  "Study in Netherlands",
  "Study in New Zealand",
  "Study in Sweden",
  "Study in UK",
];

export const navGroups = [
  {
    label: "General",
    items: [{ label: "Dashboard", href: "/admin", icon: "layout" }],
  },
  {
    label: "Pages",
    items: [
      { label: "Home", href: "/admin/pages/index", icon: "file" },
      {
        label: "About Us",
        icon: "users",
        subItems: [
          { label: "Who We Are", href: "/admin/pages/who-we-are" },
          { label: "Team", href: "/admin/pages/team" },
          { label: "Immigration Expert", href: "/admin/pages/immigration-expert" },
        ],
      },
      {
        label: "Our Services",
        icon: "briefcase",
        subItems: [
          { label: "Services Overview", href: "/admin/pages/services" },
          { label: "Training & Professional Development", href: "/admin/pages/training-professional-development" },
          { label: "Institutional Capacity Development", href: "/admin/pages/institutional-capacity-development" },
          { label: "Health Awareness & Community Wellbeing", href: "/admin/pages/health-awareness-community-wellbeing" },
          { label: "Women Empowerment & Gender Development", href: "/admin/pages/women-empowerment-gender-development" },
          { label: "Research, Consultancy & Project Management", href: "/admin/pages/research-consultancy-project-management" },
          { label: "International Education Consultancy", href: "/admin/pages/international-education-consultancy" },
        ],
      },
      {
        label: "Study Abroad",
        icon: "globe",
        subItems: [
          { label: "All Countries", href: "/admin/pages/countries" },
          ...countryLabels.map((label, i) => ({ label, href: `/admin/pages/${countrySlugs[i]}` })),
          { label: "+ Add country", href: "/admin/pages/add-country" },
        ],
      },
      {
        label: "Country Guides",
        icon: "map",
        subItems: [
          { label: "Australia", href: "/admin/pages/ourcountries-australia" },
          { label: "Bangladesh", href: "/admin/pages/ourcountries-bangladesh" },
          { label: "Canada", href: "/admin/pages/ourcountries-canada" },
          { label: "China", href: "/admin/pages/ourcountries-china" },
          { label: "New Zealand", href: "/admin/pages/ourcountries-new-zealand" },
          { label: "Switzerland", href: "/admin/pages/ourcountries-switzerland" },
          { label: "United Kingdom", href: "/admin/pages/ourcountries-united-kingdom" },
          { label: "United States", href: "/admin/pages/ourcountries-united-states" },
        ],
      },
      {
        label: "Inquiries",
        icon: "inbox",
        subItems: [
          { label: "Student Inquiry Form", href: "/admin/pages/student-inquiries" },
          { label: "Partnership", href: "/admin/pages/b2b-partnership" },
          { label: "Apply Now", href: "/admin/pages/apply-now" },
          { label: "Request for Guidance", href: "/admin/pages/request-for-guidance" },
        ],
      },
      {
        label: "Courses",
        icon: "book",
        subItems: [
          { label: "All Courses", href: "/admin/pages/courses" },
          { label: "Business English", href: "/admin/pages/courses-ibusiness-english-spoken-course-for-beginners" },
          { label: "IELTS", href: "/admin/pages/courses-internation-english-language-testing-systems-ielts" },
          { label: "Native English Spoken Course for Business", href: "/admin/pages/courses-native-english-spoken-course-for-business" },
          { label: "Spanish Language Course for Jobs Seekers", href: "/admin/pages/courses-spanish-language-course-for-jobs-seekers" },
          { label: "Special Training on Machineries Components Engineering", href: "/admin/pages/courses-special-training-on-machineries-components-engineering" },
          { label: "TOEFL", href: "/admin/pages/courses-test-of-english-as-a-foreign-language-toefl" },
          { label: "Course Categories", href: "/admin/pages/course-category-business" },
        ],
      },
      {
        label: "Blog",
        icon: "file",
        subItems: [
          { label: "All Posts", href: "/admin/pages/blog" },
          { label: "Add New", href: "/admin/pages/blog-add" },
          { label: "Categories", href: "/admin/pages/blog-category-ielts" },
          { label: "Tags", href: "/admin/pages/blog-tags" },
        ],
      },
      { label: "Contact", href: "/admin/pages/contact", icon: "file" },
      { label: "Partners", href: "/admin/pages/partners", icon: "star" },
      {
        label: "Legal",
        icon: "file",
        subItems: [
          { label: "Privacy", href: "/admin/pages/privacy-policy" },
          { label: "Terms", href: "/admin/pages/terms-and-conditions" },
          { label: "Refund", href: "/admin/pages/refund-policy" },
          { label: "Return", href: "/admin/pages/return-policy" },
        ],
      },
      {
        label: "Shop",
        icon: "file",
        subItems: [
          { label: "Cart", href: "/admin/pages/cart" },
          { label: "Checkout", href: "/admin/pages/checkout-2" },
        ],
      },
    ],
  },
  {
    label: "Manage",
    items: [
      { label: "Media Library", href: "/admin/media", icon: "image" },
      { label: "Success Stories", href: "/admin/success-stories", icon: "star" },
      { label: "Testimonials", href: "/admin/testimonials", icon: "message" },
      { label: "Certificates & Partners", href: "/admin/partners", icon: "star" },
      { label: "Videos", href: "/admin/videos", icon: "video" },
      { label: "Form Submissions", href: "/admin/submissions", icon: "inbox" },
      { label: "Appointments", href: "/admin/appointments", icon: "calendar" },
    ],
  },
  {
    label: "Settings",
    items: [
      { label: "Site Settings", href: "/admin/settings", icon: "settings" },
      { label: "Menus & Footer", href: "/admin/menus-footer", icon: "menu" },
      { label: "Contact & Offices", href: "/admin/contact-offices", icon: "file" },
      { label: "Social Links", href: "/admin/social-links", icon: "file" },
      { label: "SEO", href: "/admin/seo", icon: "file" },
      { label: "Admin Users", href: "/admin/admin-users", icon: "users" },
      { label: "My Profile", href: "/admin/profile", icon: "user" },
    ],
  },
];
