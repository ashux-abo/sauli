---
name: frontend-ui
description: Design and build user interfaces for the Sauli web app. Use when creating or editing screens, routes, components, layouts, forms, modals, dashboards, empty/loading/error states, or anything visual in web/app. Covers the stack (React Router framework mode, React 19, Tailwind CSS v4), Sauli's design language, component conventions, accessibility, responsiveness, and microcopy.
---

# Sauli Frontend UI

Guidelines for building UI that feels native to Sauli: calm, friendly, scannable, and trustworthy. Sauli tracks what people lend and borrow, so clarity beats decoration.

## Stack and constraints

- React 19 + React Router (framework mode) + TypeScript + Tailwind CSS v4 + Vite.
- Tailwind v4 is CSS-first: theme tokens live in `app/app.css` under `@theme`. There is no `tailwind.config.js`.
- Route modules live in `app/routes/`, registered in `app/routes.ts`. The shell is `app/layouts/AppShell.tsx`.
- Components live in `app/components/<feature>/` and are named `PascalCase.tsx`.
- Import with the `~/` alias (e.g. `~/components/dashboard/FilterTabs`). Relative imports are fine inside the same folder.
- Use the existing `Inter` font loaded in `root.tsx`. Do not add new fonts unless asked.
- Use Tailwind utility classes directly. Avoid inline `style` and separate CSS files unless a value cannot be expressed in Tailwind.

## Sauli's design language

Keep new UI consistent with what already exists:

- **Mood:** warm, calm, personal, low-pressure. This is a tool for awkward situations (asking for things back), so it should reassure rather than shame.
- **Base:** white background, black/near-black text, slate borders (`border-slate-300`).
- **Accent:** rose. Primary actions and active nav use `rose-400`/`rose-500` with white text (see `FilterTabs`, `AppShell`).
- **Neutrals:** `slate-*` for borders and secondary text, `gray-500` for muted/close controls.
- **Shape:** pills (`rounded-full`) for filters/tags/buttons-in-rows; `rounded-2xl` for modals and cards; subtle borders before heavy shadows.
- **Spacing:** generous vertical rhythm (`space-y-8` between dashboard sections, `p-5` page padding, `gap-4` grids).
- **Type scale:** page heading `text-xl font-bold`, section heading `text-lg font-semibold`, body base, helper `text-sm`/muted.

### Semantic color rules

Use color with meaning, not decoration:

| Meaning | Classes |
| --- | --- |
| Primary action / active state | `rose-500` bg + `text-white`, or `rose-400` text |
| Positive / settled / returned | `emerald-*` |
| Warning / due soon | `amber-*` |
| Danger / overdue / destructive | `red-*` (reserve `rose` for primary accent to avoid confusion) |
| Muted / neutral | `slate-*` / `gray-*` |

Never rely on color alone to convey status — pair with a label, icon, or text.

## Layout and responsiveness

- Mobile-first. Start with single column and add `sm:` / `md:` / `lg:` breakpoints.
- Existing patterns to reuse: `flex min-h-screen` shell with sidebar + `<main>`, `grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3` for card lists, `flex flex-wrap items-center justify-between gap-4` for page headers.
- Interactive targets should be at least ~44px tall on touch (add padding rather than shrinking controls).
- Keep content width readable; don't let forms or text stretch edge-to-edge on large screens.
- Test at ~375px, ~768px, and ~1280px widths before calling a screen done.

## Component conventions

