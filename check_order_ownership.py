from backend.app.core.database import get_database

db = get_database()

total = db.orders.count_documents({})
with_customer_id = db.orders.count_documents({
    "customer_user_id": {"$exists": True, "$nin": [None, ""]}
})
without_customer_id = total - with_customer_id

print("\n--- Order Ownership Report ---")
print(f"Total orders: {total}")
print(f"Orders with customer_user_id: {with_customer_id}")
print(f"Orders missing customer_user_id: {without_customer_id}")

print("\n--- Sample Order Ownership (maximum 10) ---")
for order in db.orders.find(
    {},
    {"_id": 0, "order_id": 1, "customer_name": 1, "customer_user_id": 1}
).limit(10):
    print(order)

print("\n--- Customer Account Count ---")
print(f"Customer accounts: {db.users.count_documents({'role': 'CUSTOMER'})}")
