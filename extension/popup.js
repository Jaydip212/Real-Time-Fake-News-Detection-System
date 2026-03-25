document.addEventListener('DOMContentLoaded', () => {
    const loader = document.getElementById('loader');
    const content = document.getElementById('content');
    const textPreview = document.getElementById('text-preview');
    const predictionEl = document.getElementById('prediction');
    const verdictRisk = document.getElementById('verdict-risk');
    const confidenceVal = document.getElementById('confidence-val');
    const confidenceFill = document.getElementById('confidence-fill');
    const explanation = document.getElementById('explanation');
    
    document.getElementById('close-btn').addEventListener('click', () => window.close());

    // Retrieve text from storage
    chrome.storage.local.get(['truthGuardText'], async (result) => {
        const text = result.truthGuardText;
        if (!text) {
            loader.textContent = "No text selected. Select a news snippet and right click > Check with TruthGuard AI.";
            return;
        }

        textPreview.textContent = `"${text.substring(0, 100)}${text.length > 100 ? '...' : ''}"`;
        
        try {
            const response = await fetch('http://127.0.0.1:5000/api/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type: 'text', content: text })
            });
            
            if(!response.ok) throw new Error("Server error");
            const data = await response.json();
            
            loader.classList.add('hidden');
            content.classList.remove('hidden');
            
            predictionEl.textContent = data.prediction;
            confidenceVal.textContent = `${data.confidence}%`;
            confidenceFill.style.width = `${data.confidence}%`;
            verdictRisk.textContent = data.verdict;
            explanation.textContent = data.explanation;
            
            if (data.prediction === 'Likely Fake') {
                predictionEl.className = 'prediction pred-fake';
                confidenceFill.className = 'progress-fill fill-red';
                verdictRisk.style.color = '#ef4444';
            } else if (data.prediction === 'Likely Real') {
                predictionEl.className = 'prediction pred-real';
                confidenceFill.className = 'progress-fill fill-green';
                verdictRisk.style.color = '#10b981';
            } else {
                predictionEl.className = 'prediction pred-warn';
                confidenceFill.className = 'progress-fill fill-yellow';
                verdictRisk.style.color = '#f59e0b';
            }
            
            // Clear storage
            chrome.storage.local.remove('truthGuardText');
            
        } catch (err) {
            loader.textContent = "Error testing text. Make sure the TruthGuard backend server is running.";
        }
    });
});
