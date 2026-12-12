
ALLOWED_STATUSES = ("open", "in_progress", "resolved")


# Validate maintenance request
def validate_maintenance_request(data):

    if not isinstance(data, dict):
        return "Invalid JSON data"

    location = data.get("location")
    description = data.get("description")

    if not isinstance(location, str) or not location.strip():
        return "Location is required and must be text"

    if not isinstance(description, str) or not description.strip():
        return "Description is required and must be text"

    if len(location) > 100:
        return "Location cannot exceed 100 characters"

    if len(description) > 255:
        return "Description cannot exceed 255 characters"

    if "status" in data:
        error = validate_status(data["status"])

        if error:
            return error

    return None


# Validate status
def validate_status(status):

    if not isinstance(status, str):
        return "Status is required and must be text"

    if status not in ALLOWED_STATUSES:
        return "Invalid status. Use open, in_progress or resolved"

    return None


# Validate PATCH request
def validate_status_update(data):

    if not isinstance(data, dict):
        return "Invalid JSON data"

    if "status" not in data:
        return "Status is required"

    return validate_status(data["status"])
