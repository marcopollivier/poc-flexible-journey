package journey

import (
	"fmt"
	"log"
	"strings"

	"github.com/marcopollivier/poc-journey/journey-bff/internal/models"
)

// getFirstStep extracts the first step from journey configuration
func (e *Engine) getFirstStep(config models.JSON) string {
	journeyConfig, ok := config["journey"].(map[string]interface{})
	if !ok {
		return "START"
	}
	steps, ok := journeyConfig["steps"].(map[string]interface{})
	if !ok {
		return "START"
	}
	return findFirstStepInMap(steps)
}

// findFirstStepInMap finds the entry-point step deterministically.
// Strategy: the first step is the one that no other step points to as "next".
func findFirstStepInMap(steps map[string]interface{}) string {
	log.Printf("🔍 [ENGINE.findFirstStep] Resolvendo entry-point entre %d steps...", len(steps))

	// 1. Explicit entry type takes priority
	for stepName, stepConfig := range steps {
		if sc, ok := stepConfig.(map[string]interface{}); ok {
			if stepType, exists := sc["type"].(string); exists && stepType == "entry" {
				log.Printf("🎯 [ENGINE.findFirstStep] Entry type explícito encontrado: %s", stepName)
				return stepName
			}
		}
	}

	// 2. Find the step not referenced as 'next' by any other step
	referenced := make(map[string]bool)
	for _, stepConfig := range steps {
		if sc, ok := stepConfig.(map[string]interface{}); ok {
			if next, exists := sc["next"].(string); exists {
				referenced[next] = true
			}
		}
	}
	log.Printf("🔍 [ENGINE.findFirstStep] Steps referenciados como 'next': %v", referenced)
	for stepName := range steps {
		if !referenced[stepName] {
			log.Printf("🎯 [ENGINE.findFirstStep] Entry-point determinado (não referenciado): %s", stepName)
			return stepName
		}
	}

	log.Printf("⚠️  [ENGINE.findFirstStep] Nenhum entry-point encontrado, fallback: START")
	return "START" // ultimate fallback
}

// determineNextStep determines the next step based on current state and rules
func (e *Engine) determineNextStep(session *models.UserJourneySession, action string, payload map[string]interface{}) (string, error) {
	log.Printf("🔍 [ENGINE.determineNextStep] step=%s action=%s", session.CurrentStep, action)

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
		log.Printf("📋 [ENGINE.determineNextStep] Usando next_rules para step=%s", session.CurrentStep)
		return e.evaluateNextRules(nextRules, session.Context, payload)
	}

	// Simple next step
	if nextStep, exists := currentStepConfig["next"]; exists {
		if nextStepStr, ok := nextStep.(string); ok {
			log.Printf("📋 [ENGINE.determineNextStep] Usando 'next' direto: %s → %s", session.CurrentStep, nextStepStr)
			return nextStepStr, nil
		}
	}

	log.Printf("⚠️  [ENGINE.determineNextStep] Sem 'next' definido para step=%s, fallback: END", session.CurrentStep)
	return "END", nil // Default to END if no rules match
}

// evaluateNextRules evaluates the next_rules to determine the next step
func (e *Engine) evaluateNextRules(nextRules interface{}, context models.JSON, payload map[string]interface{}) (string, error) {
	rules, ok := nextRules.([]interface{})
	if !ok {
		return "", fmt.Errorf("invalid next_rules format")
	}
	log.Printf("🔍 [ENGINE.evaluateNextRules] Avaliando %d regra(s)...", len(rules))

	// Merge context and payload for evaluation
	evalContext := make(map[string]interface{})
	for k, v := range context {
		evalContext[k] = v
	}
	for k, v := range payload {
		evalContext[k] = v
	}

	for i, rule := range rules {
		ruleMap, ok := rule.(map[string]interface{})
		if !ok {
			continue
		}

		condition, hasCondition := ruleMap["condition"].(string)
		next, hasNext := ruleMap["next"].(string)

		if !hasCondition || !hasNext {
			log.Printf("⚠️  [ENGINE.evaluateNextRules] Regra %d malformada (sem condition ou next), pulando", i)
			continue
		}
		log.Printf("📋 [ENGINE.evaluateNextRules] Regra %d: condition=%q → next=%s", i, condition, next)

		// Simple condition evaluation (you might want to use a proper expression evaluator)
		if e.evaluateCondition(condition, evalContext) {
			log.Printf("✅ [ENGINE.evaluateNextRules] Condição verdadeira → próximo step: %s", next)
			// Apply context updates if present
			if contextUpdates, exists := ruleMap["context_updates"]; exists {
				e.applyContextUpdates(contextUpdates, evalContext, context)
			}
			return next, nil
		}
		log.Printf("📋 [ENGINE.evaluateNextRules] Regra %d: condição falsa, continuando...", i)
	}

	log.Printf("⚠️  [ENGINE.evaluateNextRules] Nenhuma regra matched, fallback: END")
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
			log.Printf("⚠️  [ENGINE.evaluateCondition] Formato inválido para ==: %q", condition)
			return false
		}

		left := strings.TrimSpace(parts[0])
		right := strings.TrimSpace(parts[1])

		// Remove quotes from right side
		right = strings.Trim(right, `"`)

		// Get value from context
		if val, exists := context[left]; exists {
			result := fmt.Sprintf("%v", val) == right
			log.Printf("📋 [ENGINE.evaluateCondition] %s == %q | contexto[%s]=%v | resultado=%v", left, right, left, val, result)
			return result
		}
		log.Printf("⚠️  [ENGINE.evaluateCondition] Chave %q não encontrada no contexto", left)
	}

	// Handle direct boolean values
	if val, exists := context[condition]; exists {
		if boolVal, ok := val.(bool); ok {
			log.Printf("📋 [ENGINE.evaluateCondition] bool %q = %v", condition, boolVal)
			return boolVal
		}
	}

	log.Printf("⚠️  [ENGINE.evaluateCondition] Condição não avaliada: %q → false", condition)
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

	// Calculate progress (basic implementation)
	totalSteps := len(steps)
	currentStepNumber := e.getStepNumber(session.CurrentStep, steps)
	log.Printf("📊 [ENGINE.buildResponse] session=%s step=%s (%d/%d) type=%s next=%q",
		session.SessionID, session.CurrentStep, currentStepNumber, totalSteps,
		currentStepConfig["type"], nextStep)

	// Determine available actions
	actions := []string{"submit", "cancel"}

	return &JourneyResponse{
		JourneyID:  fmt.Sprintf("%s_v%s", journey.Name, journey.Version),
		SessionID:  session.SessionID,
		Context:    session.Context,
		StepConfig: currentStepConfig,
		Navigation: NavigationResponse{
			Current: session.CurrentStep,
			Next:    nextStep,
			Progress: ProgressResponse{
				Step:  currentStepNumber,
				Total: totalSteps,
			},
		},
		Actions: actions,
	}, nil
}

// getStepNumber returns the step number by walking the chain from entry to currentStep.
// This is deterministic regardless of Go map iteration order.
func (e *Engine) getStepNumber(currentStep string, steps map[string]interface{}) int {
	first := findFirstStepInMap(steps)
	step := first
	num := 1
	for step != "" {
		if step == currentStep {
			return num
		}
		sc, ok := steps[step].(map[string]interface{})
		if !ok {
			break
		}
		next, ok := sc["next"].(string)
		if !ok {
			break
		}
		step = next
		num++
		if num > 100 { // guard against cycles
			break
		}
	}
	return 1
}