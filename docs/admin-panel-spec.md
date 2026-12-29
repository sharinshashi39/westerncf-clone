# Task
Build the FRONT END ONLY of an admin panel for the Western Consulting Firm website (study abroad consultancy). The website's HTML files are in this workspace. Read them first and use their real text and images as the starting data. Do not change the website files. Put the panel in a new folder, `admin-panel/`.

The user is a non-technical admin. Within 5 seconds of opening any screen they must understand which website page they are on, which part they are changing, and how to save it.

# Tech
Next.js (App Router) + React, Node.js, MongoDB Atlas. Put the panel under the `/admin` route. The raw website is plain HTML, CSS and JS in this workspace.
THIS STAGE IS FRONT END ONLY: no database connection yet. Keep mock data shaped like MongoDB documents and reach it only through functions in `lib/data/`, so API routes can replace them later.
Planned collections: pages { slug, type, title, status, seo, sections: [{ id, type, order, visible, data }] }, posts, courses, categories, media, submissions, appointments, settings, users.
Read `page-content-inventory.md` before building each editor. It lists every page's sections.

# Design
- Accent red #E82030, sidebar text dark #1B1C20, page background #F4F5F7, white cards, Inter font.
- Light sidebar styled like MongoDB Atlas: icon + uppercase group headings, items indented below, active item with a soft highlighted background. Groups and sub-pages expand and collapse.
- Sidebar 270px, scrolls on its own, has a "Search pages" box at the top, and becomes a drawer on mobile.
- Bottom of sidebar, always visible: profile photo, name, role, and a menu with My Profile, Change Password, Logout (with confirmation).

# Sidebar (mirrors the website, so the admin finds things where visitors see them)
- Dashboard
- WEBSITE PAGES
  - Home
  - About Us: Who We Are, Team, Immigration Expert
  - Our Services: Services Overview, Training & Professional Development, Institutional Capacity Development, Health Awareness & Community Wellbeing, Women Empowerment & Gender Development, Research, Consultancy & Project Management, International Education Consultancy
  - Study Abroad: All Countries, then one entry per `study-in-*.html` file
  - Country Guides: one entry per `ourcountries-*.html` file
  - Inquiries: Student Inquiry Form, Partnership Form, Apply Now, Request for Guidance
  - Courses: All Courses, each course, Course Categories
  - Blog: All Posts, Add New, Categories, Tags
  - Contact
  - Partners
  - Legal: Privacy Policy, Terms & Conditions, Refund Policy, Return Policy
  - Shop: Cart, Checkout
- MANAGE
  - Media Library
  - Success Stories
  - Testimonials
  - Partners & Certificates
  - Videos
  - Form Submissions (unread badge)
  - Appointments
- SITE SETTINGS
  - General, Header & Menu, Footer, Contact & Offices, Social Links, SEO, Admin Users

# How every page editor works (use one shared layout)
1. Top bar: breadcrumb (e.g. Study Abroad › Hungary), status (Published / Draft / Unsaved changes), "View live page", "Save draft", "Publish".
2. Left column: the page's sections as numbered cards, in the SAME ORDER as on the website, each with a small thumbnail, a plain name, drag handle, show/hide switch, duplicate and delete (with confirmation).
3. Middle: the form for the selected section only, with clear labels, helper text ("This is the big title at the top of the page"), character counts and image size hints.
4. Right: live preview with Desktop/Mobile toggle. Clicking a part of the preview opens its form; the selected part gets a red outline.
5. "+ Add section" offers: Hero, Text + Image, Cards, Statistics, Table, Gallery, Video, FAQ, Form, Call to Action.
6. Warn before leaving with unsaved changes. Show a success message after saving.

Every text, image, button label, button link, icon and list item visible on the website must be editable. Every list supports add, edit, delete and reorder. Every page also has: page title, URL slug, meta description, share image.

# Sections per page
Check each HTML file and include anything not listed here.

**Home:** Hero (headings, text, images, buttons, statistics); Feature cards (Study without IELTS, Global Scholarships, PR Opportunity, Work Opportunity); Free consultation banner; Why Choose Us (cards); Study Opportunities (Freshers, Professionals, Long Study Gaps); Consultation booking block; Services cards; Connected institutes and portals (logo, link); Recent Blogs (choose posts or latest automatically).

**Study in [country]:** Hero; At a Glance; Consultancy steps; Study in [country] intro; Admission Requirements, Application Fee, Visa Requirement; Scholarships; Intakes; Why Choose Us; Tuition Fees table (add/remove rows and columns); Success Stories; Partner Universities (logo, name); Consultation form; FAQs. Include "Add new country" and "Duplicate country".