- Prefer small, focused components with a typed `interface Props`. Name components by what they render (e.g. `EntryCard`, `DueReminders`).
- Reuse existing building blocks before making new ones: `EmptyState`, `FilterTabs`, `SummaryTotals`, `DueReminders`, `EntryRecordComponent`, `AddRecordModal`.
- Compose class names with template literals conditional on state, as `FilterTabs` does. For complex variants, a small `cn`-style helper or lookup map is fine, but don't add a dependency for it.
- Data shapes come from `app/types/entry.types.ts`; formatting/derivation helpers belong in `app/utils/entry.utils.ts` (e.g. money formatting, due-date logic), not inside JSX.
- Amounts are stored in centavos — convert and format for display only; never show raw centavos to users.
- Side effects and data loading belong in route `loader`/`action` or hooks; keep presentational components pure where possible.
- Modals: prefer native `<dialog>` with `showModal()`, `onClose` cleanup, backdrop styling (`backdrop:bg-black/30`), and a clear title + Close control, matching `AddRecordModal`. Close on Escape; trap focus natively; return focus to the trigger on close.

## States every screen must handle

- **Empty:** guide the user to the next action (see `EmptyState` with an add callback). Empty is not an error.
- **Loading:** skeletons or a calm inline message; never leave blank white space. Avoid spinners for fast loads.
- **Error:** plain-language explanation and a retry or way forward. No raw stack traces or API messages in production.
- **Partial/intermediate:** e.g. partially paid balance — make remaining amount and history obvious.
- **Success:** confirm the result (updated totals, list change, or toast) without a full-page reload.

## Forms and inputs

- Always pair inputs with a visible `<label>` (or `aria-label` when truly impossible). Placeholders are examples, not labels.
- Mark required fields; validate on submit and on blur, not on every keystroke.
- Show validation errors inline next to the field in `red-600` text with `aria-invalid` and `aria-describedby`.
- Disable submit only with a visible reason (e.g. inline validation message), otherwise allow submit and surface errors.
- Group related fields; keep primary submit on the right/bottom, secondary cancel as a quiet button.
- Guard destructive actions (delete record, mark settled) with confirmation or undo.

## Accessibility

- Use semantic elements: `<nav>`, `<main>`, `<section>`, `<button>`, `<label>`, headings in order.
- Every icon-only button needs an `aria-label`; icons are decorative unless they carry meaning.
- Use `aria-pressed` for toggle pills (as `FilterTabs` does), `aria-current="page"` for active navigation.
- Visible focus states: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2` (or ring utilities).
- Text contrast: at least 4.5:1 for body text, 3:1 for large text. `gray-500` on white is borderline; use `slate-600` for anything important.
- Don't remove outlines without replacing them. Respect `prefers-reduced-motion` for any animation beyond simple color/opacity transitions.

## Motion

- Subtle and fast: 150–200ms `transition-colors` / `transition-shadow` on buttons, cards, and tabs.
- Animate presence (modal fade/scale, list add) sparingly; avoid motion that delays interaction.
- No autoplaying or looping decorative animations in a finance/lending tool.

## Microcopy

- Write like a helpful friend: short, specific, human, sentence case.
- Prefer everyday words over finance jargon: "Owes you" / "You owe" (already used), not "receivable/liability"; "Settled" not "closed".
- Buttons name the action: "Add record", "Mark settled", "Save changes" — not "Submit"/"OK".
- Headings and empty states say what to do next: "Nothing lent or borrowed yet. Add your first record."
- Keep errors blame-free: "We couldn't save that record. Check your connection and try again."
- Use currency formatting with the right symbol and separators (₱1,250.00), and friendly dates ("Due in 3 days", "Overdue by 1 week") with exact date as secondary text.

## Before you finish a UI change

- [ ] Matches Sauli's palette, shape, spacing, and typography conventions (or intentionally extends them).
- [ ] Works at mobile, tablet, and desktop widths.
- [ ] Has empty, loading, and error states where data is involved.
- [ ] Keyboard navigable, labels present, visible focus rings, sensible ARIA.
- [ ] Text contrast and touch-target sizes pass.
- [ ] Copy is plain, friendly, and action-oriented.
- [ ] Amounts formatted from centavos; no raw IDs or centavos shown to users.
- [ ] Ran `npm run typecheck` (and `npm run build` when practical) in `web/`.
