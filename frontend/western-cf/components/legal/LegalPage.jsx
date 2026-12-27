import Script from "next/script";

export const Yellow = ({ children }) => <mark style={{ backgroundColor: "yellow", padding: "0 2px" }}>{children}</mark>;

export default function LegalPage({ title, content }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700;900&family=Roboto+Slab:wght@400;600;700&display=swap" rel="stylesheet" />
      <link rel="stylesheet" href="/css/tokens.css" />
      <link rel="stylesheet" href="/css/layout.css" />
      <link rel="stylesheet" href="/css/components.css" />
      <link rel="stylesheet" href="/css/animations.css" />
      <link rel="stylesheet" href="/css/legal.css" />
      <link rel="stylesheet" href="/css/responsive-fixes.css" />

      <div className="topbar">
        <div className="container">
          <span>Opening Time : 10:00 AM - 6:00 PM</span>
          <span className="spacer"></span>
          <a className="hide-sm" href="https://goo.gl/maps/WYgqi9Xtks7JLmC39">Our Location</a>
          <a className="btn btn-primary btn-sm" href="request-for-guidance.html">Book Free Counseling</a>
        </div>
      </div>

      <header className="site-header" id="header">
        <div className="container nav-wrap">
          <a className="logo" href="index.html">
            <img src="assets/img/Logo-Western-Consulting-Firm-Study-Abroad.png" alt="Western Consulting Firm" />
          </a>
          <button className="nav-toggle" aria-label="Menu" aria-expanded="false">☰</button>
          <button className="nav-close" aria-label="Close menu">✕</button>
          <nav className="main-nav" aria-label="Main navigation">
            <a href="index.html">Home</a>
            <div className="has-drop">
              <span>About US</span>
              <div className="drop">
                <a href="who-we-are.html">Who we are</a>
                <a href="team.html">Team</a>
                <a href="immigration-expert.html">Immigration Expert</a>
              </div>
            </div>
            <div className="has-drop">
              <span>Our Services</span>
              <div className="drop services">
                <a href="training-professional-development.html">Training &amp; Professional Development</a>
                <a href="institutional-capacity-development.html">Institutional Capacity Development</a>
                <a href="health-awareness-community-wellbeing.html">Health Awareness &amp; Community Wellbeing</a>
                <a href="women-empowerment-gender-development.html">Women Empowerment &amp; Gender Development</a>
                <a href="research-consultancy-project-management.html">Research, Consultancy &amp; Project Management</a>
                <a href="international-education-consultancy.html">International Education Consultancy</a>
              </div>
            </div>
            <div className="has-drop">
              <span>Study Abroad</span>
              <div className="drop mega">
                <a href="study-in-australia-from-bangladesh.html">Study in Australia</a>
                <a href="study-in-new-zealand.html">Study in New Zealand</a>
                <a href="study-in-uk.html">Study in UK</a>
                <a href="study-in-hungary.html">Study in Hungary</a>
                <a href="study-in-greece-from-bangladesh.html">Study in Greece</a>
                <a href="study-in-malta-from-bangladesh.html">Study in Malta</a>
                <a href="study-in-cyprus-from-bangladesh.html">Study in Cyprus</a>
                <a href="study-in-ireland.html">Study in Ireland</a>
                <a href="study-in-malaysia-from-bangladesh.html">Study in Malaysia</a>
                <a href="study-in-denmark-from-bangladesh.html">Study in Denmark</a>
                <a href="study-in-finland-from-bangladesh.html">Study in Finland</a>
                <a href="study-in-france.html">Study in France</a>
                <a href="study-in-sweden-from-bangladesh.html">Study in Sweden</a>
                <a href="study-in-dubai.html">Study in Dubai</a>
                <a href="study-in-china.html">Study in China</a>
                <a href="countries.html">See All Countries</a>
              </div>
            </div>
            <div className="has-drop">
              <span>Inquiries</span>
              <div className="drop">
                <a href="student-inquiries.html">Student Inquiries</a>
                <a href="b2b-partnership.html">Partnership</a>
              </div>
            </div>
            <a href="blog.html">Blog</a>
            <a href="contact.html">Contact</a>
            <span className="nav-search" aria-label="Search">⌕</span>
            <div className="header-contact">
              <span className="ic">☎</span>
              <span>
                <small>Contact Us</small>
                <strong>(+880)1324737771</strong>
              </span>
            </div>
            <div className="mobile-contact">
              <h4>Contact Info</h4>
              <p>
                <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" />
                  <circle cx="12" cy="10" r="2.6" />
                </svg>
                Bashati Legacy, House 29, Road 6, Dhanmondi, Dhaka 1205
              </p>
              <p>
                <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />
                </svg>
                <a href="tel:01324737771">01324737771</a>
              </p>
              <p>
                <svg className="ico" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="2.5" y="5" width="19" height="14" rx="2" />
                  <path d="m3 7 9 6 9-6" />
                </svg>
                <a href="mailto:info@westerncf.com">info@westerncf.com</a>
              </p>
              <div className="socials">
                <a aria-label="Facebook">
                  <svg className="fb" viewBox="6.5 2.5 11 19" aria-hidden="true">
                    <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.6c0-.9.3-1.5 1.6-1.5h1.7V3.2c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.3H7.4v3.2h2.8V21h3.3z" />
                  </svg>
                </a>
                <a aria-label="Twitter">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                  </svg>
                </a>
                <a aria-label="Instagram">
                  <svg className="line" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4.2" />
                    <circle cx="17.3" cy="6.7" r=".6" />
                  </svg>
                </a>
                <a aria-label="LinkedIn">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </a>
                <a aria-label="YouTube">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>
            </nav>
          </div>
        </header>

      <main className="legal-page">
        <section className="inner-hero legal-hero">
          <div className="container">
            <h1>{title}</h1>
          </div>
        </section>
        <div className="crumbs">
          <div className="container">
            <a href="index.html">Home</a>
            <span className="sep">|</span>
            <span>{title}</span>
          </div>
        </div>
        <section className="legal-section">
          <div className="container legal-body">{content}</div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="f-col">
            <h4>Western Consulting Firm</h4>
            <a className="f-logo" href="index.html">
              <img className="logo-white" src="assets/img/White_Logo-Western-Consulting-Firm-Study-Abroad.png" alt="Western Consulting Firm" />
            </a>
            <p>Western Consulting Firm is a trusted and progressive higher education admission services provider. With a strong mission, vision, and values.</p>
            <div className="socials">
              <a href="https://www.facebook.com/WesternConsultingFirm" target="_blank" rel="noopener" aria-label="Facebook">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M13.5 21v-7.5h2.6l.5-3h-3.1V8.7c0-.9.3-1.5 1.6-1.5h1.6V4.5c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.1H7.5v3h2.6V21z" />
                </svg>
              </a>
              <a href="https://www.youtube.com/@westernconsultingfirm" target="_blank" rel="noopener" aria-label="YouTube">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3z" />
                </svg>
              </a>
              <a href="https://www.instagram.com/westerncfbd" target="_blank" rel="noopener" aria-label="Instagram">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21 8.1c-.1-1.4-.4-2.6-1.4-3.6S17.3 3.1 15.9 3C14.5 2.9 9.5 2.9 8.1 3 6.7 3.1 5.5 3.4 4.5 4.4S3.1 6.7 3 8.1c-.1 1.4-.1 6.4 0 7.8.1 1.4.4 2.6 1.4 3.6s2.2 1.3 3.6 1.4c1.4.1 6.4.1 7.8 0 1.4-.1 2.6-.4 3.6-1.4s1.3-2.2 1.4-3.6c.1-1.4.1-6.4 0-7.8Zm-2 9.4a2.8 2.8 0 0 1-1.6 1.6c-1.1.4-3.7.3-5.4.3s-4.300.1-5.400-.3a2.800 2.800 0 0 1-1.600-1.600c-.4-1.100-.3-3.700-.3-5.500s-.1-4.300.3-5.400A2.800 2.800 0 0 1 6.600 4.900c1.100-.4 3.700-.3 5.400-.3s4.300-.1 5.400.3a2.800 2.800 0 0 1 1.600 1.600c.4 1.100.3 3.700.3 5.400s.1 4.400-.3 5.500Z" />
                </svg>
              </a>
              <a href="https://www.tiktok.com/@western.consultin" target="_blank" rel="noopener" aria-label="TikTok">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.6 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.800a5.700 5.700 0 1 0 4.900 5.600V9a7 7 0 0 0 4 1.300V7.200a4.100 4.100 0 0 1-4-4.200Z" />
                </svg>
              </a>
              <a href="https://www.linkedin.com/company/westernconsultingfirm/" target="_blank" rel="noopener" aria-label="LinkedIn">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4.600 9H8v11H4.600Zm1.700-5.400a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM10 9h3.200v1.500c.5-.9 1.600-1.800 3.300-1.800 3.400 0 4 2.200 4 5.100V20h-3.400v-5.400c0-1.300 0-2.900-1.800-2.900s-2 1.400-2 2.800V20H10Z" />
                </svg>
              </a>
            </div>
          </div>

          <div className="f-col">
            <h4>Menu</h4>
            <a href="index.html">Home</a>
            <a href="who-we-are.html">About Us</a>
            <a href="training-professional-development.html">Our Services</a>
            <a href="study-in-australia-from-bangladesh.html">Study Abroad</a>
            <a href="student-inquiries.html">Inquiries</a>
            <a href="blog.html">Blog</a>
            <a href="contact.html">Contact</a>
          </div>

          <div className="f-col">
            <h4>Legal</h4>
            <a href="privacy-policy.html">Privacy Policy</a>
            <a href="terms-and-conditions.html">Terms and Conditions</a>
            <a href="/return-policy">Return Policy</a>
            <a href="/refund-policy">Refund Policy</a>
          </div>

          <div className="f-col f-contact">
            <h4>Contact</h4>
            <p>House # 29, M-A Road No 6, Dhaka 1205, Bangladesh</p>
            <a href="tel:+8801324737771">Phone: +880 1324-737771</a>
            <a href="https://wa.me/8801324737771" target="_blank" rel="noopener">WhatsApp: +880 1324-737771</a>
            <a href="mailto:info@westerncf.com">info@westerncf.com</a>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container">
            <span className="copy">Copyright © 2024 Western Consulting Firm. All Rights Reserved</span>
            <a className="call-wa" href="tel:+8801324737775">
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <path d="M10 38V30a22 22 0 0 1 44 0v8" />
                <rect x="6" y="30" width="9" height="18" rx="4" />
                <rect x="49" y="30" width="9" height="18" rx="4" />
                <path d="M53 48c0 6-5 9-12 9h-6" />
                <rect x="29" y="53" width="10" height="7" rx="3.500" />
              </svg>
              <span className="cw">
                <small>Call - Or - WhatsApp</small>
                <strong>+8801324737775</strong>
              </span>
            </a>
          </div>
        </div>
      </footer>

      <a className="float-cta" href="https://wa.me/8801324737771" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">
        Call · WhatsApp ☎
      </a>
      <button className="to-top" aria-label="Back to top">↑</button>
      <Script src="/js/main.js" strategy="afterInteractive" />
    </>
  );
}
