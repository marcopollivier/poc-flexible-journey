-- Initialize database with sample journey configuration

INSERT INTO journeys (id, name, version, config, is_active, created_at, updated_at) VALUES 
(
  gen_random_uuid(),
  'credit_acquisition',
  '1.0.0',
  '{
    "journey": {
      "name": "credit_acquisition",
      "version": "1.0.0",
      "steps": {
        "DOCUMENT_INPUT": {
          "type": "form",
          "data_requirements": ["document_number", "document_type"],
          "validations": ["document_format", "document_exists"],
          "next_rules": [
            {
              "condition": "document_valid == true",
              "next": "CREDIT_ANALYSIS",
              "context_updates": {
                "document.status": "validated",
                "document.number": "{{document_number}}"
              }
            },
            {
              "condition": "document_valid == false",
              "next": "DOCUMENT_ERROR",
              "context_updates": {
                "error.type": "invalid_document"
              }
            }
          ]
        },
        "CREDIT_ANALYSIS": {
          "type": "processing",
          "auto_advance": true,
          "next_rules": [
            {
              "condition": "credit_approved == true",
              "next": "CREDIT_LIMIT_CONFIRMATION",
              "context_updates": {
                "credit.status": "approved",
                "credit.limit": "{{approved_limit}}"
              }
            },
            {
              "condition": "credit_approved == false",
              "next": "CREDIT_DENIED",
              "context_updates": {
                "credit.status": "denied",
                "credit.reason": "{{denial_reason}}"
              }
            }
          ]
        },
        "CREDIT_LIMIT_CONFIRMATION": {
          "type": "form",
          "data_requirements": ["limit_confirmation"],
          "next": "INSTALLMENT_SELECTION"
        },
        "INSTALLMENT_SELECTION": {
          "type": "form",
          "data_requirements": ["selected_installments"],
          "next": "CONTRACT_TERMS"
        },
        "CONTRACT_TERMS": {
          "type": "form",
          "data_requirements": ["terms_accepted"],
          "next": "FINAL_CONFIRMATION"
        },
        "FINAL_CONFIRMATION": {
          "type": "form",
          "data_requirements": ["final_confirmation"],
          "next": "COMPLETED"
        },
        "COMPLETED": {
          "type": "end"
        },
        "DOCUMENT_ERROR": {
          "type": "error",
          "next": "DOCUMENT_INPUT"
        },
        "CREDIT_DENIED": {
          "type": "end"
        }
      }
    }
  }',
  true,
  NOW(),
  NOW()
);