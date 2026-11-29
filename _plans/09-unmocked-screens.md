# Plan 09: Screens without mockups (A-11, A-15 to A-19)

Spec: `_specs/09-unmocked-screens.md`. No mockups exist.
API facts come from the backend source `../StylebookAPI` (HEAD `9f7a658`, with uncommitted changes, so the running API may differ). Nothing was run against the API.
Depends on plans 00 to 08 (on `main`). Branch: `feature/unmocked-screens` (created from `main`). Do not commit unless asked.

## 0. Scope

The spec ends: "Mockups for A-11 and A-15 to A-19, the matching `/v1/admin/*` operations in `openapi.json`, and answers to the questions above. Until then build only the nav entries and a placeholder 'Coming soon' page that respects the role guard."

The API operations now exist, but mockups and answers do not. So this plan builds **placeholders only**, fixes the permissions behind them, and records what each real screen can and cannot do (section 3) for the design conversation.

## 1. What is wrong today

| # | Finding | Fix |
|---|---|---|
| 1 | `/moderation`, `/reports`, `/tickets`, `/catalogue`, `/announcements` are in the sidebar, and `/salons/[id]` is a global search destination, but **none of these routes exist**: they show "Page not found". The dashboard moderation task links to one. | Placeholder pages. |
| 2 | Nav permissions were guessed: Tickets uses `users.view`, Catalogue `salons.view`, Announcements `engagement.edit`, Reports `dashboard.view`. The API checks `tickets.*`, `catalogue.*`, `settings.*` and `reports.read`. | New console keys (step 1). |
| 3 | **Plan 08 bug (merged):** the roles catalogue misses `partners.accounts.manage` (salon login accounts, declared in `partner_accounts_router.py`), so it lists 27 of 28 permissions and cannot grant it. Existing grants are preserved on save. | Add it. |
| 4 | The API's colon form replaces **every** dot (Python `str.replace`); `apiForms` replaces only the first, wrong for a three-part name. | `replaceAll`. |

## 2. Work breakdown

### Step 1. Permissions (`src/lib/auth/permissions.ts`)
| New key | Grants | Role limit |
|---|---|---|
| `reports.view` | `reports.read` | Super admin and Finance only (spec A-16). The API string also opens the dashboard, so the string alone cannot express the spec. |
| `tickets.view` | `tickets.read`, `tickets.manage` | none |
| `catalogue.view` | `catalogue.read`, `catalogue.manage` | none (spec says Super admin; others get it only if a Super admin grants it) |
| `announcements.view` | `settings.read`, `settings.manage` | none |

Moderation keeps `moderation.act`; salon detail uses `salons.view`. `apiForms` uses `replaceAll`. Extend the table-driven tests, including the role limit.

### Step 2. Roles catalogue (`src/features/roles/catalogue.ts`)
Add `partners.accounts.manage` under Salons, "Manage salon login accounts". Update the count test to 28.

### Step 3. Navigation
`nav-config.ts`: use the new keys; replace the outdated "ASSUMPTION" comment.

### Step 4. Placeholders
- `components/sb/coming-soon.tsx`: card with "Coming soon" and one honest sentence per screen. No data fetching, no controls.
- Pages, each calling `requirePermission` first, with `TopBar`:

| Route | Title | Guard | Sentence |
|---|---|---|---|
| `/moderation` | Moderation | `moderation.act` | Reported items can't be reviewed in the console yet. |
| `/salons/[id]` | Salon | `salons.view` | Salon profiles and salon actions aren't available in the console yet. |
| `/reports` | Financial reports | `reports.view` | Reports and CSV downloads aren't available yet. |
| `/tickets` | Support tickets | `tickets.view` | Tickets can't be handled in the console yet. |
| `/catalogue` | Catalogue and settings | `catalogue.view` | Catalogue and platform settings can't be edited here yet. |
| `/announcements` | Announcements | `announcements.view` | Announcements can't be sent from the console yet. |

### Step 5. Tests and quality gates
- Component: placeholder text and axe; each page calls the right guard; every `NAV_ITEMS` href, dashboard task href and search `hrefFor` destination has a `page.tsx` (catches this class of dead link).
- Finish with `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, run the app and smoke-test the signed-out redirects. Report honestly.

## 3. Readiness of the real screens (for product and design)

| Screen | The API supports | Missing or different from the spec |
|---|---|---|
| A-11 Moderation | Queue (type, status, priority), detail with reports and history; approve, remove, escalate. Remove needs a reason, hides content and notifies the author. | No "Warn salon". Keep and Hide map to approve and remove, both final (no undo). Removing a salon report only upholds it; the salon is suspended separately. |
| A-15 Salon detail | Rich profile with staff, money totals, payout account, fee overrides; suspend, reactivate, feature; close (Super admin only, cancels upcoming bookings). | No branches, booking list or complaint list (counts only). "View as salon" returns a token for the partner app; the console has nowhere to show it. |
| A-16 Reports | Seven report types, day to quarter, salon filter, up to 2 years, JSON or CSV. | No refunds report. Export appears not to be audited. Money units need checking against a live response. |
| A-17 Tickets | List, detail, create, status, priority, assignee, internal and public comments, history. | No reason on close. Choosing another assignee needs the admin list. Reply delivery to the requester is unverified. |
| A-18 Catalogue and settings | Service and product categories and subcategories, hair types, specializations; platform settings (maintenance, app versions, support contacts, booking rules, quiet hours). | No brands, home banners or image upload; no cancellation defaults or AI credit limits; no reason field. |
| A-19 Announcements | In-app announcements for all, partners or clients, with dates and a call to action; push when immediate. | No email channel, recipient count or preview. Delivery of scheduled items is unverified. |

Suggested build order once designs exist: Moderation (the dashboard already counts its queue), Salon detail (search already links to it), Tickets, Reports, Announcements, Catalogue and settings.

## 4. File map (new/changed)

```
src/lib/auth/permissions.ts (+ test)   src/features/roles/catalogue.ts (+ test)
src/components/sb/{nav-config.ts,coming-soon.tsx}
src/app/(console)/{moderation,reports,tickets,catalogue,announcements}/page.tsx
src/app/(console)/salons/[id]/page.tsx
(+ route coverage and placeholder tests)
```

## 5. Open questions (defaults in brackets)

1. Should any screen be built from the API without a mockup? [No; placeholders, as the spec says.]
2. Mockups, and the spec's per-screen questions (suspend and close effects, Keep reasons, ticket statuses, segments). [Waiting.]
3. Should Reports be limited to Super admin and Finance when other roles hold `reports.read`? [Yes, per spec.]

## 6. Done criteria

- No sidebar item, dashboard task or search result leads to "Page not found".
- Each placeholder enforces its permission on the server and fetches no data.
- Nav visibility follows the API's permission strings, and the roles screen can grant all 28.
- Lint, typecheck, tests and build pass.
