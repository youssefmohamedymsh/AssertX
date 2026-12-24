# Approach catalog

Pick what fits the work. Every recommendation in the plan carries a one-line reason tied to a risk or requirement.

## Test levels
| Level | Fits when |
|---|---|
| Unit | Logic-heavy code; usually owned by developers |
| Component / API | Business rules live in services; fastest feedback, starts before UI is ready |
| Integration | Third parties, queues, other internal services |
| System / end-to-end | User journeys across UI and backend |
| Acceptance (UAT) | Business sign-off is required |

## Test types
| Type | Fits when |
|---|---|
| Functional | Always |
| Negative and boundary | Inputs, limits, validation rules |
| Backend and database validation | UI actions change persisted state, money or records |
| Regression | Existing features touched or shared code changed |
| Performance (load, stress, soak) | A target exists, traffic is high, or the flow is critical. Ask for targets |
| Basic security | Auth, personal or financial data, user-supplied input |
| Compatibility | Several browsers, OS versions or devices |
| Accessibility | Public-facing UI or a legal requirement |
| Localization | More than one language or right-to-left layout |
| Usability / exploratory | New UX, unclear requirements, time-boxed discovery |

## Methods
| Method | Fits when |
|---|---|
| Risk-based testing | Limited time or people; depth follows likelihood × impact |
| Shift-left (requirements review, three amigos) | High developer-to-tester ratio; catch gaps before code |
| Exploratory sessions with charters | New features, fuzzy requirements |
| API-first testing | UI builds arrive late; logic lives in services |
| Pairwise / combinatorial | Many configuration combinations |
| Regression selection by impact | Large suites, short release windows |

## Tools (suggest only; the user decides)
| Need | Common options |
|---|---|
| Test management | Jira with Xray, Zephyr, TestRail, Azure Test Plans |
| API testing | Postman, Insomnia, REST Assured, Playwright API |
| UI automation | Playwright, Selenium, Cypress, Appium (mobile) |
| Performance | k6, JMeter, Gatling |
| Security basics | OWASP ZAP, Burp Suite Community |
| Network and traffic | Charles, Proxyman, browser dev tools |
| Device coverage | BrowserStack, Firebase Test Lab, physical devices |
| Test data | SQL scripts, API seeding, Python scripts |
