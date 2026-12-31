# Portfolio verification

The final production preview ran at [127.0.0.1 on port 3000](http://127.0.0.1:3000/). Built on Windows with Node.js 22.15.0 and npm 10.9.2.

| Check | Observed result |
| --- | --- |
| Installation and build | npm installed dependencies and generated the lockfile. ESLint with zero warnings, strict TypeScript and Next.js production build passed. |
| Automated checks | Seven unit and handler tests passed. The isolated component fixture passed missing-media, loading, rejection, preservation of the draft, retry and success checks. |
| Production browsers | Playwright Chromium, Firefox and WebKit passed at 320, 390, 768, 1024, 1440 and 1920 CSS pixels. No horizontal document overflow, missing resources or console errors were observed. |
| Interaction | Tested the mobile menu, Escape, fragment navigation and refresh, filters, thumbnail selection, keyboard navigation, dialog zoom and focus return, all five certificate previews, accordion, reduced motion, contact draft, and clipboard feedback with a mock clipboard. |
| Motion and video | All three browsers played the three local ads, limited playback to one clip and paused offscreen. Chromium also exercised the muted preview, draggable gallery, role rotation, WebGL scene, motion toggle, slideshow and marquee pause controls. |
| Additional checks | Chromium touch emulation covered the phone menu, image zoom, tap-to-play, audio controls and seeking. Checked the equivalent 720 × 450 CSS viewport for a 1440 × 900 screen at double scale. All 14 gallery selections decoded correctly. All 52 generated media paths and the sharing image, ribbon, icon, robots and sitemap endpoints returned HTTP 200. |

## Content and media

The three selected archives contained 35 distinct media inputs. The original studio JPG matched the QA portrait. The importer prepared the masked portrait, 14 full creatives and thumbnails, three MP4s and poster frames, 12 SLT covers and five certificates. All 12 numbered SLT sources matched the exact legacy thumbnail filenames by file hash. The QA portfolio was read only.

The campaign figures are 04, 130, $18.93, 21,227, 15,603 and $0.15, credited to the Fancy Plaza and CeyTech team. The SLT categories total 1 + 3 + 3 + 5. The portfolio includes ten tools, five skill groups and six course records. The sixth course uses the supplied LinkedIn Learning details URL.

## Scope and limitations

- The master prompt matched the file on disk. The supplied Deep Black + Electric Purple & Blue moodboard guided the folded ribbon, glass ring, panel reflections, active states and hover lighting. The responsive hero composition follows the written brief. No separate Hero Concept 01 image was available for direct comparison. The portrait uses the supplied original Photo.jpg and a separate alpha matte. The WebGL ring has a CSS fallback.
- Only the curated Fancy Plaza archives were used. AI visual tags for the oversized products and miniature scenes are visual classifications. The archive had no creation-method metadata. No clear seasonal or special-offer work appeared in the selected archive, so those filters are hidden. No caption files or marketing CV were supplied. Tool labels use typography because verified logo files were unavailable.
- Headless Chromium emitted a Three.js Clock deprecation warning from the rendering stack and software WebGL readback warnings during capture. The 3D accent rendered successfully. Screenshots are listed by viewport width. The 390 image includes the whole phone hero and phone-viewport.png shows the initial 390 × 844 screen.
- Email tests used mock acceptance and rejection. The unconfigured server returned 503 and the live interface offered an email draft. No real email was sent. Drive link targets were checked without opening the shared folder or testing access. No deployment or production changes were made.
