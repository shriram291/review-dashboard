-- Review Dashboard Schema

CREATE TABLE IF NOT EXISTS reviews (
    id SERIAL PRIMARY KEY,
    external_id TEXT UNIQUE NOT NULL, -- source_url + hash(title + body + author + date)
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title TEXT,
    body TEXT NOT NULL,
    author TEXT NOT NULL,
    review_date TIMESTAMP WITH TIME ZONE NOT NULL,
    source_url TEXT NOT NULL,
    scraped_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reviews_review_date ON reviews(review_date DESC);
