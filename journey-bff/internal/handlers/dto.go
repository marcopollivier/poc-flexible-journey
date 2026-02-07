package handlers

// StartJourneyRequest represents the request to start a journey
type StartJourneyRequest struct {
	JourneyName string                 `json:"journey_name" binding:"required"`
	JourneyVersion string              `json:"journey_version"`
	UserID      string                 `json:"user_id" binding:"required"`
	InitialContext map[string]interface{} `json:"initial_context,omitempty"`
}

// ProcessStepRequest represents the request to process a step
type ProcessStepRequest struct {
	JourneyID string                 `json:"journey_id" binding:"required"`
	SessionID string                 `json:"session_id" binding:"required"`
	Navigation NavigationRequest     `json:"navigation" binding:"required"`
	Payload   map[string]interface{} `json:"payload,omitempty"`
}

// NavigationRequest represents navigation information
type NavigationRequest struct {
	From   string `json:"from" binding:"required"`
	Action string `json:"action" binding:"required"`
}

// JourneyResponse represents the response with journey state
type JourneyResponse struct {
	JourneyID string                 `json:"journey_id"`
	SessionID string                 `json:"session_id"`
	Context   map[string]interface{} `json:"context"`
	Navigation NavigationResponse    `json:"navigation"`
	Validation ValidationResponse    `json:"validation,omitempty"`
	Actions   []string              `json:"actions"`
}

// NavigationResponse represents navigation state
type NavigationResponse struct {
	Current   string           `json:"current"`
	Next      string           `json:"next,omitempty"`
	Previous  string           `json:"previous,omitempty"`
	AllowBack bool             `json:"allow_back"`
	Progress  ProgressResponse `json:"progress"`
}

// ProgressResponse represents progress information
type ProgressResponse struct {
	Step  int `json:"step"`
	Total int `json:"total"`
}

// ValidationResponse represents validation requirements
type ValidationResponse struct {
	RequiredFields []string `json:"required_fields,omitempty"`
	BusinessRules  []string `json:"business_rules,omitempty"`
}

// ErrorResponse represents error response
type ErrorResponse struct {
	Error   string `json:"error"`
	Message string `json:"message"`
	Code    string `json:"code,omitempty"`
}