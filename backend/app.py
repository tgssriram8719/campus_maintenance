
from flask import Flask, jsonify
from routes.maintenance_routes import maintenance_bp


app = Flask(__name__)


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
    app.run()
