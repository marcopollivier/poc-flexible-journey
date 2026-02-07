package models

import (
	"encoding/json"
	"time"

	"github.com/google/uuid"
)

// Journey represents a journey configuration
type Journey struct {
	ID        uuid.UUID `gorm:"type:uuid;primary_key;default:gen_random_uuid()" json:"id"`
	Name      string    `gorm:"not null" json:"name"`
	Version   string    `gorm:"not null" json:"version"`
	Config    JSON      `gorm:"type:jsonb;not null" json:"config"`
	IsActive  bool      `gorm:"default:true" json:"is_active"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// UserJourneySession represents a user's journey session
type UserJourneySession struct {
	ID          uuid.UUID `gorm:"type:uuid;primary_key;default:gen_random_uuid()" json:"id"`
	UserID      string    `gorm:"not null;index" json:"user_id"`
	JourneyID   uuid.UUID `gorm:"type:uuid;not null" json:"journey_id"`
	Journey     Journey   `gorm:"foreignKey:JourneyID" json:"journey"`
	SessionID   string    `gorm:"not null;unique;index" json:"session_id"`
	CurrentStep string    `gorm:"not null" json:"current_step"`
	Context     JSON      `gorm:"type:jsonb" json:"context"`
	Status      string    `gorm:"default:'active'" json:"status"` // active, completed, abandoned
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	CompletedAt *time.Time `json:"completed_at,omitempty"`
}

// JourneyNavigationHistory tracks navigation history
type JourneyNavigationHistory struct {
	ID        uuid.UUID `gorm:"type:uuid;primary_key;default:gen_random_uuid()" json:"id"`
	SessionID uuid.UUID `gorm:"type:uuid;not null;index" json:"session_id"`
	FromStep  string              `json:"from_step"`
	ToStep    string              `gorm:"not null" json:"to_step"`
	Action    string              `gorm:"not null" json:"action"`
	Payload   JSON                `gorm:"type:jsonb" json:"payload"`
	Timestamp time.Time           `gorm:"default:CURRENT_TIMESTAMP" json:"timestamp"`
}

// JSON is a custom type for handling JSONB in PostgreSQL
type JSON map[string]interface{}

// Scan implements the Scanner interface for JSON
func (j *JSON) Scan(value interface{}) error {
	if value == nil {
		*j = make(JSON)
		return nil
	}

	bytes, ok := value.([]byte)
	if !ok {
		return nil
	}

	return json.Unmarshal(bytes, j)
}

// Value implements the driver Valuer interface for JSON
func (j JSON) Value() (interface{}, error) {
	if len(j) == 0 {
		return nil, nil
	}
	return json.Marshal(j)
}