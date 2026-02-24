package journey

import (
	"fmt"
	"log"
	"time"

	"github.com/google/uuid"
	"github.com/marcopollivier/poc-journey/journey-bff/internal/models"
	"gorm.io/gorm"
)

// BillingCalendarFetcher is implemented by the billing-calendar HTTP client.
// Defined here so the engine stays decoupled from the concrete HTTP package.
type BillingCalendarFetcher interface {
	GetAvailableDates() ([]int, error)
}

type Engine struct {
	db              *gorm.DB
	billingCalendar BillingCalendarFetcher
}

func NewEngine(db *gorm.DB, billingCalendar BillingCalendarFetcher) *Engine {
	return &Engine{db: db, billingCalendar: billingCalendar}
}

// StartJourney initializes a new journey session
func (e *Engine) StartJourney(journeyName, version, userID string, initialContext map[string]interface{}) (*JourneyResponse, error) {
	log.Printf("\n=== 🚀 [ENGINE.StartJourney] ===")
	log.Printf("🚀 [ENGINE.StartJourney] journey=%s version=%q userID=%s", journeyName, version, userID)

	// Find journey configuration
	var journey models.Journey
	query := e.db.Where("name = ? AND is_active = true", journeyName)
	if version != "" {
		query = query.Where("version = ?", version)
	} else {
		// Get latest version
		query = query.Order("created_at DESC")
	}

	log.Printf("🔍 [ENGINE.StartJourney] Buscando jornada no banco...")
	if err := query.First(&journey).Error; err != nil {
		log.Printf("❌ [ENGINE.StartJourney] Jornada não encontrada: journey=%s err=%v", journeyName, err)
		return nil, fmt.Errorf("journey not found: %w", err)
	}
	log.Printf("✅ [ENGINE.StartJourney] Jornada encontrada: name=%s version=%s id=%s", journey.Name, journey.Version, journey.ID)

	// Create session
	sessionID := uuid.New().String()
	context := make(models.JSON)

	// Merge journey's initial_context first
	if journeyConfig, ok := journey.Config["journey"].(map[string]interface{}); ok {
		if journeyInitialContext, ok := journeyConfig["initial_context"].(map[string]interface{}); ok {
			for k, v := range journeyInitialContext {
				context[k] = v
			}
			log.Printf("📋 [ENGINE.StartJourney] Contexto base da jornada merged: %d chave(s)", len(journeyInitialContext))
		}
	}

	// Override with provided initialContext
	if initialContext != nil {
		for k, v := range initialContext {
			context[k] = v
		}
		log.Printf("📋 [ENGINE.StartJourney] InitialContext do usuário merged: %d chave(s) %v", len(initialContext), initialContext)
	}

	// Get first step from journey config
	firstStep := e.getFirstStep(journey.Config)
	log.Printf("🎯 [ENGINE.StartJourney] Primeiro step resolvido: %s", firstStep)

	session := models.UserJourneySession{
		UserID:      userID,
		JourneyID:   journey.ID,
		SessionID:   sessionID,
		CurrentStep: firstStep,
		Context:     context,
		Status:      "active",
	}

	if err := e.db.Create(&session).Error; err != nil {
		log.Printf("❌ [ENGINE.StartJourney] Erro ao criar sessão: %v", err)
		return nil, fmt.Errorf("failed to create session: %w", err)
	}
	log.Printf("✅ [ENGINE.StartJourney] Sessão criada: session_id=%s step=%s", sessionID, firstStep)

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
	log.Printf("\n=== ➡️  [ENGINE.ProcessStep] ===")
	log.Printf("➡️  [ENGINE.ProcessStep] session=%s from=%s action=%s", sessionID, fromStep, action)

	// Get session
	var session models.UserJourneySession
	if err := e.db.Preload("Journey").Where("session_id = ?", sessionID).First(&session).Error; err != nil {
		log.Printf("❌ [ENGINE.ProcessStep] Sessão não encontrada: session=%s err=%v", sessionID, err)
		return nil, fmt.Errorf("session not found: %w", err)
	}
	log.Printf("🔍 [ENGINE.ProcessStep] Sessão encontrada: journey=%s step_atual=%s status=%s",
		session.Journey.Name, session.CurrentStep, session.Status)

	if session.Status != "active" {
		log.Printf("❌ [ENGINE.ProcessStep] Sessão inativa: session=%s status=%s", sessionID, session.Status)
		return nil, fmt.Errorf("session is not active")
	}

	// Validate current step
	if session.CurrentStep != fromStep {
		log.Printf("❌ [ENGINE.ProcessStep] Step mismatch: esperado=%s recebido=%s", session.CurrentStep, fromStep)
		return nil, fmt.Errorf("step mismatch: expected %s, got %s", session.CurrentStep, fromStep)
	}

	// Update context with payload
	if payload != nil {
		log.Printf("📋 [ENGINE.ProcessStep] Payload recebido: %v", payload)
		for k, v := range payload {
			session.Context[k] = v
		}
		log.Printf("📋 [ENGINE.ProcessStep] Contexto atualizado com %d chave(s) do payload", len(payload))
	} else {
		log.Printf("📋 [ENGINE.ProcessStep] Payload vazio")
	}

	// Determine next step
	nextStep, err := e.determineNextStep(&session, action, payload)
	if err != nil {
		log.Printf("❌ [ENGINE.ProcessStep] Erro ao determinar próximo step: %v", err)
		return nil, fmt.Errorf("failed to determine next step: %w", err)
	}
	log.Printf("🎯 [ENGINE.ProcessStep] Transição: %s → %s", fromStep, nextStep)

	// Enrich context when navigating into the DUE_DATE step
	if nextStep == "DUE_DATE" && e.billingCalendar != nil {
		log.Printf("🗓️  [ENGINE.ProcessStep] Buscando datas de vencimento no billing-calendar...")
		dates, bcErr := e.billingCalendar.GetAvailableDates()
		if bcErr != nil {
			log.Printf("⚠️  [ENGINE.ProcessStep] billing-calendar indisponível, continuando sem datas: %v", bcErr)
		} else {
			session.Context["available_due_dates"] = dates
			log.Printf("✅ [ENGINE.ProcessStep] Datas de vencimento adicionadas ao contexto: %v", dates)
		}
	}

	// Update session
	session.CurrentStep = nextStep
	session.UpdatedAt = time.Now()

	if err := e.db.Save(&session).Error; err != nil {
		log.Printf("❌ [ENGINE.ProcessStep] Erro ao salvar sessão: %v", err)
		return nil, fmt.Errorf("failed to update session: %w", err)
	}
	log.Printf("✅ [ENGINE.ProcessStep] Sessão salva: session=%s step=%s", sessionID, nextStep)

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
	log.Printf("🔍 [ENGINE.GetJourneyState] session=%s", sessionID)
	var session models.UserJourneySession
	if err := e.db.Preload("Journey").Where("session_id = ?", sessionID).First(&session).Error; err != nil {
		log.Printf("❌ [ENGINE.GetJourneyState] Sessão não encontrada: session=%s err=%v", sessionID, err)
		return nil, fmt.Errorf("session not found: %w", err)
	}
	log.Printf("✅ [ENGINE.GetJourneyState] Sessão encontrada: journey=%s step=%s", session.Journey.Name, session.CurrentStep)
	return e.buildJourneyResponse(&session, &session.Journey)
}
