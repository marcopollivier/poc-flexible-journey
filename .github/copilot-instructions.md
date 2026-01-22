# AI Agent Instructions for Acquisition Journey BFF

## Architecture Overview

This is a **Journey Engine BFF (Backend For Frontend)** built in Go that manages dynamic acquisition journeys with intelligent screen routing. The system handles multi-product acquisition flows with conditional navigation based on business rules.

### "Big Picture" Data Flow Architecture

The system implements a **State Machine Pattern** with context-aware transitions:

```
Frontend Request → Gin Router → Journey Handler → Journey Engine
                                                       ↓
Rule Engine ← Screen Repository ← MongoDB Collections
     ↓
Navigation Decision → UserJourneyState Update → Response
```

**Why this architecture?**

- Separates business rules from presentation logic
- Enables A/B testing and dynamic flow changes without code deployment
- Supports multiple products with shared infrastructure but different flows
- Maintains user state consistency across sessions

### Core Components Deep Dive

- **Journey Engine** (`internal/journey/engine.go`): 311-line state machine that orchestrates screen transitions, validates prerequisites, and manages user progress. Critical methods: `StartJourney()`, `NavigateToScreen()`, `GetCurrentScreen()`
- **Rule Engine** (`internal/journey/rule_engine.go`): 191-line expression parser supporting logical operators. Recursively evaluates conditions like `personal_data_valid && age >= 18 && product.type == "premium"`
- **Repository Layer** (`internal/repository/`): MongoDB abstraction with proper error handling and connection pooling. Each repository handles a specific domain aggregate
- **Handler Layer** (`internal/api/`): Gin-based REST API with middleware for CORS, logging, and recovery. Transforms HTTP requests to domain operations

## Key Patterns & Conventions

### Journey Flow State Machine

```
Journey Definition (Static) → User Journey State (Dynamic) → Screen Transitions (Context-Driven)
```

**Critical Pattern**: The system separates static journey definitions from dynamic user state:

- **Journey** = Template/Blueprint (immutable)
- **UserJourneyState** = Instance/Execution (mutable)
- **Screen** = Node with business rules and UI metadata

### Cross-Component Communication Patterns

#### Repository Pattern with MongoDB

- All repositories implement consistent error handling: `mongo.ErrNoDocuments` → domain-specific errors
- Connection pooling managed by `db.MongoDB` singleton
- Indexes defined in `scripts/init-mongo.js` - **CRITICAL**: Always check index requirements when adding queries

#### Context Propagation

- HTTP context flows through all layers: `gin.Context` → `context.Context` → MongoDB operations
- User context stored in `UserJourneyState.Context` map - this is where dynamic data lives
- Rule evaluation context combines user data, form inputs, and product configurations

### Project-Specific Conventions (Different from Standard Go)

#### MongoDB Integration

- Uses primitive.ObjectID for all document IDs (not UUIDs)
- Document embedding preferred over references (see `ProductRule` in `Screen`)
- Soft deletes not implemented - documents are permanently deleted

#### Error Handling Strategy

```go
// Pattern: Domain error wrapping
if err == mongo.ErrNoDocuments {
    return nil, journey.ErrJourneyNotFound
}
// NOT standard Go error handling - uses domain-specific error types
```

#### API Response Structure

- **Consistent envelope**: All responses include `data`, `error`, `meta` fields
- **Context inclusion**: Navigation responses always include next available screens and progress
- **State exposure**: Current user state is always returned for client-side hydration

## Critical Developer Workflows

### Local Development Setup (Non-obvious commands)

```bash
# REQUIRED: Install Air for hot reload (not in go.mod)
go install github.com/cosmtrek/air@latest

# REQUIRED: Start dependencies first (MongoDB must be running)
make docker-up

# Wait for MongoDB to initialize (check logs)
docker logs acquisition-journey-mongo

# Seed data MUST run after MongoDB is ready
make seed

# Only then start development server
make dev
```

**Critical debugging workflow:**

````Complex Business Logic Patterns

### Multi-Layer Dependency System

**Screen Dependencies** (requires deep architectural understanding):
```go
// Prerequisites: Linear dependencies (must complete A before B)
Prerequisites: ["welcome", "personal_data"]

// Dependencies: Inverse relationships (if A changes, invalidate B)
Dependencies: ["document_upload", "final_review"]

// ProductRules: Product-specific overrides
ProductRules: [
  {ProductID: "credit_card", Enabled: true, Config: {...}},
  {ProductID: "personal_loan", Enabled: false}
]
````

**Why this complexity?** Supports dynamic journey modification without breaking user flows.

### Context-Driven State Transitions (Critical Pattern)

The system maintains **THREE** types of context:

1. **User Context** (`UserJourneyState.Context`) - persistent user data
2. **Navigation Context** (request payload) - form data and UI state
3. Integration Points & External Dependencies

### MongoDB Integration Patterns

**Connection Management:**

- Single connection pool managed by `db.MongoDB` struct
- Connection string supports MongoDB Atlas, local instances, and Docker
- **No connection retry logic** - application fails fast on DB unavailable

**Document Design Patterns:**

```go
// Embedded documents (preferred)
type Screen struct {
    ProductRules []ProductRule `bson:"product_rules"` // Embedded
}

// Referenced documents (used sparingly)
type UserJourneyState struct {
    JourneyID primitive.ObjectID `bson:"journey_id"` // Reference
}
```

**Index Strategy** (defined in `scripts/init-mongo.js`):

- Compound indexes for multi-field queries: `{product_id: 1, status: 1}`
- Unique constraints for business rules: `{user_id: 1, journey_id: 1}`
- **Performance**: Queries without proper indexes will be slow

### HTTP API Patterns & Client Integration

**API Flow Sequence** (reference `examples/api_examples.md`):

```bash
# 1. Initialize user session
POST /api/v1/journeys/start → {journey_id, initial_screen, available_actions}

