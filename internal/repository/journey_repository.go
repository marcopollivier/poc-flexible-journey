package repository

import (
	"context"
	"time"

	"github.com/marcopollivier/poc-journey/internal/db"
	"github.com/marcopollivier/poc-journey/internal/models"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
)

type JourneyRepository struct {
	collection *mongo.Collection
}

func NewJourneyRepository(database *db.MongoDB) *JourneyRepository {
	return &JourneyRepository{
		collection: database.GetCollection(db.JourneysCollection),
	}
}

func (r *JourneyRepository) Create(ctx context.Context, journey *models.Journey) error {
	journey.CreatedAt = time.Now()
	journey.UpdatedAt = time.Now()

	result, err := r.collection.InsertOne(ctx, journey)
	if err != nil {
		return err
	}

	journey.ID = result.InsertedID.(primitive.ObjectID)
	return nil
}

func (r *JourneyRepository) GetByID(ctx context.Context, id primitive.ObjectID) (*models.Journey, error) {
	var journey models.Journey
	err := r.collection.FindOne(ctx, bson.M{"_id": id}).Decode(&journey)
	if err != nil {
		return nil, err
	}
	return &journey, nil
}

func (r *JourneyRepository) GetByProductID(ctx context.Context, productID string) ([]*models.Journey, error) {
	filter := bson.M{
		"product_id": productID,
		"status":     "active",
	}

	cursor, err := r.collection.Find(ctx, filter)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var journeys []*models.Journey
	for cursor.Next(ctx) {
		var journey models.Journey
		if err := cursor.Decode(&journey); err != nil {
			return nil, err
		}
		journeys = append(journeys, &journey)
	}

	return journeys, cursor.Err()
}

func (r *JourneyRepository) GetDefaultByProductID(ctx context.Context, productID string) (*models.Journey, error) {
	// First try to find the default journey for the product
	var journey models.Journey
	filter := bson.M{
		"product_id": productID,
		"status":     "active",
		"name":       bson.M{"$regex": "default", "$options": "i"},
	}

	err := r.collection.FindOne(ctx, filter).Decode(&journey)
	if err == mongo.ErrNoDocuments {
		// Fallback: get any active journey for the product
		filter = bson.M{
			"product_id": productID,
			"status":     "active",
		}
		err = r.collection.FindOne(ctx, filter).Decode(&journey)
	}

	if err != nil {
		return nil, err
	}

	return &journey, nil
}

func (r *JourneyRepository) Update(ctx context.Context, journey *models.Journey) error {
	journey.UpdatedAt = time.Now()

	filter := bson.M{"_id": journey.ID}
	update := bson.M{"$set": journey}

	_, err := r.collection.UpdateOne(ctx, filter, update)
	return err
}

func (r *JourneyRepository) Delete(ctx context.Context, id primitive.ObjectID) error {
	_, err := r.collection.DeleteOne(ctx, bson.M{"_id": id})
	return err
}
