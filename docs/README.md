# Docs

This folder contains documentation for the **To the Moon and Back** project — Jaisal Friedman's personal photography + portfolio site.

## Contents

| Document                                                                       | Description                                                                                             |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| [architecture.md](./architecture.md)                                           | Stack, route groups, Payload content model, data access, revalidation, images, styling, and environment |
| [components.md](./components.md)                                               | Reference for UI components and **Metadata API** integration                                            |
| [data-flow.md](./data-flow.md)                                                 | Content model, `src/cms` data access, SSG/ISR lifecycle, on-demand revalidation, images, and local data |
| [development.md](./development.md)                                             | Setup with Docker, content model changes, revalidation testing, git hooks, and code quality commands    |
| [plans/sanity-to-payload-migration.md](./plans/sanity-to-payload-migration.md) | How the site moved from Sanity to Payload CMS, and the remaining cutover steps                          |
| [plans/pr-review-routine.md](./plans/pr-review-routine.md)                     | Design of the Claude routine that reviews ready PRs against `REVIEW.md`                                 |
| [plans/payload-image-delivery.md](./plans/payload-image-delivery.md)           | Serve Payload photos as pre-generated sizes from Blob instead of through Vercel Image Optimization      |

## Quick Links

- [Live site (jaisal.xyz)](https://www.jaisal.xyz/)
- [Payload admin](/admin) — content management (locally at http://localhost:3333/admin)
- [Vercel dashboard](https://vercel.com) — deployment status and logs
