"use client";

import Image from "next/image";
import { useState } from "react";

const experiences = [
  {
    company: "MindBrain Innovation",
    role: "MERN Stack Developer Intern",
    location: "Bhubaneswar, Odisha",
    dates: "Jun 2025 — Jul 2026",
    tone: "mint",
    highlights: [
      "Built responsive React interfaces and connected them to RESTful APIs.",
      "Implemented backend business logic, REST endpoints, and MongoDB schemas for end-to-end features.",
    ],
  },
  {
    company: "Larsen & Toubro (L&T)",
    role: "Data Science Intern",
    location: "Kansbahal, Odisha",
    dates: "May — Jun 2025",
    tone: "blue",
    highlights: [
      "Analyzed structured engineering datasets with Python to support analytical workflows.",
      "Used SQL to query relational data and prepare insights for cross-functional reporting.",
    ],
  },
  {
    company: "Central Tool Room & Training Centre",
    role: "AI/ML Trainee",
    location: "Bhubaneswar, Odisha",
    dates: "Apr — May 2025",
    tone: "amber",
    highlights: [
      "Cleaned and visualized datasets with Python, Pandas, NumPy, and Matplotlib.",
      "Built and evaluated supervised and unsupervised models, including linear and logistic regression.",
    ],
  },
];

const projects = [
  {
    title: "AI Interview Platform",
    type: "Full-stack · Generative AI",
    description:
      "Four interview formats, resume-aware questions, and an adaptive interview flow—all in one practice platform.",
    details: [
      "14 REST endpoints secured with JWT",
      "Adaptive rounds capped at 7 questions",
      "Integrity monitoring and 15 passing tests",
    ],
    technologies: ["React", "Node.js", "Express", "MongoDB", "Groq API"],
    href: "https://github.com/Abhijeet200705/AI-Interview-Platform",
    preview: "interview",
    status: "Built",
  },
  {
    title: "MindVista — AI Resume Analyzer",
    type: "Full-stack · AI",
    description:
      "A deployed resume analyzer that reads PDF and DOCX files to surface ATS compatibility and skill gaps.",
    details: [
      "20+ pages, 60+ REST endpoints, 11 MongoDB models",
      "Automatic failover across 4 LLMs",
      "JWT auth, email OTP, and Cloudinary storage",
    ],
    technologies: ["React", "Node.js", "MongoDB", "Groq API", "Cloudinary"],
    href: "https://github.com/Abhijeet200705/resume-analyser",
    preview: "mindvista",
    status: "Deployed",
  },
  {
    title: "Face Detection & Recognition",
    type: "Computer vision · Machine learning",
    description:
      "A Streamlit demo for face detection and two-class recognition, with both photo upload and camera input.",
    details: [
      "OpenCV Haar Cascade detection + TensorFlow/Keras CNN",
      "100 × 100 grayscale images with histogram equalization",
      "Image validation up to 5 MB and 4096 px",
    ],
    technologies: ["Python", "OpenCV", "TensorFlow", "Keras", "Streamlit"],
    href: null,
    preview: "vision",
    status: "Streamlit demo",
  },
];

const skillGroups = [
  {
    title: "Programming",
    skills: ["C", "C++", "Python", "JavaScript"],
  },
  {
    title: "Frontend",
    skills: ["React", "Next.js", "HTML", "CSS", "Tailwind CSS"],
  },
  {
    title: "Backend & databases",
    skills: ["Node.js", "Express.js", "REST APIs", "JWT", "MongoDB", "SQL"],
  },
  {
    title: "AI & machine learning",
    skills: [
      "Pandas",
      "NumPy",
      "scikit-learn",
      "NLP",
      "OpenCV",
      "TensorFlow",
      "LLM integration",
    ],
  },
  {
    title: "Tools",
    skills: ["Git", "GitHub", "VS Code", "Jupyter", "Matplotlib", "Streamlit"],
  },
];

