
from flask import Blueprint, jsonify, request
import mysql.connector

from database import get_db_connection

from services.maintenance_service import (
    create_maintenance_request,
    get_maintenance_requests,
    update_maintenance_status
)

from utils.validators import (
    validate_maintenance_request,
    validate_status,
    validate_status_update
)


maintenance_bp = Blueprint("maintenance", __name__)


# Database connection test
@maintenance_bp.route("/health", methods=["GET"])
def health_check():

    connection = None

    try:
        connection = get_db_connection()

        return jsonify({
            "message": "MySQL connected successfully"
        }), 200

    except mysql.connector.Error as e:
        print("Database error:", e)

        return jsonify({
            "error": "Database connection failed"
        }), 500

    finally:
        if connection is not None:
            connection.close()


# API 1 - Create maintenance request
@maintenance_bp.route("/requests", methods=["POST"])
def create_request():

    data = request.get_json(silent=True)

    error = validate_maintenance_request(data)

    if error:
        return jsonify({"error": error}), 400

    try:
        saved_request = create_maintenance_request(
            data["location"].strip(),
            data["description"].strip()
        )

        return jsonify(saved_request), 201

    except mysql.connector.Error as e:
        print("Database error:", e)

        return jsonify({
            "error": "Database operation failed"
        }), 500


# API 2 and API 3 - Retrieve and filter requests
@maintenance_bp.route("/requests", methods=["GET"])
def get_requests():

    status = request.args.get("status")

    if status is not None:

        error = validate_status(status)

        if error:
            return jsonify({"error": error}), 400

    try:
        records = get_maintenance_requests(status)

        return jsonify(records), 200

    except mysql.connector.Error as e:
        print("Database error:", e)

        return jsonify({
            "error": "Database operation failed"
        }), 500


# API 4 - Update maintenance request status
@maintenance_bp.route(
    "/requests/<int:request_id>/status",
    methods=["PATCH"]
)
def update_status(request_id):

    data = request.get_json(silent=True)

    error = validate_status_update(data)

    if error:
        return jsonify({"error": error}), 400

    try:
        updated_request = update_maintenance_status(
            request_id,
            data["status"]
        )

        if updated_request is None:

            return jsonify({
                "error": "Maintenance request not found"
            }), 404

        return jsonify(updated_request), 200

    except mysql.connector.Error as e:
        print("Database error:", e)

        return jsonify({
            "error": "Database operation failed"
        }), 500
