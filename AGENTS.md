# To the Moon and Back: agent guide

Personal photography portfolio and blog for Jaisal Friedman. Next.js App Router, MUI + Tailwind, deployed on Vercel. Content lives in Sanity today and is served through Sanity's hosted GraphQL API. A migration to Payload CMS on Neon Postgres is planned; see [docs/plans/sanity-to-payload-migration.md](docs/plans/sanity-to-payload-migration.md) and the target architecture in [docs/architecture/payload-cms.md](docs/architecture/payload-cms.md). Until that lands, the Postgres pieces below (Docker, `DATABASE_URL`) are unused by app code.

## Toolchain

| Tool | Pinned by                       | Version |
| ---- | ------------------------------- | ------- |
| Node | `.node-version`                 | 26      |
| pnpm | `package.json` `packageManager` | 12.9.1  |

- Install with `pnpm install --frozen-lockfile`. corepack (bundled with Node 26) runs the pnpm version pinned in `package.json`, so a different global pnpm cannot rewrite `pnpm-lock.yaml`.
- Git worktrees created by the Claude desktop app get a worktree-level `core.hooksPath` pointing at the main checkout's `.husky/_`, so they would run the main checkout's hook files. `pnpm install` runs `prepare`, which removes that override so the worktree runs its own hooks. Until install has run, the main checkout's hooks run instead; they bootstrap from the current checkout, so the result is the same.
- The git hooks source [scripts/hook-env.sh](scripts/hook-env.sh), which activates the pinned node via nvm, runs the pinned pnpm via corepack, installs dependencies, loads env, and generates `src/gql` if missing. If a hook fails, fix the environment it complains about rather than pushing with `--no-verify`.

## Commands

