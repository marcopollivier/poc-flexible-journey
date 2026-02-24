package config

import (
	"os"
)

type Config struct {
	Port               string
	DatabaseURL        string
	LogLevel           string
	BillingCalendarURL string
}

func Load() *Config {
	return &Config{
		Port:               getEnv("PORT", "8080"),
		DatabaseURL:        getEnv("DATABASE_URL", "postgres://postgres:password@localhost:5432/journey_db?sslmode=disable"),
		LogLevel:           getEnv("LOG_LEVEL", "info"),
		BillingCalendarURL: getEnv("BILLING_CALENDAR_URL", "http://billing-calendar:8081"),
	}
}

func getEnv(key, defaultValue string) string {
	if value := os.Getenv(key); value != "" {
		return value
	}
	return defaultValue
}