# Source review — SPEC 01

Verified 7 December 2026 against https://greedyadventures.com/ and 18 directly linked destination, package, guide and policy pages. Public pages were inspected in a fresh anonymous browser context: no signed-in account was used. Original source text and capture hashes are in `source-evidence.json`; responsive reference screenshots are in `output/verification/source-1440.png` and `source-375.png`.

## Content findings

- Six homepage destinations: Pattaya, Nepal, Mount Abu, Dubai, Indonesia, Russia. Unknown prices/altitudes remain null for Indonesia and Russia.
- Six experiences and twelve selectable variants. Detailed variant prices, native currencies and inclusions are retained separately. Destination starting prices are not substituted for package prices.
- Dubai: destination starts AED 2,199; Palm Photos & Video package AED 2,749. Mount Abu: destination starts ₹29,999; Handycam package ₹35,400. Nepal: destination starts US$400 at 10,000 ft; Pokhara Deluxe package $750 with 13,000 ft advertised. These conflicts originate on the live site. The page labels destination starting prices and directs visitors to actual experience details.
- Pattaya has ECO, Deluxe, VIP and Double Cameraman variants; Mount Abu has two filming options; Pokhara has Deluxe, VIP and Platinum. Older Markdown descriptions of six packages understate variant count.
- FAQs are scoped to their experience and source. Do not generalize medical, insurance, age, weight, or weather statements across destinations. Recorded website claims are not independently certified operator policies.
- No direct contact phone, email, or WhatsApp number was verified. Contact links use the source site's own `#contact` target. The original site's contact interaction may require its Contact us button; no message is sent by this preview.
- A Thailand tandem reel was played successfully in Edge at both viewport widths. Other captured video URLs are marked unverified until individually played; their presence in HTML is not proof of playback.

## Visual findings and resolved conflicts

The live rendered site uses Inter body text and League Gothic uppercase display headings, rather than the Inter/Plus Jakarta Sans heading suggestion in the earlier spec. Actual public font files are self-hosted. The photo hero fills the viewport; content uses a roughly 1200px centered area, rounded photographic cards, editorial spacing, pill actions, and inline destination metadata.

The source currently includes orange and violet value-prop accents, gradients in photo overlays/finale, and a dark footer. Explicit project rules forbid those accent colors and gradients. The implementation preserves the source photography, typography, section order, and card shapes while using white/stone surfaces, charcoal/slate text, hairline borders, and solid overlays. It is therefore an intentional constrained recreation, not a pixel-identical copy.

The local page uses wrapping responsive grids rather than the source's horizontal carousels. Video controls are native and keyboard accessible. No fake sign-in, booking, or callback form is displayed. The callback CTA opens the real business site, clearly labeled as an external handoff.

## Catalog maintenance

`data/greedy-adventures.json` is canonical. Original image URLs are retained alongside local optimized paths. `scripts/capture.py` is a finite capture of links found on the source homepage; it is not a general crawler. `scripts/extract-catalog.py` rebuilds the initial extraction into canonical JSON and must be reviewed before use: it resets local asset paths and video verification flags. Do not rerun it blindly over curated verification results.

All source facts need rechecking before accepting actual customer bookings. No live inventory, availability, exchange rates, or medical clearance is inferred.
