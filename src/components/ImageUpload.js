"use client";

import { useState, useRef, useCallback } from "react";
import styles from "./ImageUpload.module.css";

export default function ImageUpload({ onImageProcessed, numQuestions, numOptions }) {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, []);

  const handleFileSelect = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }, []);

  const processFile = (file) => {
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (JPG, PNG, etc.)");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be under 10MB");
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = useCallback(async () => {
    if (!preview) return;
    setProcessing(true);
    setProgress(0);
    setError(null);

    try {
      // Simulate progressive processing stages
      const stages = [
        { pct: 10, label: "Loading image..." },
        { pct: 25, label: "Preprocessing..." },
        { pct: 45, label: "Detecting grid..." },
        { pct: 65, label: "Analyzing bubbles..." },
        { pct: 85, label: "Mapping answers..." },
        { pct: 100, label: "Complete!" },
      ];

      const img = new Image();
      img.crossOrigin = "anonymous";

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = preview;
      });

      // Progress simulation with actual processing
      for (const stage of stages.slice(0, 3)) {
        setProgress(stage.pct);
        await new Promise((r) => setTimeout(r, 300));
      }

      // Create canvas and process
      const canvas = canvasRef.current || document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      setProgress(45);
      await new Promise((r) => setTimeout(r, 200));

      // Get image data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const { data, width, height } = imageData;

      // Convert to grayscale and threshold
      const gray = new Uint8Array(width * height);
      for (let i = 0; i < width * height; i++) {
        const r = data[i * 4];
        const g = data[i * 4 + 1];
        const b = data[i * 4 + 2];
        gray[i] = 0.299 * r + 0.587 * g + 0.114 * b;
      }

      setProgress(65);
      await new Promise((r) => setTimeout(r, 200));

      // Adaptive thresholding (using Otsu's method approximation)
      const histogram = new Array(256).fill(0);
      for (const val of gray) histogram[val]++;

      let total = width * height;
      let sum = 0;
      for (let i = 0; i < 256; i++) sum += i * histogram[i];

      let sumB = 0, wB = 0, wF, maxVar = 0, threshold = 128;
      for (let t = 0; t < 256; t++) {
        wB += histogram[t];
        if (wB === 0) continue;
        wF = total - wB;
        if (wF === 0) break;
        sumB += t * histogram[t];
        const mB = sumB / wB;
        const mF = (sum - sumB) / wF;
        const between = wB * wF * (mB - mF) * (mB - mF);
        if (between > maxVar) {
          maxVar = between;
          threshold = t;
        }
      }

      // Apply threshold
      const binary = new Uint8Array(width * height);
      for (let i = 0; i < gray.length; i++) {
        binary[i] = gray[i] < threshold ? 1 : 0;
      }

      setProgress(85);
      await new Promise((r) => setTimeout(r, 200));

      // Detect filled bubbles using grid-based analysis
      // We divide the image into a grid based on expected OMR layout
      const detectedAnswers = detectBubbles(
        binary,
        width,
        height,
        numQuestions,
        numOptions
      );

      setProgress(100);
      await new Promise((r) => setTimeout(r, 300));

      onImageProcessed(detectedAnswers);
    } catch (err) {
      console.error("Image processing error:", err);
      setError("Failed to process image. Please try a clearer image.");
    } finally {
      setProcessing(false);
    }
  }, [preview, numQuestions, numOptions, onImageProcessed]);

  const detectBubbles = (binary, width, height, numQ, numOpts) => {
    const answers = {};
    const optionLabels = "ABCDE".slice(0, numOpts).split("");

    // Determine layout - assume standard OMR layout
    // Questions arranged in columns, with options horizontally
    const numCols = numQ <= 25 ? 1 : numQ <= 50 ? 2 : numQ <= 100 ? 3 : 4;
    const questionsPerCol = Math.ceil(numQ / numCols);

    // Margins (approximate % of image)
    const marginTop = 0.12;
    const marginBottom = 0.05;
    const marginLeft = 0.08;
    const marginRight = 0.05;
    const qNumWidth = 0.04; // space for question number

    const contentLeft = Math.floor(width * marginLeft);
    const contentRight = Math.floor(width * (1 - marginRight));
    const contentTop = Math.floor(height * marginTop);
    const contentBottom = Math.floor(height * (1 - marginBottom));

    const contentWidth = contentRight - contentLeft;
    const contentHeight = contentBottom - contentTop;

    const colWidth = contentWidth / numCols;
    const rowHeight = contentHeight / questionsPerCol;

    for (let col = 0; col < numCols; col++) {
      for (let row = 0; row < questionsPerCol; row++) {
        const qNum = col * questionsPerCol + row + 1;
        if (qNum > numQ) break;

        const colLeft = contentLeft + col * colWidth;
        const bubbleAreaLeft = colLeft + colWidth * qNumWidth;
        const bubbleAreaWidth = colWidth * (1 - qNumWidth) * 0.85;
        const optWidth = bubbleAreaWidth / numOpts;

        const rowTop = contentTop + row * rowHeight;
        const rowCenter = rowTop + rowHeight / 2;

        let maxFill = 0;
        let bestOpt = null;

        for (let opt = 0; opt < numOpts; opt++) {
          const bubbleCenterX = Math.floor(
            bubbleAreaLeft + opt * optWidth + optWidth / 2
          );
          const bubbleCenterY = Math.floor(rowCenter);
          const bubbleRadius = Math.floor(Math.min(optWidth, rowHeight) * 0.3);

          // Count filled pixels in bubble region
          let filledPixels = 0;
          let totalPixels = 0;

          for (let dy = -bubbleRadius; dy <= bubbleRadius; dy++) {
            for (let dx = -bubbleRadius; dx <= bubbleRadius; dx++) {
              if (dx * dx + dy * dy <= bubbleRadius * bubbleRadius) {
                const px = bubbleCenterX + dx;
                const py = bubbleCenterY + dy;
                if (px >= 0 && px < width && py >= 0 && py < height) {
                  totalPixels++;
                  if (binary[py * width + px] === 1) {
                    filledPixels++;
                  }
                }
              }
            }
          }

          const fillRatio = totalPixels > 0 ? filledPixels / totalPixels : 0;

          if (fillRatio > maxFill && fillRatio > 0.35) {
            maxFill = fillRatio;
            bestOpt = optionLabels[opt];
          }
        }

        if (bestOpt) {
          answers[qNum] = bestOpt;
        }
      }
    }

    return answers;
  };

  const handleClear = () => {
    setPreview(null);
    setError(null);
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className={styles.container}>
      <canvas ref={canvasRef} style={{ display: "none" }} />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className={styles.fileInput}
        id="omr-image-upload"
      />

      {!preview ? (
        <div
          className={`${styles.dropzone} ${isDragging ? styles.active : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <div className={styles.dropzoneIcon}>📷</div>
          <h3 className={styles.dropzoneTitle}>
            Drop your OMR sheet here
          </h3>
          <p className={styles.dropzoneHint}>
            or click to browse • Supports JPG, PNG • Max 10MB
          </p>
          <div className={styles.dropzoneBorder}></div>
        </div>
      ) : (
        <div className={styles.previewArea}>
          <div className={styles.previewHeader}>
            <h4>📸 Uploaded Image</h4>
            <button className={styles.clearBtn} onClick={handleClear}>
              ✕ Remove
            </button>
          </div>
          <div className={styles.previewImageWrap}>
            <img
              src={preview}
              alt="OMR Sheet Preview"
              className={styles.previewImage}
            />
          </div>

          {processing && (
            <div className={styles.progressBar}>
              <div className={styles.progressTrack}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
              <span className={styles.progressText}>
                Processing... {progress}%
              </span>
            </div>
          )}

          {error && <p className={styles.error}>⚠️ {error}</p>}

          <button
            className="btn-primary"
            onClick={analyzeImage}
            disabled={processing}
            id="analyze-image-btn"
            style={{ width: "100%", marginTop: "1rem" }}
          >
            <span>
              {processing ? (
                <>
                  <span className="spinner spinner-sm" style={{ display: 'inline-block', marginRight: '0.5rem', verticalAlign: 'middle' }}></span>
                  Processing...
                </>
              ) : (
                "🔍 Analyze OMR Sheet"
              )}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
