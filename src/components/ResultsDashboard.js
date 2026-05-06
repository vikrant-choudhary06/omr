"use client";

import { useMemo } from "react";
import styles from "./ResultsDashboard.module.css";

export default function ResultsDashboard({
  userAnswers,
  correctAnswers,
  numQuestions,
  numOptions,
  attemptLabel = "Practice",
}) {
  const analysis = useMemo(() => {
    const results = [];
    let correct = 0;
    let wrong = 0;
    let unattempted = 0;

    for (let q = 1; q <= numQuestions; q++) {
      const user = userAnswers[q] || null;
      const key = correctAnswers[q] || null;

      let status;
      if (!user) {
        status = "unattempted";
        unattempted++;
      } else if (user === key) {
        status = "correct";
        correct++;
      } else {
        status = "wrong";
        wrong++;
      }

      results.push({ qNum: q, userAnswer: user, correctAnswer: key, status });
    }

    const attempted = correct + wrong;
    const score = correct;
    const maxScore = numQuestions;
    const accuracy = attempted > 0 ? ((correct / attempted) * 100).toFixed(1) : 0;
    const percentage = ((correct / maxScore) * 100).toFixed(1);

    return {
      results,
      correct,
      wrong,
      unattempted,
      attempted,
      score,
      maxScore,
      accuracy,
      percentage,
    };
  }, [userAnswers, correctAnswers, numQuestions]);

  const getGrade = (pct) => {
    if (pct >= 90) return { grade: "A+", color: "#34d399", emoji: "🏆" };
    if (pct >= 80) return { grade: "A", color: "#34d399", emoji: "🌟" };
    if (pct >= 70) return { grade: "B+", color: "#60a5fa", emoji: "👏" };
    if (pct >= 60) return { grade: "B", color: "#60a5fa", emoji: "👍" };
    if (pct >= 50) return { grade: "C", color: "#fbbf24", emoji: "📝" };
    if (pct >= 40) return { grade: "D", color: "#fb923c", emoji: "💪" };
    return { grade: "F", color: "#f87171", emoji: "📚" };
  };

  const gradeInfo = getGrade(parseFloat(analysis.percentage));

  // Ring chart values
  const ringRadius = 70;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const correctDash = (analysis.correct / analysis.maxScore) * ringCircumference;
  const wrongDash = (analysis.wrong / analysis.maxScore) * ringCircumference;
  const unattemptedDash = (analysis.unattempted / analysis.maxScore) * ringCircumference;

  return (
    <div className={styles.dashboard}>
      {/* Score Overview */}
      <div className={styles.overview}>
        <div className={styles.scoreCard}>
          <div className={styles.ringChart}>
            <svg viewBox="0 0 180 180" className={styles.ringSvg}>
              {/* Background ring */}
              <circle
                cx="90"
                cy="90"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="12"
              />
              {/* Unattempted segment */}
              <circle
                cx="90"
                cy="90"
                r={ringRadius}
                fill="none"
                stroke="var(--warning)"
                strokeWidth="12"
                strokeDasharray={`${unattemptedDash} ${ringCircumference}`}
                strokeDashoffset={`-${correctDash + wrongDash}`}
                strokeLinecap="round"
                className={styles.ringSegment}
                opacity="0.5"
                transform="rotate(-90 90 90)"
              />
              {/* Wrong segment */}
              <circle
                cx="90"
                cy="90"
                r={ringRadius}
                fill="none"
                stroke="var(--error)"
                strokeWidth="12"
                strokeDasharray={`${wrongDash} ${ringCircumference}`}
                strokeDashoffset={`-${correctDash}`}
                strokeLinecap="round"
                className={styles.ringSegment}
                transform="rotate(-90 90 90)"
              />
              {/* Correct segment */}
              <circle
                cx="90"
                cy="90"
                r={ringRadius}
                fill="none"
                stroke="var(--success)"
                strokeWidth="12"
                strokeDasharray={`${correctDash} ${ringCircumference}`}
                strokeLinecap="round"
                className={styles.ringSegment}
                transform="rotate(-90 90 90)"
              />
            </svg>
            <div className={styles.ringCenter}>
              <span className={styles.ringScore}>{analysis.score}</span>
              <span className={styles.ringTotal}>/ {analysis.maxScore}</span>
            </div>
          </div>

          <div className={styles.gradeSection}>
            <span className={styles.gradeEmoji}>{gradeInfo.emoji}</span>
            <span
              className={styles.gradeLetter}
              style={{ color: gradeInfo.color }}
            >
              {gradeInfo.grade}
            </span>
            <span className={styles.percentage}>{analysis.percentage}%</span>
          </div>
        </div>

        <div className={styles.statCards}>
          <div className={`${styles.statCard} ${styles.correctCard}`}>
            <span className={styles.statIcon}>✓</span>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{analysis.correct}</span>
              <span className={styles.statLabel}>Correct</span>
            </div>
          </div>

          <div className={`${styles.statCard} ${styles.wrongCard}`}>
            <span className={styles.statIcon}>✗</span>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{analysis.wrong}</span>
              <span className={styles.statLabel}>Wrong</span>
            </div>
          </div>

          <div className={`${styles.statCard} ${styles.unattemptedCard}`}>
            <span className={styles.statIcon}>—</span>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{analysis.unattempted}</span>
              <span className={styles.statLabel}>Skipped</span>
            </div>
          </div>

          <div className={`${styles.statCard} ${styles.accuracyCard}`}>
            <span className={styles.statIcon}>🎯</span>
            <div className={styles.statInfo}>
              <span className={styles.statValue}>{analysis.accuracy}%</span>
              <span className={styles.statLabel}>Accuracy</span>
            </div>
          </div>
        </div>
      </div>

      {/* Question-wise breakdown */}
      <div className={styles.breakdown}>
        <h3 className={styles.breakdownTitle}>
          📋 Question-wise Breakdown
        </h3>

        {/* Filters row */}
        <div className={styles.filterRow}>
          <span className={styles.filterLabel}>
            Showing all {analysis.results.length} questions
          </span>
          <div className={styles.legend}>
            <span className={`${styles.legendItem} ${styles.legendCorrect}`}>
              <span className={styles.legendDot}></span> Correct
            </span>
            <span className={`${styles.legendItem} ${styles.legendWrong}`}>
              <span className={styles.legendDot}></span> Wrong
            </span>
            <span className={`${styles.legendItem} ${styles.legendUnattempted}`}>
              <span className={styles.legendDot}></span> Skipped
            </span>
          </div>
        </div>

        <div className={styles.breakdownGrid}>
          {analysis.results.map((r) => (
            <div
              key={r.qNum}
              className={`${styles.breakdownItem} ${styles[r.status]}`}
            >
              <span className={styles.breakdownQ}>Q{r.qNum}</span>
              <div className={styles.breakdownAnswers}>
                <span className={styles.breakdownYours}>
                  {r.userAnswer || "—"}
                </span>
                {r.status !== "correct" && r.correctAnswer && (
                  <span className={styles.breakdownCorrect}>
                    {r.correctAnswer}
                  </span>
                )}
              </div>
              <span className={styles.breakdownStatus}>
                {r.status === "correct"
                  ? "✓"
                  : r.status === "wrong"
                  ? "✗"
                  : "—"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
