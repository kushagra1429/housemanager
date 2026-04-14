import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson.objectid import ObjectId
from datetime import datetime
import calendar
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

# Fallback URI string for local database out of the box if no .env is provided
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/household_mgmt")
client = MongoClient(MONGO_URI)
db = client.get_default_database() if client.get_default_database().name else client['household_mgmt']
helpers_collection = db['helpers']

# Helper to serialize MongoDB doc
def serialize_helper(helper):
    helper['_id'] = str(helper['_id'])
    return helper

@app.route('/helpers', methods=['GET'])
def get_helpers():
    try:
        helpers = list(helpers_collection.find())
        return jsonify([serialize_helper(h) for h in helpers]), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/helper', methods=['POST'])
def add_helper():
    data = request.json
    required_fields = ['name', 'phone', 'role', 'salary', 'visits_per_day', 'allowed_leaves']
    for field in required_fields:
        if field not in data:
            return jsonify({"error": f"Missing field: {field}"}), 400
    
    new_helper = {
        "name": data['name'],
        "phone": data['phone'],
        "role": data['role'],
        "salary": float(data['salary']),
        "visits_per_day": int(data['visits_per_day']),
        "allowed_leaves": int(data['allowed_leaves']),
        "join_date": data.get('join_date', datetime.today().strftime('%Y-%m-%d')),
        "photo_url": data.get('photo_url') or f"https://ui-avatars.com/api/?name={data['name'].replace(' ', '+')}&background=random",
        "leaves": []
    }
    
    try:
        result = helpers_collection.insert_one(new_helper)
        new_helper['_id'] = str(result.inserted_id)
        return jsonify(new_helper), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/helper/<id>', methods=['GET'])
def get_helper(id):
    try:
        helper = helpers_collection.find_one({"_id": ObjectId(id)})
        if helper:
            return jsonify(serialize_helper(helper)), 200
        return jsonify({"error": "Helper not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/helper/<id>/leave', methods=['POST'])
def add_leave(id):
    data = request.json
    date = data.get('date') # Expected YYYY-MM-DD
    missed_visits = data.get('missed_visits', 1)
    
    if not date:
        return jsonify({"error": "Date is required"}), 400
        
    leave_entry = {
        "date": date,
        "missed_visits": int(missed_visits)
    }
    try:
        result = helpers_collection.update_one(
            {"_id": ObjectId(id)},
            {"$push": {"leaves": leave_entry}}
        )
        if result.modified_count == 1:
            return jsonify({"message": "Leave added successfully"}), 200
        return jsonify({"error": "Helper not found or update failed"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/helper/<id>/salary', methods=['GET'])
def get_salary(id):
    try:
        month_str = request.args.get('month') # expected YYYY-MM
        if month_str:
            target_date = datetime.strptime(month_str, '%Y-%m')
        else:
            target_date = datetime.today()
            
        year = target_date.year
        month = target_date.month
        
        helper = helpers_collection.find_one({"_id": ObjectId(id)})
        if not helper:
            return jsonify({"error": "Helper not found"}), 404
            
        days_in_month = calendar.monthrange(year, month)[1]
        monthly_salary = float(helper['salary'])
        visits_per_day = int(helper['visits_per_day'])
        allowed_leaves = int(helper['allowed_leaves'])
        
        per_day_salary = monthly_salary / days_in_month
        per_visit_salary = per_day_salary / visits_per_day if visits_per_day > 0 else 0
        
        # Calculate leaves for target month
        leaves = helper.get('leaves', [])
        month_leaves_taken = 0
        missed_visits_total = 0
        
        for l in leaves:
            leave_date = datetime.strptime(l['date'], '%Y-%m-%d')
            if leave_date.year == year and leave_date.month == month:
                # Assuming missed visits count towards total leaves
                # e.g., if missed 2 visits out of 2 expected, that's 1 leave day.
                # To be precise based on requirements: Extra leaves calculation relies on total days taken.
                # We'll calculate it as total_missed_visits / visits_per_day
                missed_visits_total += l.get('missed_visits', visits_per_day)
                
        leaves_taken_equivalent = missed_visits_total / visits_per_day if visits_per_day > 0 else 0
        
        extra_leaves = max(0, leaves_taken_equivalent - allowed_leaves)
        deduction = extra_leaves * per_day_salary # which is extra_leaves * (visits_per_day * per_visit_salary)
        
        final_salary = max(0, monthly_salary - deduction)
        
        return jsonify({
            "year": year,
            "month": month,
            "days_in_month": days_in_month,
            "monthly_salary": monthly_salary,
            "per_day_salary": round(per_day_salary, 2),
            "per_visit_salary": round(per_visit_salary, 2),
            "total_leaves_taken": round(leaves_taken_equivalent, 2),
            "allowed_leaves": allowed_leaves,
            "extra_leaves": round(extra_leaves, 2),
            "deduction_amount": round(deduction, 2),
            "final_payable_salary": round(final_salary, 2)
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 400

@app.route('/helper/<id>', methods=['DELETE'])
def delete_helper(id):
    try:
        result = helpers_collection.delete_one({"_id": ObjectId(id)})
        if result.deleted_count == 1:
            return jsonify({"message": "Helper deleted successfully"}), 200
        return jsonify({"error": "Helper not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
