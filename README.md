# Putthipong S. portfolio

The site uses Next.js, Prisma and PostgreSQL. The editorial CMS is at `/admin`.
It manages home feature content, page headings, articles, projects, Life entries,
career information, achievements and the résumé.

## Local preview

The current workstation preview uses a read-only copy of the public Supabase
content in a separate `portfolio_editorial` database. CMS saves go to this local
copy. Use the following steps if you want a separate mock-data preview.

Use a separate PostgreSQL database named `portfolio_preview` on `127.0.0.1`.
Set `DATABASE_URL` and `DIRECT_URL` to that database in `.env.local`. Set
`LOCAL_PREVIEW=1`, `ADMIN_USERNAME`, `ADMIN_PASSWORD` and a random
`ADMIN_SESSION_SECRET`. This mode saves uploads locally and simulates contact
submissions.

```sh
npm ci
node --env-file=.env.local node_modules/prisma/build/index.js db push --skip-generate
node --env-file=.env.local scripts/seed-editorial-preview.cjs
npm run dev -- --hostname 127.0.0.1
```

The seed only accepts the local preview database. Both local preview and production
use the bundled Source Serif and Sarabun headline fonts. English interface text
uses Arial Nova when installed and Arial otherwise. Thai uses the bundled Sarabun
and IBM Plex Sans Thai fonts.

For production, configure PostgreSQL, the admin environment values and the
existing Vercel Blob and Gmail integrations. Leave `LOCAL_PREVIEW` unset.

### Projects & Research CMS

For an existing PostgreSQL deployment, apply `prisma/postgres/portfolio-cms.sql`
before deploying this version. The SQL adds the editor fields and keeps existing
projects published. This repository's older migration history targets SQLite.
For a local PostgreSQL preview, the `db push` command above creates these fields.

### Life visual journal

Apply `prisma/postgres/life-journal.sql` before deploying this change to an existing
PostgreSQL database. The changes are additive. The media endpoint keeps new
composer uploads private until a public post references them. Image uploads are
metadata-free, full-frame WebP files. For video use MP4 or WebM plus a poster
image. Existing legacy media keeps its original storage behavior.

With the local preview database and source folder available, run:

```sh
node --env-file=.env.local scripts/seed-life-journal.cjs "/path/to/life-media"
node --env-file=.env.local scripts/seed-life-journal.cjs --cleanup
```

The first command adds only missing demo posts and writes optimized files and a
manifest into the Git-ignored `public/life-demo/`. The second removes only the
30 known demo records. Restart or refresh the preview cache after running either.

### Homepage career journey

Apply `prisma/postgres/career-journey.sql` before deploying the homepage and
About CMS updates to an existing PostgreSQL database. Career dates and summaries
come from existing About entries. The optional fields only control artwork and crop.

### Article authors, covers, project workflows and Life media

Apply `prisma/postgres/article-authors.sql`, `prisma/postgres/article-cover-layout.sql` and
`prisma/postgres/portfolio-methodology-workflow.sql` to an existing PostgreSQL
database before deploying the article and workflow editors. Apply
`prisma/postgres/life-media-index.sql` to speed up published Life media lookups.
