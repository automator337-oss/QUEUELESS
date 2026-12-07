# QUEUELESS - File Reference Guide
## Complete Map of All Source Files and Their Purpose

---

### Root Level Files

| File | Purpose |
|------|---------|
| `README.md` | Full project documentation, quick start, setup instructions, SHU branding info |
| `Start QUEUELESS.bat` | Double-click launcher: starts Node server, waits for readiness, opens browser at http://localhost:3000 |
| `Stop QUEUELESS.bat` | Double-click stopper: stops the local Node.js server |
| `server.js` | App entry point: creates HTTP server, SSE endpoint (`/api/events`), graceful shutdown |
| `package.json` | Project metadata, scripts (only `node` commands needed - no npm install required) |
| `data/queueless.db` | SQLite database - created on first run, contains SHU org, 7 depts, settings, users, tokens |
| `data/queueless.db-shm` | SQLite shared memory file (auto-generated) |
| `data/queueless.db-wal` | SQLite write-ahead log (auto-generated) |

---

### `src/` - Backend Node.js Routes and Helpers

| File | Purpose |
|------|---------|
| `src/db.js` | **Most critical**: SHU database schema, migration, unique ID index, clean seed data. Defines all tables (organizations, departments, counters, users, students, tokens, queue_settings, notifications, audit_logs). Contains the `run`, `get`, `all` helpers for SQL queries. |
| `src/routes/auth.js` | Authentication routes: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`, `/api/auth/logout`. First registered account becomes Super Administrator. SHU email `@shu.edu.pk` validation. ID number storage (`user_code`). |
| `src/routes/users.js` | User CRUD: `/api/users`, `/api/users/:id`, `/api/users/:id/toggle`, `/api/users/:id/reset-password`, `/api/users/:id/counters`, `/api/users/:id/delete`. Account updates, ID number assignment, password reset, counter assignment, account deletion (super_admin only). |
| `src/routes/students.js` | Student/visitor routes: `/api/students`, `/api/students/:id`, `/api/students/:id/tokens`. Student records with ID numbers, program, year level. Token history. Create account link with student record. Delete cascades to users, tokens. |
| `src/routes/organizations.js` | Organization routes: `/api/organizations`, `/api/organizations/:id`. SHU branding, type, city, phone, email, accent, active status. Admin creation fields (name, ID, email, password) for first organization. |
| `src/routes/settings.js` | Queue settings: `/api/settings`, `/api/settings/departments/:id`, `/api/settings/audit`. Configuration: avg service time, max queue size, auto-call, token expiry, opening/closing hours, support email. Department CRUD with prefix validation. Audit trail. |
| `src/routes/tokens.js` | **Most critical**: Token lifecycle: `/api/tokens`, `/api/tokens/:id`, `/api/tokens/:id/call`, `/api/tokens/:id/start`, `/api/tokens/:id/complete`, `/api/tokens/:id/skip`, `/api/tokens/:id/recall`, `/api/tokens/:id/cancel`. Creates tokens, calls them to counters, starts serving, completes service, skips, recalls to waiting. |
| `src/routes/queue.js` | Queue board and live stats: `/api/queue`, `/api/queue/next`, `/api/queue/board`. Gets waiting/called/serving/completed counts per department. Auto-assigns next token to counter. |
| `src/routes/dashboard.js` | Dashboard stats: `/api/dashboard`. KPIs (tokens issued, completion rate, avg wait, avg service), live queues, recent tokens, activities, announcements. |
| `src/routes/reports.js` | Reports API: `/api/reports/summary`, `/api/reports/trend`, `/api/reports/hourly`, `/api/reports/departments`, `/api/reports/staff`. Summary data, 7-day trends, hourly issuance, department performance, staff activity. CSV export. |
| `src/helpers.js` | **Most critical helper functions**: `effectiveOrg(ctx)` - determines which org context to use. `assertOrgAccess(user, orgId)` - checks org ownership. `getOrganization(id)`, `getDepartment(id, orgId)`, `getCounter(id, orgId)`, `getUser(id, orgId)`. `notify(userId, orgId, title, body, type, link)`. `logAction(ctx, action, entity, entityId, details)`. `settingsFor(orgId)` - loads/create queue_settings row. `parsePagination(query)`. `publicUser(user)`. |
| `src/validate.js` | **Most critical validation schemas**: Email domain `@shu.edu.pk`. Integer ranges. Boolean parsing. Password requirements. Object validation with types, min/max, patterns. Conflict detection (duplicate email, duplicate ID number). |
| `src/crypto.js` | Password hashing with `scryptSync` and salting. Used during registration. |
| `src/http.js` | HTTP client helpers for internal API calls. |
| `src/events.js` | SSE (Server-Sent Events) setup for live queue updates. EventSource `/api/events` endpoint. |
| `src/validate.js` | All validation schemas (email domain, integer ranges, booleans, passwords, object shapes). |

---

### `public/` - Frontend Assets (Vanilla JS SPA)

#### `public/css/styles.css`
- All styling: variables (`--primary`, `--success`, `--danger`, etc.), input/select/textarea styles, badges, modals, forms, buttons, layout (grid, cards, tables).
- Input invalid state (`border-color: var(--danger)`).
- Hidden error rules for field-level validation.

#### `public/js/app.js`
- **Most critical**: Route definitions (34 routes with roles), boot logic, SSE connection management, event handlers, navigation, refresh, view state clearing.
- Defines `ALL`, `ADMIN`, `OPERATIONS` role constants.
- `boot()` → `store.init()` → `enterApp()` → `renderRoute()` → `connectLiveUpdates()`.
- `connectLiveEvents()` → `EventSource `/api/events`` for token/department/counter broadcasts.
- `scheduleRefresh()` auto-refreshes dashboard/live-queue/reports/history/queue-board.

#### `public/js/api.js`
- **Most critical**: Fetch wrapper. `ApiError` class (status, code, details). `api.get()`, `api.post()`, `api.put()`, `api.patch()`, `api.del()`. Handles 401 auth expiration events. Adds `credentials: 'same-origin'` and cookie support.

#### `public/js/ui.js`
- **Most critical**: UI utilities. `openModal()`, `confirmDialog()`, `formModal()`, `emptyState()`, `toast()`, `badge()`, `icon()`, `fieldHtml()`, `formatTime()`, `relativeTime()`, `debounce()`.
- Modal creation/management, confirmation dialogs, toast notifications, badge rendering, icon fonts, form field HTML generation with error placement.

#### `public/js/store.js`
- **Most critical**: Central state store. `user`, `activeOrgId`, `activeOrgName`, `me`, `settings`, `student`, `notifications`, `unread`, `route`, `live`.
- `scope(extra)` - returns query params based on user role (super_admin gets orgId from activeOrgId, others from user.org_id).
- `emit(event, payload)` - triggers listener callbacks.
- `on(event, handler)` - subscribe to state changes.
- `refreshNotifications()` loads latest notifications from API.

#### `public/js/router.js`
- Route matching (`match(path)`), navigation (`navigate(path)`), access control (`allowed(def)`), current route tracking.
- `allowed(def)` checks if user role permits the route.
- `accessDenied()` renders "Access restricted" card.
- `currentPath()` from `location.hash`.
- `refresh()` re-renders current route.

#### `public/js/icons.js`
- Icon definitions and color style helpers. Color mapping for departments, status badges.

---

### `public/js/views/` - Page Components (15 total)

| File | Purpose |
|------|---------|
| `dashboard.js` | Dashboard: KPI cards (issued, completion rate, avg wait, avg service), live queues, recent tokens, activity log, charts (area, bar, donut), quick actions per role. |
| `live-queue.js` | Live queue management: department selector, call next token, stats strip, counter grid, waiting list, recently finished. Buttons: start, complete, recall on active counters. |
| `settings.js` | System settings: queue configuration form (service time, queue size, opening/closing hours, auto-call, show position, support email, announcements). Department list with configure buttons. Audit trail. |
| `departments.js` | Department list: grid of cards with name, code, prefix, status badge, metrics (waiting, today, counters). Actions: edit, toggle active, delete, detail view. |
| `counters.js` | Counter list: table with name, department, staff avatars, current token, served today, status (active/inactive). Actions: add, edit, assign staff, toggle status, delete, search. |
| `staff.js` | Staff & accounts: table with name, role, counters assigned, phone, status, joined date. Actions: add staff member, edit (full form), reset password, toggle status, delete. |
| `students.js` | Students & visitors: table with name, student ID, program, year level, token count (completed/waiting). Actions: add student/visitor, token history modal, edit, delete (cascades). |
| `login.js` | Registration/login onboarding: role selector, organization selector, full name, ID number, @shu.edu.pk email, password, confirm password. **Features**: field-level error display (error under specific field), SHU placeholder, no demo data. |
| `walk-in.js` | Walk-in registration: identify existing visitor or register new, issue token with reason, department selector. |
| `profile.js` | My profile: ID number display, email, role, organization, account status, phone, member since, last sign in, account ID. Workspace shortcuts quick-links. Security section. Service info (working hours, queue limit, service time, support email, announcements). |
| `generate-token.js` | Student get token: department selector (filtered by active), token reason selection, token issuance modal with position and estimated wait. |
| `my-tokens.js` | My tokens: active token tracking with progress bar, timeline (issued → called → serving → completed), token history list, cancel token button, refresh. |
| `notifications.js` | Notifications: list of success/info warnings, mark as read individual/all, delete notifications, export. |
| `organizations.js` | Organizations: list with type, stats (depts, users, today tokens), status. Actions: create, edit, toggle active/deactivate, delete (with warning). |
| `queue-board.js` | Display board: auto-updating grid of departments with now serving, up next, waiting list. Ideal for waiting area screens. |
| `history.js` | Queue history: search tokens, filter by department/status/date, export CSV, detail modals for each token, pagination. |

---

### Data Flow Summary

1. **User enters app** → `boot()` → `store.init()` → checks `location.hash` → `renderRoute()` → renders corresponding view + `view.mount()`
2. **SSE connection** (`/api/events`) pushes live token/department/counter changes to all connected clients
3. **State store** (`store.js`) manages user role, org context, route, notifications, live updates
4. **All API calls** go through `api.js` which attaches the auth cookie (`ql_session`)
5. **RBAC** is enforced in every route via `effectiveOrg()` + `assertOrgAccess()` + role checks
6. **Data persists** in SQLite (`data/queueless.db`) - survives page refresh, server restart (until explicit reset)

---

### Role Permissions Matrix

| Route | super_admin | admin | staff | receptionist | student |
|-------|-------------|-------|-------|--------------|---------|
| `/dashboard` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/organizations` | ✅ | ❌ | ❌ | ❌ | ❌ |
| `/departments` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `/counters` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `/staff` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `/students` | ✅ | ✅ | ✅ | ✅ | ❌ |
| `/generate-token` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/my-tokens` | ✅ | ✅ | ❌ | ❌ | ✅ |
| `/live-queue` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/queue-board` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/walk-in` | ✅ | ✅ | ❌ | ✅ | ❌ |
| `/history` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/reports` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `/settings` | ✅ | ✅ | ❌ | ❌ | ❌ |
| `/notifications` | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/profile` | ✅ | ✅ | ✅ | ✅ | ✅ |

---

### Quick Reference - What Each Person Should Focus On

| Member | Focus Areas | Key Files |
|--------|-------------|-----------|
| **Syed Wasi Tirmizi** | Backend, DB, Auth, RBAC | `src/db.js`, `src/routes/auth.js`, `src/routes/users.js`, `src/routes/organizations.js`, `src/helpers.js`, `src/validate.js`, `src/crypto.js` |
| **Syeda Mariam Imtiaz** | Frontend Views, UI, User Flows | `public/js/views/` (all 15 views), `public/js/app.js`, `public/js/router.js`, `public/js/ui.js`, `public/js/store.js` |
| **Kaneez Kulsoom** | API Fixes, Permissions, Edge Cases | `src/routes/tokens.js`, `src/routes/settings.js`, `src/routes/users.js`, `src/routes/students.js`, `src/helpers.js`, `src/validate.js`, `public/js/ui.js`, `public/js/router.js` |

---

### How to Contribute (Group Workflow)

1. **Syed** works on backend routes, DB schema, auth, validation
2. **Mariam** works on frontend views, navigation, UI modals, forms
3. **Kaneez** works on API logic, permission checks, data cascades, bug fixes
4. After changes, one person should:
   - Run `node --check src/*.js public/js/views/*.js` to verify syntax
   - Run `node server.js` and test the full flow
   - Reset DB with `node scripts/reset-db.js` if needed
5. Test these core flows:
   - Register first account → becomes Super Admin
   - Login → dashboard loads
   - Create department → appears in list
   - Create counter → assigned to department
   - Assign staff to counter
   - Student generates token → appears in live queue
   - Staff calls/starts/completes token
   - Student cancels own token
   - Settings save → persists
   - Reports load → charts render

---
*This guide was created for the SYED WASI TERMIZ, SYEDA MARIAM IMTIAZ, KANEEZ KULSOOM group project at Salim Habib University.*