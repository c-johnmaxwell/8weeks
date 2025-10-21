DROP DATABASE IF EXISTS gender_equality_platform;
CREATE DATABASE gender_equality_platform 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE gender_equality_platform;

-- Table for anonymous gender-based violence reports
CREATE TABLE IF NOT EXISTS violence_reports (
    id INT AUTO_INCREMENT PRIMARY KEY,
    incident_type VARCHAR(100) NOT NULL,
    location VARCHAR(100),
    description TEXT NOT NULL,
    date_occurred DATE,
    anonymous_id VARCHAR(50) NOT NULL,
    status ENUM('pending', 'investigating', 'resolved') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for better performance
    INDEX idx_incident_type (incident_type),
    INDEX idx_location (location),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at),
    INDEX idx_anonymous_id (anonymous_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table for company gender analytics
CREATE TABLE IF NOT EXISTS company_analytics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    total_employees INT NOT NULL CHECK (total_employees >= 0),
    female_employees INT NOT NULL CHECK (female_employees >= 0),
    male_employees INT NOT NULL CHECK (male_employees >= 0),
    non_binary_employees INT DEFAULT 0 CHECK (non_binary_employees >= 0),
    female_leadership_percentage DECIMAL(5,2) CHECK (female_leadership_percentage >= 0 AND female_leadership_percentage <= 100),
    pay_gap_percentage DECIMAL(5,2) CHECK (pay_gap_percentage >= 0 AND pay_gap_percentage <= 100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Ensure data consistency
    CHECK (female_employees + male_employees + non_binary_employees <= total_employees),
    
    -- Indexes for better performance
    INDEX idx_company_name (company_name),
    INDEX idx_year (year),
    INDEX idx_female_leadership (female_leadership_percentage),
    UNIQUE INDEX idx_company_year (company_name, year)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table for women entrepreneurs
CREATE TABLE IF NOT EXISTS women_entrepreneurs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    business_name VARCHAR(100) NOT NULL,
    business_type VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    funding_needed DECIMAL(12,2) NOT NULL CHECK (funding_needed >= 0),
    contact_email VARCHAR(100) NOT NULL,
    website_url VARCHAR(200),
    phone_number VARCHAR(20),
    business_stage ENUM('idea', 'startup', 'growing', 'established') DEFAULT 'startup',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for better performance
    INDEX idx_business_name (business_name),
    INDEX idx_business_type (business_type),
    INDEX idx_funding_needed (funding_needed),
    INDEX idx_business_stage (business_stage),
    INDEX idx_created_at (created_at),
    INDEX idx_contact_email (contact_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table for gender-neutral job opportunities
CREATE TABLE IF NOT EXISTS job_opportunities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(100) NOT NULL,
    job_title VARCHAR(100) NOT NULL,
    job_description TEXT NOT NULL,
    location VARCHAR(100) NOT NULL,
    salary_range VARCHAR(50) NOT NULL,
    is_remote BOOLEAN DEFAULT FALSE,
    employment_type ENUM('full-time', 'part-time', 'contract', 'internship') DEFAULT 'full-time',
    experience_level ENUM('entry', 'mid', 'senior', 'executive') DEFAULT 'mid',
    application_link VARCHAR(200) NOT NULL,
    contact_email VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Indexes for better performance
    INDEX idx_company_name (company_name),
    INDEX idx_job_title (job_title),
    INDEX idx_location (location),
    INDEX idx_is_remote (is_remote),
    INDEX idx_employment_type (employment_type),
    INDEX idx_experience_level (experience_level),
    INDEX idx_is_active (is_active),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table for platform statistics (optional - for caching)
CREATE TABLE IF NOT EXISTS platform_statistics (
    id INT AUTO_INCREMENT PRIMARY KEY,
    total_reports INT DEFAULT 0,
    total_entrepreneurs INT DEFAULT 0,
    total_jobs INT DEFAULT 0,
    average_pay_gap DECIMAL(5,2) DEFAULT 0,
    total_funding DECIMAL(14,2) DEFAULT 0,
    calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_calculated_at (calculated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample data for demonstration
INSERT INTO violence_reports (incident_type, location, description, anonymous_id) VALUES
('Workplace Harassment', 'Office Building A', 'Inappropriate comments and unwanted advances during team meetings. The behavior has been ongoing for several weeks.', 'anon_001'),
('Online Harassment', 'Social Media Platform', 'Received threatening and derogatory messages through social media platforms. The harassment started after participating in online discussions about gender equality.', 'anon_002'),
('Discrimination', 'Company HQ', 'Was passed over for promotion despite having better qualifications and performance metrics than male colleagues. The position was given to a less qualified male candidate.', 'anon_003'),
('Domestic Violence', 'Residential Area', 'Neighbor intervention required due to loud arguments and physical altercations. The victim showed visible signs of distress and injury.', 'anon_004');

INSERT INTO company_analytics (company_name, year, total_employees, female_employees, male_employees, female_leadership_percentage, pay_gap_percentage) VALUES
('TechForward Inc', 2024, 850, 410, 440, 42.5, 8.2),
('Global Finance Partners', 2024, 1200, 580, 620, 35.8, 12.7),
('Innovate Solutions Ltd', 2024, 450, 230, 220, 48.9, 5.1),
('Green Energy Corp', 2024, 320, 165, 155, 52.3, 3.8),
('Healthcare United', 2024, 780, 480, 300, 45.6, 9.2);

INSERT INTO women_entrepreneurs (name, business_name, business_type, description, funding_needed, contact_email, business_stage) VALUES
('Dr. Maya Rodriguez', 'EduTech Innovations', 'Educational Technology', 'Developing AI-powered learning platforms to bridge the STEM gender gap in underserved communities. Our adaptive learning system personalizes education for girls and young women interested in technology careers. We have already reached 5,000 students across 3 countries.', 75000.00, 'maya@edutech-innovations.com', 'growing'),
('Sarah Chen', 'Sustainable Style Co.', 'Eco-Friendly Fashion', 'Creating sustainable, ethically-produced clothing while providing employment opportunities for women artisans. We use organic materials and traditional crafting techniques to create modern, eco-conscious fashion. Our products are sold in 15 boutiques nationwide.', 45000.00, 'sarah@sustainablestyle.co', 'established'),
('Aisha Johnson', 'HealthBridge Mobile', 'Healthcare Technology', 'Mobile health clinics providing accessible healthcare services to rural communities, with focus on women''s health. Our telemedicine platform connects patients with specialists and provides health education resources. We currently serve 25 rural communities.', 120000.00, 'aisha@healthbridgemobile.com', 'startup'),
('Elena Martinez', 'CleanWater Solutions', 'Environmental Technology', 'Developing affordable water purification systems for communities with limited access to clean water. Our solar-powered filtration units provide safe drinking water while creating local maintenance jobs for women. Each unit serves up to 500 people daily.', 85000.00, 'elena@cleanwatersolutions.org', 'growing'),
('Priya Sharma', 'AgriWomen Connect', 'Agricultural Technology', 'Digital platform connecting women farmers with markets, resources, and training. We provide access to modern farming techniques, fair trade certification, and direct-to-consumer sales channels. Currently supporting 300 women farmers.', 60000.00, 'priya@agriwomenconnect.com', 'startup');

INSERT INTO job_opportunities (company_name, job_title, job_description, location, salary_range, is_remote, employment_type, experience_level, application_link) VALUES
('Inclusive Tech Solutions', 'Frontend Developer', 'Join our diverse team building accessible web applications. We prioritize inclusive hiring practices and offer flexible work arrangements. Looking for developers with React/Vue.js experience who are passionate about creating user-friendly interfaces. Benefits include professional development budget and comprehensive healthcare.', 'Remote', '$85,000-$110,000', TRUE, 'full-time', 'mid', 'https://inclusivetech.com/careers/frontend'),
('WomenLead Finance', 'Senior Financial Analyst', 'Seeking talented analysts with commitment to gender equity in financial services. Lead ESG investment initiatives and help shape our diversity-focused investment strategy. The ideal candidate has 3-5 years experience in financial analysis and a passion for social impact investing.', 'New York, NY', '$95,000-$130,000', FALSE, 'full-time', 'senior', 'https://womenleadfinance.com/jobs'),
('EqualOps Inc', 'HR Diversity Manager', 'Lead our diversity and inclusion initiatives. Develop and implement strategies to promote equity across hiring, promotion, and retention. Track metrics and report directly to executive leadership. Requires experience in HR and a proven track record in D&I programs.', 'Chicago, IL', '$105,000-$140,000', TRUE, 'full-time', 'senior', 'https://equalops.com/careers/diversity-manager'),
('GreenFuture Energy', 'Sustainability Project Manager', 'Manage renewable energy projects with focus on community impact and gender-balanced teams. Work on solar and wind projects while ensuring equitable hiring practices and community engagement. Project management certification preferred.', 'Denver, CO', '$90,000-$120,000', FALSE, 'full-time', 'mid', 'https://greenfuture.energy/jobs'),
('TechForGood Foundation', 'Full Stack Engineer', 'Build technology solutions for non-profits focused on gender equality. Work with React, Node.js, and Python to create platforms that empower women in tech. Remote-first company with global team. Open source contributions are a plus.', 'Remote', '$80,000-$115,000', TRUE, 'full-time', 'mid', 'https://techforgood.org/careers'),
('Community Health Alliance', 'Healthcare Outreach Coordinator', 'Coordinate health education programs focused on women''s health in underserved communities. Bilingual candidates (Spanish/English) preferred. This role involves community engagement, program development, and partnership building with local organizations.', 'Los Angeles, CA', '$55,000-$75,000', FALSE, 'full-time', 'entry', 'https://communityhealth.org/careers');

-- Create a dedicated user for the application (optional but recommended for production)
-- CREATE USER 'equalvoice_user'@'localhost' IDENTIFIED BY 'secure_password_123';
-- GRANT SELECT, INSERT, UPDATE ON gender_equality_platform.* TO 'equalvoice_user'@'localhost';
-- FLUSH PRIVILEGES;

-- Create views for common queries
CREATE OR REPLACE VIEW recent_activity AS
SELECT 
    'violence_report' as activity_type,
    incident_type as title,
    location,
    created_at
FROM violence_reports
UNION ALL
SELECT 
    'job_posted' as activity_type,
    job_title as title,
    location,
    created_at
FROM job_opportunities
UNION ALL
SELECT 
    'entrepreneur_registered' as activity_type,
    business_name as title,
    business_type as location,
    created_at
FROM women_entrepreneurs
ORDER BY created_at DESC
LIMIT 15;

-- View for company diversity scores
CREATE OR REPLACE VIEW company_diversity_scores AS
SELECT 
    company_name,
    year,
    female_employees,
    male_employees,
    total_employees,
    ROUND((female_employees / total_employees) * 100, 2) as female_percentage,
    female_leadership_percentage,
    pay_gap_percentage,
    ROUND(
        ((female_employees / total_employees) * 100 + 
         female_leadership_percentage + 
         (100 - pay_gap_percentage)) / 3, 2
    ) as diversity_score
FROM company_analytics
ORDER BY diversity_score DESC;

-- Stored procedure for updating statistics (optional)
DELIMITER //
CREATE PROCEDURE UpdatePlatformStatistics()
BEGIN
    DECLARE total_r INT;
    DECLARE total_e INT;
    DECLARE total_j INT;
    DECLARE avg_pg DECIMAL(5,2);
    DECLARE total_f DECIMAL(14,2);
    
    SELECT COUNT(*) INTO total_r FROM violence_reports;
    SELECT COUNT(*) INTO total_e FROM women_entrepreneurs;
    SELECT COUNT(*) INTO total_j FROM job_opportunities;
    SELECT AVG(pay_gap_percentage) INTO avg_pg FROM company_analytics;
    SELECT SUM(funding_needed) INTO total_f FROM women_entrepreneurs;
    
    INSERT INTO platform_statistics (total_reports, total_entrepreneurs, total_jobs, average_pay_gap, total_funding)
    VALUES (total_r, total_e, total_j, COALESCE(avg_pg, 0), COALESCE(total_f, 0));
END//
DELIMITER ;

-- Create triggers for automatic updates
DELIMITER //
CREATE TRIGGER after_violence_report_insert
    AFTER INSERT ON violence_reports
    FOR EACH ROW
    BEGIN
        CALL UpdatePlatformStatistics();
    END//
DELIMITER ;

DELIMITER //
CREATE TRIGGER after_entrepreneur_insert
    AFTER INSERT ON women_entrepreneurs
    FOR EACH ROW
    BEGIN
        CALL UpdatePlatformStatistics();
    END//
DELIMITER ;

DELIMITER //
CREATE TRIGGER after_job_insert
    AFTER INSERT ON job_opportunities
    FOR EACH ROW
    BEGIN
        CALL UpdatePlatformStatistics();
    END//
DELIMITER ;

-- Initial statistics calculation
CALL UpdatePlatformStatistics();

-- Display success message and summary
SELECT 'Database setup completed successfully!' as message;
SELECT 
    (SELECT COUNT(*) FROM violence_reports) as total_reports,
    (SELECT COUNT(*) FROM women_entrepreneurs) as total_entrepreneurs,
    (SELECT COUNT(*) FROM job_opportunities) as total_jobs,
    (SELECT COUNT(*) FROM company_analytics) as total_companies,
    (SELECT SUM(funding_needed) FROM women_entrepreneurs) as total_funding_needed;