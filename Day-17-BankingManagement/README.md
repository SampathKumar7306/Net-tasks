# Day 17 - Banking Management System (C# Console Application)

A console-based banking application built with .NET 10 (`net10.0`, ImplicitUsings + Nullable enabled) using only the C# fundamentals covered in class: variables, data types, decision-making, loops, jumping statements, methods, and parameter passing (`ref`, `out`, pass-by-value).

## Project Structure

| File | Purpose |
|------|---------|
| `BankingManagement.csproj` | .NET 10 console project (no external packages) |
| `Program.cs` | Menu loop (`do-while` + `switch`) and input handling for each operation |
| `BankAccount.cs` | All account data + banking operations, PIN check, static bank helpers and parameter demos |
| `Transaction.cs` | Immutable transaction record (ID, type, amount, date/time, previous & remaining balance) |

## How to Run

```powershell
cd E:\.Net-tasks\Day-17-BankingManagement
dotnet build
dotnet run
```

## Sample Accounts Loaded at Startup

Two sample `BankAccount` objects are created at startup so the app is usable immediately and so separate instance state / shared static state can be observed.

| Account Number | Holder | Type | Balance | PIN |
|----------------|--------|------|---------|-----|
| `1234567890` | Rahul Kumar | Savings | Rs. 25,000 | `1234` |
| `9876543210` | Priya Verma | Current | Rs. 60,000 | `5678` |

New accounts are created through menu option 1 with your own input; no holder information is hardcoded in that flow. PINs are stored privately and never printed.

## Menu (1-10 as specified, plus 11 for concept demos)

```
====================================
       BANKING MANAGEMENT SYSTEM
====================================

1. Create Bank Account
2. Deposit Amount
3. Withdraw Amount
4. Check Balance
5. Display Account Details
6. Display Transaction History
7. Calculate Interest
8. Transfer Amount
9. Display Bank Statistics
10. Exit
11. Concept Demonstrations (pass by value, ref, out, object state)
```

- `1` reads every field from the user (name, 10-14 digit account number, account type 1/2/3, age, gender via `Console.Read()`, opening balance, 4-digit PIN), validates with `TryParse`, and stores the new object in `List<BankAccount>`.
- `2` deposits a single amount; afterwards you can choose batch mode, which reads several space-separated amounts and **skips invalid/non-positive values with `continue`**.
- `3` withdraws after PIN verification with nested `if-else` validation (active, > 0, <= Rs. 25,000, sufficient balance, Rs. 500 minimum balance kept).
- `4`, `5`, `6`, `7`, `8` are PIN protected. Three wrong PIN attempts print **"Account Temporarily Locked"** and abort the operation.
- `8` transfers between two accounts (both must be active, sender must keep Rs. 500, receiver must exist, amount > 0); both histories receive a transaction.
- `11` runs the pass-by-value, `ref`, `out` and object-state demonstrations.

## Sample Input (piped)

```text
11
1
Arjun Mehta
1122334455
1
26
M
15000
4321
2
1122334455
5000
y
1000 -50 abc 2000 0 500
3
1122334455
4321
3000
4
1122334455
4321
5
1122334455
4321
6
1122334455
4321
7
1122334455
4321
8
1122334455
4321
9876543210
2000
9
10
```

The same steps are saved in `sample-input.txt`. Run non-interactively with:

```powershell
dotnet build
Get-Content .\sample-input.txt | dotnet run --no-build
```

(Account `1122334455` must not already exist; it is created by the script.)

Note: `Console.ReadKey()` and `Console.Clear()` are used only when a real console is attached (`Console.IsInputRedirected` / `Console.IsOutputRedirected` checks), so piped input never throws. With redirected input the pause simply prints a blank line and `Console.Clear()` is skipped.

## Example Output Snippets

```text
Account created successfully!
Account Number : 1122334455
Account Holder : Arjun Mehta
Account Type   : Savings
Opening Balance: Rs. 15,000.00
Status         : Active

====================================
          TRANSACTION DETAILS
====================================
Transaction Type : Deposit
Account Number   : 1122334455
Deposit Amount   : Rs. 5,000.00
Previous Balance : Rs. 15,000.00
Updated Balance  : Rs. 20,000.00
Transaction Completed Successfully!

Withdrawal failed: Rs. 500.00 minimum balance must be maintained.
Incorrect PIN. Attempts remaining: 2
Account Temporarily Locked. Too many incorrect PIN attempts.

Skipped '-50': not a valid positive deposit amount.
Skipped 'abc': not a valid positive deposit amount.
Batch deposit finished. Processed: 3, Skipped: 3.

  Tx ID: 1005   | Type: Withdrawal | Amount: Rs. 3,000.00 | Date: 29-12-2026 15:06:42 | Previous: Rs. 23,500.00 | Remaining Balance: Rs. 20,500.00

====================================
         INTEREST CALCULATION
====================================
Account Type            : Savings
Current Balance         : Rs. 15,500.00
Interest Rate           : 4% per annum
Annual Interest (Year 1): Rs. 620.00

Projected Balance for the Next 5 Years (Annual Compound Interest):
  Year 1 : Rs. 16,120.00
  Year 2 : Rs. 16,764.80
  Year 3 : Rs. 17,435.39
  Year 4 : Rs. 18,132.81
  Year 5 : Rs. 18,858.12

====================================
          TRANSFER DETAILS
====================================
Sender Account    : 1122334455 (Arjun Mehta)
Receiver Account  : 9876543210 (Priya Verma)
Transfer Amount   : Rs. 2,000.00
Sender New Balance: Rs. 13,500.00
Receiver New Bal. : Rs. 62,000.00
Transfer Completed Successfully!

====================================
          BANK STATISTICS
====================================
Bank Name            : ABC Bank
Total Accounts       : 3
Total Transactions   : 8
Total Deposits Held  : Rs. 100,500.00
Minimum Balance Rule : Rs. 500.00
Maximum Withdrawal   : Rs. 25,000.00
```

