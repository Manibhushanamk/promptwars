# 🧬 Prompt Wars — AI Reel & Short-Form Video Recommendation Agent

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Live%20Production-000000?style=for-the-badge&logo=vercel)](https://prompt-wars-sigma.vercel.app)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Manibhushanamk%2Fpromptwars-181717?style=for-the-badge&logo=github)](https://github.com/Manibhushanamk/promptwars)
[![NVIDIA NIM AI](https://img.shields.io/badge/NVIDIA%20NIM-GLM--5.2-76B900?style=for-the-badge&logo=nvidia)](https://build.nvidia.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

> **Prompt Wars** is an AI-powered short-form video recommendation agent designed to extract a user's **Underlying Interest DNA** from their scroll history—going beyond superficial keyword matching to curate meaningful learning roadmaps and filter out clickbait hype.

---

## 🌐 Live Application & Links

* **Live Web Application (Vercel):** [https://prompt-wars-sigma.vercel.app](https://prompt-wars-sigma.vercel.app)
* **GitHub Repository:** [https://github.com/Manibhushanamk/promptwars](https://github.com/Manibhushanamk/promptwars)
* **API OpenAPI Docs:** [https://prompt-wars-sigma.vercel.app/api/docs](https://prompt-wars-sigma.vercel.app/api/docs)
* **Chrome Browser Extension:** Available in [`extension/`](./extension)

---

## ✨ Key System Innovations

### 1. 🎯 Interest Inference Over Keyword Matching (The Java Trap)
Standard recommendation algorithms see 4 Java meme reels and recommend 50 more Java syntax videos. **Prompt Wars** infer that watching Java memes + coding humor + SWE lifestyle signals a broader underlying interest in **Software Engineering & System Architecture**, guiding the user to high-level system design and API performance content instead of endless syntax loops.

### 2. 🛡️ Anti-Hype Clickbait Penalty Engine
Filters out low-substance clickbait (`"10 AI tools that will get you hired in 30 days guaranteed"`) by calculating a **Hype Penalty Score** ($H \in [0, 1]$), penalizing superficial hype while promoting structured educational content.

### 3. 📺 Embedded Web YouTube Player & Chrome Extension
* **Web Player:** Watch YouTube Shorts and tech videos directly inside the app, adjust watch completion sliders, like/save content, and add watched signals to your **Watched Feed**.
* **Chrome Web Extension (`extension/`):** Automatically monitors YouTube Shorts, Instagram Reels, and TikToks watched in your browser, syncs signals to Prompt Wars, and enables 1-click Interest DNA analysis.

### 4. 🗺️ Career Target Role Alignment & Diátaxis Learning
Tailors feed recommendations to specific career roles (*Software Engineer, AI/ML Engineer, Cloud Architect, DevOps*) and generates structured Diátaxis progression roadmaps (*Tutorials, How-to Guides, Reference Docs, Deep Explanations*) with authentic working YouTube playlist courses.

---

## 📊 Recommendation Scoring Algorithm

Each candidate video recommendation $c$ is evaluated against user history $H$ and target level $L$:

$$S(c) = w_r \cdot R(c) + w_n \cdot N(c, H) + w_d \cdot D(c, L) - w_h \cdot H(c)$$

Where:
* $R(c)$: Relevance & Interest DNA match score
* $N(c, H)$: Novelty score (penalizes repetitive candidate topics)
* $D(c, L)$: Difficulty fit for target level $L$
* $H(c)$: Hype & clickbait risk penalty
* Default Weights: $w_r = 0.25, w_n = 0.15, w_d = 0.10, w_h = 0.40$

---

## 🛠️ Technology Stack

* **Frontend:** React 18, TypeScript, Vite, Tailwind CSS v3, Framer Motion, Wouter, Zustand, Lucide React icons
* **Backend:** Fastify, TypeScript, Zod Validation, NVIDIA NIM AI Provider (`z-ai/glm-5.2` with fallback to `nvidia/llama-3.3-nemotron-super-49b-v1.5`), OpenAPI 3.0
* **Security:** Security HTTP Response Headers (CSP, HSTS, X-Frame-Options DENY), sliding-window rate limiting, input XSS sanitization
* **Browser Extension:** Chrome Manifest V3 service worker & content script

---

## 🚀 Quick Start & Local Setup

```bash
# Clone the repository
git clone https://github.com/Manibhushanamk/promptwars.git
cd promptwars

# Install dependencies for root, frontend, and backend
npm run install:all

# Run production build
npm run build

# Run Vitest test suite
npm test

# Launch local development servers (Backend: 3001, Frontend: 5173)
npm run dev
```

---

## 📥 Chrome Extension Installation

1. Open **Chrome** and navigate to `chrome://extensions/`
2. Toggle **Developer mode** ON (top-right).
3. Click **"Load unpacked"** and select the `/extension` folder in this repository.
4. Watch any YouTube Short or Reel, open the extension popup, and click **"🚀 Analyze Watched Feed On Prompt Wars"**!

---

## 📄 License

Distributed under the MIT License.
