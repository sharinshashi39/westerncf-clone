const DEFAULT_SETTINGS = {
  siteName: 'Western Consulting Firm',
  logo: 'assets/img/Logo-Western-Consulting-Firm-Study-Abroad.png',
  footerLogo: 'assets/img/White_Logo-Western-Consulting-Firm-Study-Abroad.png',
  openingHours: '10:00 AM - 6:00 PM',
  locationUrl: 'https://goo.gl/maps/WYgqi9Xtks7JLmC39',
  address: 'House # 29, M-A Road No 6, Dhaka 1205, Bangladesh',
  mobileAddress: 'Bashati Legacy, House 29, Road 6, Dhanmondi, Dhaka 1205',
  phone: '+880 1324-737771',
  headerPhone: '(+880)1324737771',
  shortPhone: '01324737771',
  whatsapp: '+880 1324-737771',
  whatsappUrl: 'https://wa.me/8801324737771',
  callWaPhone: '+8801324737775',
  callWaUrl: 'tel:+8801324737775',
  email: 'info@westerncf.com',
  facebook: 'https://www.facebook.com/WesternConsultingFirm',
  youtube: 'https://www.youtube.com/@westernconsultingfirm',
  instagram: 'https://www.instagram.com/westerncfbd',
  tiktok: 'https://www.tiktok.com/@western.consultin',
  linkedin: 'https://www.linkedin.com/company/westernconsultingfirm/',
  footerAbout:
    'Western Consulting Firm is a trusted and progressive higher education admission services provider. With a strong mission, vision, and values.',
  copyright: 'Copyright © 2024 Western Consulting Firm. All Rights Reserved',
};

const DEFAULT_NAV = [
  { label: 'Home', href: 'index.html', children: [] },
  {
    label: 'About US',
    href: '',
    children: [
      { label: 'Who we are', href: 'who-we-are.html' },
      { label: 'Team', href: 'team.html' },
      { label: 'Immigration Expert', href: 'immigration-expert.html' },
    ],
  },
  {
    label: 'Our Services',
    href: '',
    style: 'services',
    children: [
      { label: 'Training & Professional Development', href: 'training-professional-development.html' },
      { label: 'Institutional Capacity Development', href: 'institutional-capacity-development.html' },
      { label: 'Health Awareness & Community Wellbeing', href: 'health-awareness-community-wellbeing.html' },
      { label: 'Women Empowerment & Gender Development', href: 'women-empowerment-gender-development.html' },
      { label: 'Research, Consultancy & Project Management', href: 'research-consultancy-project-management.html' },
      { label: 'International Education Consultancy', href: 'international-education-consultancy.html' },
    ],
  },
  {
    label: 'Study Abroad',
    href: '',
    mega: true,
    children: [
      { label: 'Study in Australia', href: 'study-in-australia-from-bangladesh.html' },
      { label: 'Study in New Zealand', href: 'study-in-new-zealand.html' },
      { label: 'Study in UK', href: 'study-in-uk.html' },
      { label: 'Study in Hungary', href: 'study-in-hungary.html' },
      { label: 'Study in Greece', href: 'study-in-greece-from-bangladesh.html' },
      { label: 'Study in Malta', href: 'study-in-malta-from-bangladesh.html' },
      { label: 'Study in Cyprus', href: 'study-in-cyprus-from-bangladesh.html' },
      { label: 'Study in Ireland', href: 'study-in-ireland.html' },
      { label: 'Study in Malaysia', href: 'study-in-malaysia-from-bangladesh.html' },
      { label: 'Study in Denmark', href: 'study-in-denmark-from-bangladesh.html' },
      { label: 'Study in Finland', href: 'study-in-finland-from-bangladesh.html' },
      { label: 'Study in France', href: 'study-in-france.html' },
      { label: 'Study in Sweden', href: 'study-in-sweden-from-bangladesh.html' },
      { label: 'Study in Dubai', href: 'study-in-dubai.html' },
      { label: 'Study in China', href: 'study-in-china.html' },
      { label: 'See All Countries', href: 'countries.html' },
    ],
  },
  {
    label: 'Inquiries',
    href: '',
    children: [
      { label: 'Student Inquiries', href: 'student-inquiries.html' },
      { label: 'Partnership', href: 'b2b-partnership.html' },
    ],
  },
  { label: 'Blog', href: 'blog.html', children: [] },
  { label: 'Contact', href: 'contact.html', children: [] },
];

const DEFAULT_FOOTER_COLUMNS = [
  {
    title: 'Menu',
    links: [
      { label: 'Home', href: 'index.html' },
      { label: 'About Us', href: 'who-we-are.html' },
      { label: 'Our Services', href: 'training-professional-development.html' },
      { label: 'Study Abroad', href: 'study-in-australia-from-bangladesh.html' },
      { label: 'Inquiries', href: 'student-inquiries.html' },
      { label: 'Blog', href: 'blog.html' },
      { label: 'Contact', href: 'contact.html' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: 'privacy-policy.html' },
      { label: 'Terms and Conditions', href: 'terms-and-conditions.html' },
      { label: 'Return Policy', href: 'return-policy.html' },
      { label: 'Refund Policy', href: 'refund-policy.html' },
    ],
  },
];

const DEFAULT_TEAMS = [
  { name: 'Management', order: 1, visible: true },
  { name: 'Counselors', order: 2, visible: true },
];

const DEFAULT_MEMBERS = [
  {
    name: 'Kawsar Ahamed',
    designation: 'Senior Counselor & Coordinator',
    photo: 'assets/img/kawser-vai.jpg',
    order: 1,
    visible: true,
    teams: ['Management'],
  },
  {
    name: 'Mahamudul Amin Abir',
    designation: 'Assistant Manager',
    photo: 'assets/img/abir.jpg',
    order: 2,
    visible: true,
    teams: ['Management'],
  },
  {
    name: 'Zibdar Hossain Mithu',
    designation: 'Senior Executive Counselor',
    photo: 'assets/img/mithu.jpg',
    order: 3,
    visible: true,
    teams: ['Counselors'],
  },
  {
    name: 'Nawshin Chowdhury',
    designation: 'Senior Counselor',
    photo: 'assets/img/Nawshin-Chowdhury-edied.jpg',
    order: 4,
    visible: true,
    teams: ['Counselors'],
  },
];

const ADMIN_MENU = [
  { group: 'MAIN', items: [{ key: 'dashboard', label: 'Dashboard' }] },
  {
    group: 'CONTENT',
    items: [
      { key: 'pages', label: 'Pages' },
      { key: 'study-countries', label: 'Study Countries' },
      { key: 'services', label: 'Our Services' },
      { key: 'blog', label: 'Blog' },
      { key: 'team', label: 'Team' },
      { key: 'media', label: 'Media Library' },
    ],
  },
  {
    group: 'SHOWCASE',
    items: [
      { key: 'success-stories', label: 'Success Stories' },
      { key: 'certificates', label: 'Certificates & Partners' },
      { key: 'videos', label: 'Videos' },
    ],
  },
  {
    group: 'LEADS',
    items: [{ key: 'leads', label: 'Form Submissions' }],
  },
  {
    group: 'SITE',
    items: [
      { key: 'menus', label: 'Menus & Footer' },
      { key: 'settings', label: 'Settings' },
      { key: 'admin-users', label: 'Admin Users' },
    ],
  },
];

module.exports = {
  DEFAULT_SETTINGS,
  DEFAULT_NAV,
  DEFAULT_FOOTER_COLUMNS,
  DEFAULT_TEAMS,
  DEFAULT_MEMBERS,
  ADMIN_MENU,
};
