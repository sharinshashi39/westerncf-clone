"use client";
import { Fragment } from "react";
import { usePathname } from "next/navigation";

export default function SiteShell({ children, settings, menus }) {
  const s = settings || {};
  const m = menus || {};
  const isHome = usePathname() === "/";
  const gap = isHome ? ' ' : null;

  const logo = s.logo || "assets/img/Logo-Western-Consulting-Firm-Study-Abroad.png";
  const phone = s.phone || "+880 1324-737771";
  const phoneHref = phone.replace(/[^\d+]/g, '').replace(/^\+?/, '+');
  const whatsapp = s.whatsapp || "8801324737771";
  const waNum = whatsapp.replace(/\D/g, '');
  const email = s.email || "info@westerncf.com";
  const address = s.address || "House # 29, M-A Road No 6, Dhaka 1205, Bangladesh";
  const callWaPhone = (s.callWaPhone || "+8801324737775").replace(/[^\d+]/g, '').replace(/^\+?/, '+');

  const nav = (m.navCustomized === true && Array.isArray(m.nav)) ? m.nav : [
    { label: 'Home', href: 'index.html', children: [] },
    { label: 'About US', href: '', children: [{ label: 'Who we are', href: 'who-we-are.html' }, { label: 'Team', href: 'team.html' }, { label: 'Immigration Expert', href: 'immigration-expert.html' }] },
    { label: 'Our Services', href: '', style: 'services', children: [{ label: 'Training & Professional Development', href: 'training-professional-development.html' }, { label: 'Institutional Capacity Development', href: 'institutional-capacity-development.html' }, { label: 'Health Awareness & Community Wellbeing', href: 'health-awareness-community-wellbeing.html' }, { label: 'Women Empowerment & Gender Development', href: 'women-empowerment-gender-development.html' }, { label: 'Research, Consultancy & Project Management', href: 'research-consultancy-project-management.html' }, { label: 'International Education Consultancy', href: 'international-education-consultancy.html' }] },
    { label: 'Study Abroad', href: '', mega: true, children: [{ label: 'Study in Australia', href: 'study-in-australia-from-bangladesh.html' }, { label: 'Study in New Zealand', href: 'study-in-new-zealand.html' }, { label: 'Study in UK', href: 'study-in-uk.html' }, { label: 'Study in Hungary', href: 'study-in-hungary.html' }, { label: 'Study in Greece', href: 'study-in-greece-from-bangladesh.html' }, { label: 'Study in Malta', href: 'study-in-malta-from-bangladesh.html' }, { label: 'Study in Cyprus', href: 'study-in-cyprus-from-bangladesh.html' }, { label: 'Study in Ireland', href: 'study-in-ireland.html' }, { label: 'Study in Malaysia', href: 'study-in-malaysia-from-bangladesh.html' }, { label: 'Study in Denmark', href: 'study-in-denmark-from-bangladesh.html' }, { label: 'Study in Finland', href: 'study-in-finland-from-bangladesh.html' }, { label: 'Study in France', href: 'study-in-france.html' }, { label: 'Study in Sweden', href: 'study-in-sweden-from-bangladesh.html' }, { label: 'Study in Dubai', href: 'study-in-dubai.html' }, { label: 'Study in China', href: 'study-in-china.html' }, { label: 'See All Countries', href: 'countries.html' }] },
    { label: 'Inquiries', href: '', children: [{ label: 'Student Inquiries', href: 'student-inquiries.html' }, { label: 'Partnership', href: 'b2b-partnership.html' }] },
    { label: 'Blog', href: 'blog.html', children: [] },
    { label: 'Contact', href: 'contact.html', children: [] },
  ];

  const menuLinks = (m.footerCustomized === true && Array.isArray(m.footerColumns))
    ? m.footerColumns.find((c) => c.title === 'Menu')?.links || []
    : [
        { href: 'index.html', label: 'Home' },
        { href: 'who-we-are.html', label: 'About Us' },
        { href: 'training-professional-development.html', label: 'Our Services' },
        { href: 'study-in-australia-from-bangladesh.html', label: 'Study Abroad' },
        { href: 'student-inquiries.html', label: 'Inquiries' },
        { href: 'blog.html', label: 'Blog' },
        { href: 'contact.html', label: 'Contact' },
      ];

  const legalLinks = (m.footerCustomized === true && Array.isArray(m.footerColumns))
    ? m.footerColumns.find((c) => c.title === 'Legal')?.links || []
    : [
        { href: 'privacy-policy.html', label: 'Privacy Policy' },
        { href: 'terms-and-conditions.html', label: 'Terms and Conditions' },
        { href: 'return-policy.html', label: 'Return Policy' },
        { href: 'refund-policy.html', label: 'Refund Policy' },
      ];

  return (
    <>
      {' '}
      <div className="topbar">
        <div className="container">
          <span>Opening Time : {s.openingHours || "10:00 AM - 6:00 PM"}</span>{gap}
          <span className="spacer" />{gap}
          <a className="hide-sm" href={s.locationUrl || "https://goo.gl/maps/WYgqi9Xtks7JLmC39"}>Our Location</a>{gap}
          <a className="btn btn-primary btn-sm" href={s.topbarCtaUrl || "request-for-guidance.html"}>{s.topbarCtaText || "Book Free Counseling"}</a>
        </div>
      </div>{' '}
      <header className="site-header" id="header">
        <div className="container nav-wrap">
          <a className="logo" href="index.html"><img src={logo} alt="Western Consulting Firm" /></a>{' '}
          <button className="nav-toggle" aria-label="Menu" aria-expanded="false">☰</button><button className="nav-close" aria-label="Close menu">✕</button>{' '}
          <nav className="main-nav" aria-label="Main navigation">{' '}
            {nav.map((item, i) => {
              if (item.children && item.children.length) {
                return (
                  <Fragment key={i}>
                    <div className="has-drop">
                      <span>{item.label}</span>{isHome ? (item.style === "services" ? null : ' ') : (item.mega ? ' ' : null)}
                      <div className={`drop ${item.style === "services" ? "services" : ""}`}>
                        {item.children.map((c, j) => (
                          <Fragment key={j}><a href={c.href}>{c.label}</a>{isHome && item.mega ? ' ' : null}</Fragment>
                        ))}
                      </div>
                    </div>{' '}
                  </Fragment>
                );
              }
              const next = nav[i + 1];
              const leafGap = isHome ? ' ' : (next && next.children && next.children.length ? ' ' : null);
              return <Fragment key={i}><a href={item.href}>{item.label}</a>{leafGap}</Fragment>;
            })}
            {' '}<span className="nav-search" aria-label="Search">⌕</span>{' '}
            <div className="header-contact"><span className="ic">☎</span><span><small>Contact Us</small><strong>{s.headerPhone || phone}</strong></span></div>{' '}
            <div className="mobile-contact"><h4>Contact Info</h4><p><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>{s.mobileAddress || address}</p><p><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg><a href={`tel:${s.shortPhone || phoneHref}`}>{s.shortPhone || phone}</a></p><p><svg className="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg><a href={`mailto:${email}`}>{email}</a></p><div className="socials"><a aria-label="Facebook"></a><a aria-label="Twitter"></a><a aria-label="Instagram"></a><a aria-label="LinkedIn"></a><a aria-label="YouTube"></a></div></div>{' '}
          </nav>
        </div>
      </header>{' '}
      {children}{' '}
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="f-col">
            <h4>{s.siteName || "Western Consulting Firm"}</h4>
            <a className="f-logo" href="index.html"><img className="logo-white" src={s.footerLogo || "assets/img/White_Logo-Western-Consulting-Firm-Study-Abroad.png"} alt="Western Consulting Firm" /></a>
            <p>{s.footerAbout || "Western Consulting Firm is a trusted and progressive higher education admission services provider. With a strong mission, vision, and values."}</p>
            <div className="socials">
              <a href={s.facebook || "https://www.facebook.com/WesternConsultingFirm"} target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 21v-7.5h2.6l.5-3h-3.1V8.7c0-.9.3-1.5 1.6-1.5h1.6V4.5c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.1H7.5v3h2.6V21z"/></svg></a>
              <a href={s.youtube || "https://www.youtube.com/@westernconsultingfirm"} target="_blank" rel="noopener" aria-label="YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3z"/></svg></a>
              <a href={s.instagram || "https://www.instagram.com/westerncfbd"} target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21 8.1c-.1-1.4-.4-2.6-1.4-3.6S17.3 3.1 15.9 3C14.5 2.9 9.5 2.9 8.1 3 6.7 3.1 5.5 3.4 4.5 4.4S3.1 6.7 3 8.1c-.1 1.4-.1 6.4 0 7.8.1 1.4.4 2.6 1.4 3.6s2.2 1.3 3.6 1.4c1.4.1 6.4.1 7.8 0 1.4-.1 2.6-.4 3.6-1.4s1.3-2.2 1.4-3.6c.1-1.4.1-6.4 0-7.8Zm-2 9.4a2.8 2.8 0 0 1-1.6 1.6c-1.1.4-3.7.3-5.4.3s-4.300.1-5.400-.3a2.8 2.8 0 0 1-1.600-1.600c-.4-1.100-.3-3.700-.3-5.500s-.1-4.300.3-5.400A2.800 2.800 0 0 1 6.600 4.900c1.100-.4 3.700-.3 5.400-.3s4.300-.1 5.400.3a2.800 2.800 0 0 1 1.600 1.600c.4 1.100.3 3.700.3 5.400s.1 4.400-.3 5.500Z"/></svg></a>
              <a href={s.tiktok || "https://www.tiktok.com/@western.consultin"} target="_blank" rel="noopener" aria-label="TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.6 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.800a5.700 5.700 0 1 0 4.900 5.600V9a7 7 0 0 0 4 1.300V7.200a4.100 4.100 0 0 1-4-4.200Z"/></svg></a>
              <a href={s.linkedin || "https://www.linkedin.com/company/westernconsultingfirm/"} target="_blank" rel="noopener" aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.600 9H8v11H4.600Zm1.700-5.400a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM10 9h3.200v1.500c.5-.9 1.600-1.800 3.300-1.800 3.400 0 4 2.200 4 5.100V20h-3.400v-5.400c0-1.300 0-2.900-1.800-2.900s-2 1.400-2 2.800V20H10Z"/></svg></a>
            </div>
          </div>{' '}
          <div className="f-col">
            <h4>Menu</h4>
            {menuLinks.map((l, i) => <a key={i} href={l.href}>{l.label}</a>)}
          </div>{' '}
          <div className="f-col">
            <h4>Legal</h4>
            {legalLinks.map((l, i) => <a key={i} href={l.href}>{l.label}</a>)}
          </div>{' '}
          <div className="f-col f-contact">
            <h4>Contact</h4>
            <p>{address}</p>
            <a href={`tel:${phoneHref}`}>Phone: {phone}</a>
            <a href={`https://wa.me/${waNum}`} target="_blank" rel="noopener">WhatsApp: {phone}</a>
            <a href={`mailto:${email}`}>{email}</a>
          </div>
        </div>{' '}
        <div className="footer-bottom">
          <div className="container">
            <span className="copy">{s.copyright || "Copyright © 2024 Western Consulting Firm. All Rights Reserved"}</span>
            <a className="call-wa" href={`tel:${callWaPhone}`}>
              <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 38V30a22 22 0 0 1 44 0v8"/><rect x="6" y="30" width="9" height="18" rx="4"/><rect x="49" y="30" width="9" height="18" rx="4"/><path d="M53 48c0 6-5 9-12 9h-6"/><rect x="29" y="53" width="10" height="7" rx="3.500"/></svg>
              <span className="cw"><small>Call - Or - WhatsApp</small><strong>{callWaPhone}</strong></span>
            </a>
          </div>
        </div>
      </footer>
      {' '}<a className="float-cta" href={s.whatsappUrl || `https://wa.me/${waNum}`} target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">{s.floatCtaText || "Call · WhatsApp ☎"}</a>
      {' '}<button className="to-top" aria-label="Back to top">↑</button>
    </>
  );
}
