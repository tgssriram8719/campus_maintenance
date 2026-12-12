from database import ensure_schema, get_db_connection, is_postgres, open_dict_cursor


# Create a maintenance request
def create_maintenance_request(location, description):
    ensure_schema()
    connection = get_db_connection()
    cursor = None

    try:
        cursor = open_dict_cursor(connection)

        if is_postgres():
            cursor.execute(
                """
                INSERT INTO maintenance_requests (location, description)
                VALUES (%s, %s)
                RETURNING request_id, location, description, status
                """,
                (location, description),
            )
            saved_request = dict(cursor.fetchone())
        else:
            cursor.execute(
                """
                INSERT INTO maintenance_requests (location, description)
                VALUES (%s, %s)
                """,
                (location, description),
            )
            request_id = cursor.lastrowid
            cursor.execute(
                """
                SELECT * FROM maintenance_requests
                WHERE request_id = %s
                """,
                (request_id,),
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
    ensure_schema()
    connection = get_db_connection()
    cursor = None

    try:
        cursor = open_dict_cursor(connection)

        if status is None:
            cursor.execute(
                """
                SELECT * FROM maintenance_requests
                ORDER BY request_id
                """
            )
        else:
            cursor.execute(
                """
                SELECT * FROM maintenance_requests
                WHERE status = %s
                ORDER BY request_id
                """,
                (status,),
            )

        records = [dict(row) for row in cursor.fetchall()]
        return records

    finally:
        if cursor is not None:
            cursor.close()
        connection.close()


# Update maintenance request status
def update_maintenance_status(request_id, status):
    ensure_schema()
    connection = get_db_connection()
    cursor = None

    try:
        cursor = open_dict_cursor(connection)

        cursor.execute(
            """
            SELECT * FROM maintenance_requests
            WHERE request_id = %s
            FOR UPDATE
            """,
            (request_id,),
        )

        existing_request = cursor.fetchone()

        if existing_request is None:
            connection.rollback()
            return None

        cursor.execute(
            """
            UPDATE maintenance_requests
            SET status = %s
            WHERE request_id = %s
            """,
            (status, request_id),
        )

        cursor.execute(
            """
            SELECT * FROM maintenance_requests
            WHERE request_id = %s
            """,
            (request_id,),
        )

        updated_request = dict(cursor.fetchone())
        connection.commit()
        return updated_request

    except Exception:
        connection.rollback()
        raise

    finally:
        if cursor is not None:
            cursor.close()
        connection.close()
