// MongoDB initialization script
db = db.getSiblingDB("acquisition_journey");

// Create indexes for better performance
db.screens.createIndex({ name: 1 }, { unique: true });
db.screens.createIndex({ "product_rules.product_id": 1 });

db.journeys.createIndex({ product_id: 1 });
db.journeys.createIndex({ status: 1 });
db.journeys.createIndex({ product_id: 1, status: 1 });

db.user_journey_states.createIndex(
  { user_id: 1, journey_id: 1 },
  { unique: true },
);
db.user_journey_states.createIndex({ user_id: 1 });
db.user_journey_states.createIndex({ status: 1 });
db.user_journey_states.createIndex({ updated_at: 1 });

db.products.createIndex({ code: 1 }, { unique: true });
db.products.createIndex({ status: 1 });

print("Database initialized successfully");