# 2. Get current state (idempotent)
GET /api/v1/journeys/{id}/users/{user_id}/current → {current_screen, progress, context}

# 3. Navigate with business data
POST /api/v1/journeys/navigate → {next_screen, updated_state, validation_errors}
```

**Response Envelope Pattern:**

```json
{
  "screen": {...},           // Current screen definition
  "next_screens": [...],     // Available transitions
  "progress": 0.6,           // Journey completion percentage
  "context": {...}           // Current user context for client state
}
```

## Advanced Configuration & Environment Management

**Configuration Strategy** (`internal/config/config.go`):

```go
// Environment-specific defaults
DATABASE_URL="mongodb://localhost:27017/acquisition_journey"  // Dev
DATABASE_URL="mongodb+srv://prod.cluster.mongodb.net/prod"   // Prod
```

**Docker Environment:**

- `docker-compose.yml` includes Mongo Express for database inspection
- MongoDB initialization via `scripts/init-mongo.js` - runs once on container creation
- **Production**: Remove Mongo Express service for security

**Logging & Monitoring:**

- Gin middleware for request logging
- No structured logging (uses standard Go log package)
- No metrics/tracing integration - **opportunity for enhancement**

## Debugging & Troubleshooting Patterns

### Common Issues & Solutions

**"User journey not found" errors:**

```bash
# Check if journey was created correctly
db.user_journey_states.find({user_id: "problematic_user"})

# Verify journey-user relationship
db.journeys.find({_id: ObjectId("journey_id_here")})
```

**Rule evaluation failures:**

```bash
# Test rule engine with sample context
# No CLI tool - must debug through API calls or unit tests
```

**Performance debugging:**

```bash
# Check slow operations in MongoDB
db.setProfilingLevel(2)
db.system.profile.find().sort({ts: -1}).limit(5)
```

### Development vs Production Differences

**Development:**

- Auto-reload via Air
- Mongo Express UI enabled
- Sample data seeding
- Relaxed error handling

**Production considerations:**

- Graceful shutdown handling implemented
- Database connection pooling
- **Missing**: Health checks, metrics, request timeouts
  "requested_limit": 5000,
  "income_verified": true
  }
  }

````

### Rule Engine Architecture (Non-trivial Implementation)

**Expression Parser** supports nested conditions:
```go
// Simple conditions
"age >= 18"
"personal_data_valid"

// Complex business rules
"personal_data_valid && age >= 18 && income_verified"
"product.type == 'premium' || (age >= 21 && income > 5000)"

// Context variable resolution
"user.profile.age >= product.min_age"
````

**Critical Limitation**: Rule engine is NOT Turing-complete - no loops, functions, or complex data structures.

### Multi-Product Journey Orchestration

**Product-specific flows** handled via:

1. **ProductRules** in Screen definitions
2. **ProductID** in Journey selection
3. **Context variables** for product-specific logic

**Example**: Credit card vs Personal loan flows share 80% of screens but have different validation rules and prerequisites.

```go
// Screen can be enabled/disabled per product
ProductRules: []ProductRule{
  {ProductID: "credit_card", Enabled: true, Config: map[string]interface{}{
    "min_income": 2000,
    "required_documents": ["cpf", "income_proof"]
  }},
  {ProductID: "personal_loan", Enabled: false}, // Skip this screen
}
``
make test   # May fail if MongoDB not running

# Production-like testing
make docker-up
make seed
make test
```

### Key Entry Points & Service Boundaries

#### Application Bootstrap (`cmd/api/main.go`)

- Graceful shutdown handling for production deployment
- Database connection with retry logic
- Router setup with middleware chain

#### Data Seeding Strategy (`cmd/seed/main.go`)

- Creates realistic multi-product journey scenarios
- **Used by**: Development, testing, and demo environments
- **Dependencies**: Clean MongoDB instance

#### Core Business Logic (`internal/journey/engine.go`)

- **Service boundary**: Journey management operations
- **Dependencies**: Screen & UserState repositories, Rule engine
- **Critical methods**: Navigation validation, state transitions

## Important Business Logic

### Screen Dependencies

- `Prerequisites`: Must be completed before accessing
- `Dependencies`: Affected when this screen changes
- Product-specific rules via `ProductRules` array

### Context-Driven Navigation

Navigation requests include `context` map for rule evaluation:

```json
{
  "user_id": "user123",
  "target_screen": "document_upload",
  "context": { "personal_data_valid": true, "age": 25 }
}
```

### Rule Engine Expressions

- Supports: `&&`, `||`, `==`, `!=`, `>`, `<`, `>=`, `<=`
- Context variables: `user.age`, `form.valid`, `product.type`
- Example: `personal_data_valid && age >= 18 && product.type == "premium"`

## Testing & API Usage

Reference `examples/api_examples.md` for complete API flows. Common pattern:

1. `POST /journeys/start` with `user_id` + `product_id`
2. `GET /journeys/:id/users/:userId/current` to get current screen
3. `POST /journeys/navigate` with context to advance

## Configuration

Environment variables in `internal/config/config.go`:

- `PORT` (default: `:8080`)
- `DATABASE_URL` (default: `mongodb://localhost:27017/acquisition_journey`)
- `ENVIRONMENT` (default: `development`)
