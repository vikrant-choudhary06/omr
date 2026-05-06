# OMR.Pro — Interactive Exam Practice System

A full-stack web application for exam practice with an interactive OMR (Optical Mark Recognition) bubble sheet interface and image-based answer evaluation.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![Deploy](https://img.shields.io/badge/Deploy-Vercel-000?style=flat-square&logo=vercel)

## ✨ Features

### 🎯 Interactive OMR Sheet
- Web-based bubble sheet that looks and feels like a real exam
- Configurable: 10-300 questions, 2-5 options per question
- Smooth bubble selection animations
- Multi-column responsive layout
- Real-time progress tracking

### 📋 Flexible Answer Keys
- Manual input with click-to-select interface
- Upload answer keys as JSON, TXT, or CSV files
- Random answer key generation for quick testing
- Supports multiple answer key formats

### 📷 Image Upload & Evaluation
- Drag-and-drop image upload
- Canvas-based OMR bubble detection
- Adaptive thresholding (Otsu's method)
- Grid-based bubble region analysis
- Progress tracking during processing

### 📊 Detailed Results Dashboard
- Score overview with SVG ring chart
- Grade system (A+ to F) with emoji indicators
- Accuracy percentage and attempt statistics
- Question-wise breakdown with color-coded status
- Correct/Wrong/Unattempted breakdown

### 💾 Save & Track Progress
- All attempts saved to localStorage
- Full history with clickable detail views
- Delete individual attempts or clear all
- Persistent across browser sessions

### 📱 Fully Responsive
- Desktop, tablet, and mobile support
- Adaptive OMR grid columns
- Mobile hamburger navigation
- Touch-friendly bubble targets

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Install & Run

```bash
# Clone the repo
git clone <your-repo-url>
cd omr

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## 🌐 Deploy to Vercel

This project is optimized for Vercel deployment:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

Or connect your GitHub repository to [vercel.com](https://vercel.com) for automatic deployments.

## 📁 Project Structure

```
omr/
├── src/
│   ├── app/
│   │   ├── layout.js          # Root layout with Navbar
│   │   ├── page.js            # Landing page
│   │   ├── page.module.css    # Landing styles
│   │   ├── globals.css        # Design system & CSS variables
│   │   ├── practice/
│   │   │   ├── page.js        # OMR practice interface
│   │   │   └── page.module.css
│   │   ├── evaluate/
│   │   │   ├── page.js        # Image upload & evaluation
│   │   │   └── page.module.css
│   │   └── results/
│   │       ├── page.js        # Results history
│   │       └── page.module.css
│   ├── components/
│   │   ├── Navbar.js           # Navigation bar
│   │   ├── OMRSheet.js         # Interactive OMR grid
│   │   ├── AnswerKeyInput.js   # Answer key manual/upload
│   │   ├── ImageUpload.js      # Drag & drop image processor
│   │   └── ResultsDashboard.js # Score visualization
│   └── lib/
│       └── storage.js          # localStorage utilities
├── public/
├── next.config.mjs
├── package.json
└── README.md
```

## 🎨 Design System

- **Theme**: Dark mode with purple/indigo accent palette
- **Typography**: Inter (sans-serif) + JetBrains Mono (monospace)
- **Effects**: Glassmorphism, gradient accents, micro-animations
- **Layout**: CSS Grid + Flexbox, fully responsive

## 📷 Answer Key File Formats

### JSON Array
```json
["A", "B", "C", "D", "A", "B", "C", "D"]
```

### JSON Object
```json
{"1": "A", "2": "B", "3": "C", "4": "D"}
```

### Text (one per line)
```
A
B
C
D
```

### Text (numbered)
```
1: A
2: B
3: C
4: D
```

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | JavaScript (ES2024) |
| Styling | CSS Modules + CSS Variables |
| Image Processing | Canvas API + Otsu's Thresholding |
| State | React useState/useCallback |
| Storage | localStorage |
| Deployment | Vercel |

## 📝 License

MIT
