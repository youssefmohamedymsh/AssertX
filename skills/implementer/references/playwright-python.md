# Playwright, Python (pytest)

## Starter layout

```
e2e/
  requirements.txt        pytest, pytest-playwright, python-dotenv
  pytest.ini              base_url, markers, addopts
  .env.example            BASE_URL=, API_URL=, TEST_USER=, TEST_PASSWORD=
  .gitignore              .venv, test-results, .env, __pycache__
  conftest.py             env loading, page object fixtures, API context fixture
  pages/                  one class per page
  api/                    small API clients
  data/                   JSON test data
  tests/<area>/test_*.py  UI tests
  tests/api/test_*.py     API tests
  README.md
```

Packages (ask first): the three in `requirements.txt`, then `playwright install chromium`.

## pytest.ini

```ini
[pytest]
addopts = --browser chromium --screenshot only-on-failure --junitxml=test-results/junit.xml
markers =
    regression: in the regression suite
```

Base URL comes from `--base-url` or the `BASE_URL` env var read in `conftest.py`. Leave tracing off: traces record request bodies, headers and typed passwords. Turn on `--tracing retain-on-failure` locally only, and never share the trace files.

## conftest.py

```python
import os
import pytest
from dotenv import load_dotenv
from playwright.sync_api import Playwright
from pages.login_page import LoginPage

load_dotenv()

def required(name: str) -> str:
    value = os.environ.get(name)
    if not value:
        raise RuntimeError(f"Missing env var {name}. See .env.example")
    return value

@pytest.fixture(scope="session")
def env():
    return {"base_url": required("BASE_URL"), "api_url": os.environ.get("API_URL") or required("BASE_URL"),
            "user": required("TEST_USER"), "password": required("TEST_PASSWORD")}

@pytest.fixture(scope="session")
def base_url(env):
    return env["base_url"]

@pytest.fixture
def login_page(page):
    return LoginPage(page)

@pytest.fixture
def api(playwright: Playwright, env):
    ctx = playwright.request.new_context(base_url=env["api_url"])
    yield ctx
    ctx.dispose()
```

## Page object

```python
from playwright.sync_api import Page

class LoginPage:
    def __init__(self, page: Page):
        self.page = page
        self.username = page.get_by_label("Username")
        self.password = page.get_by_label("Password")
        self.submit = page.get_by_role("button", name="Sign in")

    def goto(self):
        self.page.goto("/")

    def sign_in(self, user: str, password: str):
        self.username.fill(user)
        set_secret(self.password, password)
        self.submit.click()

def set_secret(field, value: str):
    # Not fill(): Playwright writes a filled value into its logs, traces and reports.
    field.evaluate("""(el, v) => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
    }""", value)
```

## A UI test from a case

```python
import pytest
from playwright.sync_api import expect

@pytest.mark.regression
def test_pay_142_hp_01_transfer_succeeds_within_limits(page, login_page, env):
    """PAY-142-HP-01 Transfer succeeds within limits"""
    login_page.goto()
    login_page.sign_in(env["user"], env["password"])
    # Step 1: Open transfer form -> accounts listed
    expect(page.get_by_label("From account")).to_be_visible()
```

Test function names can't hold dashes, so use the case ID in snake case and put the exact ID and title in the docstring. Data sets: `@pytest.mark.parametrize` with `ids=` showing each value.

## API test

```python
def test_pay_142_neg_02_amount_zero_rejected(api, env):
    """PAY-142-NEG-02 Amount 0 is rejected"""
    token = api.post("/api/login", data={"username": env["user"], "password": env["password"]}).json()["token"]
    res = api.post("/api/v1/transfers/preview", headers={"Authorization": f"Bearer {token}"},
                   data={"sourceAccountId": "ACC-CUR-001", "beneficiaryId": "BEN-01", "amount": 0, "currency": "EGP"})
    assert res.status == 400
```

When a connection fails, Playwright's error lists the request headers, the bearer token included. Send signed requests through one helper that catches the error and raises a new one `from None` with only its first line. Don't run with `--showlocals`, which prints passwords and tokens.

## Run

`pytest`, one file: `pytest tests/transfers/test_transfer.py`, one case: `-k pay_142_hp_01`, headed: `--headed`.
