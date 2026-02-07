package journey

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