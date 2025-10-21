from dotenv import load_dotenv
load_dotenv()
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import mysql.connector
from datetime import datetime
import os
import logging

# Initialize Flask app
app = Flask(__name__, static_folder='.', template_folder='.')
CORS(app)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Database configuration - SIMPLIFIED for common MySQL setups
def get_db_config():
    """Get database configuration with common defaults"""
    return {
        'host': 'localhost',
        'user': 'root',
        'password': '7990', 
        'database': 'gender_equality_platform',
        'auth_plugin': 'mysql_native_password'  
    }

def get_db_connection():
    """Create and return database connection with multiple fallback options"""
    config = get_db_config()
    
    # Try multiple authentication methods
    auth_methods = [
        {'auth_plugin': 'mysql_native_password'},
        {'auth_plugin': 'caching_sha2_password'}, 
        {}  # Try without specifying auth plugin
    ]
    
    for auth_method in auth_methods:
        try:
            current_config = config.copy()
            current_config.update(auth_method)
            conn = mysql.connector.connect(**current_config)
            logger.info("Database connection established successfully")
            return conn
        except mysql.connector.Error as e:
            logger.warning(f"Connection attempt failed with {auth_method}: {e}")
            continue
    
    logger.error("All database connection attempts failed")
    return None

def close_db_connection(conn, cursor=None):
    """Safely close database connections"""
    try:
        if cursor:
            cursor.close()
        if conn and conn.is_connected():
            conn.close()
    except Exception as e:
        logger.error(f"Error closing database connection: {e}")

# Health check endpoint (works even without database)
@app.route('/api/health', methods=['GET'])
def health_check():
    """Check API health - works without database"""
    try:
        conn = get_db_connection()
        if conn and conn.is_connected():
            conn.close()
            return jsonify({
                'status': 'healthy',
                'database': 'connected',
                'timestamp': datetime.now().isoformat()
            })
        else:
            return jsonify({
                'status': 'partially_healthy', 
                'database': 'disconnected',
                'message': 'API is running but database is unavailable',
                'timestamp': datetime.now().isoformat()
            }), 200  # Still return 200 since API is working
    except Exception as e:
        return jsonify({
            'status': 'partially_healthy',
            'database': 'disconnected',
            'message': str(e),
            'timestamp': datetime.now().isoformat()
        }), 200

# Serve frontend files
@app.route('/')
def serve_frontend():
    """Serve the main HTML file"""
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    """Serve static files (CSS, JS)"""
    return send_from_directory('.', path)

# API endpoints with graceful database failure handling
@app.route('/api/report-violence', methods=['POST'])
def report_violence():
    """Handle anonymous violence reports"""
    conn = None
    cursor = None
    
    try:
        data = request.get_json()
        
        # Input validation
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
            
        required_fields = ['incident_type', 'location', 'description']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        if len(data['description'].strip()) < 10:
            return jsonify({'error': 'Description must be at least 10 characters long'}), 400

        # Get database connection
        conn = get_db_connection()
        if not conn:
            return jsonify({
                'error': 'Database temporarily unavailable. Please try again later.',
                'database_status': 'offline'
            }), 503
            
        cursor = conn.cursor()
        
        # Insert report
        cursor.execute('''
            INSERT INTO violence_reports 
            (incident_type, location, description, date_occurred, anonymous_id)
            VALUES (%s, %s, %s, %s, %s)
        ''', (
            data['incident_type'][:100],
            data['location'][:100],
            data['description'][:1000],
            data.get('date_occurred'),
            f'anon_{int(datetime.now().timestamp())}'
        ))
        
        conn.commit()
        report_id = cursor.lastrowid
        
        logger.info(f"Violence report submitted. ID: {report_id}")
        return jsonify({
            'message': 'Report submitted successfully',
            'id': report_id
        }), 201
        
    except mysql.connector.Error as e:
        logger.error(f"Database error in report-violence: {e}")
        return jsonify({
            'error': 'Database error. Please try again.',
            'database_status': 'error'
        }), 503
    except Exception as e:
        logger.error(f"Error in report-violence: {e}")
        return jsonify({'error': 'Internal server error'}), 500
    finally:
        close_db_connection(conn, cursor)

