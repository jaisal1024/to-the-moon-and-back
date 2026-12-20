# Docs

This folder contains documentation for the **To the Moon and Back** project — Jaisal Friedman's personal photography + portfolio site.

## Contents

| Document                                                                       | Description                                                                                                                    |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| [architecture.md](./architecture.md)                                           | Tech stack, high-level architecture, rendering strategy, styling system, **Agent-First Infra**, and **Environment Validation** |
| [components.md](./components.md)                                               | Reference for UI components and **Metadata API** integration                                                                   |
| [data-flow.md](./data-flow.md)                                                 | Sanity CMS schemas, GraphQL queries, SSG/ISR rendering lifecycle, revalidation flow, and Apollo Client setup                   |
| [development.md](./development.md)                                             | Setup guide, dev server, GraphQL workflow, ISR testing, **CI/CD caching**, and code quality commands                           |
| [architecture/payload-cms.md](./architecture/payload-cms.md)                   | **Target** architecture after the Sanity → Payload migration: route groups, content model, data access, revalidation, env      |
| [plans/sanity-to-payload-migration.md](./plans/sanity-to-payload-migration.md) | Phased plan to replace Sanity with Payload CMS on Neon Postgres (Vercel Marketplace) + Vercel Blob                             |
| [plans/pr-review-routine.md](./plans/pr-review-routine.md)                     | Design of the Claude routine that reviews ready PRs against `REVIEW.md`                                                        |
| [plans/payload-image-delivery.md](./plans/payload-image-delivery.md)           | Serve Payload photos as pre-generated sizes from Blob instead of through Vercel Image Optimization                             |

## Quick Links

- [Live site (jaisal.xyz)](https://www.jaisal.xyz/)
- [Sanity Studio](/studio) — content management (run locally or visit hosted)
- [Vercel dashboard](https://vercel.com) — deployment status and logs
