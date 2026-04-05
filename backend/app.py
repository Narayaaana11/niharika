# app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
from pathlib import Path
from werkzeug.security import generate_password_hash, check_password_hash
import json
import pickle
import numpy as np   

app = Flask(__name__)
CORS(app)

USERS_FILE = Path(__file__).with_name("users.json")

# Load model
model = pickle.load(open("model.pkl", "rb"))
scaler = pickle.load(open("scaler.pkl", "rb"))


def load_users():
    if not USERS_FILE.exists():
        return []

    try:
        with USERS_FILE.open("r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return []


def save_users(users):
    with USERS_FILE.open("w", encoding="utf-8") as file:
        json.dump(users, file, indent=2)


def find_user(email):
    email = email.strip().lower()
    for user in load_users():
        if user["email"] == email:
            return user
    return None


@app.route("/signup", methods=["POST"])
def signup():
    data = request.json or {}
    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or not password:
        return jsonify({"message": "Name, email, and password are required."}), 400

    if find_user(email):
        return jsonify({"message": "An account with this email already exists."}), 409

    users = load_users()
    users.append({
        "name": name,
        "email": email,
        "password_hash": generate_password_hash(password)
    })
    save_users(users)

    return jsonify({
        "message": "Account created successfully.",
        "user": {
            "name": name,
            "email": email
        }
    }), 201


@app.route("/signin", methods=["POST"])
def signin():
    data = request.json or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"message": "Email and password are required."}), 400

    user = find_user(email)
    if not user or not check_password_hash(user["password_hash"], password):
        return jsonify({"message": "Invalid email or password."}), 401

    return jsonify({
        "message": "Signed in successfully.",
        "user": {
            "name": user["name"],
            "email": user["email"]
        }
    })

@app.route("/predict", methods=["POST"])
def predict():
    data = request.json   

    # Create feature array INSIDE function
    features = np.array([[
        data["age"],
        data["weight"],
        data["height"],
        data["bmi"],
        data["cycle"],
        data["cycle_length"],
        data["hair"],
        data["skin"],
        data["pimples"],
        data["fastfood"],
        data["exercise"]
    ]])

    # Scale
    features = scaler.transform(features)

    # Predict
    prediction = model.predict(features)[0]

    # Risk %
    prob = model.predict_proba(features)[0][1] * 100

    return jsonify({
        "prediction": int(prediction),
        "risk": round(prob, 2)
    })

if __name__ == "__main__":
    app.run(debug=True)