## Mandatory Concepts Checklist (with where to find them)

| Concept | Where it is implemented |
|---------|-------------------------|
| Console I/O methods | `Console.Write` / `WriteLine` / `ReadLine` throughout; `Console.Read` + integer code in `BankAccount.ReadGender`; `Console.ReadKey` in `Program.Pause`; `Console.Clear` in `Program.Main` |
| Value types & reference types | `long`, `decimal`, `int`, `char`, `bool`, `DateTime` fields in `BankAccount`; `string` and `List<Transaction>` / `List<BankAccount>` reference types; `Transaction` and `BankAccount` objects passed by reference in `TransferAmount(receiver, amount)` |
| Local variables | e.g. `previousBalance`, `projectedBalance`, `processedCount`, `activeAccounts`, `totalBankBalance` |
| Instance variables | `accountNumber`, `accountHolderName`, `balance`, `accountType`, `age`, `gender`, `isActive` (+ `pin`, `transactions`) in `BankAccount.cs` |
| Static variables | `bankName`, `totalAccounts`, `totalTransactions` (+ shared `accounts`, `nextTransactionId`) in `BankAccount.cs`; shown in `DemonstrateObjectState` and `DisplayBankStatistics` |
| Constant & readonly fields | `MINIMUM_BALANCE = 500m`, `MAXIMUM_WITHDRAWAL = 25000m`, `readonly accountCreatedDate = DateTime.Now` |
| `if` statement | Active-account warning in `WithdrawAmount` (Program), `CheckBalance`, `DisplayAccountDetails`, `Deposit` |
| `if-else` statement | `BankAccount.Deposit` (amount > 0 else error) |
| `else-if` statement | `GetCustomerCategory` (Platinum / Gold / Silver / Regular) |
| Nested `if-else` | `Withdraw` (active -> > 0 -> limit -> sufficient balance -> minimum balance) |
| `switch` statement | `ReadAccountType` (1 Savings, 2 Current, 3 Salary) and menu in `Program.Main` |
| `switch` expression | `GetInterestRate`: Savings 4%, Current 0%, Salary 3.5%, other 0% |
| `for` loop | `ShowInterestProjection`: next 5 years with annual compound interest |
| `while` loop | `VerifyPin`: max 3 attempts |
| `do-while` loop | `Program.Main` menu repeats until Exit |
| `foreach` loop | `DisplayTransactions` over `List<Transaction>`; batch deposits; statistics over `List<BankAccount>` |
| `break` | Exit menu (`case 10`), `break` out of PIN loop on success, breaks in `switch` |
| `continue` | `ProcessBatchDeposits` skips non-numeric / non-positive amounts; menu re-displays on invalid input |
| Static methods | `DisplayBankName`, `DisplayBankStatistics`, `ValidateAccountNumber`, `DisplayMenu`, `ValidatePin`, `FindAccount`, demo methods - all called as `BankAccount.Method()` |
| Non-static methods | `CreateAccount`, `Deposit`, `Withdraw`, `CheckBalance`, `DisplayAccountDetails`, `DisplayTransactions`, `CalculateInterest`, `GetCustomerCategory`, `TransferAmount`, `VerifyPin` - called on objects |
| Methods with parameters | `Deposit(amount)`, `Withdraw(amount)`, `TransferAmount(receiver, amount)`, `CalculateAnnualInterest(balance, rate)`, etc. |
| Methods with return values | `CheckBalance`, `CalculateInterest`, `GetCustomerCategory`, `Deposit`/`Withdraw` (bool), `ValidateAccountNumber` (bool), `CalculateAnnualInterest` (decimal) |
| Void methods | `DisplayAccountDetails`, `DisplayTransactions`, `DisplayMenu`, `UpdateBalance`, `CalculateLoanDetails` |
| Pass by value | `CalculateAnnualInterest(balance, rate)` demo: original Rs. 10,000 stays unchanged, interest Rs. 400 |
| `ref` parameter | `UpdateBalance(ref balance, amount)` demo: Rs. 5,000 -> Rs. 7,000 |
| `out` parameter | `CalculateLoanDetails(principal, rate, years, out totalInterest, out totalRepayment, out monthlyInstallment)`: 100000, 10%, 2 yrs -> 20000 / 120000 / 5000 |
| Transaction history rules | Only successful operations call `RecordTransaction`; failed deposits/withdrawals/transfers add nothing; `totalTransactions` increments per recorded transaction (a transfer records two: Transfer Out + Transfer In) |
| `List` usage | `List<BankAccount>` and per-account `List<Transaction>` |
| `TryParse` | Every numeric input (menu, account numbers, amounts, age, account type, opening balance) |
| `decimal` for money | All balances, rates and amounts are `decimal` |
| No hardcoded new-account info | `CreateAccount()` reads all holder data from the console; only two clearly labelled sample accounts are seeded for testing |

## Notes

- Open/close balances are formatted with `N2` using the current culture.
- Transfer records two transactions, so `totalTransactions` grows by 2 for one successful transfer.
- The application exits cleanly on option 10 or when piped input ends.