export default function Portfolio() {
  const [lightMode, setLightMode] = useState(false);

  return (
    <div className={`profile-shell${lightMode ? " theme-light" : ""}`}>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <main id="main-content">
        <section className="intro-section" id="home">
          <div className="topline">
            <Image
              className="profile-photo"
              src="/abhijeet-profile.jpeg"
              alt="Abhijeet Behera"
              width={64}
              height={64}
              priority
            />
            <div className="theme-toggle" role="group" aria-label="Color theme">
              <button
                type="button"
                aria-label="Use light theme"
                aria-pressed={lightMode}
                onClick={() => setLightMode(true)}
              >
                ☼
              </button>
              <button
                type="button"
                aria-label="Use dark theme"
                aria-pressed={!lightMode}
                onClick={() => setLightMode(false)}
              >
                ☾
              </button>
            </div>
          </div>

          <h1>
            Hey, I&apos;m Abhijeet
            <span className="intro-subtitle">a full-stack developer &amp; AI/ML enthusiast</span>
          </h1>
          <div className="intro-copy">
            <p>
              I&apos;m a Computer Science undergraduate at{" "}
              <a className="text-highlight highlight-violet" href="#education">
                KIIT University
              </a>
              , learning by building software that solves real problems—from
              thoughtful React interfaces to the APIs and data behind them.
            </p>
            <p>
              I&apos;ve explored product development, engineering data, and
              machine learning through internships at{" "}
              <a className="text-highlight highlight-amber" href="#experience">
                MindBrain Innovation, L&amp;T, and CTTC
              </a>
              . These days, I&apos;m building full-stack products with AI and
              sharpening my problem-solving skills.
            </p>
            <p className="intro-next">
              Looking for a team where I can contribute, keep learning, and own
              the details.
            </p>
          </div>

          <div className="quick-stats" aria-label="A few numbers">
            <div>
              <strong>3</strong>
              <span>Internships</span>
            </div>
            <div>
              <strong>3</strong>
              <span>Featured builds</span>
            </div>
            <div>
              <strong>218</strong>
              <span>LeetCode solved</span>
            </div>
            <div>
              <strong>8.70</strong>
              <span>KIIT CGPA</span>
            </div>
          </div>
        </section>

        <section className="content-section" id="experience">
          <SectionHeading
            label="The work behind the work"
            title="Experience"
            aside="2025 — 2026"
          />
          <div className="experience-list">
            {experiences.map((experience, index) => (
              <article
                className={`experience-card experience-${experience.tone}`}
                key={experience.company}
              >
                <div className="experience-marker" aria-hidden="true">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <div className="experience-content">
                  <div className="experience-topline">
                    <span>{experience.dates}</span>
                    <span>{experience.location}</span>
                  </div>
                  <h3>{experience.company}</h3>
                  <p className="experience-role">{experience.role}</p>
                  <ul>
                    {experience.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="content-section" id="projects">
          <SectionHeading
            label="A few things I made"
            title="Selected work"
            aside="01 — 03"
          />
          <div className="project-grid">
            {projects.map((project) => (
              <article className="project-card" key={project.title}>
                <div
                  className={`project-preview preview-${project.preview}`}
                  aria-hidden="true"
                >
                  {project.preview === "interview" && (
                    <div className="mock-interview">
                      <span className="mock-eyebrow">INTERVIEW / ROUND 04</span>
                      <span className="mock-question">
                        Tell me about a challenge you solved.
                      </span>
                      <span className="mock-wave">
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className="mock-control">● &nbsp; Listening</span>
                    </div>
                  )}
                  {project.preview === "mindvista" && (
                    <div className="mock-resume">
                      <div className="mock-resume-sidebar">
                        <span className="mock-brand">m.</span>
                        <i />
                        <i />
                        <i />
                      </div>
                      <div className="mock-resume-main">
                        <span className="mock-eyebrow">YOUR RESUME, DECODED</span>
                        <strong>Resume insights</strong>
                        <span className="mock-progress"><i /></span>
                        <span className="mock-resume-line" />
                        <span className="mock-resume-line short" />
                        <span className="mock-chip">Skills &amp; gaps</span>
                      </div>
                    </div>
                  )}
                  {project.preview === "vision" && (
                    <div className="mock-camera">
                      <span className="camera-label">LIVE DETECTION</span>
                      <span className="camera-face">
                        <i className="face-corner corner-one" />
                        <i className="face-corner corner-two" />
                        <i className="face-corner corner-three" />
                        <i className="face-corner corner-four" />
                        <i className="face-eye eye-one" />
                        <i className="face-eye eye-two" />
                        <i className="face-smile" />
                      </span>
                      <span className="camera-status">● &nbsp; Face detected</span>
                    </div>
                  )}
                  <span className="preview-index">
                    {String(projects.indexOf(project) + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="project-meta">
                  <span>{project.type}</span>
                  <span className={`project-badge badge-${project.preview}`}>
                    {project.status}
                  </span>
                </div>
                <h3>{project.title}</h3>
                <p className="project-description">{project.description}</p>
                <ul className="project-details">
                  {project.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
                <ul className="tag-list" aria-label={`${project.title} technologies`}>
                  {project.technologies.map((technology) => (
                    <li key={technology}>{technology}</li>
                  ))}
                </ul>
                {project.href && (
                  <a
                    className="project-link"
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View on GitHub <span aria-hidden="true">↗</span>
                  </a>
                )}
              </article>
            ))}
          </div>
        </section>

        <section className="content-section" id="skills">
          <SectionHeading
            label="Tools I reach for"
            title="Skills & toolkit"
            aside="Always learning"
          />
          <div className="skills-list">
            {skillGroups.map((group) => (
              <div className="skill-row" key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.skills.map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <a
            className="leetcode-note"
            href="https://leetcode.com/u/Abhijeet0507/"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="leetcode-mark" aria-hidden="true">⌘</span>
            <span>
              <strong>Problem solving, one question at a time</strong>
              <small>LeetCode rating 1,569 · 218 problems solved</small>
            </span>
            <span className="external-arrow" aria-hidden="true">↗</span>
          </a>
        </section>

        <section className="content-section" id="education">
          <SectionHeading
            label="The foundation"
            title="Education"
            aside="2022 — 2028"
          />
          <div className="education-list">
            <article className="education-card">
              <div className="education-year">2024 — Present</div>
              <div>
                <h3>Kalinga Institute of Industrial Technology</h3>
                <p>B.Tech, Computer Science &amp; Engineering · Bhubaneswar</p>
              </div>
              <span className="education-score">8.70 CGPA</span>
            </article>
            <article className="education-card">
              <div className="education-year">2022 — 2024</div>
              <div>
                <h3>DAV Public School</h3>
                <p>Class XII (2024) · Class X (2022)</p>
              </div>
              <span className="education-score">India</span>
            </article>
          </div>
        </section>

        <section className="contact-section" id="contact">
          <p className="section-kicker">Have something in mind?</p>
          <h2>Let&apos;s build something useful.</h2>
          <p>
            Open to internship opportunities, thoughtful collaborations, and
            conversations about software and AI.
          </p>
          <a className="contact-email" href="mailto:abhijeetbeheraab07c@gmail.com">
            abhijeetbeheraab07c@gmail.com <span aria-hidden="true">↗</span>
          </a>
          <div className="social-links">
            <a href="tel:+919114081387">+91 91140 81387</a>
            <a
              href="https://github.com/Abhijeet200705"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/abhijeet-behera-9469b0321/"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a href="/resume.pdf" download>
              Résumé ↓
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-mark" href="#home" aria-label="Back to top">
          AB<span>.</span>
        </a>
        <span>Made with curiosity in Bhubaneswar, India.</span>
        <a className="fun-status" href="/fun">
          Open the fun portfolio <i /> ↗
        </a>
      </footer>
    </div>
  );
}

function SectionHeading({
  label,
  title,
  aside,
}: {
  label: string;
  title: string;
  aside: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <p className="section-kicker">{label}</p>
        <h2>{title}</h2>
      </div>
      <span className="section-aside">{aside}</span>
    </div>
  );
}
