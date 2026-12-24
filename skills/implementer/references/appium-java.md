# Appium, Java (Maven, TestNG)

For Android with UiAutomator2, and iOS with XCUITest. API tests in the same project use REST Assured.

## Starter layout

```
mobile-tests/
  pom.xml                         java-client, testng, rest-assured, jackson-databind, allure-testng (only if the team uses Allure)
  testng.xml                      suites: smoke, regression
  .env.example                    APPIUM_URL=, APP_PATH=, DEVICE_NAME=, PLATFORM_VERSION=, API_URL=, TEST_USER=, TEST_PASSWORD=
  .gitignore                      target, .env, *.apk, *.ipa
  src/test/java/<pkg>/
    config/Env.java               reads System.getenv, fails fast on missing values
    driver/DriverFactory.java     builds UiAutomator2Options or XCUITestOptions from Env
    base/BaseTest.java            @BeforeMethod start driver, @AfterMethod screenshot on failure and quit
    screens/                      one class per screen
    api/                          REST Assured clients
    tests/<area>/*Test.java       UI tests
    tests/api/*ApiTest.java       API tests
  src/test/resources/data/        JSON test data
  README.md
```

Packages (ask first): the Maven dependencies above, with versions the team already uses; Appium server 2 and the `uiautomator2` driver on the machine that runs the tests. The app file path and device come from env vars.

## Env.java

```java
public final class Env {
    private Env() {}
    public static String required(String name) {
        String v = System.getenv(name);
        if (v == null || v.isBlank()) throw new IllegalStateException("Missing env var " + name + ". See .env.example");
        return v;
    }
}
```

## DriverFactory.java (Android)

```java
UiAutomator2Options options = new UiAutomator2Options()
    .setDeviceName(Env.required("DEVICE_NAME"))
    .setPlatformVersion(Env.required("PLATFORM_VERSION"))
    .setApp(Env.required("APP_PATH"))
    .setNewCommandTimeout(Duration.ofSeconds(60));
AndroidDriver driver = new AndroidDriver(new URL(Env.required("APPIUM_URL")), options);
```

## Screen

```java
public class LoginScreen {
    private final AppiumDriver driver;
    private final WebDriverWait wait;
    private final By username = AppiumBy.accessibilityId("username");
    private final By password = AppiumBy.accessibilityId("password");
    private final By signIn = AppiumBy.accessibilityId("sign-in");

    public LoginScreen(AppiumDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(15));
    }
    public void signIn(String user, String pass) {
        wait.until(ExpectedConditions.visibilityOfElementLocated(username)).sendKeys(user);
        driver.findElement(password).sendKeys(pass);
        driver.findElement(signIn).click();
    }
}
```

## A UI test from a case

```java
public class TransferTest extends BaseTest {
    @Test(groups = {"regression"}, description = "PAY-142-HP-01 Transfer succeeds within limits")
    public void pay142Hp01TransferSucceedsWithinLimits() {
        new LoginScreen(driver).signIn(Env.required("TEST_USER"), Env.required("TEST_PASSWORD"));
        // Step 1: Open transfers -> accounts listed
        Assert.assertTrue(new TransferScreen(driver).isSourceAccountListed("ACC-CUR-001"));
    }
}
```

Case ID and title go in `description`; the method name is the case ID in camel case. Data sets: a `@DataProvider` with one row per value.

## API test (REST Assured)

```java
@Test(description = "PAY-142-NEG-02 Amount 0 is rejected")
public void pay142Neg02AmountZeroRejected() {
    given().baseUri(Env.required("API_URL")).auth().oauth2(TokenClient.token())
        .contentType("application/json")
        .body(Map.of("sourceAccountId", "ACC-CUR-001", "beneficiaryId", "BEN-01", "amount", 0, "currency", "EGP"))
    .when().post("/api/v1/transfers/preview")
    .then().statusCode(400);
}
```

## Waits

Explicit waits only (`WebDriverWait` with `ExpectedConditions`). No `Thread.sleep`. Keep the implicit wait at 0 when explicit waits are used, so the two don't add up.

## Run

`mvn test`, one suite: `mvn test -DsuiteXmlFile=testng.xml`, one class: `mvn test -Dtest=TransferTest`. Allure report, if used: `allure serve target/allure-results`.
