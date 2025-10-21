# EqualVoice - Gender Equality Platform

A comprehensive web platform supporting **SDG 5: Gender Equality** through anonymous incident reporting, corporate transparency, women entrepreneurship, and inclusive job opportunities.

## 🎯 Purpose

EqualVoice addresses gender inequality by providing:
- **Safe anonymous reporting** of gender-based violence
- **Corporate analytics** for tracking gender balance metrics  
- **Entrepreneurship platform** connecting women with funding opportunities
- **Gender-neutral job board** promoting inclusive hiring

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- MySQL 5.7+
- Modern web browser

### Installation

1. **Clone and setup database:**
  ```bash
  mysql -u root -p < database.sql
  ```

2. **Install python dependencies**
  ```bash
  pip install flask flask-cor mysql-connector-python
  ```

3. **Configure database (in app.py)**
  ```python
  'user': 'root',
  'password': 'your_password',
  ```
4. **Run the application**
  ```bash
  python app.py
  ```
5. **Access the platform**
  ```bash
  python app.py
  ```

## 📁 Project Structure

```bash
equalvoice/
├── app.py                 # Flask backend API
├── database.sql           # MySQL database schema & sample data
├── index.html             # Main frontend interface
├── styles.css             # Complete styling system
├── script.js              # Frontend functionality
├── .env                   # Environment variables template
├── .gitignore            # Git ignore rules
└── README.md
```

## 🔧 Features

### Core Modules

1. Dashboard - Real-time statistics and platform overview
2. Anonymous Reporting - Secure incident reporting with full anonymity
3. Company Analytics - Gender metrics tracking and visualization
4. Women Entrepreneurs - Business profiles and funding opportunities
5. Job Opportunities - Gender-neutral career platform

### Technical Highlights

1. Responsive Design - Mobile-first approach
2. RESTful API - Clean backend architecture
3. Real-time Updates - Live data synchronization
4. Form Validation - Client and server-side validation
5. Security - Input sanitization and SQL injection prevention

## 🛠️ Technology Stack
1. Backend: Python, Flask, MySQL
2. Frontend: HTML5, CSS3, JavaScript (ES6+)
3. Database: MySQL with advanced constraints and indexing
4. Styling: CSS Grid, Flexbox, CSS Custom Properties
5. API: RESTful JSON API with CORS support