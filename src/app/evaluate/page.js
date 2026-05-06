"use client";

import { useState, useCallback } from "react";
import OMRSheet from "@/components/OMRSheet";
import AnswerKeyInput from "@/components/AnswerKeyInput";
import ImageUpload from "@/components/ImageUpload";
import ResultsDashboard from "@/components/ResultsDashboard";
import { saveAttempt } from "@/lib/storage";
import styles from "./page.module.css";

export default function EvaluatePage() {
  const [numQuestions, setNumQuestions] = useState(50);
  const [numOptions, setNumOptions] = useState(4);
  const [answerKey, setAnswerKey] = useState({});
  const [detectedAnswers, setDetectedAnswers] = useState(null);
  const [showResults, setShowResults] = useState(false);
  const [activeTab, setActiveTab] = useState("upload"); // upload | answerkey

  const handleImageProcessed = useCallback((answers) => {
    setDetectedAnswers(answers);
  }, []);

  const handleEvaluate = () => {
    if (!detectedAnswers || Object.keys(answerKey).length === 0) return;

    saveAttempt({
      type: "image-evaluation",
      numQuestions,
      numOptions,
      userAnswers: detectedAnswers,
      answerKey,
    });

    setShowResults(true);
  };

  const handleReset = () => {
    setDetectedAnswers(null);
    setShowResults(false);
    setAnswerKey({});
  };

  const detectedCount = detectedAnswers
    ? Object.keys(detectedAnswers).filter((k) => detectedAnswers[k]).length
    : 0;
  const keyCount = Object.keys(answerKey).filter((k) => answerKey[k]).length;

  return (
    <div className={styles.page}>
      <div className="container">
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>
            📷 <span className="gradient-text">Image Evaluation</span>
          </h1>
          <p className={styles.pageSubtitle}>
            Upload a filled OMR sheet image, provide the answer key, and get
            instant automated evaluation
          </p>
        </div>

        {!showResults ? (
          <>
            {/* Config row */}
            <div className={styles.configRow}>
              <div className={styles.configItem}>
                <label>Questions</label>
                <select
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(parseInt(e.target.value))}
                  className={styles.select}
                  id="eval-num-questions"
                >
                  {[10, 20, 25, 30, 50, 75, 100, 150, 200].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <div className={styles.configItem}>
                <label>Options</label>
                <select
                  value={numOptions}
                  onChange={(e) => setNumOptions(parseInt(e.target.value))}
                  className={styles.select}
                  id="eval-num-options"
                >
                  <option value={2}>A-B (2)</option>
                  <option value={3}>A-C (3)</option>
                  <option value={4}>A-D (4)</option>
                  <option value={5}>A-E (5)</option>
                </select>
              </div>
            </div>

            {/* Main content tabs */}
            <div className={styles.tabBar}>
              <button
                className={`${styles.tab} ${
                  activeTab === "upload" ? styles.active : ""
                }`}
                onClick={() => setActiveTab("upload")}
              >
                📷 Upload OMR Image
                {detectedCount > 0 && (
                  <span className={styles.tabBadge}>
                    {detectedCount} detected
                  </span>
                )}
              </button>
              <button
                className={`${styles.tab} ${
                  activeTab === "answerkey" ? styles.active : ""
                }`}
                onClick={() => setActiveTab("answerkey")}
              >
                📋 Answer Key
                {keyCount > 0 && (
                  <span className={styles.tabBadge}>
                    {keyCount}/{numQuestions}
                  </span>
                )}
              </button>
            </div>

            <div className={styles.mainContent}>
              {activeTab === "upload" && (
                <div className={styles.uploadSection}>
                  <ImageUpload
                    onImageProcessed={handleImageProcessed}
                    numQuestions={numQuestions}
                    numOptions={numOptions}
                  />

                  {detectedAnswers && (
                    <div className={styles.detectedPreview}>
                      <h3 className={styles.previewTitle}>
                        🔍 Detected Answers ({detectedCount}/{numQuestions})
                      </h3>
                      <p className={styles.previewHint}>
                        Review the detected answers below. You can proceed to
                        set the answer key for evaluation.
                      </p>
                      <OMRSheet
                        numQuestions={numQuestions}
                        numOptions={numOptions}
                        answers={detectedAnswers}
                        readOnly={true}
                      />
                    </div>
                  )}
                </div>
              )}

              {activeTab === "answerkey" && (
                <AnswerKeyInput
                  numQuestions={numQuestions}
                  numOptions={numOptions}
                  answerKey={answerKey}
                  onAnswerKeyChange={setAnswerKey}
                />
              )}
            </div>

            {/* Evaluate button */}
            <div className={styles.evaluateSection}>
              <div className={styles.evaluateStatus}>
                <span
                  className={`${styles.statusChip} ${
                    detectedCount > 0 ? styles.ready : ""
                  }`}
                >
                  📷 Image: {detectedCount > 0 ? `${detectedCount} answers detected` : "Not uploaded"}
                </span>
                <span
                  className={`${styles.statusChip} ${
                    keyCount > 0 ? styles.ready : ""
                  }`}
                >
                  📋 Key: {keyCount > 0 ? `${keyCount} answers set` : "Not provided"}
                </span>
              </div>

              <button
                className="btn-primary"
                onClick={handleEvaluate}
                disabled={!detectedAnswers || keyCount === 0}
                id="evaluate-btn"
                style={{ width: "100%", maxWidth: "400px" }}
              >
                <span>⚡ Evaluate Now</span>
              </button>
            </div>
          </>
        ) : (
          <div className={styles.resultsSection}>
            <ResultsDashboard
              userAnswers={detectedAnswers}
              correctAnswers={answerKey}
              numQuestions={numQuestions}
              numOptions={numOptions}
              attemptLabel="Image Evaluation"
            />

            <div className={styles.resultOmr}>
              <h3>📝 Detected OMR (with corrections)</h3>
              <OMRSheet
                numQuestions={numQuestions}
                numOptions={numOptions}
                answers={detectedAnswers}
                correctAnswers={answerKey}
                showResults={true}
                readOnly={true}
              />
            </div>

            <div className={styles.resultActions}>
              <button className="btn-primary" onClick={handleReset}>
                <span>🔄 Evaluate Another</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
