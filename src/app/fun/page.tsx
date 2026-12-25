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
              I&apos;m a student at KIIT University from Bhubaneswar, India. I
              enjoy exploring new ideas and learning something from every
              experience.
            </p>
            <p>
              I try to approach each day with curiosity, an open mind, and a
              little imagination.
            </p>
            <ul className={styles.aboutPoints}>
              <li>
                <span className={styles.aboutPointIcon} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="m12 3 1.9 5.2L19 10l-5.1 1.8L12 17l-1.9-5.2L5 10l5.1-1.8L12 3Z" />
                    <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
                  </svg>
                </span>
                <span>
                  <strong>Curious by Nature</strong>
                  <span>I enjoy discovering new things and seeing where ideas lead.</span>
                </span>
              </li>
              <li>
                <span className={styles.aboutPointIcon} aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11a4.5 4.5 0 0 1 8.8-1.3 4.5 4.5 0 0 1 8.8 1.3Z" />
                  </svg>
                </span>
                <span>
                  <strong>Kind &amp; Thoughtful</strong>
                  <span>I value kindness, patience, and the little things in life.</span>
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
                  <strong>Always Growing</strong>
                  <span>Every day is a chance to learn and become a little better.</span>
                </span>
              </li>
            </ul>
          </article>

          <figure className={styles.aboutPortrait}>
            <span className={styles.aboutPortraitGlow} aria-hidden="true" />
            <Image
              className={styles.aboutPortraitImage}
              src="/abhijeet-profile.jpeg"
              alt="Abhijeet Behera in a blue blazer by the water"
              width={1200}
              height={800}
            />
          </figure>

          <article className={styles.aboutReflection}>
            <span className={styles.aboutQuoteMark} aria-hidden="true">
              “
            </span>
            <p>
              I love staying open to new experiences, enjoying the little
              things, and finding inspiration in the world around me.
            </p>
            <p>
              I&apos;m always welcoming new perspectives and growing at my own
              pace.
            </p>
            <div className={styles.aboutMore}>
              <h3>
                A little more <span aria-hidden="true" />
              </h3>
              <p>
                For me, a meaningful life is about curiosity, kindness, and
                enjoying the journey.
              </p>
            </div>
          </article>
        </div>
      </section>

      <footer className={styles.footer} id="contact">
        <span>Made with curiosity in Bhubaneswar, India.</span>
        <nav className={styles.footerLinks} aria-label="Portfolio links">
          <Link href="#about">
            About me <span aria-hidden="true">↓</span>
          </Link>
          <Link href="/">
            Open the minimal portfolio <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </footer>
    </main>
  );
}