**Country Guides:** Hero; intro; Why Choose; Life Style; Law & Rules; Beautiful Cities (image, name, text); Historical Places (image, name, text).

**Who We Are:** Hero; About; Statistics; Mission; Client testimonials; Appointment calendar heading.
**Team:** Hero; members (photo, name, designation, social links); partner logos.
**Immigration Expert:** Hero; photo and profile; information list.
**Services Overview:** Hero; service banners (image, title, link).
**Each service page:** Hero and content sections. Several currently say "Content Coming Soon", so let the admin build them with "+ Add section".
**Courses:** Course list (image, title, price, category). Each course: hero, About Course, Course Content (lessons list), Tags.
**Blog:** Post list with search, filter and pagination; editor with title, rich text, featured image, category, tags, author, date, status. Do NOT import any casino or betting posts from the workspace.
**Contact:** Hero; form heading; offices (Dhaka, Toronto, Dubai: address, phone, email, map link).
**Forms (Inquiry, Partnership, Apply Now, Guidance):** form builder to add, remove and reorder fields; set label, type, options, required; button text; success message; notification email.
**Appointments:** available days and time slots; list of bookings.
**Partners:** Hero; gallery.
**Legal pages:** Hero; numbered headings with rich text.
**Cart / Checkout:** headings, messages and button labels.

# Global parts (edit once, shown on every page)
Add these under SITE SETTINGS: top bar (opening time, "Our Location" link, "Book Free Counseling" button), header logo and menu, footer (about text, social icons, Menu links, Legal links, address, phone, WhatsApp, email, copyright), floating call-to-action button, back-to-top button, breadcrumbs and page banner images.

# Known content problems (show the admin a warning, do not silently change)
- All 8 country guide pages have the heading "Why Choose United States".
- ourservices.html / services.html and countries.html / ourcountries.html look like overlapping pages. Ask me which to keep.
- Some blog listing pages contain casino and betting content. Do not import it.

# Other screens
- Login and Forgot Password (mock login; Logout returns here).
- Dashboard: counts, new submissions, recently edited pages, quick actions ("Edit Home page", "Add blog post", "Change phone number").
- Settings: site name, logo, favicon; header menu with nested sub-items (drag to reorder, rename, link, hide); footer columns and copyright; offices, WhatsApp, email, opening hours; social links; default SEO; admin users with roles (Super Admin, Editor).
- My Profile: photo, name, email, phone, password.

# Build order (stop after each step and wait for my review)
1. Layout, sidebar, routing, login/logout, profile menu.
2. Shared page editor, completed for Home.
3. Study Abroad and Country Guides (one template each, driven by data).
4. All other pages.
5. Blog, Media Library, forms, appointments, settings, dashboard.

After each step, run the app, check every sidebar link and button, check mobile width, and fix all errors. No dead buttons.

# Page checklist (104 HTML files)
Every file below must be reachable from the sidebar (blog and category pages through their list screens). Open each file, make all its visible content editable, and tick it off. Report any file you could not cover.

## Blog posts (20)
Editor: Blog post editor. Skip casino/betting posts.
1. blog-post-1xbet-online-free-download-apk-for-bangladesh-how-to-install-claim-bonuses-secure-payments.html
2. blog-post-1xbet-promo-code-registration-security-guide-for-bangladesh.html
3. blog-post-amunra-casino-app-was-du-wissen-musst.html
4. blog-post-betboom-osterreich-schritte-und-methoden-fur-anmeldung-bonus-auszahlung.html
5. blog-post-cactus-kazino-rukovodstvo-po-bezopasnosti.html
6. blog-post-faro-prilozhenie-podrobnyy-bonus-gid-dlya-igrokov-faro-casino-v-rossii.html
7. blog-post-fortune-play-test-der-komplette-guide-fur-osterreichische-spieler.html
8. blog-post-gdfplay-app-praktischer-leitfaden-fur-osterreichische-spieler.html
9. blog-post-how-can-i-prepare-for-ielts-at-home-westerncf.html
10. blog-post-ielts-writing-test-tips-effective-strategies-for-success.html
11. blog-post-jack-casino-osterreich-schritte-und-methoden-fur-registrierung-bonus-und-auszahlung.html
12. blog-post-la-skachat-poshagovye-instrukcii-i-metody-ustanovki.html
13. blog-post-navar-oficialnyy-sayt-polnyy-obzor-kazino-bonusov-registracii-i-vyvoda-sredstv.html
14. blog-post-nouveau-code-promo-1xbet-aujourd-hui-cote-d-ivoire-ce-qu-il-faut-savoir.html
15. blog-post-nouveau-connexion-1xbet-maroc-guide-complet-bonus-paiements-et-mobile.html
16. blog-post-study-in-canada.html
17. blog-post-the-official-cambridge-guide-to-ielts.html
18. blog-post-volk-oficialnyy-sayt-mobilnoe-prilozhenie-bonusy-i-bystrye-vyplaty-dlya-igrokov.html
19. blog-post-wincity-zerkalo-bonusy-usloviya-i-sposoby-polucheniya-constrain.html
20. blog-post-zooma-oficialnyy-sayt-mobilnoe-prilozhenie-obzor-i-rukovodstvo-po-ispolzovaniyu.html

