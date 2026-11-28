
import getpass
import sys

from backend.app.core.database import get_database
from backend.app.core.security import hash_password


ADMIN_EMAIL = "admin@example.com"


def main():
    print("Administrator Password Recovery")
    print("--------------------------------")

    password = getpass.getpass("Enter new admin password: ")
    confirm_password = getpass.getpass("Confirm new admin password: ")

    if len(password) < 8 or len(password) > 128:
        print("Error: Password must be between 8 and 128 characters.")
        sys.exit(1)

    if password != confirm_password:
        print("Error: Passwords do not match.")
        sys.exit(1)

    db = get_database()

    admin = db.users.find_one(
        {"email": ADMIN_EMAIL, "role": "ADMIN"},
        {"_id": 1, "user_id": 1, "email": 1, "role": 1},
    )

    if not admin:
        print("Administrator account not found. No changes were made.")
        sys.exit(1)

    confirmation = input(
        f"Reset the password for {ADMIN_EMAIL}? Type YES to continue: "
    )

    if confirmation != "YES":
        print("Cancelled. No changes were made.")
        return

    result = db.users.update_one(
        {
            "_id": admin["_id"],
            "email": ADMIN_EMAIL,
            "role": "ADMIN",
        },
        {"$set": {"password_hash": hash_password(password)}},
    )

    if result.modified_count == 1:
        print("Administrator password updated successfully.")
        print("The existing account ID and role were preserved.")
    else:
        print("Password was not changed. Check the database state.")


if __name__ == "__main__":
    main()
