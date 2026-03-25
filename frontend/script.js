const API_BASE = 'http://127.0.0.1:5000/api';

// Elements
const textTab = document.querySelector('[data-tab="text"]');
const urlTab = document.querySelector('[data-tab="url"]');
const textInput = document.getElementById('text-input');
const urlInput = document.getElementById('url-input');
const analyzeBtn = document.getElementById('analyze-btn');

const loadingEl = document.getElementById('loading');
const resultBox = document.getElementById('result-box');
const verdictBadge = document.getElementById('verdict-badge');
const predictionText = document.getElementById('prediction-text');
const confidenceFill = document.getElementById('confidence-fill');
const confidencePercentage = document.getElementById('confidence-percentage');
const explanationText = document.getElementById('explanation-text');
const factChecksDiv = document.getElementById('fact-checks');
const factList = document.getElementById('fact-list');

const newsList = document.getElementById('news-list');
const historyList = document.getElementById('history-list');

// New Premium Features Elements
const exportBtn = document.getElementById('export-pdf-btn');
const suspiciousWordsContainer = document.getElementById('suspicious-words-container');
const suspiciousWordsList = document.getElementById('suspicious-words-list');
const reportBtn = document.getElementById('report-btn');
let currentCheckId = null;

let currentType = 'text';

// Tab Switching
textTab.addEventListener('click', () => {
    currentType = 'text';
    textTab.classList.add('active');
    urlTab.classList.remove('active');
    textInput.classList.remove('hidden');
    urlInput.classList.add('hidden');
});

urlTab.addEventListener('click', () => {
    currentType = 'url';
    urlTab.classList.add('active');
    textTab.classList.remove('active');
    urlInput.classList.remove('hidden');
    textInput.classList.add('hidden');
});

// Analyze Button Click
analyzeBtn.addEventListener('click', async () => {
    const content = currentType === 'text' ? textInput.value.trim() : urlInput.value.trim();
    
    if (!content) {
        alert(`Please enter a ${currentType === 'text' ? 'news text' : 'URL'}`);
        return;
    }

    // Show loading
    analyzeBtn.classList.add('hidden');
    resultBox.classList.add('hidden');
    loadingEl.classList.remove('hidden');
    
    // Reset report button state
    if (reportBtn) {
        reportBtn.disabled = false;
        reportBtn.innerHTML = '<i class="fa-solid fa-flag"></i> Report Incorrect Result';
        reportBtn.style.color = 'var(--text-muted)';
    }

    try {
        const response = await fetch(`${API_BASE}/analyze`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: currentType, content })
        });

        const data = await response.json();
        if(!response.ok) throw new Error(data.error || 'Server error');
        
        displayResult(data);
        fetchHistory(); // Refresh history
    } catch (error) {
        alert("Error analyzing content: " + error.message);
    } finally {
        analyzeBtn.classList.remove('hidden');
        loadingEl.classList.add('hidden');
    }
});

function displayResult(data) {
    resultBox.classList.remove('hidden');
    currentCheckId = data.id;
    
    // Update Text and Colors
    predictionText.textContent = data.prediction;
    predictionText.className = '';
    
    confidenceFill.style.width = `${data.confidence}%`;
    confidencePercentage.textContent = `${data.confidence}%`;
    confidenceFill.className = 'progress-fill';
    
    verdictBadge.textContent = data.verdict;
    verdictBadge.className = 'badge';

    // Set Theme based on prediction
    if (data.prediction === 'Likely Fake') {
        predictionText.classList.add('prediction-fake');
        confidenceFill.classList.add('fill-red');
        verdictBadge.classList.add('badge-risk');
    } else if (data.prediction === 'Likely Real') {
        predictionText.classList.add('prediction-real');
        confidenceFill.classList.add('fill-green');
        verdictBadge.classList.add('badge-safe');
    } else {
        predictionText.classList.add('prediction-uncertain');
        confidenceFill.classList.add('fill-yellow');
        verdictBadge.classList.add('badge-warn');
    }

    explanationText.textContent = data.explanation;
    
    // Explainable AI Words
    if (data.suspicious_words && data.suspicious_words.length > 0) {
        suspiciousWordsContainer.classList.remove('hidden');
        suspiciousWordsList.innerHTML = data.suspicious_words.map(w => `<span class="suspicious-word">${w}</span>`).join('');
    } else {
        suspiciousWordsContainer.classList.add('hidden');
    }

    // Fact Checks
    if (data.facts && data.facts.length > 0) {
        factChecksDiv.classList.remove('hidden');
        factList.innerHTML = data.facts.map(fact => `
            <li class="fact-item">
                <h5>"${fact.claim}"</h5>
                <div class="fact-meta">
                    <span>By: ${fact.publisher}</span>
                    <span class="fact-rating">Rating: ${fact.rating}</span>
                </div>
            </li>
        `).join('');
    } else {
        factChecksDiv.classList.add('hidden');
    }
}

