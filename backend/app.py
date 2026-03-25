import os
import sqlite3
import pickle
from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
from bs4 import BeautifulSoup
import re

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(BASE_DIR, 'model.pkl')
VECTORIZER_PATH = os.path.join(BASE_DIR, 'vectorizer.pkl')
DB_PATH = os.path.join(BASE_DIR, '..', 'database', 'database.db')

# Suspicious keywords for Explainable AI highlighting
SUSPICIOUS_KEYWORDS = [
    'free', 'click', 'secret', 'lakh', 'crore', 'win', 'guaranteed', 'magic', 'miracle',
    'cure', 'conspiracy', 'shocking', 'unbelievable', 'urgent', 'alert', 'bitcoin', 'lottery'
]

# Load Model
try:
    with open(MODEL_PATH, 'rb') as f:
        model = pickle.load(f)
    with open(VECTORIZER_PATH, 'rb') as f:
        vectorizer = pickle.load(f)
except Exception as e:
    print(f"Warning: Model not found. Please run train_model.py first. Error: {e}")
    model, vectorizer = None, None

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def fetch_fact_check(query):
    mock_facts = [
        {"claim": "Drinking bleach cures all diseases", "publisher": "Medical Watch", "rating": "False", "url": "#"},
        {"claim": "Earth is flat", "publisher": "Science Check", "rating": "False", "url": "#"}
    ]
    for fact in mock_facts:
        word_matches = sum(1 for word in fact['claim'].lower().split() if word in query.lower())
        if word_matches > 2:
            return [fact]
    return []

def extract_text_from_url(url):
    try:
        response = requests.get(url, timeout=5)
        soup = BeautifulSoup(response.text, 'html.parser')
        paragraphs = soup.find_all('p')
        text = ' '.join([p.get_text() for p in paragraphs])
        return text[:5000]
    except Exception as e:
        return ""

def get_suspicious_words(text):
    words = []
    text_lower = text.lower()
    for kw in SUSPICIOUS_KEYWORDS:
        if re.search(rf'\b{kw}\b', text_lower):
            words.append(kw)
    return words

