# The seven case groups

Always in this order. ID prefix in brackets. Skip a group only with a one-line reason.

## 1. Happy path [HP]
The main flows succeed with valid, typical input. One case per distinct successful flow or variant the requirements name (for example each allowed account type). Include the full end-to-end UI flow once when there is a UI.

## 2. Negative scenario [NEG]
Invalid input or a broken rule is rejected cleanly. Cover every validation rule and business rule in the requirements: missing, wrong type, out of range, not allowed, wrong state, wrong user. Expected result states the rejection and that nothing changed.

## 3. Edge case [EDGE]
Valid input at the limits and unusual but legal situations: exact boundaries, smallest and largest values, empty lists, first and last item, time boundaries (midnight, expiry), resets, retries, double submit, interrupted flows, back navigation.

## 4. Backend validation [BE]
For UI tests, when the UI talks to a backend. Checks what the UI sends and gets: the request carries the right fields and values, the server enforces rules even when the UI is bypassed, the UI shows exactly what the response says, retries reuse idempotency keys. For pure API work, API-level checks go in the other groups and this group covers contract and schema checks. For batch jobs, schedulers and integrations with little or no UI, this group covers what the job sends out: emails and notifications (recipients and content), calls to other systems, files and exports, and what a screen sends when it triggers or repeats the job.

## 5. Database validation [DB]
For UI and backend tests, when state is persisted. Checks rows created, updated or not created; balances and totals; audit or history records; no side effects after a rejection. Write expected results against the schema if known; otherwise describe the record and mark table names `TBD (Q#)`.

## 6. Performance [PERF]
Response time against a stated target, behavior under expected load, and races on shared state (balances, limits, stock, seats). Targets come from the user or the sources, never assumed. Concurrency cases apply whenever two requests can change the same thing.

## 7. Basic security [SEC]
Authentication, authorization (another user's IDs), input injection, sensitive data exposure, brute force and rate limits, replay and tampering. See security-perf-basics.md. Basic means checks a tester can run, not a penetration test.
