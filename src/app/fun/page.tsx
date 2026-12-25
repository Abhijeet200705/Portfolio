import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import styles from "./fun-portfolio.module.css";

export const metadata: Metadata = {
  title: "Abhijeet Behera — Portfolio",
  description:
    "The portfolio of Abhijeet Behera, a student from Bhubaneswar, India.",
};

export default function FunPortfolio() {
  return (
    <main className={styles.page}>
      <section className={styles.hero} aria-labelledby="fun-title">
        <div className={styles.paperTexture} aria-hidden="true" />
        <div className={styles.stage}>
          <p className={styles.name}>Abhijeet Behera</p>
          <h1 className={styles.wordmark} id="fun-title" aria-label="Portfolio">
            <span>PORT</span>
            <span>FOLIO</span>
          </h1>
          <Image
            className={styles.portrait}
            src="/abhijeet-cutout.png"
            alt="Photo cut-out of Abhijeet Behera"
            width={390}
            height={953}
            priority
          />
          <p className={styles.role}>Full Stack Developer</p>

          <a className={styles.hireCard} href="mailto:abhijeetbeheraab07c@gmail.com">
            <Image
              className={styles.hireAvatar}
              src="/abhijeet-cutout.png"
              alt=""
              width={390}
              height={953}
            />
            <span className={styles.hireText}>
              <strong>Abhijeet Behera is available for hire</strong>
            </span>
            <span className={styles.hireAction}>
              Hire Abhijeet
            </span>
          </a>
        </div>
      </section>

      <section
        className={styles.aboutSection}
        id="about"
        aria-labelledby="about-title"
      >
        <div className={styles.aboutDecoration} aria-hidden="true" />
        <header className={styles.aboutHeader}>
          <h2 id="about-title">
            about <span>me</span>
          </h2>
          <span className={styles.aboutUnderline} aria-hidden="true" />
        </header>

        <div className={styles.aboutContent}>
          <article className={styles.aboutStory}>
            <h3>
              Hi, I&apos;m <span>Abhijeet Behera</span>
            </h3>
            <p>
              I&apos;m a Full Stack Web Developer who loves building clean,
              responsive, and user-friendly web applications.
            </p>
            <p>
              I enjoy turning ideas into real-world products that not only look
              great but also work seamlessly.
            </p>
            <ul className={styles.aboutPoints}>
              <li>
                <span className={styles.aboutPointIcon} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-2-12-4 14" />
                  </svg>
                </span>
                <span>
                  <strong>Clean &amp; Efficient Code</strong>
                  <span>Writing scalable and maintainable code is my top priority.</span>
                </span>
              </li>
              <li>
                <span className={styles.aboutPointIcon} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <rect x="3" y="4" width="13" height="12" rx="1" />
                    <path d="M7 20h5m-2-4v4m9-7h3v7h-3zM18 18h1" />
                  </svg>
                </span>
                <span>
                  <strong>Responsive Design</strong>
                  <span>I build interfaces that look great on all devices.</span>
                </span>
              </li>
              <li>
                <span className={styles.aboutPointIcon} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M9 18h6m-5 3h4m-2-19a7 7 0 0 0-4 12.7c.8.6 1 1.3 1 2.3h6c0-1 .2-1.7 1-2.3A7 7 0 0 0 12 2Z" />
                    <path d="M12 5v2m-4 1 1.5 1m5 0L16 8" />
                  </svg>
                </span>
                <span>
                  <strong>Problem Solver</strong>
                  <span>I enjoy solving real-world problems with creative solutions.</span>
                </span>
              </li>
            </ul>
          </article>

          <figure className={styles.aboutPortrait}>
            <span className={styles.aboutPortraitGlow} aria-hidden="true" />
            <Image
              className={styles.aboutPortraitImage}
              src="/abhijeet-profile.jpeg"
              alt="Abhijeet Behera in a blue blazer"
              width={1200}
              height={800}
              sizes="(max-width: 700px) 85vw, (max-width: 1000px) 48vw, 32vw"
            />
          </figure>

          <article className={styles.aboutReflection}>
            <span className={styles.aboutQuoteMark} aria-hidden="true">
              “
            </span>
            <p>
              Whether it&apos;s a stunning front-end or a powerful back-end, I
              focus on creating digital experiences that are <strong>fast</strong>,{" "}
              <strong>secure</strong>, and <strong>impactful</strong>.
            </p>
            <p>
              I&apos;m always <strong>learning</strong>, exploring new
              technologies, and striving to <strong>grow</strong> as a developer.
            </p>
            <span className={styles.aboutQuoteEnd} aria-hidden="true">
              ”
            </span>

            <div className={styles.techStack}>
              <h3>Tech Stack</h3>
              <ul aria-label="Technology stack">
                <li><span>HTML</span></li>
                <li><span>CSS</span></li>
                <li><span>JavaScript</span></li>
                <li><span>React.js</span></li>
                <li><span>Node.js</span></li>
                <li><span>Express.js</span></li>
                <li><span>MongoDB</span></li>
                <li><span>Git &amp; GitHub</span></li>
              </ul>
            </div>
          </article>
        </div>
      </section>

      <footer className={styles.footer} id="contact">
        <span>Made with curiosity in Bhubaneswar, India.</span>
        <nav className={styles.footerLinks} aria-label="Portfolio links">
          <Link href="/">
            Open the minimal portfolio <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </footer>
    </main>
  );
}
