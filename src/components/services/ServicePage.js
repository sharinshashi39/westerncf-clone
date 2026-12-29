import styles from "./ServicePage.module.css";

export default function ServicePage({ data }) {
  const d = data || {};
  const steps = Array.isArray(d.steps) ? d.steps : [];
  const approachText = Array.isArray(d.approachText) ? d.approachText : [];
  const intro = Array.isArray(d.introduction) ? d.introduction : [];
  const services = Array.isArray(d.services) ? d.services : [];

  return (
    <main className={styles.servicePage}>
      {/* 1. Banner */}
      <section
        className={styles.banner}
        style={{ backgroundImage: `url(${d.banner})` }}
      >
        <div className={styles.bannerOverlay} />
        <div className={styles.bannerContent}>
          <h1 className={styles.bannerTitle}>{d.title}</h1>
          {d.headline ? <p className={styles.bannerHeadline}>{d.headline}</p> : null}
          <a href="/apply-now" className={styles.applyNowBtn}>Apply Now</a>
        </div>
      </section>

      {/* 2. Introduction */}
      <section className={styles.intro}>
        <div className={styles.introText}>
          <h2 className={styles.introTitle}>{d.title}</h2>
          {intro.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <img src={d.sideImage} alt={d.sideAlt || d.title} className={styles.sideImage} />
      </section>

      {/* 3. Services */}
      <section className={styles.services}>
        <h2 className={styles.sectionHeading}>{d.servicesHeading}</h2>
        <div className={styles.servicesGrid}>
          {services.map((s, i) => (
            <div key={i}>
              <p className={styles.serviceItemName}>{s.name}</p>
              <p className={styles.serviceItemText}>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Approach */}
      <section className={styles.approach}>
        <h2 className={styles.sectionHeading}>{d.approachHeading}</h2>
        {approachText.map((p, i) => (
          <p key={i} className={styles.approachText}>{p}</p>
        ))}
        {steps.length > 0 ? (
          <div className={styles.stepsGrid}>
            {steps.map((step, i) => (
              <div key={i} className={styles.step}>
                <div className={styles.stepCircle}>{i + 1}</div>
                <p className={styles.stepText}>{step}</p>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      {/* 5. Who We Serve */}
      <section className={styles.whoWeServe}>
        <h2 className={styles.sectionHeading}>Who We Serve</h2>
        <p>{d.whoWeServe}</p>
      </section>

      {/* 6. CTA */}
      <section className={styles.cta}>
        <h2 className={styles.ctaHeading}>{d.callToAction}</h2>
        <a href="/request-for-guidance" className={styles.bookNowBtn}>BOOK NOW</a>
      </section>
    </main>
  );
}
