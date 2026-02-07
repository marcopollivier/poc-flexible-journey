package journey

import (
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/marcopollivier/poc-journey/journey-bff/internal/models"
	"gorm.io/gorm"
)

type Engine struct {
	db *gorm.DB
}

func NewEngine(db *gorm.DB) *Engine {
	return &Engine{db: db}
}

// StartJourney initializes a new journey session
func (e *Engine) StartJourney(journeyName, version, userID string, initialContext map[string]interface{}) (*JourneyResponse, error) {
	// Find journey configuration
	var journey models.Journey
	query := e.db.Where("name = ? AND is_active = true", journeyName)
	if version != "" {
		query = query.Where("version = ?", version)
	} else {
		// Get latest version
		query = query.Order("created_at DESC")
	}

	if err := query.First(&journey).Error; err != nil {
		return nil, fmt.Errorf("journey not found: %w", err)
	}

	// Create session
	sessionID := uuid.New().String()
	context := make(models.JSON)
	if initialContext != nil {
		for k, v := range initialContext {
			context[k] = v
		}
	}

	// Get first step from journey config
	firstStep := e.getFirstStep(journey.Config)

	session := models.UserJourneySession{
		UserID:      userID,
		JourneyID:   journey.ID,
		SessionID:   sessionID,
		CurrentStep: firstStep,
		Context:     context,
		Status:      "active",
	}

	if err := e.db.Create(&session).Error; err != nil {
		return nil, fmt.Errorf("failed to create session: %w", err)
	}

	// Record navigation history
	history := models.JourneyNavigationHistory{
		SessionID: session.ID,
		FromStep:  "START",
		ToStep:    firstStep,
		Action:    "start",
		Payload:   models.JSON(initialContext),
	}
	e.db.Create(&history)

	return e.buildJourneyResponse(&session, &journey)
}

// ProcessStep processes user input and advances to next step
func (e *Engine) ProcessStep(sessionID, fromStep, action string, payload map[string]interface{}) (*JourneyResponse, error) {
	// Get session
	var session models.UserJourneySession
	if err := e.db.Preload("Journey").Where("session_id = ?", sessionID).First(&session).Error; err != nil {
		return nil, fmt.Errorf("session not found: %w", err)
	}

	if session.Status != "active" {
		return nil, fmt.Errorf("session is not active")
	}

	// Validate current step
	if session.CurrentStep != fromStep {
		return nil, fmt.Errorf("step mismatch: expected %s, got %s", session.CurrentStep, fromStep)
	}

	// Update context with payload
	if payload != nil {
		for k, v := range payload {
			session.Context[k] = v
		}
	}

	// Determine next step
	nextStep, err := e.determineNextStep(&session, action, payload)
	if err != nil {
		return nil, fmt.Errorf("failed to determine next step: %w", err)
	}

	// Update session
	session.CurrentStep = nextStep
	session.UpdatedAt = time.Now()

	if err := e.db.Save(&session).Error; err != nil {
		return nil, fmt.Errorf("failed to update session: %w", err)
	}

	// Record navigation history
	history := models.JourneyNavigationHistory{
		SessionID: session.ID,
		FromStep:  fromStep,
		ToStep:    nextStep,
		Action:    action,
		Payload:   models.JSON(payload),
	}
	e.db.Create(&history)

	return e.buildJourneyResponse(&session, &session.Journey)
}

// GetJourneyState returns current journey state
func (e *Engine) GetJourneyState(sessionID string) (*JourneyResponse, error) {
	var session models.UserJourneySession
	if err := e.db.Preload("Journey").Where("session_id = ?", sessionID).First(&session).Error; err != nil {
		return nil, fmt.Errorf("session not found: %w", err)
	}

	return e.buildJourneyResponse(&session, &session.Journey)
}

// NavigateBack navigates to previous step
func (e *Engine) NavigateBack(sessionID string) (*JourneyResponse, error) {
	// Get session
	var session models.UserJourneySession
	if err := e.db.Preload("Journey").Where("session_id = ?", sessionID).First(&session).Error; err != nil {
		return nil, fmt.Errorf("session not found: %w", err)
	}

	// Get last navigation history to find previous step
	var lastHistory models.JourneyNavigationHistory
	if err := e.db.Where("session_id = ? AND to_step = ?", session.ID, session.CurrentStep).Order("timestamp DESC").First(&lastHistory).Error; err != nil {
		return nil, fmt.Errorf("cannot navigate back: %w", err)
	}

	// Update session to previous step
	session.CurrentStep = lastHistory.FromStep
	session.UpdatedAt = time.Now()

	if err := e.db.Save(&session).Error; err != nil {
		return nil, fmt.Errorf("failed to update session: %w", err)
	}

	// Record navigation history
	history := models.JourneyNavigationHistory{
		SessionID: session.ID,
		FromStep:  lastHistory.ToStep,
		ToStep:    lastHistory.FromStep,
		Action:    "back",
	}
	e.db.Create(&history)

	return e.buildJourneyResponse(&session, &session.Journey)
}