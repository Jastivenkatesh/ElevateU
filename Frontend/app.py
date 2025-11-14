import os
from flask import Flask, render_template, redirect, request, jsonify
from dotenv import load_dotenv
import requests

load_dotenv()

app = Flask(__name__)
BACKEND_URL = os.getenv('BACKEND_URL', 'http://localhost:8000')
CLERK_PUBLISHABLE_KEY = os.getenv('CLERK_PUBLISHABLE_KEY', '')

@app.route('/')
def index():
    return render_template('index.html', clerk_pk=CLERK_PUBLISHABLE_KEY)

@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html', clerk_pk=CLERK_PUBLISHABLE_KEY)

@app.route('/admin')
def admin():
    return render_template('admin.html', clerk_pk=CLERK_PUBLISHABLE_KEY)

@app.route('/admin/students')
def admin_students():
    return render_template('admin_students.html', clerk_pk=CLERK_PUBLISHABLE_KEY)

@app.route('/admin/student/<user_id>')
def admin_student_detail(user_id):
    return render_template('admin_student_detail.html', clerk_pk=CLERK_PUBLISHABLE_KEY, user_id=user_id)

@app.route('/api/proxy/<path:path>', methods=['GET','POST','PUT','DELETE'])
def proxy(path):
    token = request.headers.get('Authorization')
    method = request.method
    url = f"{BACKEND_URL}/api/{path}"
    data = request.get_json(silent=True)
    r = requests.request(method, url, headers={'Authorization': token}, json=data)
    return (r.text, r.status_code, r.headers.items())

if __name__ == '__main__':
    app.run(debug=True)
