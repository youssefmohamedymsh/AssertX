# Selectors and endpoints

## Order of preference (web)

1. Role and accessible name: `getByRole('button', { name: 'Continue' })`
2. Label: `getByLabel('Amount (EGP)')`
3. Test ID: `getByTestId('amount')` (`data-testid` or the project's attribute)
4. Visible text, for non-interactive content: `getByText('Transfer completed')`
5. CSS on a stable ID or attribute: `#amount`
6. XPath or CSS by position: last resort, with a comment saying why

Follow the project's style when it has one, even when it's lower in this list.

## Mobile (Appium)

1. Accessibility ID (`content-desc` on Android, `accessibilityIdentifier` on iOS)
2. Resource ID (`com.app:id/amount`)
3. UiAutomator or iOS predicate by text
4. XPath: last resort

## How to look at the running app

Use what's available, in this order:

1. **A shell with the framework installed:** open the page with the framework itself and read the accessibility tree or DOM. For Playwright, a short throwaway script that opens the URL, signs in with env var credentials and prints `await page.locator('body').ariaSnapshot()` (or the relevant `innerHTML`); or `npx playwright codegen <url>` when the user can drive it. For Appium, the page source from a session, or Appium Inspector on the user's machine.
2. **A connected browser or device tool** (Claude in Chrome, a built-in agent browser, a Playwright tool, an Appium tool): open the page and read its structure.
3. **API:** call the endpoints the case uses (from the spec, or the browser's network calls) to learn paths, request bodies, status codes and response fields. Use test accounts and the named environment only.
4. **Plain HTTP only** (no framework installed yet, no browser tool): fetch the served HTML and call the API. Selectors in the static HTML count as checked. Parts the page builds with script (lists filled after sign-in, dialogs) stay unverified until seen in a browser.
5. **No access:** ask the user for the page HTML (right-click, Inspect, copy the element or `body`), screenshots of each screen, or the API spec. For mobile, the page source XML.

Delete throwaway scripts after use. Never sign in with real customer accounts. When a look needs a sign-in, read the credentials from environment variables inside the command and never print them or the token.

## What to record

For each screen, keep a short map in the page object, not in the tests:

```
LoginPage: username = getByLabel('Username'), password = getByLabel('Password'), submit = getByRole('button', { name: 'Sign in' })
```

A selector you couldn't check gets `// ASSERTX: unverified selector` and goes in the report's Open items.

## Waiting

- Wait for a state: an element visible, a URL, a response, a text. Use the framework's auto-waiting assertions.
- No fixed sleeps. If one is truly needed (an animation with no state change), keep it under one second and comment why.