// Generate PDF
if (exportBtn) {
    exportBtn.addEventListener('click', () => {
        const element = document.getElementById('result-box');
        if (element.classList.contains('hidden')) {
            alert("Please analyze a news article first before exporting!");
            return;
        }
        
        // Add a temporary title for the PDF
        const titleEl = document.createElement('h2');
        titleEl.textContent = "TruthGuard AI Official Analysis Report";
        titleEl.style.marginBottom = "20px";
        titleEl.style.color = "#000"; // pdf background might be white
        element.prepend(titleEl);
        
        const opt = {
            margin:       0.5,
            filename:     'TruthGuard_Report.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true, backgroundColor: '#0b0f19' },
            jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
        };
        
        html2pdf().set(opt).from(element).save().then(() => {
            element.removeChild(titleEl); // cleanup
        });
    });
}

// Send Report
if (reportBtn) {
    reportBtn.addEventListener('click', async () => {
        if(!currentCheckId) return;
        
        reportBtn.disabled = true;
        reportBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Submitting...';
        
        try {
            const res = await fetch(`${API_BASE}/report`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: currentCheckId, feedback: "User flagged this as incorrect." })
            });
            const data = await res.json();
            if(res.ok) {
                reportBtn.innerHTML = '<i class="fa-solid fa-check"></i> Reported Thanks!';
                reportBtn.style.color = 'var(--real-color)';
            }
        } catch(err) {
            alert('Failed to submit report');
            reportBtn.disabled = false;
            reportBtn.innerHTML = '<i class="fa-solid fa-flag"></i> Report Incorrect Result';
        }
    });
}

// Check Authenticity from Live News
window.checkNews = function(newsText) {
    currentType = 'text';
    textTab.click();
    textInput.value = newsText;
    analyzeBtn.click();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

async function fetchNews() {
    try {
        const res = await fetch(`${API_BASE}/news`);
        const data = await res.json();
        newsList.innerHTML = data.articles.map(article => `
            <li>
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:1rem;">
                    <div>
                        <strong style="display:block; margin-bottom:0.25rem;">${article.title}</strong>
                        <small style="color:var(--text-muted)">Source: ${article.source.name}</small>
                    </div>
                    <button class="btn btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;" onclick="checkNews('${article.title.replace(/'/g, "\\'")}')">Check</button>
                </div>
            </li>
        `).join('');
    } catch(err) {
        newsList.innerHTML = '<li>Failed to load news.</li>';
    }
}

async function fetchHistory() {
    try {
        const res = await fetch(`${API_BASE}/history`);
        const data = await res.json();
        
        if (data.length === 0) {
            historyList.innerHTML = '<li>No history found.</li>';
            return;
        }

        historyList.innerHTML = data.map(item => {
            let color = item.prediction === 'Likely Fake' ? 'var(--fake-color)' : 
                       (item.prediction === 'Likely Real' ? 'var(--real-color)' : 'var(--uncertain-color)');
            return `
            <li>
                <div style="margin-bottom: 0.5rem; font-size: 0.95rem;">"${item.input}"</div>
                <div style="display:flex; justify-content:space-between; font-size:0.85rem; color:var(--text-muted);">
                    <span style="color: ${color}; font-weight: 600;">${item.prediction} (${item.confidence}%)</span>
                    <span>${new Date(item.time).toLocaleDateString()}</span>
                </div>
            </li>
        `}).join('');
    } catch(err) {
        historyList.innerHTML = '<li>Failed to load history.</li>';
    }
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    fetchNews();
    fetchHistory();
});
