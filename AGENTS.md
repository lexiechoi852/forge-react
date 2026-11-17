## Environment Variable Security

- Use .env.example to understand environment configuration.
- Never read or display the actual .env file.
- DATABASE_URL contains sensitive database credentials.
- NEON_AUTH_BASE_URL and NEON_AUTH_JWKS_URL are public endpoints.
- Do not print environment variable values in logs.

## Project Guidance

- Preserve existing working functionality.
- Follow established code conventions.
- Prefer small, incremental changes.
- Do not introduce unnecessary dependencies.
- Write or update tests for behavior changes.
- Never overwrite user data or run destructive database operations.
- Ask for approval before changing application source code.
- Review potential regression risks before implementing changes.
- Keep secrets out of source, documentation, logs, and command output. Use only `.env.example` for configuration names and descriptions.
- The current workspace is a React, TypeScript, Vite, Tailwind CSS, and React Router frontend with Neon Auth wiring. Do not assume a backend is present; verify its repository and API contract before integrating.

## Commit Message Guidance

- When asked to generate a commit message, provide a concise subject followed by a short descriptive body; do not return only a one-line subject.
- Keep the body to one or two brief sentences or bullets that summarize the main changes and their purpose, based on the staged diff.
- Use a blank line between the subject and body. Do not include a body for unrelated details or speculate beyond the diff.
