"use client";

import { useState, useCallback, useMemo } from "react";
import styles from "./OMRSheet.module.css";

const OPTION_LABELS = ["A", "B", "C", "D", "E"];

export default function OMRSheet({
  numQuestions = 50,
  numOptions = 4,
  answers = {},
  onAnswerChange,
  readOnly = false,
  correctAnswers = null,
  showResults = false,
}) {
  const [hoveredBubble, setHoveredBubble] = useState(null);

  const options = useMemo(
    () => OPTION_LABELS.slice(0, numOptions),
    [numOptions]
  );

  const columns = useMemo(() => {
    if (numQuestions <= 25) return 1;
    if (numQuestions <= 50) return 2;
    if (numQuestions <= 100) return 3;
    return 4;
  }, [numQuestions]);

  const questionsPerCol = Math.ceil(numQuestions / columns);

  const handleBubbleClick = useCallback(
    (qNum, option) => {
      if (readOnly) return;
      const newAnswer = answers[qNum] === option ? null : option;
      onAnswerChange?.(qNum, newAnswer);
    },
    [answers, onAnswerChange, readOnly]
  );

  const getBubbleStatus = (qNum, option) => {
    if (!showResults || !correctAnswers) return null;
    const userAnswer = answers[qNum];
    const correct = correctAnswers[qNum];

    if (option === correct && option === userAnswer) return "correct";
    if (option === correct && option !== userAnswer) return "missed";
    if (option === userAnswer && option !== correct) return "wrong";
    return null;
  };

  const renderColumn = (colIndex) => {
    const start = colIndex * questionsPerCol + 1;
    const end = Math.min(start + questionsPerCol - 1, numQuestions);
    const questions = [];

    for (let q = start; q <= end; q++) {
      const isAnswered = answers[q] != null;
      const questionStatus = showResults && correctAnswers
        ? (answers[q] === correctAnswers[q] ? "correct" : answers[q] ? "wrong" : "unattempted")
        : null;

      questions.push(
        <div
          key={q}
          className={`${styles.row} ${questionStatus ? styles[questionStatus] : ""}`}
        >
          <div className={styles.qNum}>{q}</div>
          <div className={styles.bubbles}>
            {options.map((opt) => {
              const selected = answers[q] === opt;
              const status = getBubbleStatus(q, opt);
              const isHovered =
                hoveredBubble?.q === q && hoveredBubble?.opt === opt;

              return (
                <button
                  key={opt}
                  id={`bubble-q${q}-${opt}`}
                  className={`${styles.bubble} ${
                    selected ? styles.selected : ""
                  } ${status ? styles[status] : ""} ${
                    isHovered && !readOnly ? styles.hovered : ""
                  }`}
                  onClick={() => handleBubbleClick(q, opt)}
                  onMouseEnter={() => setHoveredBubble({ q, opt })}
                  onMouseLeave={() => setHoveredBubble(null)}
                  disabled={readOnly}
                  aria-label={`Question ${q}, Option ${opt}`}
                  data-tooltip={
                    status === "correct"
                      ? "✓ Correct"
                      : status === "wrong"
                      ? "✗ Wrong"
                      : status === "missed"
                      ? "← Correct Answer"
                      : null
                  }
                >
                  <span className={styles.bubbleLabel}>{opt}</span>
                  <span className={styles.bubbleFill}></span>
                </button>
              );
            })}
          </div>
          {showResults && questionStatus && (
            <div className={`${styles.statusIcon} ${styles[questionStatus]}`}>
              {questionStatus === "correct"
                ? "✓"
                : questionStatus === "wrong"
                ? "✗"
                : "—"}
            </div>
          )}
        </div>
      );
    }

    return (
      <div key={colIndex} className={styles.column}>
        {/* Column header */}
        <div className={styles.colHeader}>
          <div className={styles.qNumHeader}>Q#</div>
          <div className={styles.optionsHeader}>
            {options.map((opt) => (
              <span key={opt} className={styles.optLabel}>
                {opt}
              </span>
            ))}
          </div>
        </div>
        {questions}
      </div>
    );
  };

  return (
    <div className={styles.sheet}>
      <div className={styles.sheetHeader}>
        <div className={styles.sheetTitle}>
          <span className={styles.sheetIcon}>◉</span>
          OMR Answer Sheet
        </div>
        <div className={styles.sheetMeta}>
          <span>{numQuestions} Questions</span>
          <span>•</span>
          <span>{numOptions} Options</span>
          {!readOnly && (
            <>
              <span>•</span>
              <span className={styles.filledCount}>
                {Object.keys(answers).filter((k) => answers[k] != null).length}{" "}
                Filled
              </span>
            </>
          )}
        </div>
      </div>
      <div
        className={styles.grid}
        style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
      >
        {Array.from({ length: columns }, (_, i) => renderColumn(i))}
      </div>
    </div>
  );
}
