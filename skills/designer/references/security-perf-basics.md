# Basic security and performance checks

Basic means a tester can run them with an API client, a proxy and the app. Include the checks that fit the feature.

## Basic security
| Check | Case idea |
|---|---|
| Authentication | Missing, invalid and expired token or session is rejected (401 or login prompt) |
| Authorization (object level) | User A sends user B's account, order or record ID and is refused; no data leaks and nothing changes |
| Function level | A normal user calls an admin or other-role action and is refused |
| Input handling | SQL and script payloads in text fields are stored as text, shown escaped, and never cause a server error |
| Mass assignment | Extra fields (`status`, `price`, `role`, `fee`) in the request are ignored or rejected |
| Sensitive data | Passwords, OTPs, full card or account numbers and stack traces never appear in responses, errors, logs or screens beyond the required masking |
| Brute force and rate limits | Repeated wrong passwords or OTPs lock or throttle, per the stated rule; if no rule is stated, ask |
| Replay and tampering | A reused OTP, token or signed request is refused; values changed between review and confirm are refused |
| Transport | Plain HTTP is refused or redirected |

## Performance
| Check | Case idea |
|---|---|
| Response time | p95 for the key request within the stated target. No target given: ask, and keep the case with `TBD (Q#)` |
| Load | Behavior at the stated expected load for a set time: error rate, response time, data correctness |
| Concurrency | Two or more requests change the same balance, limit, stock or seat at once: the rule still holds |
| Volume | Lists and history with many records: paging, sorting and load time |

Never invent targets, user counts or durations.
