import sqlite3
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'database.db')

def init_db():
    print(f"Initializing database at {DB_PATH}")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    # Create news_checks table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS news_checks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            input_text TEXT,
            input_url TEXT,
            prediction TEXT,
            confidence REAL,
            verdict TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')

    # Create fact_matches table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS fact_matches (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            news_check_id INTEGER,
            claim TEXT,
            publisher TEXT,
            rating TEXT,
            source_url TEXT,
            review_date TEXT,
            FOREIGN KEY (news_check_id) REFERENCES news_checks(id)
        )
    ''')

    # Create reports table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            news_check_id INTEGER,
            user_feedback TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (news_check_id) REFERENCES news_checks(id)
        )
    ''')

    conn.commit()
    conn.close()
    print("Database initialization complete.")

if __name__ == '__main__':
    init_db()
