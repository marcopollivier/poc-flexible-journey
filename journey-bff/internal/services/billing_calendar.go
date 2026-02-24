package services

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"time"
)

// BillingCalendarFetcher is the interface consumed by the journey engine.
// Using an interface keeps the engine testable and decoupled from the HTTP implementation.
type BillingCalendarFetcher interface {
	GetAvailableDates() ([]int, error)
}

// dueDatesResponse matches the billing-calendar JSON contract.
type dueDatesResponse struct {
	AvailableDates []int `json:"available_dates"`
}

// BillingCalendarClient is a thin HTTP client for the billing-calendar microservice.
type BillingCalendarClient struct {
	baseURL string
	client  *http.Client
}

// NewBillingCalendarClient creates a client pointing to baseURL (e.g. "http://billing-calendar:8081").
func NewBillingCalendarClient(baseURL string) *BillingCalendarClient {
	return &BillingCalendarClient{
		baseURL: baseURL,
		client:  &http.Client{Timeout: 5 * time.Second},
	}
}

// GetAvailableDates calls GET /available-dates and returns the sorted list of days.
func (b *BillingCalendarClient) GetAvailableDates() ([]int, error) {
	url := fmt.Sprintf("%s/available-dates", b.baseURL)
	log.Printf("[BILLING-CALENDAR] Chamando %s", url)

	resp, err := b.client.Get(url)
	if err != nil {
		return nil, fmt.Errorf("billing-calendar request failed: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("billing-calendar returned status %d", resp.StatusCode)
	}

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read billing-calendar response: %w", err)
	}

	var result dueDatesResponse
	if err := json.Unmarshal(body, &result); err != nil {
		return nil, fmt.Errorf("failed to parse billing-calendar response: %w", err)
	}

	log.Printf("[BILLING-CALENDAR] Datas disponiveis: %v", result.AvailableDates)
	return result.AvailableDates, nil
}
