.DEFAULT_GOAL := help

HOST ?= 127.0.0.1
PORT ?= 4321
NPM ?= npm
PRE_COMMIT ?= pre-commit

DOCKER ?= docker
BACKEND_DIR ?= ../backend
BACKEND_IMAGE ?= drakspire-api:local
BACKEND_CONTAINER ?= drakspire-api-mock
BACKEND_PORT ?= 8080
API_BASE_URL ?= http://localhost:$(BACKEND_PORT)

.PHONY: help setup install hooks dev dev-mock build preview preview-mock backend-mock-build backend-mock-up backend-mock-down backend-mock-logs format format-check lint check health verify pre-commit release-dry-run clean

help: ## Show available targets
	@awk 'BEGIN {FS = ":.*## "} /^[a-zA-Z0-9_-]+:.*## / {printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

setup: install hooks ## Run initial local setup (dependencies + pre-commit hooks)

install: ## Install Node dependencies
	$(NPM) install

hooks: ## Install local pre-commit Git hooks
	@if ! command -v $(PRE_COMMIT) >/dev/null 2>&1; then \
		echo "Error: '$(PRE_COMMIT)' CLI not found."; \
		echo "Install it first, e.g. 'pipx install pre-commit' or 'pip install pre-commit', then re-run 'make hooks'."; \
		exit 1; \
	fi
	$(PRE_COMMIT) install
	$(PRE_COMMIT) install --hook-type commit-msg

dev: ## Start local Astro dev server (override HOST/PORT as needed)
	$(NPM) run dev -- --host $(HOST) --port $(PORT)

backend-mock-build: ## Build the Go backend Docker image from BACKEND_DIR
	$(DOCKER) build -t $(BACKEND_IMAGE) $(BACKEND_DIR)

backend-mock-up: backend-mock-build ## Start containerized backend in JIRA_MODE=mock
	-$(DOCKER) rm -f $(BACKEND_CONTAINER) >/dev/null 2>&1
	$(DOCKER) run -d --name $(BACKEND_CONTAINER) -p $(BACKEND_PORT):8080 \
		-e JIRA_MODE=mock \
		-e CONFIG_PATH=/app/config.example.yaml \
		-e CORS_ALLOWED_ORIGIN="http://localhost:$(PORT),http://127.0.0.1:$(PORT)" \
		$(BACKEND_IMAGE)
	@echo "Mock backend running at $(API_BASE_URL) (container: $(BACKEND_CONTAINER))"

backend-mock-down: ## Stop and remove the mock backend container
	-$(DOCKER) rm -f $(BACKEND_CONTAINER) >/dev/null 2>&1

backend-mock-logs: ## Stream logs from the mock backend container
	$(DOCKER) logs -f $(BACKEND_CONTAINER)

dev-mock: backend-mock-up ## Start Docker mock backend and Astro dev server pointing to it
	PUBLIC_API_BASE_URL=$(API_BASE_URL) $(NPM) run dev -- --host $(HOST) --port $(PORT)

build: ## Build the static site into ./dist/
	$(NPM) run build

preview: build ## Build and serve ./dist/ locally (override HOST/PORT as needed)
	$(NPM) run preview -- --host $(HOST) --port $(PORT)

preview-mock: backend-mock-up ## Start Docker mock backend, build static ./dist/, and serve it
	PUBLIC_API_BASE_URL=$(API_BASE_URL) $(NPM) run build
	$(NPM) run health
	$(NPM) run preview -- --host $(HOST) --port $(PORT)

format: ## Format repository files with Prettier
	$(NPM) run format

format-check: ## Verify Prettier formatting without modifying files
	$(NPM) run format:check

lint: ## Run ESLint across JS, TS, and Astro files
	$(NPM) run lint

check: ## Run astro check for TypeScript and Astro diagnostics
	$(NPM) run check

health: ## Run post-build static health checks on ./dist/
	$(NPM) run health

verify: ## Run full CI verification suite (format, lint, check, build, health)
	$(NPM) run verify

pre-commit: ## Run all pre-commit hooks across all files
	@if ! command -v $(PRE_COMMIT) >/dev/null 2>&1; then \
		echo "Error: '$(PRE_COMMIT)' CLI not found."; \
		echo "Install it first, e.g. 'pipx install pre-commit' or 'pip install pre-commit', then re-run 'make pre-commit'."; \
		exit 1; \
	fi
	$(PRE_COMMIT) run --all-files

release-dry-run: ## Preview the next semantic-release version and notes locally
	$(NPM) run release:dry-run

clean: ## Remove generated ./dist/ and ./.astro/ directories
	rm -rf dist .astro