# Company analytics endpoints
@app.route('/api/company-analytics', methods=['GET', 'POST'])
def handle_company_analytics():
    """Handle company analytics data"""
    conn = None
    cursor = None
    
    try:
        conn = get_db_connection()
        if not conn:
            if request.method == 'GET':
                return jsonify([])  # Return empty array for GET requests
            else:
                return jsonify({
                    'error': 'Database temporarily unavailable',
                    'database_status': 'offline'
                }), 503
            
        cursor = conn.cursor(dictionary=True)
        
        if request.method == 'POST':
            data = request.get_json()
            
            if not data:
                return jsonify({'error': 'No JSON data provided'}), 400
                
            # Validation (same as before)
            required_fields = [
                'company_name', 'year', 'total_employees', 'female_employees',
                'male_employees', 'female_leadership_percentage', 'pay_gap_percentage'
            ]
            for field in required_fields:
                if field not in data:
                    return jsonify({'error': f'Missing required field: {field}'}), 400
            
            # Data consistency check
            total_calculated = data['female_employees'] + data['male_employees']
            if total_calculated != data['total_employees']:
                return jsonify({
                    'error': f'Employee count mismatch. Female + Male = {total_calculated}, but total is {data["total_employees"]}'
                }), 400
            
            # Insert data
            cursor.execute('''
                INSERT INTO company_analytics 
                (company_name, year, total_employees, female_employees, male_employees, 
                 non_binary_employees, female_leadership_percentage, pay_gap_percentage)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            ''', (
                data['company_name'][:100],
                data['year'],
                data['total_employees'],
                data['female_employees'],
                data['male_employees'],
                data.get('non_binary_employees', 0),
                data['female_leadership_percentage'],
                data['pay_gap_percentage']
            ))
            
            conn.commit()
            logger.info(f"Company analytics added for {data['company_name']}")
            return jsonify({'message': 'Analytics data added successfully'}), 201
            
        else:  # GET request
            cursor.execute('''
                SELECT * FROM company_analytics 
                ORDER BY year DESC, company_name
            ''')
            data = cursor.fetchall()
            return jsonify(data)
            
    except mysql.connector.Error as e:
        logger.error(f"Database error in company-analytics: {e}")
        if request.method == 'GET':
            return jsonify([])
        return jsonify({'error': 'Database error'}), 503
    except Exception as e:
        logger.error(f"Error in company-analytics: {e}")
        return jsonify({'error': 'Internal server error'}), 500
    finally:
        close_db_connection(conn, cursor)

# Women entrepreneurs endpoints
@app.route('/api/entrepreneurs', methods=['GET', 'POST'])
def handle_entrepreneurs():
    """Handle women entrepreneurs data"""
    conn = None
    cursor = None
    
    try:
        conn = get_db_connection()
        if not conn:
            if request.method == 'GET':
                return jsonify([])
            else:
                return jsonify({
                    'error': 'Database temporarily unavailable',
                    'database_status': 'offline'
                }), 503
            
        cursor = conn.cursor(dictionary=True)
        
        if request.method == 'POST':
            data = request.get_json()
            
            if not data:
                return jsonify({'error': 'No JSON data provided'}), 400
                
            # Validation
            required_fields = [
                'name', 'business_name', 'business_type', 'description',
                'funding_needed', 'contact_email'
            ]
            for field in required_fields:
                if not data.get(field):
                    return jsonify({'error': f'Missing required field: {field}'}), 400
            
            # Insert data
            cursor.execute('''
                INSERT INTO women_entrepreneurs 
                (name, business_name, business_type, description, funding_needed, contact_email)
                VALUES (%s, %s, %s, %s, %s, %s)
            ''', (
                data['name'][:100],
                data['business_name'][:100],
                data['business_type'][:100],
                data['description'][:500],
                data['funding_needed'],
                data['contact_email'][:100]
            ))
            
            conn.commit()
            logger.info(f"Entrepreneur profile added: {data['business_name']}")
            return jsonify({'message': 'Entrepreneur profile added successfully'}), 201
            
        else:  # GET request
            cursor.execute('''
                SELECT * FROM women_entrepreneurs 
                ORDER BY created_at DESC
            ''')
            data = cursor.fetchall()
            return jsonify(data)
            
    except mysql.connector.Error as e:
        logger.error(f"Database error in entrepreneurs: {e}")
        if request.method == 'GET':
            return jsonify([])
        return jsonify({'error': 'Database error'}), 503
    except Exception as e:
        logger.error(f"Error in entrepreneurs: {e}")
        return jsonify({'error': 'Internal server error'}), 500
    finally:
        close_db_connection(conn, cursor)

