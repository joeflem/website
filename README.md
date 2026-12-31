# joefleming.co.uk

My personal website: who I am, where I've worked, and an AI agent that answers questions about me.

**[joefleming.co.uk](https://joefleming.co.uk)**

## How it works

- **Content** lives in [Sanity](https://www.sanity.io), so I can update my bio and experience without a deploy.
- **The site** is a [Next.js](https://nextjs.org) App Router app. It uses [Cache Components](https://nextjs.org/docs/app/getting-started/cache-components) to stream Sanity content into a static shell.
- **The agent** uses the [AI SDK](https://ai-sdk.dev) with an open model hosted by [Groq](https://groq.com). Its system prompt also comes from Sanity, and it can email me a visitor's message using [Resend](https://resend.com).
- **Styling** is hand-written CSS and Sass modules, with no UI library.

## Project structure

This is a [Turborepo](https://turborepo.com) monorepo using pnpm workspaces.

| Path | What it is |
| --- | --- |
| [`apps/website`](apps/website) | Next.js frontend and the agent's API route |
| [`apps/studio`](apps/studio) | Sanity Studio and content schemas |

## Running it locally

You'll need Node.js 20.9 or later and [pnpm](https://pnpm.io).

1. Install dependencies from the repo root:

   ```bash
   pnpm install
   ```

2. To use the agent, create `apps/website/.env.local`. The rest of the site works without it.

   ```env
   # Groq, for agent replies (free key from console.groq.com)
   GROQ_API_KEY=

   # Resend, for messages sent through the agent
   RESEND_API_KEY=
   FROM_EMAIL=
   TO_EMAIL=
   ```

3. Start both apps:

   ```bash
   pnpm turbo dev
   ```

The website runs at [localhost:3000](http://localhost:3000) and the studio at [localhost:3333](http://localhost:3333). Editing content in the studio requires access to the Sanity project.

## Other commands

Run these from the repo root:

| Command | What it does |
| --- | --- |
| `pnpm turbo build` | Build both apps |
| `pnpm turbo check-types` | Type-check the website |
| `pnpm --filter joes-website run deploy` | Deploy the Sanity Studio |
