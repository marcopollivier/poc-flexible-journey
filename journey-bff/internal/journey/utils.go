package journey

import (
	"fmt"
	"strings"

	"github.com/marcopollivier/poc-journey/journey-bff/internal/models"
)

// getFirstStep extracts the first step from journey configuration
func (e *Engine) getFirstStep(config models.JSON) string {
	journeyConfig, ok := config["journey"].(map[string]interface{})
	if !ok {
		return "START" // fallback
	}

	steps, ok := journeyConfig["steps"].(map[string]interface{})
	if !ok {
		return "START" // fallback
	}

	// Look for entry type or START step
	for stepName, stepConfig := range steps {
		if stepConfig, ok := stepConfig.(map[string]interface{}); ok {
			if stepType, exists := stepConfig["type"].(string); exists && stepType == "entry" {
				return stepName
			}
			if stepName == "START" {
				return stepName
			}
		}
	}

	// Return first step if no entry found
	for stepName := range steps {
		return stepName
	}

	return "START" // ultimate fallback
}

// determineNextStep determines the next step based on current state and rules
func (e *Engine) determineNextStep(session *models.UserJourneySession, action string, payload map[string]interface{}) (string, error) {
	journeyConfig, ok := session.Journey.Config["journey"].(map[string]interface{})
	if !ok {
		return "", fmt.Errorf("invalid journey configuration")
	}

	steps, ok := journeyConfig["steps"].(map[string]interface{})
	if !ok {
		return "", fmt.Errorf("no steps configuration found")
	}

	currentStepConfig, ok := steps[session.CurrentStep].(map[string]interface{})
	if !ok {
		return "", fmt.Errorf("current step %s not found in configuration", session.CurrentStep)
	}

	// Check if there are next_rules
	if nextRules, exists := currentStepConfig["next_rules"]; exists {
		return e.evaluateNextRules(nextRules, session.Context, payload)
	}

	// Simple next step
	if nextStep, exists := currentStepConfig["next"]; exists {
		if nextStepStr, ok := nextStep.(string); ok {
			return nextStepStr, nil
		}
	}

	return "END", nil // Default to END if no rules match
}

// evaluateNextRules evaluates the next_rules to determine the next step
func (e *Engine) evaluateNextRules(nextRules interface{}, context models.JSON, payload map[string]interface{}) (string, error) {
	rules, ok := nextRules.([]interface{})
	if !ok {
		return "", fmt.Errorf("invalid next_rules format")
	}

	// Merge context and payload for evaluation
	evalContext := make(map[string]interface{})
	for k, v := range context {
		evalContext[k] = v
	}
	for k, v := range payload {
		evalContext[k] = v
	}

	for _, rule := range rules {
		ruleMap, ok := rule.(map[string]interface{})
		if !ok {
			continue
		}

		condition, hasCondition := ruleMap["condition"].(string)
		next, hasNext := ruleMap["next"].(string)

		if !hasCondition || !hasNext {
			continue
		}

		// Simple condition evaluation (you might want to use a proper expression evaluator)
		if e.evaluateCondition(condition, evalContext) {
			// Apply context updates if present
			if contextUpdates, exists := ruleMap["context_updates"]; exists {
				e.applyContextUpdates(contextUpdates, evalContext, context)
			}
			return next, nil
		}
	}

	return "END", nil // Default fallback
}

// evaluateCondition performs simple condition evaluation
func (e *Engine) evaluateCondition(condition string, context map[string]interface{}) bool {
	// This is a very basic implementation
	// In production, you'd want to use a proper expression evaluator library

	// Handle simple boolean checks
	if strings.Contains(condition, "==") {
		parts := strings.Split(condition, "==")
		if len(parts) != 2 {
			return false
		}

		left := strings.TrimSpace(parts[0])
		right := strings.TrimSpace(parts[1])

		// Remove quotes from right side
		right = strings.Trim(right, `"`)

		// Get value from context
		if val, exists := context[left]; exists {
			return fmt.Sprintf("%v", val) == right
		}
	}

	// Handle direct boolean values
	if val, exists := context[condition]; exists {
		if boolVal, ok := val.(bool); ok {
			return boolVal
		}
	}

	return false
}

// applyContextUpdates applies context updates from rules
func (e *Engine) applyContextUpdates(updates interface{}, evalContext map[string]interface{}, targetContext models.JSON) {
	updateMap, ok := updates.(map[string]interface{})
	if !ok {
		return
	}

	for key, value := range updateMap {
		// Simple template replacement ({{variable}} format)
		if valueStr, ok := value.(string); ok {
			if strings.HasPrefix(valueStr, "{{") && strings.HasSuffix(valueStr, "}}") {
				varName := strings.Trim(valueStr, "{}")
				varName = strings.TrimSpace(varName)
				if val, exists := evalContext[varName]; exists {
					targetContext[key] = val
				}
			} else {
				targetContext[key] = value
			}
		} else {
			targetContext[key] = value
		}
	}
}

// buildJourneyResponse builds the response object
func (e *Engine) buildJourneyResponse(session *models.UserJourneySession, journey *models.Journey) (*JourneyResponse, error) {
	// Get journey configuration
	journeyConfig, ok := journey.Config["journey"].(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("invalid journey configuration")
	}

	steps, ok := journeyConfig["steps"].(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("no steps configuration found")
	}

	// Get current step config
	currentStepConfig, ok := steps[session.CurrentStep].(map[string]interface{})
	if !ok {
		return nil, fmt.Errorf("current step not found in configuration")
	}

	// Determine next step preview (for UI guidance)
	nextStep := ""
	if next, exists := currentStepConfig["next"]; exists {
		if nextStr, ok := next.(string); ok {
			nextStep = nextStr
		}
	}

	// Get previous step from history
	var previousStep string
	var lastHistory models.JourneyNavigationHistory
	if err := e.db.Where("session_id = ? AND to_step = ?", session.ID, session.CurrentStep).Order("timestamp DESC").First(&lastHistory).Error; err == nil {
		previousStep = lastHistory.FromStep
	}

	// Calculate progress (basic implementation)
	totalSteps := len(steps)
	currentStepNumber := e.getStepNumber(session.CurrentStep, steps)

	// Determine available actions
	actions := []string{"submit"}
	if previousStep != "" && previousStep != "START" {
		actions = append(actions, "back")
	}
	actions = append(actions, "cancel")

	return &JourneyResponse{
		JourneyID: fmt.Sprintf("%s_v%s", journey.Name, journey.Version),
		SessionID: session.SessionID,
		Context:   session.Context,
		Navigation: NavigationResponse{
			Current:   session.CurrentStep,
			Next:      nextStep,
			Previous:  previousStep,
			AllowBack: previousStep != "" && previousStep != "START",
			Progress: ProgressResponse{
				Step:  currentStepNumber,
				Total: totalSteps,
			},
		},
		Actions: actions,
	}, nil
}

// getStepNumber returns the step number for progress calculation
func (e *Engine) getStepNumber(currentStep string, steps map[string]interface{}) int {
	i := 1
	for stepName := range steps {
		if stepName == currentStep {
			return i
		}
		i++
	}
	return 1
}