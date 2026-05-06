"use client";

import { useState, useCallback } from "react";
import OMRSheet from "@/components/OMRSheet";
import AnswerKeyInput from "@/components/AnswerKeyInput";
import ResultsDashboard from "@/components/ResultsDashboard";
import { saveAttempt } from "@/lib/storage";
import styles from "./page.module.css";

const QUESTION_PRESETS = [10, 20, 25, 30, 50, 75, 100, 150, 200];
const OPTION_PRESETS = [
  { label: "A-B (2)", value: 2 },
  { label: "A-C (3)", value: 3 },
  { label: "A-D (4)", value: 4 },
  { label: "A-E (5)", value: 5 },
];

export default function PracticePage() {
  const [step, setStep] = useState("config"); // config | fill | review | results
  const [numQuestions, setNumQuestions] = useState(50);
  const [numOptions, setNumOptions] = useState(4);
  const [customQCount, setCustomQCount] = useState("");
  const [answers, setAnswers] = useState({});
  const [answerKey, setAnswerKey] = useState({});
  const [showAnswerKey, setShowAnswerKey] = useState(false);

  const handleAnswerChange = useCallback((qNum, answer) => {
    setAnswers((prev) => {
      const next = { ...prev };
      if (answer === null) {
        delete next[qNum];
      } else {
        next[qNum] = answer;
      }
      return next;
    });
  }, []);

  const handleStart = () => {
    setAnswers({});
    setStep("fill");
  };

  const handleSubmit = () => {
    if (Object.keys(answerKey).length === 0) {
      setShowAnswerKey(true);
      return;
    }
    // Save attempt
    saveAttempt({
      type: "practice",
      numQuestions,
      numOptions,
      userAnswers: answers,
      answerKey,
      score: calculateScore(),
    });
    setStep("results");
  };

  const calculateScore = () => {
    let correct = 0;
    for (let q = 1; q <= numQuestions; q++) {
      if (answers[q] && answers[q] === answerKey[q]) correct++;
    }
    return correct;
  };

  const handleReset = () => {
    setAnswers({});
    setAnswerKey({});
    setStep("config");
    setShowAnswerKey(false);
    setCustomQCount("");
  };

  const handleRetry = () => {
    setAnswers({});
    setStep("fill");
  };

  const filledCount = Object.keys(answers).filter((k) => answers[k]).length;
  const keyCount = Object.keys(answerKey).filter((k) => answerKey[k]).length;

  return (
    <div className={styles.page}>
      <div className="container">
        {/* Page header */}
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>
            ✏️ <span className="gradient-text">Practice Mode</span>
          </h1>
          <p className={styles.pageSubtitle}>
            {step === "config" && "Configure your OMR sheet and start practicing"}
            {step === "fill" && "Fill the bubbles — click to select, click again to deselect"}
            {step === "results" && "Here are your results!"}
          </p>
        </div>

        {/* Steps indicator */}
        <div className={styles.stepsIndicator}>
          {["config", "fill", "results"].map((s, i) => (
            <div
              key={s}
              className={`${styles.stepDot} ${
                step === s ? styles.active : ""
              } ${
                ["config", "fill", "results"].indexOf(step) > i
                  ? styles.done
                  : ""
              }`}
            >
              <span className={styles.stepNum}>{i + 1}</span>
              <span className={styles.stepLabel}>
                {s === "config" ? "Setup" : s === "fill" ? "Fill OMR" : "Results"}
              </span>
            </div>
          ))}
        </div>

        {/* STEP 1: Config */}
        {step === "config" && (
          <div className={styles.configSection}>
            <div className={`${styles.configCard} glass-card`}>
              <h2 className={styles.configTitle}>📝 Sheet Configuration</h2>

              <div className={styles.configGroup}>
                <label className={styles.configLabel}>
                  Number of Questions
                </label>
                <div className={styles.presetGrid}>
                  {QUESTION_PRESETS.map((n) => (
                    <button
                      key={n}
                      className={`${styles.presetBtn} ${
                        numQuestions === n && !customQCount ? styles.active : ""
                      }`}
                      onClick={() => {
                        setNumQuestions(n);
                        setCustomQCount("");
                      }}
                      id={`preset-q-${n}`}
                    >
                      {n}
                    </button>
                  ))}
                  <div className={styles.customInput}>
                    <input
                      type="number"
                      placeholder="Custom"
                      min="1"
                      max="300"
                      value={customQCount}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCustomQCount(val);
                        if (val && parseInt(val) > 0) {
                          setNumQuestions(Math.min(parseInt(val), 300));
                        }
                      }}
                      className={styles.input}
                      id="custom-question-count"
                    />
                  </div>
                </div>
              </div>

              <div className={styles.configGroup}>
                <label className={styles.configLabel}>
                  Options per Question
                </label>
                <div className={styles.presetGrid}>
                  {OPTION_PRESETS.map((o) => (
                    <button
                      key={o.value}
                      className={`${styles.presetBtn} ${
                        numOptions === o.value ? styles.active : ""
                      }`}
                      onClick={() => setNumOptions(o.value)}
                      id={`preset-opt-${o.value}`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.configSummary}>
                <span>
                  📋 {numQuestions} questions × {numOptions} options ={" "}
                  {numQuestions * numOptions} bubbles
                </span>
              </div>

              <button
                className="btn-primary"
                onClick={handleStart}
                id="start-filling-btn"
                style={{ width: "100%", marginTop: "1rem" }}
              >
                <span>🚀 Start Filling OMR Sheet</span>
              </button>
            </div>

            {/* Answer Key Section */}
            <div className={styles.configAnswerKey}>
              <AnswerKeyInput
                numQuestions={numQuestions}
                numOptions={numOptions}
                answerKey={answerKey}
                onAnswerKeyChange={setAnswerKey}
              />
            </div>
          </div>
        )}

        {/* STEP 2: Fill OMR */}
        {step === "fill" && (
          <div className={styles.fillSection}>
            <div className={styles.fillSidebar}>
              <div className={`${styles.sidebarCard} glass-card`}>
                <h3>📊 Progress</h3>
                <div className={styles.progressCircle}>
                  <span className={styles.progressNumber}>{filledCount}</span>
                  <span className={styles.progressTotal}>
                    / {numQuestions}
                  </span>
                </div>
                <div className={styles.progressBar}>
                  <div
                    className={styles.progressFill}
                    style={{
                      width: `${(filledCount / numQuestions) * 100}%`,
                    }}
                  ></div>
                </div>
                <span className={styles.progressPct}>
                  {((filledCount / numQuestions) * 100).toFixed(0)}% complete
                </span>
              </div>

              {/* Answer Key toggle */}
              <div className={`${styles.sidebarCard} glass-card`}>
                <div className={styles.sidebarToggle}>
                  <span>📋 Answer Key ({keyCount}/{numQuestions})</span>
                  <button
                    className={styles.toggleBtn}
                    onClick={() => setShowAnswerKey(!showAnswerKey)}
                  >
                    {showAnswerKey ? "Hide" : "Show"}
                  </button>
                </div>
                {keyCount === 0 && (
                  <p className={styles.hint}>
                    Set up answer key before submitting
                  </p>
                )}
              </div>

              {showAnswerKey && (
                <AnswerKeyInput
                  numQuestions={numQuestions}
                  numOptions={numOptions}
                  answerKey={answerKey}
                  onAnswerKeyChange={setAnswerKey}
                />
              )}

              <div className={styles.sidebarActions}>
                <button
                  className="btn-primary"
                  onClick={handleSubmit}
                  disabled={filledCount === 0}
                  id="submit-omr-btn"
                  style={{ width: "100%" }}
                >
                  <span>✅ Submit & Evaluate</span>
                </button>
                <button
                  className="btn-secondary"
                  onClick={handleReset}
                  style={{ width: "100%" }}
                >
                  ← Back to Config
                </button>
              </div>
            </div>

            <div className={styles.fillMain}>
              <OMRSheet
                numQuestions={numQuestions}
                numOptions={numOptions}
                answers={answers}
                onAnswerChange={handleAnswerChange}
              />
            </div>
          </div>
        )}

        {/* STEP 3: Results */}
        {step === "results" && (
          <div className={styles.resultsSection}>
            <ResultsDashboard
              userAnswers={answers}
              correctAnswers={answerKey}
              numQuestions={numQuestions}
              numOptions={numOptions}
              attemptLabel="Practice"
            />

            {/* Result OMR Sheet with corrections */}
            <div className={styles.resultOmr}>
              <h3 className={styles.resultOmrTitle}>
                📝 Your OMR Sheet (with corrections)
              </h3>
              <OMRSheet
                numQuestions={numQuestions}
                numOptions={numOptions}
                answers={answers}
                correctAnswers={answerKey}
                showResults={true}
                readOnly={true}
              />
            </div>

            <div className={styles.resultActions}>
              <button className="btn-primary" onClick={handleRetry}>
                <span>🔄 Try Again</span>
              </button>
              <button className="btn-secondary" onClick={handleReset}>
                📝 New Sheet
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