## Blog listing pages (6)
Editor: Heading, category and posts per page; posts load automatically.
21. blog-category-ielts.html
22. blog-category-studyineurope.html
23. blog-page-2.html
24. blog-page-3.html
25. blog-page-7.html
26. blog.html

## Study in [country] (17)
Editor: "Study in [country]" template.
27. study-in-australia-from-bangladesh.html
28. study-in-canada.html
29. study-in-china.html
30. study-in-cyprus-from-bangladesh.html
31. study-in-denmark-from-bangladesh.html
32. study-in-dubai.html
33. study-in-finland-from-bangladesh.html
34. study-in-france.html
35. study-in-greece-from-bangladesh.html
36. study-in-hungary.html
37. study-in-ireland.html
38. study-in-malaysia-from-bangladesh.html
39. study-in-malta-from-bangladesh.html
40. study-in-netherlands.html
41. study-in-new-zealand.html
42. study-in-sweden-from-bangladesh.html
43. study-in-uk.html

## Country guides (8)
Editor: "Country Guides" template.
44. ourcountries-australia.html
45. ourcountries-bangladesh.html
46. ourcountries-canada.html
47. ourcountries-china.html
48. ourcountries-new-zealand.html
49. ourcountries-switzerland.html
50. ourcountries-united-kingdom.html
51. ourcountries-united-states.html

## Country categories (8)
Editor: Category template: heading, description, assigned items.
52. country-categories-australia.html
53. country-categories-bangladesh.html
54. country-categories-canada.html
55. country-categories-china.html
56. country-categories-new-zealand.html
57. country-categories-switzerland.html
58. country-categories-united-kingdom.html
59. country-categories-united-states.html

## Service categories (6)
Editor: Category template: heading, description, assigned items.
60. service-categories-education-of-child.html
61. service-categories-student-of-2022.html
62. service-categories-tourist-visa-status.html
63. service-categories-united-state-tours.html
64. service-categories-usa-work-visa.html
65. service-categories-work-from-outside.html

## Course categories (5)
Editor: Category template: heading, description, assigned courses.
66. course-category-business.html
67. course-category-english.html
68. course-category-ielts.html
69. course-category-toefl.html
70. course-category-training.html

## Courses (7)
Editor: Course list or single course editor.
71. courses-ibusiness-english-spoken-course-for-beginners.html
72. courses-internation-english-language-testing-systems-ielts.html
73. courses-native-english-spoken-course-for-business.html
74. courses-spanish-language-course-for-jobs-seekers.html
75. courses-special-training-on-machineries-components-engineering.html
76. courses-test-of-english-as-a-foreign-language-toefl.html
77. courses.html

## Services (8)
Editor: Service page or service list editor.
78. health-awareness-community-wellbeing.html
79. institutional-capacity-development.html
80. international-education-consultancy.html
81. ourservices.html
82. research-consultancy-project-management.html
83. services.html
84. training-professional-development.html
85. women-empowerment-gender-development.html

## About (3)
Editor: About Us editors.
86. immigration-expert.html
87. team.html
88. who-we-are.html

## Forms and inquiries (5)
Editor: Form builder, plus heading and messages.
89. apply-now.html
90. appointment-request-confirmation.html
91. b2b-partnership.html
92. request-for-guidance.html
93. student-inquiries.html

## Legal (4)
Editor: Legal page editor.
94. privacy-policy.html
95. refund-policy.html
96. return-policy.html
97. terms-and-conditions.html

## Shop (2)
Editor: Headings, messages, button labels.
98. cart.html
99. checkout-2.html

## Main pages (5)
Editor: Editors described under "Sections per page".
100. contact.html
101. countries.html
102. index.html
103. ourcountries.html
104. partners.html
