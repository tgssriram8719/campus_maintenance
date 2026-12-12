
import os
from flask import Flask, jsonify, request
from config import Config
from routes.maintenance_routes import maintenance_bp


app = Flask(__name__)


# Enable CORS for local and deployed frontend clients
@app.after_request
def add_cors_headers(response):
    allowed_origins = [origin.strip() for origin in Config.CORS_ORIGINS.split(",") if origin.strip()]
    request_origin = request.headers.get("Origin")

    if "*" in allowed_origins:
        response.headers["Access-Control-Allow-Origin"] = "*"
    elif request_origin and request_origin in allowed_origins:
        response.headers["Access-Control-Allow-Origin"] = request_origin
        response.headers["Vary"] = "Origin"

    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PATCH, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return response


# Register maintenance routes
app.register_blueprint(maintenance_bp)


# Home endpoint
@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "message": "Campus Maintenance Tracker API is running"
    }), 200


# Handle invalid endpoints
@app.errorhandler(404)
def not_found(error):

    return jsonify({
        "error": "Endpoint not found"
    }), 404


# Handle unsupported HTTP methods
@app.errorhandler(405)
def method_not_allowed(error):

    return jsonify({
        "error": "Method not allowed"
    }), 405


# Handle unexpected server errors
@app.errorhandler(500)
def internal_server_error(error):

    return jsonify({
        "error": "Internal server error"
    }), 500


# Start Flask application
if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(host="0.0.0.0", port=port)
