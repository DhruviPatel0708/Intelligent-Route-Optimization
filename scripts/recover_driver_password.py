import getpass
import sys

from backend.app.core.database import get_database
from backend.app.core.security import hash_password

DRIVER_EMAIL = "driver@example.com"


def main():
    print("Driver Password Recovery")

    password = getpass.getpass("Enter new driver password: ")
    confirm = getpass.getpass("Confirm new driver password: ")

    if not 8 <= len(password) <= 128:
        sys.exit("Password must be 8-128 characters.")

    if password != confirm:
        sys.exit("Passwords do not match.")

    db = get_database()
    driver = db.users.find_one(
        {"email": DRIVER_EMAIL, "role": "DRIVER"}
    )

    if not driver:
        sys.exit("Driver account not found.")

    if input("Type YES to reset the driver password: ") != "YES":
        print("Cancelled.")
        return

    result = db.users.update_one(
        {"_id": driver["_id"], "role": "DRIVER"},
        {"$set": {"password_hash": hash_password(password)}}
    )

    if result.modified_count == 1:
        print("Driver password updated successfully.")
        print("Existing account ID and role preserved.")
    else:
        print("Password was not changed.")


if __name__ == "__main__":
    main()