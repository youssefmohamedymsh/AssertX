import { test, expect, data } from '../../fixtures/test';

const src = data.accounts.current;
const ben = data.beneficiaries.ben1;

test('PAY-142-HP-01 Customer completes a transfer from a current account in the app',
  { tag: ['@PAY-142', '@regression'] }, async ({ signedInPage: transfer, reviewPage, confirmationPage, accountsApi }) => {
    // Precondition: ACC-A-CUR (QA: ACC-CUR-001) balance 200,000.00, DAY-0 (reset hook)
    expect(await accountsApi.balanceOf(src.id), 'Precondition: source balance').toBe(200000);

    // Step 1: Open Transfers -> transfer screen opens (the web build lands on it after sign-in)
    await expect(transfer.heading).toBeVisible();

    // Step 2: Select the source account ACC-A-CUR -> shown as the source
    await transfer.selectSource(src.id);
    await expect(transfer.source).toHaveValue(src.id);

    // Step 3: Select the beneficiary BEN-A-01 -> shown as the beneficiary
    await transfer.selectBeneficiary(ben.id);
    await expect(transfer.beneficiary).toHaveValue(ben.id);

    // Step 4: Enter 1,000.00 and continue -> summary screen opens
    await transfer.enterAmountAndContinue('1000.00');
    await expect(reviewPage.heading).toBeVisible();
    const totalDebit = Number((await reviewPage.totalDebit.innerText()).replace(/[^0-9.]/g, ''));

    // Step 5: Confirm the summary -> OTP entry screen opens (same screen as the summary in the web build)
    await expect(reviewPage.otp).toBeVisible();
    // ASSERTX: not checkable here (no SMS stub in QA: OTP delivery is replaced by the fixed OTP hook)

    // Step 6: Enter the OTP within 3 minutes and submit -> confirmation shows a reference number
    await reviewPage.submitOtp(data.otp.valid);
    await expect(confirmationPage.heading).toBeVisible();
    await expect(confirmationPage.reference).not.toBeEmpty();

    // Step 7: Open the ACC-A-CUR account details -> available balance = 200,000.00 - total debit from step 4
    // The web build has no account details screen: checked on the confirmation screen and in the account list
    // that "Make another transfer" reloads from GET /api/v1/accounts.
    const expected = (200000 - totalDebit).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    await expect(confirmationPage.availableBalance).toHaveText(expected);
    await confirmationPage.again.click();
    await expect(transfer.sourceOption(src.id)).toContainText(`${expected} EGP`);
  });

test('PAY-142-HP-03 Summary shows source, beneficiary, masked IBAN, amount, fee and total debit before confirmation',
  { tag: ['@PAY-142', '@regression'] }, async ({ page, signedInPage: transfer, reviewPage }) => {
    const transferPosts: string[] = [];
    page.on('request', (r) => {
      if (r.method() === 'POST' && new URL(r.url()).pathname === '/api/v1/transfers') transferPosts.push(r.url());
    });

    // Step 1: Open Transfers, select source and beneficiary -> both selected
    await expect(transfer.heading).toBeVisible();
    await transfer.selectSource(src.id);
    await transfer.selectBeneficiary(ben.id);
    await expect(transfer.source).toHaveValue(src.id);
    await expect(transfer.beneficiary).toHaveValue(ben.id);

    // Step 2: Enter 1,000.00 and continue -> summary opens and nothing is sent to POST /api/v1/transfers yet
    await transfer.enterAmountAndContinue('1000.00');
    await expect(reviewPage.heading).toBeVisible();
    expect(transferPosts, 'no POST /api/v1/transfers before confirmation').toHaveLength(0);

    // Step 3: Read the summary
    await expect(reviewPage.source).toContainText(src.id);          // source account ACC-A-CUR
    await expect(reviewPage.beneficiary).toHaveText(ben.name);      // beneficiary name (case: "Test Beneficiary A1")
    // IBAN masked: format TBD (Q15). ASSERTX: TBD (Q15)
    // Full IBAN not visible: ASSERTX: not checkable here (BEN-01's full IBAN in QA is unknown, Q17)
    await expect(reviewPage.amount).toHaveText('1,000.00 EGP');      // amount 1,000.00 EGP
    await expect(reviewPage.fee).toHaveText(new RegExp(`^${data.fee}(\\.00)? EGP$`)); // fee: 5 EGP in QA (user's answer to Q2 for QA)
    // Total debit: ASSERTX: TBD (Q15)
  });
