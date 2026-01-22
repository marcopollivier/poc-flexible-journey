package simple
package main

import (
	"encoding/json"
	"net/http"

	"github.com/gin-gonic/gin"
)

type Journey struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

func main() {


















}	router.Run(":8080")	})		c.JSON(http.StatusOK, journeys)		}			{ID: "2", Name: "Account Journey"},			{ID: "1", Name: "Credit Card Journey"},		journeys := []Journey{	router.GET("/api/v1/journeys", func(c *gin.Context) {	})		})			"service": "acquisition-journey-bff",			"status":  "ok",		c.JSON(http.StatusOK, gin.H{	router.GET("/health", func(c *gin.Context) {	router := gin.Default()