@app.route('/api/analyze', methods=['POST'])
def analyze():
    data = request.json
    content_type = data.get('type')
    content = data.get('content')
    
    if not content:
        return jsonify({'error': 'Content is required'}), 400
        
    input_text = content
    input_url = ""
    
    if content_type == 'url':
        input_url = "http" + content if not content.startswith("http") else content
        input_text = extract_text_from_url(input_url)
        if not input_text:
            return jsonify({'error': 'Failed to extract text from URL'}), 400

    if not model or not vectorizer:
        return jsonify({'error': 'ML model not initialized on server.'}), 500
        
    # Analyze with ML Model
    vec_text = vectorizer.transform([input_text])
    prediction_val = model.predict(vec_text)[0]
    probabilities = model.predict_proba(vec_text)[0]
    
    is_real = prediction_val == 1
    confidence = float(probabilities[prediction_val]) * 100
    
    prediction = "Likely Real" if is_real else "Likely Fake"
    
    if confidence < 65:
        prediction = "Uncertain"
        verdict = "Medium Risk"
    else:
        verdict = "Low Risk" if is_real else "High Risk"
        
    facts = fetch_fact_check(input_text)
    
    if facts and any(f.get('rating', '').lower() == 'false' for f in facts):
        prediction = "Likely Fake"
        verdict = "High Risk"
        confidence = max(confidence, 90.0)
        
    explanation = "Similar claims marked false by verified sources." if facts else "Prediction based on text characteristics via AI."

    # Explainable AI Feature
    suspicious_words = get_suspicious_words(input_text) if prediction != "Likely Real" else []

    # Save to Database
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO news_checks (input_text, input_url, prediction, confidence, verdict)
        VALUES (?, ?, ?, ?, ?)
    ''', (input_text[:500], input_url, prediction, round(confidence, 2), verdict))
    
    check_id = cursor.lastrowid
    
    for fact in facts:
        cursor.execute('''
            INSERT INTO fact_matches (news_check_id, claim, publisher, rating, source_url)
            VALUES (?, ?, ?, ?, ?)
        ''', (check_id, fact['claim'], fact['publisher'], fact['rating'], fact['url']))
        
    conn.commit()
    conn.close()

    return jsonify({
        'id': check_id,
        'prediction': prediction,
        'confidence': round(confidence, 2),
        'verdict': verdict,
        'explanation': explanation,
        'facts': facts,
        'suspicious_words': suspicious_words
    })

@app.route('/api/news', methods=['GET'])
def get_news():
    mock_news = [
        {"title": "Global Markets Rally Amid Positive Economic Data", "source": {"name": "Finance Daily"}},
        {"title": "New Tech Event Announced for Next Month", "source": {"name": "Tech Weekly"}},
        {"title": "Scientists Discover New Deep Sea Creature", "source": {"name": "Oceanic News"}},
        {"title": "City Council Approves New Public Park", "source": {"name": "Metro Dispatch"}},
        {"title": "Unidentified Object Spotted in Night Sky", "source": {"name": "Mystery Tracker"}}
    ]
    return jsonify({'articles': mock_news})

@app.route('/api/history', methods=['GET'])
def get_history():
    conn = get_db_connection()
    checks = conn.execute('SELECT * FROM news_checks ORDER BY created_at DESC LIMIT 50').fetchall()
    conn.close()
    
    history = []
    for row in checks:
        history.append({
            'id': row['id'],
            'input': row['input_url'] if row['input_url'] else row['input_text'][:100] + '...',
            'prediction': row['prediction'],
            'confidence': row['confidence'],
            'verdict': row['verdict'],
            'time': row['created_at']
        })
    return jsonify(history)

# ==== NEW ADVANCED FEATURES API ====

@app.route('/api/report', methods=['POST'])
def report_news():
    data = request.json
    check_id = data.get('id')
    feedback = data.get('feedback', 'User flagged this as incorrect.')
    
    if not check_id:
        return jsonify({'error': 'News Check ID is required'}), 400
        
    conn = get_db_connection()
    conn.execute('INSERT INTO reports (news_check_id, user_feedback) VALUES (?, ?)', (check_id, feedback))
    conn.commit()
    conn.close()
    
    return jsonify({'success': True, 'message': 'Report submitted successfully.'})

@app.route('/api/admin/stats', methods=['GET'])
def get_admin_stats():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Total checks
    total = cursor.execute('SELECT COUNT(*) FROM news_checks').fetchone()[0]
    
    # Fake / Real ratio
    fake_count = cursor.execute("SELECT COUNT(*) FROM news_checks WHERE prediction = 'Likely Fake'").fetchone()[0]
    real_count = cursor.execute("SELECT COUNT(*) FROM news_checks WHERE prediction = 'Likely Real'").fetchone()[0]
    uncertain_count = cursor.execute("SELECT COUNT(*) FROM news_checks WHERE prediction = 'Uncertain'").fetchone()[0]
    
    # Recent reports
    reports_raw = cursor.execute('''
        SELECT r.id, r.user_feedback, r.created_at, n.input_text, n.prediction 
        FROM reports r 
        JOIN news_checks n ON r.news_check_id = n.id 
        ORDER BY r.created_at DESC LIMIT 10
    ''').fetchall()
    
    reports = [{
        'id': row['id'],
        'feedback': row['user_feedback'],
        'time': row['created_at'],
        'input': row['input_text'][:50] + '...',
        'ai_prediction': row['prediction']
    } for row in reports_raw]
    
    # Traffic over the last few days (mocked lightly or extracted from DB if sufficient data)
    # We will just extract counts grouped by date
    daily_traffic_raw = cursor.execute('''
        SELECT date(created_at) as day, COUNT(*) as count 
        FROM news_checks 
        GROUP BY day 
        ORDER BY day DESC LIMIT 7
    ''').fetchall()
    
    daily_traffic = [{'date': row['day'], 'count': row['count']} for row in daily_traffic_raw]
    
    conn.close()
    
    return jsonify({
        'total_checks': total,
        'distribution': {
            'fake': fake_count,
            'real': real_count,
            'uncertain': uncertain_count
        },
        'daily_traffic': daily_traffic[::-1], # chronological order
        'recent_reports': reports
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
