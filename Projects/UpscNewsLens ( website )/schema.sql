-- UpscLensNews PostgreSQL Database Schema
-- Complete initialization script for production setup

-- Create ENUM types for exam categories
CREATE TYPE exam_category AS ENUM ('UPSC', 'SSC', 'Defence', 'Others');
CREATE TYPE content_type AS ENUM ('analytical', 'factual', 'model_answer', 'gk_snippet');

-- Users table: core user authentication and profile
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Onboarding responses: capture user exam preferences and learning profile
CREATE TABLE onboarding_responses (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_type exam_category NOT NULL,
  target_completion_date DATE,
  preferred_languages VARCHAR(100)[],
  study_duration_weekly_hours INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id)
);

-- Articles: main content repository with exam-specific metadata
CREATE TABLE articles (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  slug VARCHAR(500) UNIQUE NOT NULL,
  exam_type exam_category NOT NULL,
  category VARCHAR(100) NOT NULL,
  summary TEXT,
  full_content TEXT NOT NULL,
  analytical_depth VARCHAR(50),
  source_url VARCHAR(500),
  author VARCHAR(255),
  published_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_published BOOLEAN DEFAULT true
);

-- Exam syllabus mappings: link articles to UPSC GS syllabus structure
CREATE TABLE exam_mappings (
  id SERIAL PRIMARY KEY,
  article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
  gs_paper INTEGER,
  syllabus_topic VARCHAR(500),
  syllabus_subtopic VARCHAR(500),
  relevance_score DECIMAL(3,2),
  mains_model_answer_150_words TEXT,
  mains_model_answer_250_words TEXT,
  prelims_key_facts VARCHAR(500)[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Mock tests: track user assessment attempts and performance
CREATE TABLE mock_tests (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exam_type exam_category NOT NULL,
  test_title VARCHAR(500) NOT NULL,
  total_questions INTEGER,
  correct_answers INTEGER,
  attempted INTEGER,
  score_percentage DECIMAL(5,2),
  time_spent_minutes INTEGER,
  test_data JSONB,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for optimized query performance
CREATE INDEX idx_onboarding_user_id ON onboarding_responses(user_id);
CREATE INDEX idx_articles_exam_type ON articles(exam_type);
CREATE INDEX idx_articles_category ON articles(category);
CREATE INDEX idx_articles_published ON articles(is_published);
CREATE INDEX idx_exam_mappings_article_id ON exam_mappings(article_id);
CREATE INDEX idx_exam_mappings_gs_paper ON exam_mappings(gs_paper);
CREATE INDEX idx_mock_tests_user_id ON mock_tests(user_id);
CREATE INDEX idx_mock_tests_exam_type ON mock_tests(exam_type);

-- Sample data for initial seeding
INSERT INTO articles (title, slug, exam_type, category, summary, full_content, analytical_depth, author, published_date, is_published)
VALUES
  (
    'Constitutional Framework and Governance',
    'constitutional-framework-governance',
    'UPSC',
    'Polity',
    'Deep dive into India\'s constitutional structure, separation of powers, and contemporary governance challenges.',
    'The Indian Constitution establishes a sovereign democratic republic with a parliamentary system of government. The President serves as the ceremonial head of state, while executive powers are vested in the Council of Ministers led by the Prime Minister. This structure ensures separation of powers across legislative, executive, and judicial branches. Recent amendments and judicial precedents have continuously evolved constitutional interpretation to address modern governance challenges including federalism, minority rights, and environmental protection. The Constitution''s adaptive framework has proven resilient across 75+ years of democratic governance.',
    'high',
    'Constitutional Law Expert',
    '2026-06-15',
    true
  ),
  (
    'Biodiversity and Environmental Protection',
    'biodiversity-environmental-protection',
    'UPSC',
    'Environment',
    'Comprehensive analysis of India\'s biodiversity hotspots, conservation strategies, and international environmental agreements.',
    'India ranks among the world''s 17 megadiverse nations, hosting approximately 8% of global species. The Western Ghats and Northeast India represent critical biodiversity hotspots. National initiatives like Project Tiger and Project Elephant have demonstrated conservation successes, though challenges persist from habitat fragmentation and human-wildlife conflict. India''s commitment to international frameworks (Paris Agreement, CBD) reflects integration of environmental concerns into economic development planning. Circular economy models and ecosystem service valuation are reshaping environmental policy.',
    'high',
    'Environmental Scientist',
    '2026-06-14',
    true
  ),
  (
    'India-US Relations and Strategic Partnership',
    'india-us-relations-strategic-partnership',
    'UPSC',
    'International Relations',
    'Analysis of India-US bilateral relations, strategic agreements, and regional security cooperation.',
    'India-US relations have evolved from Cold War neutrality to strategic partnership. The Quad framework (India, US, Japan, Australia) represents shared democratic values and Indo-Pacific security interests. The SIPRI report indicates significant defense procurement from the US, strengthening security ties. Climate cooperation through joint renewable energy initiatives and technological collaboration in critical sectors reflects deepening engagement. Challenges include managing trade deficits, technology access restrictions, and differing approaches to multilateralism, yet both nations recognize mutual strategic importance.',
    'high',
    'International Relations Analyst',
    '2026-06-13',
    true
  ),
  (
    'Indian History: The Revolt of 1857',
    'indian-history-revolt-1857',
    'SSC',
    'History',
    'Key facts and timeline of the Indian Rebellion against British rule.',
    'The Revolt of 1857, also known as the Sepoy Mutiny or Indian Rebellion, was a major uprising against British East India Company rule. Started on May 10, 1857, in Meerut, it spread across North and Central India. Led by figures like Rani Lakshmibai, Bahadur Shah II, and Nana Sahib, the rebellion challenged colonial authority. Though suppressed by September 1858, it marked a turning point in Indian independence struggle and led to direct British Crown rule replacing Company governance.',
    'medium',
    'History Educator',
    '2026-06-12',
    true
  );

INSERT INTO exam_mappings (article_id, gs_paper, syllabus_topic, syllabus_subtopic, relevance_score, mains_model_answer_150_words, mains_model_answer_250_words, prelims_key_facts)
VALUES
  (
    1,
    2,
    'Governance, Constitution, Polity',
    'Indian Constitution: salient features and historical underpinnings',
    0.95,
    'India''s Constitution, adopted on January 26, 1950, represents the world''s longest written constitution with 470 articles and 12 schedules. It establishes a sovereign democratic republic with a three-tier federal structure (Union, State, Local). The Preamble articulates foundational values: justice, liberty, equality, and fraternity. The Constitution creates separation of powers through distinct legislative, executive, and judicial branches, ensuring checks and balances. Fundamental Rights (Part III) guarantee individual liberties, while Directive Principles (Part IV) guide state policy. This adaptive framework has accommodated 105+ amendments, reflecting democratic evolution while preserving core constitutional principles essential for governance.',
    'India''s Constitution, adopted on January 26, 1950, is the world''s longest written constitution containing 470 articles and 12 schedules that have grown through 105+ amendments. It establishes a sovereign democratic republic structured as a union of states with a three-tier federal system: Union, State, and Local authorities. The Preamble articulates foundational values including justice (social, economic, political), liberty (of thought, expression, belief, faith, worship), equality (of status, opportunity), and fraternity ensuring dignity and national unity. The Constitution creates a sophisticated separation of powers through distinct legislative bodies (Parliament), executive authority (President, Council of Ministers, Prime Minister), and an independent judiciary. Fundamental Rights (Part III) guarantee individual liberties including equality before law, freedom of expression, right to life and liberty, and protection against exploitation. Directive Principles of State Policy (Part IV) provide socioeconomic guidance prioritizing welfare, education, healthcare, and environmental protection. This adaptive constitutional framework has proven resilient across 75+ years of democratic governance while accommodating contemporary challenges including federalism tensions, minority rights protection, and environmental justice.',
    ARRAY['Sovereign Democratic Republic', 'January 26, 1950', 'Dr. B.R. Ambedkar (Chief Architect)', 'Preamble: Justice, Liberty, Equality, Fraternity', 'Federal Structure: Union + States + UTs', 'Separation of Powers: Legislative, Executive, Judicial', '105+ Amendments to date']
  ),
  (
    2,
    3,
    'Technology, Economic Development, Bio-diversity, Environment',
    'Biodiversity conservation: national policies and international agreements',
    0.92,
    'India ranks among 17 megadiverse nations hosting 8% of global species. Western Ghats and Northeast India are biodiversity hotspots. National conservation initiatives like Project Tiger (50+ tiger reserves) and Project Elephant address species protection. India''s commitment to CBD and Paris Agreement integrates environmental concerns into development. Challenges include habitat fragmentation, human-wildlife conflict, and poaching. Ecosystem service valuation increasingly influences policy decisions. Integration of traditional ecological knowledge with modern conservation science strengthens biodiversity protection strategies.',
    'India ranks among the world''s 17 megadiverse nations, hosting approximately 8% of global fauna and flora species within its diverse ecosystems. The Western Ghats and Northeast India represent critical biodiversity hotspots with exceptional endemism rates. National conservation programs including Project Tiger (established 1973 with 50+ tiger reserves across 110,000 sq km) and Project Elephant demonstrate significant species protection achievements. India''s participation in international frameworks—Convention on Biological Diversity (CBD), Ramsar Convention, CITES, and Paris Agreement—reflects integration of biodiversity conservation into climate action and sustainable development planning. Challenges remain formidable: habitat fragmentation from infrastructure development, escalating human-wildlife conflict resulting in livestock losses and human casualties, poaching for illegal wildlife trade, and invasive species threatening native biodiversity. Contemporary approaches incorporate ecosystem service valuation methodologies, recognizing biodiversity''s economic contributions to agriculture, water security, and carbon sequestration. Integration of traditional ecological knowledge from indigenous communities with modern conservation science strengthens adaptive management strategies. Circular economy models and payment for ecosystem services (PES) mechanisms increasingly shape environmental policy, though implementation capacity at state and local levels remains critical for achieving conservation targets.',
    ARRAY['Megadiverse nation (8% global species)', 'Western Ghats: highest endemism', 'Project Tiger: 50+ reserves', 'Project Elephant established 1973', 'Ramsar wetlands protection', 'CBD signatory (1992)', 'Human-wildlife conflict increasing']
  );