# Job opportunities endpoints
@app.route('/api/jobs', methods=['GET', 'POST'])
def handle_jobs():
    """Handle job opportunities data"""
    conn = None
    cursor = None
    
    try:
        conn = get_db_connection()
        if not conn:
            if request.method == 'GET':
                return jsonify([])
            else:
                return jsonify({
                    'error': 'Database temporarily unavailable',
                    'database_status': 'offline'
                }), 503
            
        cursor = conn.cursor(dictionary=True)
        
        if request.method == 'POST':
            data = request.get_json()
            
            if not data:
                return jsonify({'error': 'No JSON data provided'}), 400
                
            # Validation
            required_fields = [
                'company_name', 'job_title', 'job_description', 'location',
                'salary_range', 'application_link'
            ]
            for field in required_fields:
                if not data.get(field):
                    return jsonify({'error': f'Missing required field: {field}'}), 400
            
            # Insert data
            cursor.execute('''
                INSERT INTO job_opportunities 
                (company_name, job_title, job_description, location, salary_range, is_remote, application_link)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            ''', (
                data['company_name'][:100],
                data['job_title'][:100],
                data['job_description'][:500],
                data['location'][:100],
                data['salary_range'][:50],
                data.get('is_remote', False),
                data['application_link'][:200]
            ))
            
            conn.commit()
            logger.info(f"Job posted: {data['job_title']} at {data['company_name']}")
            return jsonify({'message': 'Job opportunity added successfully'}), 201
            
        else:  # GET request
            cursor.execute('''
                SELECT * FROM job_opportunities 
                ORDER BY created_at DESC
            ''')
            data = cursor.fetchall()
            return jsonify(data)
            
    except mysql.connector.Error as e:
        logger.error(f"Database error in jobs: {e}")
        if request.method == 'GET':
            return jsonify([])
        return jsonify({'error': 'Database error'}), 503
    except Exception as e:
        logger.error(f"Error in jobs: {e}")
        return jsonify({'error': 'Internal server error'}), 500
    finally:
        close_db_connection(conn, cursor)

# Statistics endpoint (works without database)
@app.route('/api/statistics', methods=['GET'])
def get_statistics():
    """Get platform statistics - returns zeros if database is unavailable"""
    conn = None
    cursor = None
    
    try:
        conn = get_db_connection()
        if not conn:
            # Return default values if database is unavailable
            return jsonify({
                'total_reports': 0,
                'total_entrepreneurs': 0,
                'total_jobs': 0,
                'average_pay_gap': 0,
                'total_funding': 0,
                'recent_reports': 0,
                'database_status': 'offline'
            })
            
        cursor = conn.cursor(dictionary=True)
        
        # Get statistics from database
        cursor.execute('SELECT COUNT(*) as total_reports FROM violence_reports')
        reports = cursor.fetchone()
        
        cursor.execute('SELECT COUNT(*) as total_entrepreneurs FROM women_entrepreneurs')
        entrepreneurs = cursor.fetchone()
        
        cursor.execute('SELECT COUNT(*) as total_jobs FROM job_opportunities')
        jobs = cursor.fetchone()
        
        cursor.execute('SELECT AVG(pay_gap_percentage) as avg_pay_gap FROM company_analytics')
        pay_gap = cursor.fetchone()
        
        cursor.execute('SELECT SUM(funding_needed) as total_funding FROM women_entrepreneurs')
        total_funding = cursor.fetchone()
        
        cursor.execute('''
            SELECT COUNT(*) as recent_reports 
            FROM violence_reports 
            WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        ''')
        recent_reports = cursor.fetchone()
        
        return jsonify({
            'total_reports': reports['total_reports'] or 0,
            'total_entrepreneurs': entrepreneurs['total_entrepreneurs'] or 0,
            'total_jobs': jobs['total_jobs'] or 0,
            'average_pay_gap': float(pay_gap['avg_pay_gap']) if pay_gap['avg_pay_gap'] is not None else 0,
            'total_funding': float(total_funding['total_funding']) if total_funding['total_funding'] is not None else 0,
            'recent_reports': recent_reports['recent_reports'] or 0,
            'database_status': 'online'
        })
        
    except Exception as e:
        logger.error(f"Error in statistics: {e}")
        # Return default values on error
        return jsonify({
            'total_reports': 0,
            'total_entrepreneurs': 0,
            'total_jobs': 0,
            'average_pay_gap': 0,
            'total_funding': 0,
            'recent_reports': 0,
            'database_status': 'error'
        })
    finally:
        close_db_connection(conn, cursor)

