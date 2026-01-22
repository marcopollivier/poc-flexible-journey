package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

// Screen representa uma tela individual na jornada
type Screen struct {
	ID            primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	Name          string             `bson:"name" json:"name"`
	Path          string             `bson:"path" json:"path"`
	Title         string             `bson:"title" json:"title"`
	Description   string             `bson:"description,omitempty" json:"description,omitempty"`
	Prerequisites []string           `bson:"prerequisites" json:"prerequisites"` // IDs of required screens
	Dependencies  []string           `bson:"dependencies" json:"dependencies"`   // IDs of dependent screens
	ProductRules  []ProductRule      `bson:"product_rules" json:"product_rules"` // Regras específicas por produto
	Metadata      ScreenMetadata     `bson:"metadata" json:"metadata"`
	CreatedAt     time.Time          `bson:"created_at" json:"created_at"`
	UpdatedAt     time.Time          `bson:"updated_at" json:"updated_at"`
}

// ProductRule define regras específicas por produto
type ProductRule struct {
	ProductID string      `bson:"product_id" json:"product_id"`
	Enabled   bool        `bson:"enabled" json:"enabled"`
	Config    interface{} `bson:"config,omitempty" json:"config,omitempty"`
	Overrides interface{} `bson:"overrides,omitempty" json:"overrides,omitempty"`
}

// ScreenMetadata contém metadados da tela
type ScreenMetadata struct {
	Component    string                 `bson:"component" json:"component"`
	Props        map[string]interface{} `bson:"props,omitempty" json:"props,omitempty"`
	Validations  []ValidationRule       `bson:"validations,omitempty" json:"validations,omitempty"`
	Analytics    AnalyticsConfig        `bson:"analytics,omitempty" json:"analytics,omitempty"`
	FeatureFlags []string               `bson:"feature_flags,omitempty" json:"feature_flags,omitempty"`
}

// ValidationRule define regras de validação para uma tela
type ValidationRule struct {
	Field    string      `bson:"field" json:"field"`
	Type     string      `bson:"type" json:"type"` // required, pattern, custom
	Value    interface{} `bson:"value,omitempty" json:"value,omitempty"`
	Message  string      `bson:"message" json:"message"`
	Critical bool        `bson:"critical" json:"critical"` // bloqueia progresso se true
}

// AnalyticsConfig configurações de analytics
type AnalyticsConfig struct {
	TrackPageView bool     `bson:"track_page_view" json:"track_page_view"`
	Events        []string `bson:"events,omitempty" json:"events,omitempty"`
}

// Journey representa uma jornada completa
type Journey struct {
	ID          primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	Name        string             `bson:"name" json:"name"`
	Description string             `bson:"description,omitempty" json:"description,omitempty"`
	ProductID   string             `bson:"product_id" json:"product_id"`
	Version     string             `bson:"version" json:"version"`
	Flow        JourneyFlow        `bson:"flow" json:"flow"`
	Status      string             `bson:"status" json:"status"` // active, inactive, deprecated
	CreatedAt   time.Time          `bson:"created_at" json:"created_at"`
	UpdatedAt   time.Time          `bson:"updated_at" json:"updated_at"`
}

// JourneyFlow define o fluxo de telas da jornada
type JourneyFlow struct {
	StartScreen string              `bson:"start_screen" json:"start_screen"`
	Screens     []string            `bson:"screens" json:"screens"`         // IDs das telas
	Rules       []NavigationRule    `bson:"rules" json:"rules"`             // Regras de navegação
	Conditions  []ConditionalBranch `bson:"conditions" json:"conditions"`   // Ramificações condicionais
	EndScreens  []string            `bson:"end_screens" json:"end_screens"` // Possíveis telas finais
}

// NavigationRule define regras de navegação entre telas
type NavigationRule struct {
	ID          string                 `bson:"id" json:"id"`
	FromScreen  string                 `bson:"from_screen" json:"from_screen"`
	ToScreen    string                 `bson:"to_screen" json:"to_screen"`
	Condition   string                 `bson:"condition,omitempty" json:"condition,omitempty"` // expressão booleana
	Priority    int                    `bson:"priority" json:"priority"`                       // ordem de avaliação
	Context     map[string]interface{} `bson:"context,omitempty" json:"context,omitempty"`     // contexto adicional
	Description string                 `bson:"description,omitempty" json:"description,omitempty"`
}

// ConditionalBranch representa uma ramificação condicional no fluxo
type ConditionalBranch struct {
	ID        string                 `bson:"id" json:"id"`
	Condition string                 `bson:"condition" json:"condition"` // expressão booleana
	ThenFlow  []string               `bson:"then_flow" json:"then_flow"` // telas se condição verdadeira
	ElseFlow  []string               `bson:"else_flow" json:"else_flow"` // telas se condição falsa
	Context   map[string]interface{} `bson:"context,omitempty" json:"context,omitempty"`
}

// UserJourneyState representa o estado atual de um usuário na jornada
type UserJourneyState struct {
	ID               primitive.ObjectID     `bson:"_id,omitempty" json:"id"`
	UserID           string                 `bson:"user_id" json:"user_id"`
	JourneyID        primitive.ObjectID     `bson:"journey_id" json:"journey_id"`
	ProductID        string                 `bson:"product_id" json:"product_id"`
	CurrentScreen    string                 `bson:"current_screen" json:"current_screen"`
	CompletedScreens []string               `bson:"completed_screens" json:"completed_screens"`
	Context          map[string]interface{} `bson:"context" json:"context"`   // dados do usuário/sessão
	Metadata         map[string]interface{} `bson:"metadata" json:"metadata"` // metadados adicionais
	Status           string                 `bson:"status" json:"status"`     // in_progress, completed, abandoned
	StartedAt        time.Time              `bson:"started_at" json:"started_at"`
	UpdatedAt        time.Time              `bson:"updated_at" json:"updated_at"`
	CompletedAt      *time.Time             `bson:"completed_at,omitempty" json:"completed_at,omitempty"`
}

// Product representa um produto no sistema
type Product struct {
	ID          primitive.ObjectID `bson:"_id,omitempty" json:"id"`
	Name        string             `bson:"name" json:"name"`
	Code        string             `bson:"code" json:"code"` // código único
	Description string             `bson:"description,omitempty" json:"description,omitempty"`
	Config      ProductConfig      `bson:"config" json:"config"`
	Status      string             `bson:"status" json:"status"` // active, inactive
	CreatedAt   time.Time          `bson:"created_at" json:"created_at"`
	UpdatedAt   time.Time          `bson:"updated_at" json:"updated_at"`
}

// ProductConfig configurações específicas do produto
type ProductConfig struct {
	Features        []string               `bson:"features" json:"features"`                 // features habilitadas
	DefaultJourney  string                 `bson:"default_journey" json:"default_journey"`   // jornada padrão
	CustomSettings  map[string]interface{} `bson:"custom_settings" json:"custom_settings"`   // configurações customizadas
	IntegrationsIDs []string               `bson:"integrations_ids" json:"integrations_ids"` // integrações ativas
}
