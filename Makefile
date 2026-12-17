.PHONY: help install dev build lint format preview clean test test-e2e check

# Variables
NODE_VERSION := 24
PNPM := pnpm

# Colores para output
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[0;33m
NC := \033[0m # No Color

help:
	@echo "$(BLUE)MV-App - Makefile Commands$(NC)"
	@echo "$(YELLOW)Node.js Version Required: $(NODE_VERSION)$(NC)"
	@echo ""
	@echo "$(GREEN)Available commands:$(NC)"
	@echo "  $(BLUE)make install$(NC)      - Install project dependencies"
	@echo "  $(BLUE)make dev$(NC)          - Start development server"
	@echo "  $(BLUE)make build$(NC)        - Build project for production"
	@echo "  $(BLUE)make preview$(NC)      - Preview production build"
	@echo "  $(BLUE)make lint$(NC)         - Run ESLint"
	@echo "  $(BLUE)make lint-fix$(NC)     - Fix ESLint errors automatically"
	@echo "  $(BLUE)make format$(NC)       - Format code with Prettier"
	@echo "  $(BLUE)make test$(NC)         - Run the Vitest test suite"
	@echo "  $(BLUE)make test-e2e$(NC)     - Run Playwright end-to-end tests"
	@echo "  $(BLUE)make clean$(NC)        - Clean build artifacts"
	@echo "  $(BLUE)make check$(NC)        - Run lint and type checks"
	@echo ""

check-node:
	@node --version | grep -q "v$(NODE_VERSION)" || (echo "$(YELLOW)Warning: Node.js version $(NODE_VERSION).x is recommended$(NC)" && echo "Current version: $$(node --version)")

install: check-node
	@echo "$(GREEN)Installing dependencies...$(NC)"
	$(PNPM) install

dev: check-node
	@echo "$(GREEN)Starting development server...$(NC)"
	$(PNPM) dev

build: check-node
	@echo "$(GREEN)Building for production...$(NC)"
	$(PNPM) build

preview: check-node
	@echo "$(GREEN)Previewing production build...$(NC)"
	$(PNPM) preview

lint:
	@echo "$(GREEN)Running ESLint...$(NC)"
	$(PNPM) lint

lint-fix:
	@echo "$(GREEN)Fixing ESLint errors...$(NC)"
	$(PNPM) eslint . --fix

format:
	@echo "$(GREEN)Formatting code...$(NC)"
	$(PNPM) format

test:
	@echo "$(GREEN)Running Vitest tests...$(NC)"
	$(PNPM) test

test-e2e: build
	@echo "$(GREEN)Running Playwright end-to-end tests...$(NC)"
	$(PNPM) test:e2e

check:
	@echo "$(GREEN)Running checks (TypeScript + ESLint)...$(NC)"
	$(PNPM) run check

clean:
	@echo "$(GREEN)Cleaning build artifacts...$(NC)"
	rm -rf dist node_modules/.vite
	@echo "$(GREEN)Clean complete$(NC)"
