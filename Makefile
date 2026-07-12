.PHONY: setup dev build start lint format db-generate db-migrate db-push db-clear docker-up docker-down docker-clear-db docker-reset

# Default target runs local development server
all: dev

# --- Local Development ---

setup:
	cp -n .env.example .env.local || true
	bun install
	docker compose up postgres -d

dev:
	bun dev

build:
	bun run build

start:
	bun run start

lint:
	bun lint

format:
	bun run format

# --- Database Commands ---

db-generate:
	bun run db:generate

db-migrate:
	bun run db:migrate

db-push:
	bun run db:push

db-clear:
	bun run db:clear

# --- Docker Operations ---

docker-up:
	docker compose up --build -d

docker-down:
	docker compose down

docker-clear-db:
	docker compose exec web bun run db:clear

docker-reset:
	docker compose down -v
	docker compose up --build -d
