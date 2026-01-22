package journey

import (
	"errors"
	"fmt"
	"strconv"
	"strings"
)

// RuleEngine avalia condições e regras de navegação
type RuleEngine struct{}

func NewRuleEngine() *RuleEngine {
	return &RuleEngine{}
}

// EvaluateCondition avalia uma condição booleana baseada no contexto
func (re *RuleEngine) EvaluateCondition(condition string, context map[string]interface{}) (bool, error) {
	if condition == "" {
		return true, nil
	}

	// Parse e avalia a condição
	return re.evaluateExpression(condition, context)
}

// evaluateExpression avalia uma expressão simples
func (re *RuleEngine) evaluateExpression(expr string, context map[string]interface{}) (bool, error) {
	expr = strings.TrimSpace(expr)

	// Suporte para operadores básicos
	if strings.Contains(expr, "&&") {
		parts := strings.Split(expr, "&&")
		for _, part := range parts {
			result, err := re.evaluateExpression(strings.TrimSpace(part), context)
			if err != nil {
				return false, err
			}
			if !result {
				return false, nil
			}
		}
		return true, nil
	}

	if strings.Contains(expr, "||") {
		parts := strings.Split(expr, "||")
		for _, part := range parts {
			result, err := re.evaluateExpression(strings.TrimSpace(part), context)
			if err != nil {
				continue
			}
			if result {
				return true, nil
			}
		}
		return false, nil
	}

	// Avalia operadores de comparação
	return re.evaluateComparison(expr, context)
}

// evaluateComparison avalia operadores de comparação
func (re *RuleEngine) evaluateComparison(expr string, context map[string]interface{}) (bool, error) {
	// Operadores suportados: ==, !=, >, <, >=, <=, contains, exists

	operators := []string{">=", "<=", "!=", "==", ">", "<", "contains", "exists"}

	for _, op := range operators {
		if strings.Contains(expr, op) {
			return re.applyOperator(expr, op, context)
		}
	}

	// Se não há operador, verifica se é uma variável booleana
	if value, exists := context[expr]; exists {
		if boolVal, ok := value.(bool); ok {
			return boolVal, nil
		}
		// Se não é booleano, considera true se não é nil/empty
		return value != nil && value != "", nil
	}

	return false, errors.New("invalid expression")
}

// applyOperator aplica um operador específico
func (re *RuleEngine) applyOperator(expr, operator string, context map[string]interface{}) (bool, error) {
	parts := strings.Split(expr, operator)
	if len(parts) != 2 {
		return false, fmt.Errorf("invalid expression format: %s", expr)
	}

	left := strings.TrimSpace(parts[0])
	right := strings.TrimSpace(parts[1])

	// Remove aspas se existirem
	right = strings.Trim(right, "\"'")

	// Busca o valor da variável no contexto
	leftValue, exists := context[left]
	if !exists && operator != "exists" {
		return false, fmt.Errorf("variable %s not found in context", left)
	}

	switch operator {
	case "exists":
		return exists, nil

	case "==":
		return re.compareValues(leftValue, right, "==")

	case "!=":
		result, err := re.compareValues(leftValue, right, "==")
		return !result, err

	case ">":
		return re.compareValues(leftValue, right, ">")

	case "<":
		return re.compareValues(leftValue, right, "<")

	case ">=":
		return re.compareValues(leftValue, right, ">=")

	case "<=":
		return re.compareValues(leftValue, right, "<=")

	case "contains":
		leftStr := fmt.Sprintf("%v", leftValue)
		return strings.Contains(leftStr, right), nil
	}

	return false, fmt.Errorf("unsupported operator: %s", operator)
}

// compareValues compara dois valores
func (re *RuleEngine) compareValues(left interface{}, rightStr string, operator string) (bool, error) {
	leftStr := fmt.Sprintf("%v", left)

	switch operator {
	case "==":
		return leftStr == rightStr, nil

	case ">", "<", ">=", "<=":
		// Tenta comparação numérica
		leftNum, leftErr := strconv.ParseFloat(leftStr, 64)
		rightNum, rightErr := strconv.ParseFloat(rightStr, 64)

		if leftErr == nil && rightErr == nil {
			return re.compareNumbers(leftNum, rightNum, operator), nil
		}

		// Fallback para comparação de strings
		return re.compareStrings(leftStr, rightStr, operator), nil
	}

	return false, fmt.Errorf("unsupported comparison operator: %s", operator)
}

// compareNumbers compara números
func (re *RuleEngine) compareNumbers(left, right float64, operator string) bool {
	switch operator {
	case ">":
		return left > right
	case "<":
		return left < right
	case ">=":
		return left >= right
	case "<=":
		return left <= right
	}
	return false
}

// compareStrings compara strings
func (re *RuleEngine) compareStrings(left, right string, operator string) bool {
	switch operator {
	case ">":
		return left > right
	case "<":
		return left < right
	case ">=":
		return left >= right
	case "<=":
		return left <= right
	}
	return false
}
