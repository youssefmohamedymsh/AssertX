# Detect the project

Read before writing. The goal is that a reviewer can't tell the new tests from the old ones.

## 1. Find the framework

| File | Means |
|---|---|
| `playwright.config.ts` / `.js`, `@playwright/test` in `package.json` | Playwright Test (TypeScript or JavaScript) |
| `pytest.ini`, `pyproject.toml` or `conftest.py` with `pytest-playwright` or `playwright` | Playwright for Python with pytest |
| `cypress.config.*`, `cypress/` | Cypress |
| `wdio.conf.*` | WebdriverIO |
| `pom.xml` or `build.gradle` with `io.appium`, `testng`, `selenium-java`, `rest-assured` | Java: Appium, Selenium or REST Assured with TestNG or JUnit |
| `*.csproj` with `Selenium`, `Microsoft.Playwright`, `NUnit`, `xunit` | .NET |
| `robot` files, `requirements.txt` with `robotframework` | Robot Framework |
| Postman collections, `newman` | Postman / Newman API tests |

Several at once (for example Playwright for UI and REST Assured for API): use the one that already covers the same kind of test.

## 2. Read the conventions

Open at least three existing tests and the shared helpers they use. Note:

- **Folders:** where tests, page objects or screens, fixtures, data and utilities live.
- **Naming:** file names, test names, tags or annotations, how case IDs appear (if at all).
- **Structure:** page objects or not, base classes, custom fixtures, hooks (`beforeEach`, `@BeforeMethod`, `conftest.py`).
- **Selectors:** which kind they prefer (role, test ID, CSS, XPath, accessibility ID) and where they're kept.
- **Data:** inline, JSON or CSV files, factories, API setup calls, database seeding.
- **Config and environments:** base URL, environment switch (env var, profile, `--project`), timeouts, retries.
- **Secrets:** how logins are loaded (`process.env`, `.env` with `dotenv`, `os.environ`, Maven properties, CI secrets).
- **Assertions and waits:** the assertion library and the waiting style.
- **Reporting:** HTML report, Allure, JUnit XML.
- **Run command:** `package.json` scripts, `Makefile`, `mvn test -D...`, CI file.

## 3. Write down what you found

Before writing code, show a short block:

```
Project: <framework, language>, run with `<command>`
Tests in <folder>, page objects in <folder>, data in <folder>
Naming: <pattern>; selectors: <style>; secrets: <how>
I'll add: <files>
```

Show it before the code when you're stopping anyway (triage, questions). When the user already confirmed and asked you to run, put it at the top of the report instead.

When something is unclear (two styles in use, no run command, a README that disagrees with the files), follow what the existing files do, ask in the gap batch, and suggest the newer or more common style.

## 4. While writing

- The project's naming wins over AssertX's `<Case ID> <title>`. Keep the case ID where the project keeps IDs (a marker, tag, annotation, docstring); if it keeps none, put the ID in the test name.
- Reuse existing page objects, helpers and fixtures. Extend them instead of copying.
- Keep the project's formatting and lint rules. Run the linter if the project has one.
- Don't upgrade, add or swap libraries unless the user agrees. A missing library is named and asked about.
- Don't touch unrelated tests.
