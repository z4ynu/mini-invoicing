# Notes

1. The bug in Task 1 was caused by the calculations in "money.ts". The comparisons did not use integer cents and instead used normal JavaScript number calculations. JavaScript represented the payment total as 820.0999999999999 because decimal values are approximated as binary floating-point numbers. This left a very small balance, which caused the invoice to show as partially paid.

   I first confirmed it by calling the invoice API and comparing the result with "seed.sql". I then captured the bug in a failing test. I fixed it by using integer cents so the monetary comparisons would be exact.

2. In Task 2, I found that invoices from different organisations could be seen. Maria belongs to Harbor Plumbing, but invoice 3 belongs to Summit Cleaning. Because an individual invoice was loaded using only its ID, Maria could read another organisation’s invoice by guessing the ID.

   I fixed this by also checking the signed-in user’s organisation ID when loading an invoice. I used the same organisation-scoped function for invoice reads, payments, and refunds. Requests for another organisation’s invoice now return `404`.

3. I knew Task 3 would take a while because refunds affected the database, calculations, API routes, types, and UI, but I still underestimated how many parts needed to change. I asked AI for more help during this task, I still used a failing test first and added more tests for invalid, excessive, and cross-organisation refunds.

   I decided to keep "paid" as the total of the original payments and add a separate "refunded" value. The balance is calculated as "total - paid + refunded". I also decided that refunds must be positive and cannot be more than the amount that is still refundable. Refunds use the same organisation access checks as invoices and payments.

4. The AI did not necessarily get the final solution completely wrong because I created an agent specifically for this project to guide me whenever I got stuck. However, I still did not accept every suggestion automatically. At first, AI suggested changing "paid" to mean payments minus refunds. I chose to keep "paid" as the original payment total because the instructions said to keep the existing API response fields working. I added "refunded" separately instead. I confirmed the changes using tests, typechecking, and manual browser testing.

5. With another day, I would do stress and concurrency testing to see how the system behaves when multiple users are using it at the same time. I would test simultaneous payments and refunds because two requests could read the same balance and allow an incorrect amount to be refunded. 