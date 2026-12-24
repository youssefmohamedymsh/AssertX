# Planner question bank

Ask only what is missing and would change the plan. Group by heading. Each question carries a suggested answer.

## Scope
- Which stories, features or components are in scope? Anything explicitly out?
- Is an existing version replaced or kept alongside (affects regression scope)?

## Dates and milestones
- Code freeze, QA window, UAT, release date. Sprint length and number of sprints.
- Fixed external deadlines (regulator, client demo, marketing launch)?

## People and capacity
- Number of testers, their availability, who owns what.
- Do developers write unit and API contract tests?

## Environments and data
- Which environments exist (dev, QA, staging, UAT)? Who controls deployments?
- Stubs or sandboxes for third parties (payments, SMS/OTP, email)?
- Test data: masked production copy, seeded data, or created per test? Database read access?

## Platforms
- Web browsers, mobile OS versions and devices, API consumers. Device farm or physical devices?
- Languages and right-to-left layouts?

## Risks and quality targets
- What failure would hurt most (money, data, legal, reputation)?
- Performance targets (response time, throughput) and expected load. Never assume them.
- Security expectations: basic checks only, or a separate penetration test?
- Accessibility or compliance requirements?

## Process and tools
- Test management tool (Jira with Xray or another), defect workflow, severity scheme.
- Existing automation and CI. Tools already licensed.

## Criteria
- Entry criteria (build ready, acceptance criteria signed off, data ready).
- Exit criteria (pass rate, open defects by severity, coverage of acceptance criteria).
