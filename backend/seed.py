from models.database import SessionLocal, VehicleOwner, init_db
import sys
import os

# Add backend directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

def seed_data():
    """
    Seeds the database with test vehicle owners.
    """
    init_db()
    db = SessionLocal()
    
    try:
        # Check if already seeded
        if db.query(VehicleOwner).count() > 0:
            print("Database already contains records. Skipping seed.")
            return

        test_owners = [
            VehicleOwner(
                plate_number="MH12DE1433",
                owner_name="Saram Ali",
                email="saram.ali@example.com",
                phone_number="+91 9876543210"
            ),
            VehicleOwner(
                plate_number="DL3CAY9324",
                owner_name="John Doe",
                email="john.doe@test.com",
                phone_number="+91 9123456789"
            ),
            VehicleOwner(
                plate_number="KA01HH1234",
                owner_name="Jane Smith",
                email="jane.smith@demo.com",
                phone_number="+91 9000000001"
            )
        ]
        
        db.add_all(test_owners)
        db.commit()
        print(f"Successfully seeded {len(test_owners)} test owners.")
        
    except Exception as e:
        print(f"Error seeding data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
