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
