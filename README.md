# 🛡️ TruthGuard AI: Real-Time Fake News Detection System

[![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-2.x-green.svg)](https://flask.palletsprojects.com/)
[![Scikit-Learn](https://img.shields.io/badge/Scikit--Learn-Machine%20Learning-orange.svg)](https://scikit-learn.org/)
[![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla-yellow.svg)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](https://opensource.org/licenses/MIT)

**TruthGuard AI** is a premium, production-ready web application and browser extension built to detect and combat fake news in real-time. Designed as a comprehensive final-year college project, it uses Natural Language Processing (NLP) and Machine Learning (Logistic Regression + TF-IDF) to analyze articles, detect suspicious patterns, and provide an Explainable AI confidence score to the user.

---

## 🌟 Key Features

### 1. 🧠 Core ML Analysis
- **Text & URL Scanning:** Paste a news article or enter a direct URL to instantly fact-check it.
- **Confidence Scoring:** Get precise `Likely Fake`, `Likely Real`, or `Uncertain` predictions with a percentage rating.
- **Explainable AI:** The system dynamically highlights suspicious or manipulative words/phrases inside the text (e.g., "secret", "conspiracy", "shocking") so users understand *why* the AI made its decision.

### 2. 📊 Admin Analytics Dashboard
- **Visual Insights:** Dynamic, real-time charts powered by `Chart.js` displaying Prediction Distributions (Pie Chart) and Daily Traffic (Bar Chart).
- **History Tracking:** All analyzed text and results are permanently stored in a local SQLite database (`database.db`).

### 3. 🧩 Global Chrome Browser Extension
- **Check Anywhere:** Highlight text on any website, right-click, and select "Check with TruthGuard AI" to instantly verify the text via a custom popup without leaving your tab.

### 4. 📄 Professional PDF Export
- **One-Click Reports:** Users can generate and download a beautifully formatted PDF "TruthGuard Verification Ticket" detailing the AI's findings.

### 5. 🚩 Crowd-Sourced Reporting
- **User Feedback Loop:** If the AI is wrong, users can report the result using the "Report Incorrect Result" button. These reports are logged straight to the Admin database for future model improvements.

---

## 🛠️ Technology Stack

| Layer | Technology Used |
|-------|-----------------|
| **Frontend UI** | HTML5, CSS3 (Glassmorphism, Dark Theme), Vanilla JavaScript, FontAwesome, Chart.js, HTML2PDF |
| **Backend API** | Python, Flask, Flask-CORS, BeautifulSoup4 (Scraping), Requests |
| **Machine Learning**| Scikit-learn (TF-IDF Vectorizer, Logistic Regression model), Pandas, Numpy |
| **Database** | SQLite3 (Persistent lightweight local storage) |
| **Extension** | Manifest V3, Chrome Storage API, Background Service Workers |

---

## 📂 Project Structure

```text
TruthGuard-AI/
│
├── backend/
│   ├── app.py                 # Core Flask REST API & ML Endpoint routing
│   └── requirements.txt       # Python dependencies
│
├── database/
│   ├── init_db.py             # Script to initialize/reset the SQLite tables
│   └── database.db            # Generated SQLite database
│
├── extension/                 # Chrome Browser Extension Source Code
│   ├── manifest.json
│   ├── background.js
│   ├── popup.html
│   ├── popup.js
│   └── icon.png
│
└── frontend/                  # Web App User Interface
    ├── index.html             # Main Analyzer Tool
    ├── style.css              # Main Styling
    ├── script.js              # Main Logic (API calls, PDF, UI state)
    ├── admin.html             # Admin Dashboard
    ├── admin.css              # Dashboard Styling
    └── admin.js               # Admin Chart.js logic
```

---

## 🚀 Setup & Installation Guide

Follow these steps to run the project locally on your machine.

### Step 1: Clone the Repository
Open your terminal and navigate to the project folder.

### Step 2: Set up the Python Environment
Ensure you have Python 3.9+ installed. It is recommended to use a virtual environment.
```bash
cd backend
python -m venv venv

# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Step 3: Initialize the Database (One-time setup)
You only need to do this once to create the tables.
```bash
# Navigate to the root folder, then run:
python database/init_db.py
```

### Step 4: Start the Backend Server (Flask)
The backend must run continuously to process ML requests.
```bash
# From the root project folder run:
python backend/app.py
```
*The API will start running on `http://127.0.0.1:5000`*

### Step 5: Start the Frontend App
Open a **new terminal window** (leave the backend running) and start a simple HTTP server in the root folder.
```bash
python -m http.server 8000
```
*Now, open your web browser and go to: `http://127.0.0.1:8000/frontend/index.html`*

*(Or simply open `frontend/index.html` directly in your browser!)*

---

## 🌐 Installing the Chrome Extension

1. Open Google Chrome.
2. In the URL bar, type: `chrome://extensions/` and hit Enter.
3. Turn on **Developer mode** (toggle switch in the top right corner).
4. Click the **Load unpacked** button in the top left.
5. Select the `extension` folder located inside this project directory.
6. The *TruthGuard AI Checker* will now appear in your extensions list! You can now highlight text on any webpage, right-click, and select "Check with TruthGuard AI".

*(Note: The Python backend (`app.py`) MUST be running for the extension to work).*

---

## 👨‍💻 Developer & Academic Notes
This project was designed as a premium academic engineering project demonstrating proficiency in full-stack development, applied machine learning, database management, and browser API integration. 

**Disclaimer:** The current ML model (`model.pkl` & `vectorizer.pkl`) uses a lightweight training mechanism suitable for demonstration. For enterprise use, the model should be retrained on massive verified datasets (e.g., ISOT Fake News Dataset or LIAR dataset).

---
**TruthGuard AI** — *Empowering Truth, Exposing Lies.*
