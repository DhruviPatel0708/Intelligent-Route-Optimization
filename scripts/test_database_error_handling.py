
from unittest.mock import Mock

from pymongo.errors import ServerSelectionTimeoutError

import backend.app.database.connection as connection


def test_database_error_handling():
    # Create a fake client that simulates a MongoDB failure
    fake_client = Mock()
    fake_client.admin.command.side_effect = ServerSelectionTimeoutError(
        "Simulated MongoDB connection failure"
    )

    # Temporarily replace the real client
    original_client = connection.client

    try:
        connection.client = fake_client

        result = connection.test_database_connection()

        assert result is False
        print("CONNECTION FAILURE HANDLING: PASSED")

    finally:
        # Restore the original MongoDB client
        connection.client = original_client

    print("REAL DATABASE CLIENT RESTORED: PASSED")


if __name__ == "__main__":
    test_database_error_handling()
    print("\nAll database error-handling tests passed!")
