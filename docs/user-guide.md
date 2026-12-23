# User Guide (Engineers)

This guide explains how to use **Drakspire Web** to pick your next Jira Cloud task without sifting through boards or guessing team quotas.

## 1. Choose a Language & Select Your Name

1. Open the web app URL provided by your team. No login screen is built into the app itself.
2. The root URL (`/`) automatically sends you to **English (`/en/`)** or **Spanish (`/es/`)** based on your browser language. You can switch anytime using the **EN | ES** toggle in the top header—your selected engineer is preserved via `localStorage`.
3. Pick your name from the **Engineer** dropdown.
4. The app remembers your last selection in your browser (`localStorage`), so future visits load your recommendation automatically.
5. Click **Refresh** anytime after closing a task or picking up new work to re-query live Jira data.

## 2. Check Your Open Work (WIP Banner)

If you already have tasks in an _in-progress_ status across **any** configured category, a prominent warning banner appears **above** the recommendation card.

Each item shows:

- The Jira key and summary (clickable link opening Jira in a new tab).
- Its current workflow status.
- Which category and saved filter it matched.

Use this banner as a quick check to confirm whether you should finish or hand off existing work before starting something new.

## 3. Read the Recommended Next Task Card

Below any open work banner, the main card highlights the single highest-priority task available for you under the team's active quotas:

- **Key & Summary:** Exact Jira issue key and title.
- **Category & Filter:** The work category and saved Jira filter that produced this recommendation.
- **Estimate:** Original estimate in hours. If the issue has no estimate in Jira, the card displays a **Needs refinement** warning explaining that the configured default estimate is being used and the task may not be fully refined yet.
- **Assignment badge:**
  - _Already assigned to you_ — the task is already assigned to your account and ready to pick up.
  - _Unassigned_ — nobody owns the task yet; open it in Jira to assign yourself and start work.
- **Open in Jira button:** Launches the issue directly in Jira Cloud in a new tab. Because this app is strictly read-only, assigning or transitioning tasks always happens in Jira.

## 4. Preview the "Up Next" Queue

Below the primary recommendation, the **Up Next** list shows up to **5** additional eligible tasks in strict evaluation order. These give you immediate visibility into what follows without pulling from quota-exhausted categories. Any queued task falling back to the default estimate is highlighted with a **Needs refinement** warning so unrefined items are easy to spot before picking them up.

## 5. Understand "How This Was Chosen"

The decision transparency panel explains why a particular task was recommended (or why higher-priority work was skipped):

- Categories are listed in priority order (`P1`, `P2`, ...).
- Categories with a quota show a progress bar of **consumed hours / limit hours** (combining current in-progress tasks and tasks completed inside the active time window), plus a collapsed **Quota breakdown** section you can expand to see each contributing task, its status, quota hours used, and actual logged time spent in Jira.
- Category outcomes:
  - `selected` — the recommended task came from this category.
  - `quota_exhausted` — consumed hours met or exceeded the limit, so the category was skipped.
  - `no_candidates` — the category was within quota (or unlimited) but had no matching ready tasks for you.
  - `not_evaluated` — evaluation stopped after an earlier higher-priority category produced a recommendation.
- Inside each category, saved filters are listed in their own priority order with their evaluation outcome and a **quick link** that opens the exact saved filter directly in Jira Cloud.

## 6. Empty Backlog & Error States

- **Empty backlog:** No eligible category currently has ready tasks assigned to you or unassigned. Categories skipped due to exhausted quotas are intentionally **not** used as fallback—check with your team lead if you need a quota override or backlog grooming.
- **Backend unreachable or Jira errors:** Error banners include a short error code (such as `BACKEND_UNREACHABLE`, `JIRA_FILTER_FORBIDDEN`, or `JIRA_INVALID_QUERY`). Share that code with the team operator managing the deployment so they can check CORS, backend availability, or Jira filter sharing.
