"""
MedVerify Python Flask REST API Starter
Connects the MedVerify React frontend to MySQL, OCR (Tesseract / Cloud Vision),
medicine comparison logic, multilingual translation, and pharmacist clinical reviews.

Run locally:
    cd backend
    python -m venv .venv && .venv\\Scripts\\activate
    pip install -r requirements.txt
    copy .env.example .env
    python app.py
"""
import os
import re
from datetime import datetime
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.config["SECRET_KEY"] = os.getenv("FLASK_SECRET_KEY", "dev-change-me-in-production")
CORS(app, resources={r"/api/*": {"origins": os.getenv("CORS_ORIGINS", "*")}})


def parse_strength(value: str):
    if not value:
        return None
    m = re.search(r"(\d+(?:\.\d+)?)\s*(mg|mcg|g|ml|iu|%)", value.lower())
    if not m:
        return None
    num = float(m.group(1))
    unit = m.group(2)
    if unit == "g":
        return (num * 1000.0, "mg")
    if unit == "mcg":
        return (num / 1000.0, "mg")
    return (num, unit)


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "medverify-api", "timestamp": datetime.utcnow().isoformat()})


@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    role = data.get("role", "patient")
    identifier = data.get("identifier") or data.get("email") or ""
    if not identifier:
        return jsonify({"error": "Identifier is required"}), 400
    # TODO: Verify credentials against MySQL `users` table with bcrypt/werkzeug password hashes
    # and issue signed JWT token using PyJWT or Flask-JWT-Extended.
    return jsonify(
        {
            "token": f"replace-with-signed-jwt-{role}",
            "user": {
                "identifier": identifier,
                "role": role,
                "license": data.get("license"),
            },
        }
    )


@app.route("/api/auth/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    if not data.get("name") or not data.get("contact"):
        return jsonify({"error": "Name and contact are required"}), 400
    # TODO: Insert hashed user record into MySQL `users` table.
    return jsonify({"status": "created", "user": data}), 201


@app.route("/api/ocr/prescription", methods=["POST"])
def ocr_prescription():
    if "image" not in request.files:
        return jsonify({"error": "Prescription image file is required"}), 400
    # TODO: Pass uploaded image to Tesseract OCR / Google Cloud Vision / Azure Document Intelligence
    # and parse medicine names, strengths, dosage forms, frequencies, and durations.
    return jsonify(
        {
            "clinic": "Dr. Kulkarni Clinic",
            "date": datetime.now().strftime("%d %b %Y"),
            "unclearNote": True,
            "medicines": [
                {
                    "id": "rx-1",
                    "medicineName": "Paracetamol",
                    "strength": "500 mg",
                    "dosage": "1 Tablet",
                    "dosageForm": "Tablet",
                    "frequency": "Twice daily (1-0-1)",
                    "duration": "5 Days",
                    "instructions": "After food (Unclear note — confirm)",
                    "confidence": 0.78,
                }
            ],
        }
    )


@app.route("/api/ocr/medicine", methods=["POST"])
def ocr_medicine():
    barcode = request.form.get("barcode", "")
    # TODO: Decode barcode/QR with pyzbar and extract packaging text via OCR.
    return jsonify(
        {
            "medicineName": "Paracetamol",
            "strength": "650 mg",
            "dosageForm": "Tablet",
            "manufacturer": "Apex Lifesciences Pvt. Ltd.",
            "batchNumber": "PCM-2409A",
            "expiryDate": "08/2028",
            "barcode": barcode or "8901234567890",
        }
    )


@app.route("/api/verify/compare", methods=["POST"])
def verify_compare():
    data = request.get_json(silent=True) or {}
    rx = data.get("prescription") or {}
    med = data.get("medicine") or {}

    rx_name = (rx.get("medicineName") or "").strip().lower()
    med_name = (med.get("medicineName") or "").strip().lower()
    name_status = "match" if rx_name and med_name and (rx_name in med_name or med_name in rx_name) else (
        "unable" if not rx_name or not med_name else "mismatch"
    )

    rx_s = parse_strength(rx.get("strength", ""))
    med_s = parse_strength(med.get("strength", ""))
    if not rx_s or not med_s:
        strength_status = "unable"
    else:
        strength_status = "match" if rx_s == med_s else "mismatch"

    overall = "mismatch" if "mismatch" in (name_status, strength_status) else (
        "unable" if "unable" in (name_status, strength_status) else "match"
    )

    return jsonify(
        {
            "overall": overall,
            "fields": {"name": name_status, "strength": strength_status},
            "summary": f"Rx: {rx.get('medicineName')} {rx.get('strength')} vs Package: {med.get('medicineName')} {med.get('strength')}",
        }
    )


@app.route("/api/translate", methods=["POST"])
def translate():
    data = request.get_json(silent=True) or {}
    target_lang = data.get("targetLang", "en")
    # TODO: Integrate Google Translate / Bhashini / IndicTrans2 API while masking
    # medicine names, strengths, and dosage numbers so they are preserved verbatim.
    return jsonify({"targetLang": target_lang, "translated": data.get("text", ""), "provider": "stub"})


@app.route("/api/voice/query", methods=["POST"])
def voice_query():
    data = request.get_json(silent=True) or {}
    # TODO: Ground response strictly on verified DB records for the authenticated user.
    return jsonify(
        {
            "answer": "Grounded response requires database connection.",
            "langCode": data.get("langCode", "en"),
        }
    )


@app.route("/api/reminders", methods=["GET", "POST", "PUT"])
def reminders():
    # TODO: Persist and query reminders from MySQL `reminders` table.
    return jsonify({"status": "ok", "method": request.method})


@app.route("/api/pharmacist/reviews/<request_id>", methods=["PUT"])
def submit_review(request_id):
    data = request.get_json(silent=True) or {}
    # TODO: Update `verification_requests` table and send localized notification to patient.
    return jsonify({"requestId": request_id, "status": "Completed", **data})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", 5000)), debug=True)
