# Matterna — Website Build

Astro static site + Commission Instrument (Phase 1), built per `BUILD_HANDOVER.md`,
`ASK_MATTERNA.md`, `REGISTER.md`, and `COMMISSION_TOOL_SPEC.md`.

## Run it

```
npm install
npm run dev       # http://localhost:4321
npm run build     # outputs to dist/
npm run preview   # serve the built site
```

## Deploying to Netlify

`netlify.toml` is included — build command `npm run build`, publish directory
`dist`, `NODE_VERSION` pinned to 22.12.0 (Astro 7 requires Node ≥22.12.0,
which is newer than Netlify's own default runtime, so this pin is required,
not optional). Connect the repo, or drag-and-drop the built `dist/` folder,
and it deploys with no other configuration.

That gets you a **working preview URL** safely — nothing here will error or
break. Before pointing this at real customers, replace the placeholder text
that is currently live on `/terms`, `/privacy`, `/shipping`, and `/care` —
each is marked with an italic placeholder note that a real visitor would
otherwise see — and wire the contact form and "Book a Call" button to a real
backend (see below). Board photography is the other gate; see the note in
the previous section.

## Homepage v2 — the piece showcase

The homepage was rebuilt around four specific pieces, each shown large with a
short line and an "Inquire →" link — no price, no dimensions, no spec sheet
on this page by design (the "exclusive, reach-out-only" direction). Two
things worth knowing about what went into this:

- **The four images (`public/images/pieces/`) are AI-generated/composited**,
  not photographs — their original filenames (`Firefly_Gemini_Flash...`,
  "edit only the background and surrounding environment") indicate a real or
  rendered object composited into an AI-generated room. This is worth being
  direct about: it's the exact practice `ASK_MATTERNA.md` (M-6) and
  `COMMISSION_TOOL_SPEC.md` §10 both call out as the thing that costs the
  most credibility at this price point, and `BUILD_HANDOVER.md` explicitly
  says styled-room shots aren't needed yet, pending a real shoot. They're
  wired in now because that's what was asked for, but they should be treated
  as temporary stand-ins, not launch-ready photography — swap them for real
  photographs of real pieces in real rooms before this goes in front of a
  paying customer.
- **"The Root Table" is presented as a Matterna piece; "Selected Seating"
  (the leather armchair) is deliberately captioned as chosen, not made** —
  `ASK_MATTERNA.md` M-4 is explicit that Matterna makes tables, benches and
  case goods and *selects* seating rather than building it. The copy reflects
  that distinction; if that chair is meant to be an in-house piece rather
  than an example of selected seating, the copy needs to change accordingly.
- The "harvested whole, never repeated" story section deliberately avoids
  quantifying age, size, or region — the original ask trailed off after
  "harvested up to," and nothing in the source docs backs a specific number.
  Fill that in once you have a real figure; don't let a placeholder number
  ship.

## What's real

- **Register data** (`src/data/register.json`) — all 44 boards transcribed
  directly from `REGISTER.md`: the R-series (monument) and all 41 H-series
  boards, minimum widths, notes, sibling groups, and the not-yet-photographed
  list. Nothing here is placeholder.
- **House standards as code** (`src/lib/rules.js`, `src/data/materials.json`) —
  the blocking-filter table from `COMMISSION_TOOL_SPEC.md` §2 (gloss, hairpin
  legs, matched-wood seating, stain, exposed butterfly keys, Matterna-made
  chairs) is implemented as real refusal logic with the compliant alternative
  offered in the same breath, exactly as specified. Free-text input on the
  commission tool is checked against this same filter.
- **Feasibility engine** (`src/lib/feasibility.js`) — the formulas from §5 are
  implemented verbatim: seats comfortable/max, the 73cm dining / 90cm
  end-seating thresholds, finished-thickness-after-surfacing, and the
  concealed-stiffener span flag. Try commissioning H-8 (58cm minimum) as a
  dining table to see the refusal-with-alternative path live.
- **The axis loop** (`/commission`) — single-axis variation (silhouette, base,
  finish, room), Continue / Start Over, locked-axis history, a spec sheet
  terminal state matching §9's buyer spec sheet fields (minus the PDF export
  and the internal build brief, which need a backend).

## What's placeholder, and why

- **No board photography exists yet** (per `BUILD_HANDOVER.md` §2 — this is
  called out as the bottleneck, not the code). Every board page shows a
  clearly-labelled "photograph pending" placeholder instead of a real yard
  photo. The commission tool's board schematics are SVGs drawn to scale from
  each board's own measured widths — real data, not a photo, and never
  synthesized wood grain, per the spec's hardest rule (§6, §10.1).
- **Two images from `Matterna_The_Collection_1.pdf`** are used for hero/about
  mood only (the cover piece and the scalloped coffee table) — never
  presented as a specific register board's photograph. Per M-6 these belong
  in "reference imagery," not as product photography.
- **No CMS wired.** Content lives in local JSON/data files, structured to
  match the data model in `COMMISSION_TOOL_SPEC.md` §3, so swapping in Sanity
  or Keystatic later is a data-fetching change, not a rewrite.
- **No booking/email/backend.** Cal.com, Resend, and the contact form all
  need real accounts and API keys — the pages and copy are ready, the wiring
  isn't.
- **Type is a system-font stand-in** (Georgia + system sans), not a licensed
  foundry face. Swap the two `var()`s in `src/styles/global.css` once a
  licence is bought — see handover §3.
- **State machine is hand-rolled vanilla JS**, not XState. Functionally
  equivalent for Phase 1's scope; swapping in XState is a refactor, not a
  redesign, if the team wants the formal library as the tool grows more axes.
- **Commission tool's curated set** is hardcoded to 7 H-series boards
  (`CURATED_IDS` in `src/pages/commission.astro`) rather than pulled from a
  CMS "curated" flag — trivial to move once content is in a real backend.

## Not built yet (per the handover's own order of work)

- Phase 2 of the commission tool (room photo ingest, ground-plane recovery,
  homography warp) — explicitly gated on Phase 1 working first, and on real
  room + board photography existing.
- Muria (the Shopify Plus store) — separate stack entirely, per M-13.
- Identity (wordmark, monogram, licensed type) is not designed; this build
  uses placeholder type and the hex values already pinned in `ASK_MATTERNA.md`
  (`--ink`, `--ground`, `--rule` in `global.css`).
