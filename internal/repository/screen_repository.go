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

type ScreenRepository struct {
	collection *mongo.Collection
}

func NewScreenRepository(database *db.MongoDB) *ScreenRepository {
	return &ScreenRepository{
		collection: database.GetCollection(db.ScreensCollection),
	}
}

func (r *ScreenRepository) Create(ctx context.Context, screen *models.Screen) error {
	screen.CreatedAt = time.Now()
	screen.UpdatedAt = time.Now()
	
	result, err := r.collection.InsertOne(ctx, screen)
	if err != nil {
		return err
	}
	
	screen.ID = result.InsertedID.(primitive.ObjectID)
	return nil
}

func (r *ScreenRepository) GetByID(ctx context.Context, id primitive.ObjectID) (*models.Screen, error) {
	var screen models.Screen
	err := r.collection.FindOne(ctx, bson.M{"_id": id}).Decode(&screen)
	if err != nil {
		return nil, err
	}
	return &screen, nil
}

func (r *ScreenRepository) GetByName(ctx context.Context, name string) (*models.Screen, error) {
	var screen models.Screen
	err := r.collection.FindOne(ctx, bson.M{"name": name}).Decode(&screen)
	if err != nil {
		return nil, err
	}
	return &screen, nil
}

func (r *ScreenRepository) GetByProductID(ctx context.Context, productID string) ([]*models.Screen, error) {
	filter := bson.M{
		"$or": []bson.M{
			{"product_rules": bson.M{"$elemMatch": bson.M{"product_id": productID, "enabled": true}}},
			{"product_rules": bson.M{"$size": 0}}, // screens without specific product rules
		},
	}
	
	cursor, err := r.collection.Find(ctx, filter)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	
	var screens []*models.Screen
	for cursor.Next(ctx) {
		var screen models.Screen
		if err := cursor.Decode(&screen); err != nil {
			return nil, err
		}
		screens = append(screens, &screen)
	}
	
	return screens, cursor.Err()
}

func (r *ScreenRepository) Update(ctx context.Context, screen *models.Screen) error {
	screen.UpdatedAt = time.Now()
	
	filter := bson.M{"_id": screen.ID}
	update := bson.M{"$set": screen}
	
	_, err := r.collection.UpdateOne(ctx, filter, update)
	return err
}

func (r *ScreenRepository) Delete(ctx context.Context, id primitive.ObjectID) error {
	_, err := r.collection.DeleteOne(ctx, bson.M{"_id": id})
	return err
}

func (r *ScreenRepository) GetScreensWithDependencies(ctx context.Context, screenIDs []string) ([]*models.Screen, error) {
	filter := bson.M{"name": bson.M{"$in": screenIDs}}
	
	cursor, err := r.collection.Find(ctx, filter)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)
	
	var screens []*models.Screen
	for cursor.Next(ctx) {
		var screen models.Screen
		if err := cursor.Decode(&screen); err != nil {
			return nil, err
		}
		screens = append(screens, &screen)
	}
	
	return screens, cursor.Err()
}