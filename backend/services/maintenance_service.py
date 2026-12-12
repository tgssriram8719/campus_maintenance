
from database import get_db_connection


# Create a maintenance request
def create_maintenance_request(location, description):

    connection = get_db_connection()
    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        query = """
            INSERT INTO maintenance_requests
            (location, description)
            VALUES (%s, %s)
        """

        cursor.execute(query, (location, description))

        request_id = cursor.lastrowid

        cursor.execute(
            """
            SELECT * FROM maintenance_requests
            WHERE request_id = %s
            """,
            (request_id,)
        )

        saved_request = cursor.fetchone()

        connection.commit()

        return saved_request

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor is not None:
            cursor.close()

        connection.close()


# Retrieve all requests or filter by status
def get_maintenance_requests(status=None):

    connection = get_db_connection()
    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        if status is None:

            query = """
                SELECT * FROM maintenance_requests
                ORDER BY request_id
            """

            cursor.execute(query)

        else:

            query = """
                SELECT * FROM maintenance_requests
                WHERE status = %s
                ORDER BY request_id
            """

            cursor.execute(query, (status,))

        records = cursor.fetchall()

        return records

    finally:
        if cursor is not None:
            cursor.close()

        connection.close()


# Update maintenance request status
def update_maintenance_status(request_id, status):

    connection = get_db_connection()
    cursor = None

    try:
        cursor = connection.cursor(dictionary=True)

        # Check whether the request exists
        cursor.execute(
            """
            SELECT * FROM maintenance_requests
            WHERE request_id = %s
            FOR UPDATE
            """,
            (request_id,)
        )

        existing_request = cursor.fetchone()

        if existing_request is None:
            connection.rollback()
            return None

        # Update only the status
        cursor.execute(
            """
            UPDATE maintenance_requests
            SET status = %s
            WHERE request_id = %s
            """,
            (status, request_id)
        )

        # Retrieve the updated record
        cursor.execute(
            """
            SELECT * FROM maintenance_requests
            WHERE request_id = %s
            """,
            (request_id,)
        )

        updated_request = cursor.fetchone()

        connection.commit()

        return updated_request

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor is not None:
            cursor.close()

        connection.close()
