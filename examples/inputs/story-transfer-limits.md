# PAY-142: Send money to a saved beneficiary

As a retail customer, I want to transfer money to one of my saved beneficiaries from the mobile app, so that I can pay people without visiting a branch.

## Acceptance criteria

1. The customer selects a source account (only their own active current or savings accounts are listed) and a saved beneficiary.
2. The amount must be greater than 0 and can have at most 2 decimal places.
3. A single transfer cannot exceed 50,000 EGP.
4. The total of all transfers in one calendar day cannot exceed 100,000 EGP.
5. The amount cannot exceed the source account's available balance.
6. Before confirming, the customer sees a summary: source account, beneficiary name and masked IBAN, amount, fee and total debit.
7. The customer confirms with a one-time password (OTP) sent by SMS. The OTP expires after 3 minutes.
8. On success, the customer sees a confirmation screen with a reference number, and the available balance updates.

## Notes from refinement

- Fees are defined by the pricing team (not in this story).
- Backend endpoint: POST /api/v1/transfers (see the API spec).
