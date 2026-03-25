import os
import pickle
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
import nltk
from nltk.corpus import stopwords
import re

# Download stopwords if not available
try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords')

def clean_text(text):
    text = re.sub(r'[^a-zA-Z\s]', '', str(text))
    text = text.lower()
    stop_words = set(stopwords.words('english'))
    return ' '.join([word for word in text.split() if word not in stop_words])

def main():
    print("Generating training data...")
    # Generate a dummy dataset containing fake and real news examples.
    # In a real environment, you would load this from a CSV using pd.read_csv('fake_news.csv')
    data = [
        {"text": "Free government scheme gives 1 lakh to everyone just click here", "label": 0}, # 0 = Fake
        {"text": "Aliens have officially landed in New York according to secret sources", "label": 0},
        {"text": "Drinking bleach cures all diseases instantly doctors hate this", "label": 0},
        {"text": "You can win a free iPhone by sharing this post 10 times", "label": 0},
        {"text": "Breaking: Local man finds fountain of youth in his backyard", "label": 0},
        {"text": "NASA confirms Earth is actually flat after all these years", "label": 0},
        {"text": "The government is introducing a new tax policy next year", "label": 1}, # 1 = Real
        {"text": "Apple releases new iPhone with improved battery life and camera", "label": 1},
        {"text": "Stock market hits record high amid economic recovery", "label": 1},
        {"text": "Local city council approves new budget for education", "label": 1},
        {"text": "Scientists discover new species of deep sea fish", "label": 1},
        {"text": "World Health Organization announces new guidelines for nutrition", "label": 1},
        {"text": "Election results announced: opposition party wins majority", "label": 1},
        {"text": "Major tech companies report Q3 earnings growth", "label": 1},
        {"text": "Local football team wins championship after 10 years", "label": 1},
        {"text": "Click this link to get 50 percent off all Amazon products today only", "label": 0},
        {"text": "New study shows coffee might be better for your heart than previously thought", "label": 1},
        {"text": "Celebrity caught in scandalous conspiracy says anonymous blog", "label": 0},
        {"text": "United Nations climate summit ends with landmark agreement", "label": 1},
        {"text": "This magic pill will help you lose 50 pounds in one week", "label": 0}
    ]
    
    # Expand dataset to have better vocab for the logistic regression model
    for i in range(5):
        data.extend(data) # Duplicate data to make it 'bigger' just to ensure no issues
    
    df = pd.DataFrame(data)
    df['clean_text'] = df['text'].apply(clean_text)

    # Train Model
    print("Vectorizing text...")
    vectorizer = TfidfVectorizer(max_features=5000)
    X = vectorizer.fit_transform(df['clean_text'])
    y = df['label']

    print("Training Logistic Regression Model...")
    model = LogisticRegression()
    model.fit(X, y)
    
    # Test model accuracy briefly
    acc = model.score(X, y)
    print(f"Model Training Accuracy: {acc * 100:.2f}%")

    base_dir = os.path.dirname(__file__)
    
    # Save the vectorizer and model
    vectorizer_path = os.path.join(base_dir, 'vectorizer.pkl')
    model_path = os.path.join(base_dir, 'model.pkl')
    
    with open(vectorizer_path, 'wb') as f:
        pickle.dump(vectorizer, f)
    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
        
    print(f"Saved Vectorizer to {vectorizer_path}")
    print(f"Saved Model to {model_path}")
    print("ML Setup Complete!")

if __name__ == "__main__":
    main()
