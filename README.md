# Hariom Jha · Portfolio and Studio

The public portfolio is a React and TypeScript site built with Vite and Tailwind. The Node handlers in `api/` run on Vercel. They use Supabase PostgreSQL, Auth and Storage. Run `npm ci`, `npm run lint` and `npm run build` for a production build. A static-only host will not serve the REST endpoints.

## First sign-in

Choose **Admin** in the footer, then Google sign-in or **Create an account**. Confirm the email if requested. The account remains a viewer until the private owner invitation is redeemed. Only the digest of the invitation is stored; the successful transaction assigns the account and clears the digest. An ordinary signup never grants access to editing or messages. To revoke access, the database owner can remove that membership from `portfolio_access`.

## Publishing

- **Profile** controls the public identity, availability, headline, bio, statistics, social links, email and GitHub username. Enter a GitHub handle, not a URL. The public feed uses a 15-minute cache; public events are not a complete contributions graph.
- **Projects** supports concepts, case studies, published links and covers. **Skills** levels are optional. **Journey** handles education, work, internships, certifications, achievements, learning and objectives. Public entries are ordered by the numeric display order and then ID.
- **Resume** accepts a PDF; replacing the original is independent of edits to Profile. The bundled one-page PDF contains the supplied profile, skills and explicitly labeled concepts, not a fabricated employment history.
- Uploaded files are public. Use JPG, PNG, WebP or PDF, at most 3 MB. Save the form after uploading to publish the new URL.
- **Messages** is the private inbox. Incoming requests are validated, rate limited and checked for a filled honeypot. A receipt confirms database persistence. Reply opens the administrator’s own mail client. No outgoing email provider is configured.

## Data and access

`GET /api/portfolio` returns the public profile and ordered `portfolio_projects`, `portfolio_skills`, `portfolio_journey` and `portfolio_services` rows. `portfolio_profile` contains one row with ID `1`. Private data stays in `portfolio_messages` and `portfolio_access`. Direct client writes are denied by row-level security. The server checks the signed-in account and administrator membership on protected requests. `portfolio-assets` is the public file bucket.

The service-role key belongs only to the Vercel Functions runtime. Do not put it in browser code or a public environment variable. No GitHub credentials are required.
