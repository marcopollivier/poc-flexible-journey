.PHONY: help up down restart rebuild reset logs \
        test-smoke test-load test-stress test-soak

COMPOSE     = podman-compose
PODMAN      = podman
K6          = k6
RESULTS_DIR = load-test/results

# Show help
help:
	@echo "Comandos disponíveis:"
	@echo "  make up           - Sobe todos os containers"
	@echo "  make down         - Para todos os containers"
	@echo "  make restart      - Restart sem rebuild"
	@echo "  make rebuild      - Rebuild e restart do frontend (mudanças de UI)"
	@echo "  make reset        - Hard reset: destrói tudo e sobe do zero"
	@echo "  make logs         - Exibe logs de todos os serviços"
	@echo ""
	@echo "Testes de carga (requer k6 instalado — brew install k6):"
	@echo "  make test-smoke   - Smoke test (1 VU, valida corretude)"
	@echo "  make test-load    - Load test progressivo até 50 VUs (~4 min)"
	@echo "  make test-stress  - Stress test até ponto de ruptura (~3.5 min)"
	@echo "  make test-soak    - Soak test 15 min (detecta degradação temporal)"

# Sobe todos os containers
up:
	$(COMPOSE) up -d

# Para todos os containers
down:
	$(COMPOSE) down

# Restart sem rebuild
restart:
	$(COMPOSE) stop
	$(COMPOSE) up -d

# Rebuild e restart apenas do frontend (mais rápido para mudanças de UI)
rebuild:
	$(COMPOSE) build --no-cache journey-frontend
	$(PODMAN) stop journey-frontend-app 2>/dev/null || true
	$(PODMAN) rm journey-frontend-app 2>/dev/null || true
	$(COMPOSE) up -d

# Hard reset: destrói volumes, remove containers e imagens, reconstrói tudo do zero
reset:
	$(COMPOSE) down 2>/dev/null || true
	$(PODMAN) stop postgres-journey journey-bff-app billing-calendar-app journey-frontend-app 2>/dev/null || true
	$(PODMAN) rm postgres-journey journey-bff-app billing-calendar-app journey-frontend-app 2>/dev/null || true
	$(PODMAN) volume rm acquisition-journey-bff_postgres_data 2>/dev/null || true
	$(PODMAN) rmi $$($(PODMAN) images -q --filter "reference=*acquisition-journey-bff*") 2>/dev/null || true
	$(COMPOSE) build --no-cache
	$(COMPOSE) up -d

# Exibe logs de todos os serviços
logs:
	$(COMPOSE) logs -f

# ──────────────────────────────────────────────
# Testes de carga (k6)
# ──────────────────────────────────────────────

$(RESULTS_DIR):
	mkdir -p $(RESULTS_DIR)

# Smoke: valida que os dois fluxos funcionam antes de qualquer carga real
test-smoke: $(RESULTS_DIR)
	$(K6) run load-test/k6/smoke.js

# Load: carga progressiva — mede throughput e latência em steady-state
test-load: $(RESULTS_DIR)
	$(K6) run --out json=$(RESULTS_DIR)/load.json load-test/k6/load.js

# Stress: arrival-rate crescente até ponto de ruptura
test-stress: $(RESULTS_DIR)
	$(K6) run --out json=$(RESULTS_DIR)/stress.json load-test/k6/stress.js

# Soak: 15 minutos com carga constante — detecta memory/connection leaks
test-soak: $(RESULTS_DIR)
	$(K6) run --out json=$(RESULTS_DIR)/soak.json load-test/k6/soak.js
