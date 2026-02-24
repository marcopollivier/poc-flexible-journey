package main

import (
	"encoding/json"
	"log"
	"math/rand"
	"net/http"
	"os"
	"sort"
	"time"
)

// DueDatesResponse is the payload returned by GET /available-dates
type DueDatesResponse struct {
	AvailableDates []int `json:"available_dates"`
}

func main() {
	port := os.Getenv("PORT")
	if port == "" {
		port = "8081"
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /available-dates", handleAvailableDates)
	mux.HandleFunc("GET /health", handleHealth)

	log.Printf("🗓️  billing-calendar listening on :%s", port)
	if err := http.ListenAndServe(":"+port, mux); err != nil {
		log.Fatal(err)
	}
}

// handleAvailableDates returns 5 unique random days between 1 and 30, sorted ascending.
func handleAvailableDates(w http.ResponseWriter, r *http.Request) {
	log.Printf("📥 [billing-calendar] GET /available-dates from %s", r.RemoteAddr)

	rng := rand.New(rand.NewSource(time.Now().UnixNano()))

	selected := make(map[int]bool, 5)
	for len(selected) < 5 {
		day := rng.Intn(30) + 1 // [1, 30]
		selected[day] = true
	}

	dates := make([]int, 0, 5)
	for day := range selected {
		dates = append(dates, day)
	}
	sort.Ints(dates)

	log.Printf("📤 [billing-calendar] Datas sorteadas: %v", dates)

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(DueDatesResponse{AvailableDates: dates}); err != nil {
		log.Printf("❌ [billing-calendar] Encode error: %v", err)
	}
}

func handleHealth(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"status": "ok", "service": "billing-calendar"})
}
