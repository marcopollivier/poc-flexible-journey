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

type UserJourneyStateRepository struct {
	collection *mongo.Collection
}

func NewUserJourneyStateRepository(database *db.MongoDB) *UserJourneyStateRepository {
	return &UserJourneyStateRepository{
		collection: database.GetCollection(db.UserStatesCollection),
	}
}

func (r *UserJourneyStateRepository) Create(ctx context.Context, state *models.UserJourneyState) error {
	state.StartedAt = time.Now()
	state.UpdatedAt = time.Now()

	result, err := r.collection.InsertOne(ctx, state)
	if err != nil {
		return err
	}

	state.ID = result.InsertedID.(primitive.ObjectID)
	return nil
}

func (r *UserJourneyStateRepository) GetByUserIDAndJourneyID(ctx context.Context, userID string, journeyID primitive.ObjectID) (*models.UserJourneyState, error) {
	var state models.UserJourneyState
	filter := bson.M{
		"user_id":    userID,
		"journey_id": journeyID,
		"status":     bson.M{"$ne": "completed"},
	}

	err := r.collection.FindOne(ctx, filter).Decode(&state)
	if err != nil {
		return nil, err
	}

	return &state, nil
}

func (r *UserJourneyStateRepository) GetByUserID(ctx context.Context, userID string) ([]*models.UserJourneyState, error) {
	filter := bson.M{"user_id": userID}

	cursor, err := r.collection.Find(ctx, filter)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var states []*models.UserJourneyState
	for cursor.Next(ctx) {
		var state models.UserJourneyState
		if err := cursor.Decode(&state); err != nil {
			return nil, err
		}
		states = append(states, &state)
	}

	return states, cursor.Err()
}

func (r *UserJourneyStateRepository) Update(ctx context.Context, state *models.UserJourneyState) error {
	state.UpdatedAt = time.Now()

	filter := bson.M{"_id": state.ID}
	update := bson.M{"$set": state}

	_, err := r.collection.UpdateOne(ctx, filter, update)
	return err
}

func (r *UserJourneyStateRepository) UpdateProgress(ctx context.Context, id primitive.ObjectID, currentScreen string, completedScreens []string, context map[string]interface{}) error {
	filter := bson.M{"_id": id}
	update := bson.M{
		"$set": bson.M{
			"current_screen":    currentScreen,
			"completed_screens": completedScreens,
			"context":           context,
			"updated_at":        time.Now(),
		},
	}

	_, err := r.collection.UpdateOne(ctx, filter, update)
	return err
}

func (r *UserJourneyStateRepository) MarkCompleted(ctx context.Context, id primitive.ObjectID) error {
	now := time.Now()
	filter := bson.M{"_id": id}
	update := bson.M{
		"$set": bson.M{
			"status":       "completed",
			"completed_at": &now,
			"updated_at":   now,
		},
	}

	_, err := r.collection.UpdateOne(ctx, filter, update)
	return err
}

func (r *UserJourneyStateRepository) MarkAbandoned(ctx context.Context, id primitive.ObjectID) error {
	filter := bson.M{"_id": id}
	update := bson.M{
		"$set": bson.M{
			"status":     "abandoned",
			"updated_at": time.Now(),
		},
	}

	_, err := r.collection.UpdateOne(ctx, filter, update)
	return err
}
