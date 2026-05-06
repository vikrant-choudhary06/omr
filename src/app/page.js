"use client";

import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroBg}>
          <div className={styles.gridOverlay}></div>
          <div className={styles.glowOrb1}></div>
          <div className={styles.glowOrb2}></div>
          <div className={styles.glowOrb3}></div>
        </div>

        <div className={`${styles.heroContent} container`}>
          <div className={styles.badge}>
            <span className={styles.badgeDot}></span>
            Interactive OMR Practice System
          </div>

          <h1 className={styles.title}>
            Master Exams with
            <br />
            <span className="gradient-text">Smart OMR Practice</span>
          </h1>

          <p className={styles.subtitle}>
            Fill bubbles on screen like a real exam, upload your OMR sheets for
            instant AI-powered evaluation, and track your performance with
            detailed analytics.
          </p>

          <div className={styles.heroActions}>
            <Link href="/practice" className="btn-primary" id="start-practice">
              <span>✏️ Start Practice</span>
            </Link>
            <Link href="/evaluate" className="btn-secondary" id="upload-evaluate">
              📷 Upload & Evaluate
            </Link>
          </div>

          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.statNumber}>100+</span>
              <span className={styles.statLabel}>Questions</span>
            </div>
            <div className={styles.statDivider}></div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>A-E</span>
              <span className={styles.statLabel}>Options</span>
            </div>
            <div className={styles.statDivider}></div>
            <div className={styles.stat}>
              <span className={styles.statNumber}>Instant</span>
              <span className={styles.statLabel}>Results</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.features}>
        <div className="container">
          <h2 className={styles.sectionTitle}>
            Everything you need to <span className="gradient-text">ace your exams</span>
          </h2>

          <div className={styles.featureGrid}>
            <div className={`${styles.featureCard} glass-card`}>
              <div className={styles.featureIcon}>✏️</div>
              <h3>Interactive OMR Sheet</h3>
              <p>
                Fill bubbles on screen just like a real exam. Customize question
                count and options. Change answers freely before submission.
              </p>
            </div>

            <div className={`${styles.featureCard} glass-card`}>
              <div className={styles.featureIcon}>📋</div>
              <h3>Flexible Answer Keys</h3>
              <p>
                Scan answer key images with OCR, input manually, or upload
                text files. Supports printed answer tables, grid formats,
                and multi-column layouts automatically.
              </p>
            </div>

            <div className={`${styles.featureCard} glass-card`}>
              <div className={styles.featureIcon}>📷</div>
              <h3>Image Evaluation</h3>
              <p>
                Upload a filled OMR sheet image and get instant auto-evaluation.
                Advanced image processing detects your bubble selections.
              </p>
            </div>

            <div className={`${styles.featureCard} glass-card`}>
              <div className={styles.featureIcon}>📊</div>
              <h3>Detailed Analytics</h3>
              <p>
                Get question-wise breakdowns, accuracy percentages, and visual
                charts. Identify weak areas and track improvement.
              </p>
            </div>

            <div className={`${styles.featureCard} glass-card`}>
              <div className={styles.featureIcon}>💾</div>
              <h3>Save Attempts</h3>
              <p>
                Your practice sessions are saved locally. Review past attempts,
                compare scores, and track your progress over time.
              </p>
            </div>

            <div className={`${styles.featureCard} glass-card`}>
              <div className={styles.featureIcon}>📱</div>
              <h3>Mobile Responsive</h3>
              <p>
                Practice anywhere on any device. The OMR interface adapts
                perfectly to phones, tablets, and desktops.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className={styles.howItWorks}>
        <div className="container">
          <h2 className={styles.sectionTitle}>
            How it <span className="gradient-text">works</span>
          </h2>

          <div className={styles.steps}>
            <div className={styles.step}>
              <div className={styles.stepNumber}>01</div>
              <h3>Configure Your Sheet</h3>
              <p>Choose the number of questions and answer options for your exam format.</p>
            </div>
            <div className={styles.stepConnector}>→</div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>02</div>
              <h3>Fill the OMR</h3>
              <p>Click on bubbles to mark your answers, just like filling a real OMR sheet.</p>
            </div>
            <div className={styles.stepConnector}>→</div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>03</div>
              <h3>Get Results</h3>
              <p>Submit to see your score, accuracy, and a detailed question-wise breakdown.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerInner}>
            <div className={styles.footerBrand}>
              <span className={styles.footerLogo}>◉ OMR.Pro</span>
              <p>Practice smarter, score higher.</p>
            </div>
            <div className={styles.footerLinks}>
              <Link href="/practice">Practice</Link>
              <Link href="/evaluate">Evaluate</Link>
              <Link href="/results">Results</Link>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <p>© 2026 OMR.Pro — Built for students, by students.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