# Recent activity endpoint (works without database)
@app.route('/api/recent-activity', methods=['GET'])
def get_recent_activity():
    """Get recent platform activity - returns empty arrays if database is unavailable"""
    conn = None
    cursor = None
    
    try:
        conn = get_db_connection()
        if not conn:
            return jsonify({
                'recent_reports': [],
                'recent_jobs': [],
                'recent_entrepreneurs': [],
                'database_status': 'offline'
            })
            
        cursor = conn.cursor(dictionary=True)
        
        # Get recent activity from database
        cursor.execute('''
            SELECT incident_type, location, DATE(created_at) as date 
            FROM violence_reports 
            ORDER BY created_at DESC 
            LIMIT 5
        ''')
        recent_reports = cursor.fetchall()
        
        cursor.execute('''
            SELECT job_title, company_name, location 
            FROM job_opportunities 
            ORDER BY created_at DESC 
            LIMIT 3
        ''')
        recent_jobs = cursor.fetchall()
        
        cursor.execute('''
            SELECT business_name, business_type, funding_needed
            FROM women_entrepreneurs 
            ORDER BY created_at DESC 
            LIMIT 3
        ''')
        recent_entrepreneurs = cursor.fetchall()
        
        return jsonify({
            'recent_reports': recent_reports,
            'recent_jobs': recent_jobs,
            'recent_entrepreneurs': recent_entrepreneurs,
            'database_status': 'online'
        })
        
    except Exception as e:
        logger.error(f"Error in recent-activity: {e}")
        return jsonify({
            'recent_reports': [],
            'recent_jobs': [],
            'recent_entrepreneurs': [],
            'database_status': 'error'
        })
    finally:
        close_db_connection(conn, cursor)

# Error handlers
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(405)
def method_not_allowed(error):
    return jsonify({'error': 'Method not allowed'}), 405

@app.errorhandler(500)
def internal_server_error(error):
    return jsonify({'error': 'Internal server error'}), 500

# Application startup
if __name__ == '__main__':
    # Test database connection on startup (but don't fail if it doesn't work)
    try:
        conn = get_db_connection()
        if conn and conn.is_connected():
            logger.info("✅ Database connection successful")
            conn.close()
        else:
            logger.warning("⚠️ Database connection failed - but API will continue running")
            logger.info("💡 TIP: Make sure MySQL is running and database 'gender_equality_platform' exists")
    except Exception as e:
        logger.warning(f"⚠️ Database connection test failed: {e}")
    
    # Start the application (will work even without database)
    logger.info("🚀 Starting EqualVoice backend server...")
    logger.info("📊 Frontend will be available at: http://127.0.0.1:5000")
    logger.info("🔧 API endpoints will return empty data if database is unavailable")
    
    app.run(
        debug=True,
        port=5000,
        host='127.0.0.1'
    )