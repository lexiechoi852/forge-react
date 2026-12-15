@AGENTS.md

## Why this project exists

Forge is a personal workout logger that will be deployed on a public website. It has two repos:

- `forge-react` (this repo): the React, TypeScript and Vite frontend.
- `forge-fastapi` (sibling folder `../forge-fastapi`): the FastAPI backend. It owns the API contract, the Neon Postgres schema and token verification.

Authentication uses Neon Auth. Data lives in Neon Postgres and is reached only through the backend.

The owner is building Forge to learn system design, agentic programming, and how a greenfield project becomes a working application. Understanding every layer from the bottom up matters more than speed.

## How to work in this repo

- Work one step at a time. Before starting a step, state what it is, why it comes next, which files it touches, and how it will be verified. Wait for approval before changing anything.
- After each step, explain what changed and why. Name the concepts involved (for example JWT, CORS or a React context), the alternatives you considered, and how the owner can verify the result themselves.
- Keep each diff small enough to read in one sitting. Do not bundle unrelated changes or do work that was not asked for.
- Treat the backend's schemas as the source of truth for request and response shapes. Read `../forge-fastapi` before writing code that calls the API.
