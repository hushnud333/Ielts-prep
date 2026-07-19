-- PostgreSQL Database Schema for Community Q&A Hub
-- This schema defines tables for users, Q&A posts, comments/replies, and upvotes tracking.

-- Enable UUID extension for high-performance unique identifiers
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE
-- Stores profile metadata of preparation students and coaches
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for fast user retrieval by email
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 2. Q&A POSTS TABLE
-- Category enum representation: 'Speaking', 'Writing', 'Reading', 'Listening', 'General', 'Uzbekistan Study Groups'
CREATE TABLE IF NOT EXISTS qa_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100) NOT NULL CHECK (category IN ('Speaking', 'Writing', 'Reading', 'Listening', 'General', 'Uzbekistan Study Groups')),
    upvotes INT DEFAULT 0 CHECK (upvotes >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for searching and filtering posts by category and creation time
CREATE INDEX IF NOT EXISTS idx_qa_posts_category_created ON qa_posts(category, created_at DESC);
-- Full-text index for titles and contents searches
CREATE INDEX IF NOT EXISTS idx_qa_posts_title_content ON qa_posts USING gin(to_tsvector('english', title || ' ' || content));

-- 3. Q&A COMMENTS / REPLIES TABLE
-- Stores answers, replies, and community feedback under posts
CREATE TABLE IF NOT EXISTS qa_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES qa_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    upvotes INT DEFAULT 0 CHECK (upvotes >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for retrieving comments belonging to a specific post chronologically
CREATE INDEX IF NOT EXISTS idx_qa_comments_post_id ON qa_comments(post_id, created_at ASC);

-- 4. POST VOTES TABLE
-- Composite primary key guarantees a user can upvote a specific post exactly once
CREATE TABLE IF NOT EXISTS post_votes (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_id UUID NOT NULL REFERENCES qa_posts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, post_id)
);
