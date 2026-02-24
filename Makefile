.PHONY: help up down restart rebuild reset logs

COMPOSE = podman-compose
PODMAN  = podman

# Show help
help:
	@echo "Comandos disponíveis:"
	@echo "  make up       - Sobe todos os containers"
	@echo "  make down     - Para todos os containers"
	@echo "  make restart  - Restart sem rebuild"
	@echo "  make rebuild  - Rebuild e restart do frontend (mudanças de UI)"
	@echo "  make reset    - Hard reset: destrói tudo e sobe do zero"
	@echo "  make logs     - Exibe logs de todos os serviços"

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
