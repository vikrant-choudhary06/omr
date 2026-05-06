"use client";

import { useState, useRef, useCallback } from "react";
import styles from "./AnswerKeyInput.module.css";

export default function AnswerKeyInput({
  numQuestions,
  numOptions,
  answerKey,
  onAnswerKeyChange,
}) {
  const [mode, setMode] = useState("scan");
  const [error, setError] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanPreview, setScanPreview] = useState(null);
  const [scanStatus, setScanStatus] = useState("");
  const [jsonOutput, setJsonOutput] = useState("");
  const [jsonApplied, setJsonApplied] = useState(false);
  const imageInputRef = useRef(null);
  const optionLabels = "ABCDE".slice(0, numOptions).split("");

  const handleManualChange = useCallback(
    (qNum, value) => {
      const upper = value.toUpperCase();
      if (upper && !optionLabels.includes(upper)) return;
      onAnswerKeyChange({ ...answerKey, [qNum]: upper || null });
    },
    [answerKey, onAnswerKeyChange, optionLabels]
  );

  // ── Preprocess: upscale + sharpen + contrast (NO hard binarize) ──
  const preprocessImage = useCallback((file) => {
    return new Promise((resolve) => {
      const img = new Image();
      const reader = new FileReader();
      reader.onload = (ev) => {
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let scale = img.width < 1400 ? Math.min(4, Math.ceil(1800 / img.width)) : 1;
          const W = img.width * scale;
          const H = img.height * scale;
          canvas.width = W;
          canvas.height = H;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, W, H);

          const imageData = ctx.getImageData(0, 0, W, H);
          const d = imageData.data;

          // Grayscale
          for (let i = 0; i < d.length; i += 4) {
            const g = 0.299 * d[i] + 0.587 * d[i+1] + 0.114 * d[i+2];
            d[i] = g; d[i+1] = g; d[i+2] = g;
          }

          // Contrast stretch (auto-levels)
          let lo = 255, hi = 0;
          for (let i = 0; i < d.length; i += 4) {
            if (d[i] < lo) lo = d[i];
            if (d[i] > hi) hi = d[i];
          }
          const rng = hi - lo || 1;
          for (let i = 0; i < d.length; i += 4) {
            const v = Math.min(255, Math.max(0, ((d[i] - lo) / rng) * 255));
            d[i] = v; d[i+1] = v; d[i+2] = v;
          }

          // Simple sharpening (unsharp mask)
          const orig = new Uint8Array(W * H);
          for (let i = 0; i < W * H; i++) orig[i] = d[i * 4];

          const blurred = new Uint8Array(W * H);
          const r = 2;
          for (let y = 0; y < H; y++) {
            for (let x = 0; x < W; x++) {
              let sum = 0, cnt = 0;
              for (let dy = -r; dy <= r; dy++) {
                for (let dx = -r; dx <= r; dx++) {
                  const ny = y + dy, nx = x + dx;
                  if (ny >= 0 && ny < H && nx >= 0 && nx < W) {
                    sum += orig[ny * W + nx];
                    cnt++;
                  }
                }
              }
              blurred[y * W + x] = sum / cnt;
            }
          }

          // Apply sharpening
          for (let i = 0; i < W * H; i++) {
            const sharp = Math.min(255, Math.max(0, orig[i] + (orig[i] - blurred[i]) * 1.5));
            d[i*4] = sharp; d[i*4+1] = sharp; d[i*4+2] = sharp;
          }

          ctx.putImageData(imageData, 0, 0);
          canvas.toBlob((blob) => resolve(blob), "image/png");
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }, []);

  // ── Spatial matching: pair numbers with nearest letter to right ──
  const spatialMatch = useCallback((words) => {
    const parsed = {};
    const nums = [], lets = [];

    for (const w of words) {
      const t = w.text.replace(/[^A-Za-z0-9]/g, "").trim();
      const b = w.bbox;
      if (!b || !t) continue;
      const cy = (b.y0 + b.y1) / 2;
      const h = b.y1 - b.y0;

      if (/^\d{1,3}$/.test(t)) {
        nums.push({ n: parseInt(t), x1: b.x1, cy, h });
      } else if (/^[A-Ea-e]$/i.test(t)) {
        lets.push({ l: t.toUpperCase(), x0: b.x0, cy, h });
      }
    }

    for (const num of nums) {
      let best = null, bestD = Infinity;
      for (const lt of lets) {
        const yDiff = Math.abs(num.cy - lt.cy);
        if (yDiff > Math.max(num.h, lt.h) * 1.0) continue;
        if (lt.x0 < num.x1 - 10) continue;
        const dist = lt.x0 - num.x1;
        if (dist < bestD) { bestD = dist; best = lt; }
      }
      if (best && num.n >= 1 && num.n <= 999) parsed[num.n] = best.l;
    }
    return parsed;
  }, []);

  // ── Text regex fallback ──
  const textParse = useCallback((text) => {
    const parsed = {};
    const clean = text
      .replace(/ANSWER\s*KEY/gi, "")
      .replace(/[|│┃]/g, " ")
      .replace(/[—–_=]{2,}/g, " ")
      .replace(/[{}[\]()]/g, " ");

    // Try line-by-line then flattened
    for (const src of [clean, clean.replace(/\n/g, " ")]) {
      const re = /(\d{1,3})\s*[.):\-,]?\s*([A-Ea-e])\b/g;
      let m;
      while ((m = re.exec(src)) !== null) {
        const q = parseInt(m[1]), a = m[2].toUpperCase();
        if (q >= 1 && q <= 999 && "ABCDE".includes(a) && !parsed[q]) parsed[q] = a;
      }
    }
    return parsed;
  }, []);

  // ── Main scan handler ──
  const handleImageScan = useCallback(async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (JPG, PNG, etc.)");
      return;
    }

    setError(null);
    setScanning(true);
    setScanProgress(0);
    setScanStatus("Loading image...");
    setJsonOutput("");
    setJsonApplied(false);

    const previewReader = new FileReader();
    previewReader.onload = (ev) => setScanPreview(ev.target.result);
    previewReader.readAsDataURL(file);

    try {
      setScanProgress(5);
      setScanStatus("Preprocessing image...");
      const processed = await preprocessImage(file);

      setScanProgress(12);
      setScanStatus("Loading OCR engine...");
      const { createWorker } = await import("tesseract.js");

      const merged = {};

      // ── Pass 1: Preprocessed image, PSM 6 (uniform block) + whitelist ──
      setScanProgress(15);
      setScanStatus("Pass 1/3: Scanning preprocessed image...");
      const w1 = await createWorker("eng", 1, {
        logger: (m) => {
          if (m.status === "recognizing text") {
            setScanProgress(Math.round(15 + m.progress * 20));
          }
        },
      });
      await w1.setParameters({
        tessedit_pageseg_mode: "6",
        tessedit_char_whitelist: "0123456789ABCDEabcde. ",
      });
      const r1 = await w1.recognize(processed);
      console.log("Pass1 text:", r1.data.text);
      console.log("Pass1 words:", r1.data.words?.length);

      // Spatial + text parse
      const s1 = spatialMatch(r1.data.words || []);
      const t1 = textParse(r1.data.text || "");
      Object.assign(merged, t1, s1);

      // ── Pass 2: Raw image, PSM 11 (sparse text) + whitelist ──
      setScanProgress(38);
      setScanStatus("Pass 2/3: Sparse text scan...");
      await w1.setParameters({
        tessedit_pageseg_mode: "11",
        tessedit_char_whitelist: "0123456789ABCDEabcde. ",
      });
      const r2 = await w1.recognize(file);
      console.log("Pass2 text:", r2.data.text);
      console.log("Pass2 words:", r2.data.words?.length);

      const s2 = spatialMatch(r2.data.words || []);
      const t2 = textParse(r2.data.text || "");
      // Only add answers we don't have yet (Pass 1 has priority)
      for (const [k, v] of Object.entries({ ...t2, ...s2 })) {
        if (!merged[k]) merged[k] = v;
      }

      // ── Pass 3: Preprocessed, PSM 4 (single column) ──
      setScanProgress(60);
      setScanStatus("Pass 3/3: Column scan...");
      await w1.setParameters({
        tessedit_pageseg_mode: "4",
        tessedit_char_whitelist: "0123456789ABCDEabcde. ",
      });
      const r3 = await w1.recognize(processed);
      console.log("Pass3 text:", r3.data.text);
      const s3 = spatialMatch(r3.data.words || []);
      const t3 = textParse(r3.data.text || "");
      for (const [k, v] of Object.entries({ ...t3, ...s3 })) {
        if (!merged[k]) merged[k] = v;
      }

      await w1.terminate();

      setScanProgress(92);
      setScanStatus("Building JSON...");

      console.log("=== FINAL MERGED ===", Object.keys(merged).length, merged);

      if (Object.keys(merged).length === 0) {
        throw new Error("Could not detect answers. Try a clearer / higher resolution image.");
      }

      // Build JSON array
      const maxQ = Math.min(Math.max(...Object.keys(merged).map(Number)), numQuestions || 999);
      const arr = [];
      for (let i = 1; i <= maxQ; i++) arr.push(merged[i] || "?");

      setJsonOutput(JSON.stringify(arr, null, 2));
      const detected = arr.filter(a => a !== "?").length;
      const missing = arr.filter(a => a === "?").length;

      setScanProgress(100);
      setScanStatus(
        `✅ Detected ${detected}/${arr.length} answers` +
        (missing > 0 ? ` (${missing} marked "?" — fix manually)` : "")
      );
    } catch (err) {
      console.error("OCR Error:", err);
      setError(err.message || "Failed to scan image.");
    } finally {
      setScanning(false);
    }
  }, [numQuestions, preprocessImage, spatialMatch, textParse]);

  // ── Apply JSON ──
  const handleApplyJson = useCallback(() => {
    try {
      setError(null);
      let parsed;
      try { parsed = JSON.parse(jsonOutput.trim()); }
      catch { throw new Error("Invalid JSON. Must be [\"A\",\"B\",...]"); }
      if (!Array.isArray(parsed)) throw new Error("Must be a JSON array");

      const norm = {};
      let count = 0;
      parsed.forEach((val, i) => {
        const u = String(val).toUpperCase().trim();
        if (optionLabels.includes(u)) { norm[i + 1] = u; count++; }
      });
      if (count === 0) throw new Error("No valid answers (A-" + optionLabels.at(-1) + ")");

      onAnswerKeyChange(norm);
      setJsonApplied(true);
      setScanStatus(`✅ Applied ${count} answers!`);
    } catch (err) { setError(err.message); }
  }, [jsonOutput, optionLabels, onAnswerKeyChange]);

  const handleClearAll = () => {
    onAnswerKeyChange({});
    setScanPreview(null);
    setScanStatus("");
    setScanProgress(0);
    setError(null);
    setJsonOutput("");
    setJsonApplied(false);
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const filledCount = Object.keys(answerKey).filter(k => answerKey[k] != null).length;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h3 className={styles.title}>
          📋 Answer Key
          <span className={styles.counter}>{filledCount}/{numQuestions}</span>
        </h3>
        <div className={styles.actions}>
          <button className={styles.actionBtn} onClick={() => {
            const r = {};
            for (let i = 1; i <= numQuestions; i++) r[i] = optionLabels[Math.floor(Math.random() * optionLabels.length)];
            onAnswerKeyChange(r);
          }}>🎲 Random</button>
          <button className={`${styles.actionBtn} ${styles.danger}`} onClick={handleClearAll}>🗑️ Clear</button>
        </div>
      </div>

      <div className={styles.tabs}>
        <button className={`${styles.tab} ${mode === "scan" ? styles.active : ""}`} onClick={() => setMode("scan")}>📷 Scan Image</button>
        <button className={`${styles.tab} ${mode === "manual" ? styles.active : ""}`} onClick={() => setMode("manual")}>✍️ Manual</button>
      </div>

      {mode === "scan" && (
        <div className={styles.scanTab}>
          <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageScan} className={styles.fileInput} id="answer-key-image-upload" />

          {!scanPreview && !scanning && (
            <div className={styles.scanUploadArea}>
              <div className={styles.scanDropzone} onClick={() => imageInputRef.current?.click()}>
                <div className={styles.scanDropzoneIcon}>📸</div>
                <h3 className={styles.scanDropzoneTitle}>Upload Answer Key Image</h3>
                <p className={styles.scanDropzoneDesc}>Upload a photo of your answer key table. Runs 3 OCR passes with different modes for maximum accuracy.</p>
                <span className={styles.scanDropzoneBtn}>Choose Image</span>
              </div>
              <div className={styles.scanFlow}>
                <div className={styles.flowStep}><span className={styles.flowNum}>1</span><span>Upload</span></div>
                <span className={styles.flowArrow}>→</span>
                <div className={styles.flowStep}><span className={styles.flowNum}>2</span><span>3-Pass OCR</span></div>
                <span className={styles.flowArrow}>→</span>
                <div className={styles.flowStep}><span className={styles.flowNum}>3</span><span>Edit JSON</span></div>
                <span className={styles.flowArrow}>→</span>
                <div className={styles.flowStep}><span className={styles.flowNum}>4</span><span>Apply</span></div>
              </div>
            </div>
          )}

          {(scanPreview || scanning) && (
            <div className={styles.scanWorkArea}>
              {scanPreview && (
                <div className={styles.scanPreview}>
                  <div className={styles.scanPreviewHeader}>
                    <span>📸 Uploaded Image</span>
                    {!scanning && <button className={styles.scanClearBtn} onClick={handleClearAll}>✕ Remove</button>}
                  </div>
                  <img src={scanPreview} alt="Answer Key" className={styles.scanImage} />
                </div>
              )}

              {scanning && (
                <div className={styles.scanProgressArea}>
                  <div className={styles.scanProgressBar}>
                    <div className={styles.scanProgressFill} style={{ width: `${scanProgress}%` }}></div>
                  </div>
                  <div className={styles.scanProgressInfo}>
                    <span className={styles.spinner}></span>
                    <span>{scanStatus}</span>
                  </div>
                </div>
              )}

              {!scanning && scanStatus && (
                <div className={`${styles.scanResult} ${scanStatus.startsWith("✅") ? styles.success : ""}`}>{scanStatus}</div>
              )}

              {!scanning && jsonOutput && (
                <div className={styles.jsonSection}>
                  <div className={styles.jsonHeader}>
                    <span>📝 Scanned Answer Key (JSON)</span>
                    <span className={styles.jsonHint}>Fix any &quot;?&quot; then Apply</span>
                  </div>
                  <textarea
                    className={styles.jsonTextarea}
                    value={jsonOutput}
                    onChange={(e) => { setJsonOutput(e.target.value); setJsonApplied(false); }}
                    spellCheck={false}
                    rows={Math.min(15, jsonOutput.split("\n").length + 1)}
                  />
                  <div className={styles.jsonActions}>
                    <button className={styles.applyBtn} onClick={handleApplyJson}>
                      {jsonApplied ? "✅ Applied!" : "⚡ Apply Answer Key"}
                    </button>
                    <button className={styles.rescanBtn} onClick={() => imageInputRef.current?.click()}>📷 Scan Another</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {error && <p className={styles.error}>⚠️ {error}</p>}
        </div>
      )}

      {mode === "manual" && (
        <div className={styles.manualGrid}>
          {Array.from({ length: numQuestions }, (_, i) => i + 1).map((q) => (
            <div key={q} className={styles.inputRow}>
              <span className={styles.inputLabel}>{q}.</span>
              <div className={styles.inputOptions}>
                {optionLabels.map((opt) => (
                  <button key={opt} className={`${styles.optBtn} ${answerKey[q] === opt ? styles.selected : ""}`}
                    onClick={() => handleManualChange(q, answerKey[q] === opt ? "" : opt)}
                    id={`anskey-q${q}-${opt}`}>{opt}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