| Command                      | What it does                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `pnpm run dev`               | Next dev server on http://localhost:3333 plus GraphQL codegen in watch mode                                  |
| `pnpm run dev-local`         | Starts the Postgres container, applies migrations, seeds an empty database, runs `pnpm run dev`              |
| `pnpm run dev-local:down`    | Stops the container. Data persists in the `db-data` volume; `docker compose down -v` wipes it                |
| `pnpm run payload:types`     | Regenerate `src/payload-types.ts` after changing a collection                                                |
| `pnpm run payload:importmap` | Regenerate the admin import map after adding custom admin components                                         |
| `pnpm run create-admin`      | Create or update an admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD`. Deployed sites block public first-user signup |
| `pnpm run migrate:create`    | Generate a SQL migration in `src/migrations/` from collection changes. Commit it                             |
| `pnpm run migrate`           | Apply pending migrations to `DATABASE_URL`. `build` runs this when `DATABASE_URL` is set                     |
| `pnpm run seed`              | Add sample collections to an empty database. `dev-local` and CI run it; it skips when content exists         |
| `pnpm run migrate:sanity`    | Copy Sanity content into `DATABASE_URL` (`SANITY_DATASET=production`, `DRY_RUN=1` to preview)                |
| `pnpm run generate`          | GraphQL codegen into `src/gql/` (gitignored). Needs `NEXT_PUBLIC_SANITY_GRAPHQL_SCHEMA_URL`                  |
| `pnpm run build`             | `generate` then `next build`                                                                                 |
| `pnpm run check`             | `lint` + `type-check` + `test` + `knip`. Run before opening a PR                                             |
| `pnpm run lint` / `lint:fix` | ESLint 10 flat config (`eslint.config.cjs`); `lint:fix` also runs Prettier                                   |
| `pnpm run type-check`        | `tsc --noEmit`                                                                                               |
| `pnpm run test`              | Vitest unit tests (`*.test.tsx` under `src/`)                                                                |
| `pnpm run test:e2e`          | Playwright against a dev server (`e2e/`)                                                                     |
| `pnpm run storybook`         | Storybook on http://localhost:6006: every shell part and page component with fixture data                    |
| `pnpm run knip`              | Unused files, exports, and dependencies                                                                      |

## Environment

- Copy `.env.example` to `.env` and fill in the Sanity values. `.env` is gitignored.
- Payload needs `DATABASE_URL` and `PAYLOAD_SECRET`; `.env.example` has working local values. Leave `BLOB_READ_WRITE_TOKEN` unset locally so uploads go to `./media` (gitignored); Vercel sets it for deployments.
- Every env var is validated in [src/env.schema.ts](src/env.schema.ts). Adding a variable means adding it there, in `.env.example`, in `.github/workflows/ci.yml`, and in Vercel.
- `src/gql/` is generated output, never edit it. Regenerate with `pnpm run generate` after schema or query changes.
- Git worktrees have no `.env` and no `src/gql`. The hooks handle that for lint, type-check, and tests. To run the dev server in a worktree, symlink the main checkout's env file: `ln -s "$(git rev-parse --path-format=absolute --git-common-dir)/../.env" .env`.

## Containers

[docker-compose.yml](docker-compose.yml) defines one service, `db`, running `postgres:18`. Neon supports Postgres 14 through 18, so 18 is the newest version that matches production. Credentials and database name are fixed for development. The host port defaults to 54320 to avoid colliding with other local Postgres containers; override it with `POSTGRES_PORT` and adjust `DATABASE_URL` to match:

```
DATABASE_URL=postgres://postgres:postgres@localhost:54320/to_the_moon
```

Docker is available both on local machines and in Claude Code cloud sessions, so the setup is the same everywhere an agent runs:

1. `pnpm run dev-local` starts the container, waits for its health check, then starts the dev server. The Next app runs on the host, not in a container.
2. Point `DATABASE_URL` at the container using the value above. Never point a development or agent session at a Neon branch; Neon is only for Vercel deployments, where the Neon integration injects `DATABASE_URL`.
3. The admin UI is at http://localhost:3333/admin. `dev-local` applies pending migrations before starting Next; create the first user in the browser.
4. `pnpm run dev-local:down` stops the container. Data persists in the `db-data` volume; `docker compose down -v` wipes it.

Sanity-backed pages do not need the database until the Payload migration lands.

## Git and pull requests

- Keep one commit per branch. Address review feedback and update the branch by amending that commit and rebasing on `main`, then `git push --force-with-lease`. Only keep multiple commits when a large change genuinely needs its history to be reviewable.
- Branch from `main`. PR titles must be conventional commits (`feat:`, `fix:`, `chore:`, `docs:`, ...); CI rejects others. release-please cuts releases from merged titles, so the prefix matters.
- `pre-commit` runs lint-staged (ESLint `--fix` on staged TS). `pre-push` runs lint, type-check, and tests. Both bootstrap their own toolchain, see Toolchain above.
- CI (`.github/workflows/ci.yml`) runs build, `check`, a Storybook build, and Playwright. It uses the Sanity `development` dataset.
- Deploys happen from release tags, not from every merge. See [RELEASING.md](RELEASING.md).
- Marking a PR ready for review, or adding the `needs_review` label, starts an automated review against [REVIEW.md](REVIEW.md). It posts one `COMMENT` review with a verdict and never approves or merges. See [docs/plans/pr-review-routine.md](docs/plans/pr-review-routine.md).

## Code conventions

- Prettier formatting, `simple-import-sort` import order, no unused imports. `pnpm run lint:fix` handles all three.
- Public pages are styled with CSS modules on the shared tokens in `src/components/site/site.module.css`. MUI and Tailwind remain only as a legacy layer (`src/theme.ts`, `src/styles/globals.css`). For design work, reviews, and the design system, see [skills/site-design/SKILL.md](skills/site-design/SKILL.md).
- Sanity schema and query workflow, including the GraphQL quirks, is in [skills/sanity-graphql/SKILL.md](skills/sanity-graphql/SKILL.md).
- Pages are server components using ISR (`revalidate = 600`). Keep data fetching on the server.
- Handle a failure the caller recovers from (log and continue, fall back to a default) with `safePromise` or `safeSync` from [src/utils/safePromise.ts](src/utils/safePromise.ts): `const [err, value] = await safePromise(promise)`. Do not write `try`/`catch` for that. Let a failure the caller cannot handle throw.

## Where to look

- [docs/README.md](docs/README.md) indexes architecture, data flow, components, and development docs.
- [docs/plans/](docs/plans/) holds implementation plans. [backlog/](backlog/) holds queued tasks in the format of `backlog/template.md`.
- [skills/](skills/) holds reusable workflows for agents.
- [DESIGN.md](DESIGN.md) describes the visual system: tokens, type, layout, components, and the rules to keep.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
