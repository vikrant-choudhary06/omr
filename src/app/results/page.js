"use client";

import { useState, useEffect } from "react";
import { loadAttempts, deleteAttempt, clearAllAttempts } from "@/lib/storage";
import ResultsDashboard from "@/components/ResultsDashboard";
import OMRSheet from "@/components/OMRSheet";
import styles from "./page.module.css";

export default function ResultsPage() {
  const [attempts, setAttempts] = useState([]);
  const [selectedAttempt, setSelectedAttempt] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setAttempts(loadAttempts());
    setLoaded(true);
  }, []);

  const handleDelete = (id) => {
    deleteAttempt(id);
    setAttempts(loadAttempts());
    if (selectedAttempt?.id === id) setSelectedAttempt(null);
  };

  const handleClearAll = () => {
    if (window.confirm("Delete all saved attempts? This cannot be undone.")) {
      clearAllAttempts();
      setAttempts([]);
      setSelectedAttempt(null);
    }
  };

  const formatDate = (iso) => {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "—";
    }
  };

  const getScore = (attempt) => {
    if (!attempt.userAnswers || !attempt.answerKey) return { correct: 0, total: 0 };
    let correct = 0;
    for (let q = 1; q <= attempt.numQuestions; q++) {
      if (attempt.userAnswers[q] === attempt.answerKey[q]) correct++;
    }
    return { correct, total: attempt.numQuestions };
  };

  if (!loaded) {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={styles.loading}>
            <div className="spinner"></div>
            <p>Loading results...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>
            📊 <span className="gradient-text">Results History</span>
          </h1>
          <p className={styles.pageSubtitle}>
            Review your past practice sessions and evaluations
          </p>
        </div>

        {selectedAttempt ? (
          <div className={styles.detailView}>
            <button
              className={styles.backBtn}
              onClick={() => setSelectedAttempt(null)}
            >
              ← Back to History
            </button>

            <div className={styles.detailHeader}>
              <h2>
                {selectedAttempt.type === "practice"
                  ? "✏️ Practice Session"
                  : "📷 Image Evaluation"}
              </h2>
              <span className={styles.detailDate}>
                {formatDate(selectedAttempt.timestamp)}
              </span>
            </div>

            <ResultsDashboard
              userAnswers={selectedAttempt.userAnswers || {}}
              correctAnswers={selectedAttempt.answerKey || {}}
              numQuestions={selectedAttempt.numQuestions || 50}
              numOptions={selectedAttempt.numOptions || 4}
              attemptLabel={selectedAttempt.type}
            />

            <div className={styles.detailOmr}>
              <h3>📝 OMR Sheet (with corrections)</h3>
              <OMRSheet
                numQuestions={selectedAttempt.numQuestions || 50}
                numOptions={selectedAttempt.numOptions || 4}
                answers={selectedAttempt.userAnswers || {}}
                correctAnswers={selectedAttempt.answerKey || {}}
                showResults={true}
                readOnly={true}
              />
            </div>
          </div>
        ) : (
          <>
            {attempts.length > 0 && (
              <div className={styles.toolbar}>
                <span className={styles.attemptCount}>
                  {attempts.length} attempt{attempts.length !== 1 ? "s" : ""} saved
                </span>
                <button
                  className={styles.clearAllBtn}
                  onClick={handleClearAll}
                  id="clear-all-attempts"
                >
                  🗑️ Clear All
                </button>
              </div>
            )}

            {attempts.length === 0 ? (
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>📭</div>
                <h2>No Results Yet</h2>
                <p>
                  Complete a practice session or image evaluation to see your
                  results here.
                </p>
                <div className={styles.emptyActions}>
                  <a href="/practice" className="btn-primary">
                    <span>✏️ Start Practice</span>
                  </a>
                  <a href="/evaluate" className="btn-secondary">
                    📷 Upload & Evaluate
                  </a>
                </div>
              </div>
            ) : (
              <div className={styles.attemptsList}>
                {attempts.map((attempt) => {
                  const { correct, total } = getScore(attempt);
                  const pct = total > 0 ? ((correct / total) * 100).toFixed(0) : 0;

                  return (
                    <div
                      key={attempt.id}
                      className={styles.attemptCard}
                      onClick={() => setSelectedAttempt(attempt)}
                    >
                      <div className={styles.attemptIcon}>
                        {attempt.type === "practice" ? "✏️" : "📷"}
                      </div>
                      <div className={styles.attemptInfo}>
                        <h3 className={styles.attemptTitle}>
                          {attempt.type === "practice"
                            ? "Practice Session"
                            : "Image Evaluation"}
                        </h3>
                        <span className={styles.attemptDate}>
                          {formatDate(attempt.timestamp)}
                        </span>
                        <span className={styles.attemptMeta}>
                          {attempt.numQuestions} questions •{" "}
                          {attempt.numOptions} options
                        </span>
                      </div>
                      <div className={styles.attemptScore}>
                        <span className={styles.scoreValue}>
                          {correct}/{total}
                        </span>
                        <span
                          className={styles.scorePct}
                          style={{
                            color:
                              pct >= 70
                                ? "var(--success)"
                                : pct >= 40
                                ? "var(--warning)"
                                : "var(--error)",
                          }}
                        >
                          {pct}%
                        </span>
                      </div>
                      <button
                        className={styles.deleteBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(attempt.id);
                        }}
                        aria-label="Delete attempt"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
