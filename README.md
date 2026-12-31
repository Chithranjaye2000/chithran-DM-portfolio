# Chithran Jayathunga · Digital Marketing Portfolio

An independent Next.js App Router site with React, strict TypeScript and Tailwind CSS. The published QA portfolio is an external link. The site includes its own fonts and prepared media.

## Local use

Use Node.js 22 and npm. From the project root run `npm ci` followed by `npm run dev`. Open [localhost](http://localhost:3000). For a production preview, stop the development server, run `npm run build` and then `npm start`. No credentials or media import are needed for the included portfolio.

## Vercel

1. After approval to publish, import this portfolio as a **new** Vercel project. Use the repository root, the Next.js preset and the standard Node runtime. Keep the default output directory. The contact endpoint requires a server.
2. Set the following variables in Project Settings. Locally, copy `.env.example` to `.env.local` and leave secrets out of version control.
3. Build and review a preview. Set the production marketing URL and rebuild before promoting the deployment. Confirm the deployed contact and sharing settings before directing traffic to it.

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The final marketing origin with HTTPS. This controls the canonical URL, sitemap and sharing links. With no origin the site requests no indexing. |
| `RESEND_API_KEY` | Server-only Resend sending key. |
| `CONTACT_FROM_EMAIL` | A sender address on a domain verified in Resend. |

Email delivery needs both mail variables at build and runtime. Otherwise visitors can compose a draft in their own mail app and copy the address. The server fixes the recipient, validates Reply-To and applies a honeypot, a five-request per minute per-IP limit per warm instance, and provider idempotency for identical messages. On Vercel, add a firewall rate-limit rule for POST requests to `/api/contact` for enforcement across instances. Never enter a real key into a public variable.

## Editing

- `src/data/identity.ts` holds contacts, roles and links. To enable Download CV, put the approved marketing PDF in `public` and change `person.cv` from `null` to `"/marketing-cv.pdf"`.
- `src/data/content.ts` holds biography, experience, results, skills and tools. `src/data/catalog.ts` maps stable IDs, artwork tags, poster times, video categories, titles and certificate stems. Filters with no matching work stay hidden. The 12 SLT links deliberately open the same shared folder.
- `src/data/media.json` records local URLs and dimensions. The normal build uses the existing generated files. To replace media, edit the catalog mappings first and place the **complete** set of source archives or unpacked folders under the ignored `incoming` directory. Run `npm run import:media -- incoming`. You can also pass the three ZIP paths as separate quoted arguments. The importer identifies files by content paths, de-duplicates identical bytes, and writes only matched display files to `public/media`. Recheck unmatched items and remove obsolete hashed derivatives after reviewing changes.
- Keep the numbered `02-Video-Thumbnails` folder or use exact legacy names. Captions can be added as `<film-id>.vtt` alongside the inputs. The alpha mask is specific to the original 864 × 1102 portrait. For a different portrait, prepare an approved transparent WebP and update its manifest entry and mask workflow. Regenerate the decorative ribbon with `npm run art`. Review `public/share.jpg` when changing the portrait or name.
- The three included MP4s total about 22.4 MB and load on demand. For larger collections use an HTTPS video host with byte-range support and update the clip URLs in the manifest. Keep poster and caption mappings intact.

## Verification

Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. Install missing browser binaries with `npx playwright install chromium firefox webkit`. Run `npm run test:variants` for the isolated form and missing-media tests. With an unconfigured production preview running on port 3000, run `npm run test:browser` for the three-engine checks and screenshots. The tests mock delivery and clipboard writes. They inspect external link destinations without opening the Drive folder or sending any email.

See [verification notes](QA.md) and the [screenshots](screenshots/).
