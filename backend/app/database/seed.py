import sys
from pathlib import Path

import pandas as pd


BASE_DIR = Path(__file__).resolve().parents[3]

sys.path.insert(0, str(BASE_DIR))


from backend.app.database.connection import (
    db,
    users_collection,
    orders_collection,
    vehicles_collection,
    routes_collection,
)


def create_collections():
    existing_collections = db.list_collection_names()

    collections = {
        "users": users_collection,
        "orders": orders_collection,
        "vehicles": vehicles_collection,
        "routes": routes_collection,
    }

    for name in collections:
        if name not in existing_collections:
            db.create_collection(name)
            print(f"✅ Created collection: {name}")
        else:
            print(f"ℹ️ Collection already exists: {name}")


def import_orders():
    orders_file = (
        BASE_DIR
        / "data"
        / "final"
        / "orders_final.csv"
    )

    print("\nLoading orders dataset...")
    print(f"File: {orders_file}")

    if not orders_file.exists():
        raise FileNotFoundError(
            f"orders_final.csv not found at: {orders_file}"
        )

    df = pd.read_csv(orders_file)

    print(f"CSV rows found: {len(df)}")

    if len(df) != 50:
        raise ValueError(
            f"Expected 50 orders, but found {len(df)}"
        )

    if df["order_id"].duplicated().any():
        raise ValueError(
            "Duplicate order_id values found"
        )

    existing_count = orders_collection.count_documents({})

    print(
        f"Existing MongoDB orders: {existing_count}"
    )

    if existing_count > 0:
        print(
            "⚠️ Orders collection already contains data."
        )
        print(
            "Import skipped to prevent duplicate orders."
        )
        return

    orders = df.to_dict(orient="records")

    clean_orders = []

    for order in orders:
        clean_order = {}

        for key, value in order.items():

            if pd.isna(value):
                clean_order[key] = None

            elif hasattr(value, "item"):
                clean_order[key] = value.item()

            else:
                clean_order[key] = value

        clean_orders.append(clean_order)

    result = orders_collection.insert_many(
        clean_orders
    )

    print(
        f"✅ Inserted {len(result.inserted_ids)} orders"
    )

    final_count = orders_collection.count_documents({})

    print(
        f"MongoDB orders count: {final_count}"
    )

    if final_count != 50:
        raise RuntimeError(
            f"Expected 50 orders, found {final_count}"
        )

    print(
        "✅ 50 validated orders imported successfully"
    )


def import_vehicles():
    vehicles_file = (
        BASE_DIR
        / "data"
        / "final"
        / "vehicles.csv"
    )

    print("\nLoading vehicles dataset...")
    print(f"File: {vehicles_file}")

    if not vehicles_file.exists():
        raise FileNotFoundError(
            f"vehicles.csv not found at: {vehicles_file}"
        )

    df = pd.read_csv(vehicles_file)

    print(f"CSV rows found: {len(df)}")

    if len(df) != 5:
        raise ValueError(
            f"Expected 5 vehicles, but found {len(df)}"
        )

    if df["vehicle_id"].duplicated().any():
        raise ValueError(
            "Duplicate vehicle_id values found"
        )

    existing_count = vehicles_collection.count_documents({})

    print(
        f"Existing MongoDB vehicles: {existing_count}"
    )

    if existing_count > 0:
        print(
            "⚠️ Vehicles collection already contains data."
        )
        print(
            "Import skipped to prevent duplicate vehicles."
        )
        return

    vehicles = df.to_dict(orient="records")

    clean_vehicles = []

    for vehicle in vehicles:
        clean_vehicle = {}

        for key, value in vehicle.items():

            if pd.isna(value):
                clean_vehicle[key] = None

            elif hasattr(value, "item"):
                clean_vehicle[key] = value.item()

            else:
                clean_vehicle[key] = value

        clean_vehicles.append(clean_vehicle)

    result = vehicles_collection.insert_many(
        clean_vehicles
    )

    print(
        f"✅ Inserted {len(result.inserted_ids)} vehicles"
    )

    final_count = vehicles_collection.count_documents({})

    print(
        f"MongoDB vehicles count: {final_count}"
    )

    if final_count != 5:
        raise RuntimeError(
            f"Expected 5 vehicles, found {final_count}"
        )

    print(
        "✅ 5 finalized vehicles imported successfully"
    )


if __name__ == "__main__":

    print("=" * 60)
    print("INTELLIGENT ROUTE OPTIMIZATION")
    print("MongoDB Database Setup")
    print("=" * 60)

    create_collections()

    import_orders()

    import_vehicles()

    print("\n" + "=" * 60)
    print("✅ DATABASE SEEDING COMPLETE")
    print("=" * 60)