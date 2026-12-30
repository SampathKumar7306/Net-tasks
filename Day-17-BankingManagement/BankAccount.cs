using System.Globalization;

namespace BankingManagement
{
    /// <summary>
    /// BankAccount holds all data and behaviour for one customer account.
    /// Instance fields are separate for every object; static fields are shared
    /// by every BankAccount object in the application.
    /// </summary>
    public class BankAccount
    {
        // ------------------------------------------------------------------
        // 1. Instance variables (each object gets its own copy)
        // ------------------------------------------------------------------
        private long accountNumber;
        private string accountHolderName = string.Empty;
        private decimal balance;
        private string accountType = "Savings";
        private int age;
        private char gender;
        private bool isActive;
        private string pin = string.Empty;
        private readonly List<Transaction> transactions = new List<Transaction>();

        // ------------------------------------------------------------------
        // 2. Static variables (one shared copy for the whole class)
        // ------------------------------------------------------------------
        private static string bankName = "ABC Bank";
        private static int totalAccounts = 0;
        private static int totalTransactions = 0;
        private static long nextTransactionId = 1000;
        private static readonly List<BankAccount> accounts = new List<BankAccount>();

        // ------------------------------------------------------------------
        // 3. Constant and readonly fields
        // ------------------------------------------------------------------
        public const decimal MINIMUM_BALANCE = 500m;
        public const decimal MAXIMUM_WITHDRAWAL = 25000m;
        private readonly DateTime accountCreatedDate = DateTime.Now;

        // Static constructor: runs once, before the first BankAccount object is used.
        static BankAccount()
        {
            bankName = "ABC Bank";
            totalAccounts = 0;
            totalTransactions = 0;
        }

        // Parameterless constructor used when a customer creates a new account.
        public BankAccount()
        {
            accountHolderName = string.Empty;
            balance = 0m;
            accountType = "Savings";
            age = 0;
            gender = 'O';
            isActive = true;
        }

        // Private constructor used only for the sample accounts loaded at startup.
        // Uses the same parameter names as the fields and 'this' to tell them apart.
        private BankAccount(long accountNumber, string accountHolderName, decimal balance,
            string accountType, int age, char gender, string pin) : this()
        {
            this.accountNumber = accountNumber;
            this.accountHolderName = accountHolderName;
            this.balance = balance;
            this.accountType = accountType;
            this.age = age;
            this.gender = gender;
            this.pin = pin;
            this.isActive = true;
        }

        // ------------------------------------------------------------------
        // Read-only properties (safe access to private instance fields)
        // ------------------------------------------------------------------
        public long AccountNumber => accountNumber;
        public string AccountHolderName => accountHolderName;
        public decimal Balance => balance;
        public string AccountType => accountType;
        public bool IsActive => isActive;
        public DateTime AccountCreatedDate => accountCreatedDate;
        public int TransactionCount => transactions.Count;

        // Static properties (accessed through the class name)
        public static string BankName => bankName;
        public static int TotalAccounts => totalAccounts;
        public static int TotalTransactions => totalTransactions;
        public static IReadOnlyList<BankAccount> Accounts => accounts;

        // ------------------------------------------------------------------
        // Sample data so the application is usable immediately.
        // ------------------------------------------------------------------
        public static void InitializeSampleAccounts()
        {
            if (accounts.Count > 0)
            {
                return;
            }

            // Two BankAccount objects: same class, separate instance data,
            // shared static data (bankName / totalAccounts / totalTransactions).
            BankAccount firstAccount = new BankAccount(1234567890L, "Rahul Kumar", 25000m, "Savings", 30, 'M', "1234");
            BankAccount secondAccount = new BankAccount(9876543210L, "Priya Verma", 60000m, "Current", 28, 'F', "5678");

            accounts.Add(firstAccount);
            accounts.Add(secondAccount);
            totalAccounts = accounts.Count;
        }

        // ------------------------------------------------------------------
        // Console input helpers (TryParse for every number, Console.Read for gender)
        // ------------------------------------------------------------------
        private static string? ReadNonEmptyName()
        {
            while (true)
            {
                Console.Write("Enter account holder name: ");
                string? input = Console.ReadLine();
                if (input == null)
                {
                    return null;
                }

                string name = input.Trim();
                if (name.Length >= 3)
                {
                    return name;
                }

                Console.WriteLine("Invalid name. Please enter at least 3 characters.");
            }
        }

        private static long? ReadNewAccountNumber()
        {
            while (true)
            {
                Console.Write("Enter account number (10 to 14 digits): ");
                string? input = Console.ReadLine();
                if (input == null)
                {
                    return null;
                }

                if (!long.TryParse(input.Trim(), NumberStyles.None, CultureInfo.InvariantCulture, out long number))
                {
                    Console.WriteLine("Invalid account number. Please enter digits only.");
                    continue;
                }

                if (!ValidateAccountNumber(number))
                {
                    Console.WriteLine("Account number must contain 10 to 14 digits and be greater than zero.");
                    continue;
                }

                if (FindAccount(number) != null)
                {
                    Console.WriteLine("An account with this number already exists. Please use a different number.");
                    continue;
                }

                return number;
            }
        }

        private static string? ReadAccountType()
        {
            Console.WriteLine("Select Account Type:");
            Console.WriteLine("  1. Savings Account");
            Console.WriteLine("  2. Current Account");
            Console.WriteLine("  3. Salary Account");

            while (true)
            {
                Console.Write("Enter account type choice (1-3): ");
                string? input = Console.ReadLine();
                if (input == null)
                {
                    return null;
                }

                if (!int.TryParse(input.Trim(), NumberStyles.Integer, CultureInfo.InvariantCulture, out int typeChoice))
                {
                    Console.WriteLine("Invalid input. Please enter 1, 2 or 3.");
                    continue;
                }

                // switch statement selects the account type
                switch (typeChoice)
                {
                    case 1:
                        return "Savings";
                    case 2:
                        return "Current";
                    case 3:
                        return "Salary";
                    default:
                        Console.WriteLine("Invalid account type. Please enter 1, 2 or 3.");
                        break;
                }
            }
        }

        private static int? ReadAge()
        {
            while (true)
            {
                Console.Write("Enter age (18-100): ");
                string? input = Console.ReadLine();
                if (input == null)
                {
                    return null;
                }

                if (!int.TryParse(input.Trim(), NumberStyles.Integer, CultureInfo.InvariantCulture, out int age))
                {
                    Console.WriteLine("Invalid age. Please enter a whole number.");
                    continue;
                }

                if (age < 18 || age > 100)
                {
                    Console.WriteLine("Age must be between 18 and 100.");
                    continue;
                }

                return age;
            }
        }

        // Uses Console.Read() to read one character and displays its integer (ASCII/Unicode) value.
        private static char? ReadGender()
        {
            while (true)
            {
                Console.Write("Enter gender (M/F/O): ");
                int characterCode = Console.Read();          // Console.Read() returns an int
                if (characterCode == -1)
                {
                    return null;
                }

                // Consume the rest of the typed line so later ReadLine calls stay in sync.
                Console.ReadLine();

                Console.WriteLine($"Console.Read() read '{char.ToUpperInvariant((char)characterCode)}' with integer value: {characterCode}");

                char gender = char.ToUpperInvariant((char)characterCode);
                if (gender == 'M' || gender == 'F' || gender == 'O')
                {
                    return gender;
                }

                Console.WriteLine("Invalid gender. Please enter M, F or O.");
            }
        }

        private static decimal? ReadOpeningBalance()
        {
            while (true)
            {
                Console.Write($"Enter opening balance (minimum Rs. {MINIMUM_BALANCE:N0}): ");
                string? input = Console.ReadLine();
                if (input == null)
                {
                    return null;
                }

                if (!decimal.TryParse(input.Trim(), NumberStyles.Number, CultureInfo.InvariantCulture, out decimal amount))
                {
                    Console.WriteLine("Invalid amount. Please enter a valid number.");
                    continue;
                }

                if (amount < MINIMUM_BALANCE)
                {
                    Console.WriteLine($"Opening balance must be at least Rs. {MINIMUM_BALANCE:N2}.");
                    continue;
                }

                return amount;
            }
        }

        private static string? ReadNewPin()
        {
            while (true)
            {
                Console.Write("Set a 4-digit PIN: ");
                string? input = Console.ReadLine();
                if (input == null)
                {
                    return null;
                }

                string trimmedPin = input.Trim();
                if (!ValidatePin(trimmedPin))
                {
                    Console.WriteLine("PIN must contain exactly 4 digits.");
                    continue;
                }

                return trimmedPin;
            }
        }

        // ------------------------------------------------------------------
        // Instance method: CreateAccount()
        // Reads and initializes the account information from the user.
        // ------------------------------------------------------------------
        public bool CreateAccount()
        {
            Console.WriteLine();
            Console.WriteLine("====================================");
            Console.WriteLine("          CREATE BANK ACCOUNT       ");
            Console.WriteLine("====================================");
            DisplayBankName();

            string? name = ReadNonEmptyName();
            if (name == null)
            {
                Console.WriteLine("Account creation cancelled.");
                return false;
            }

            long? number = ReadNewAccountNumber();
            if (number == null)
            {
                Console.WriteLine("Account creation cancelled.");
                return false;
            }

            string? selectedType = ReadAccountType();
            if (selectedType == null)
            {
                Console.WriteLine("Account creation cancelled.");
                return false;
            }

            int? selectedAge = ReadAge();
            if (selectedAge == null)
            {
                Console.WriteLine("Account creation cancelled.");
                return false;
            }

            char? selectedGender = ReadGender();
            if (selectedGender == null)
            {
                Console.WriteLine("Account creation cancelled.");
                return false;
            }

            decimal? openingBalance = ReadOpeningBalance();
            if (openingBalance == null)
            {
                Console.WriteLine("Account creation cancelled.");
                return false;
            }

            string? newPin = ReadNewPin();
            if (newPin == null)
            {
                Console.WriteLine("Account creation cancelled.");
                return false;
            }

            // Initialize this object's instance fields
            this.accountNumber = number.Value;
            this.accountHolderName = name;
            this.accountType = selectedType;
            this.age = selectedAge.Value;
            this.gender = selectedGender.Value;
            this.balance = openingBalance.Value;
            this.pin = newPin;
            this.isActive = true;

            // Register the account in the shared static list and update the shared counter
            accounts.Add(this);
            totalAccounts = accounts.Count;

            Console.WriteLine();
            Console.WriteLine("Account created successfully!");
            Console.WriteLine($"Account Number : {this.accountNumber}");
            Console.WriteLine($"Account Holder : {this.accountHolderName}");
            Console.WriteLine($"Account Type   : {this.accountType}");
            Console.WriteLine($"Opening Balance: Rs. {this.balance:N2}");
            Console.WriteLine($"Created On     : {this.accountCreatedDate:dd-MM-yyyy HH:mm:ss}");
            Console.WriteLine("Status         : Active");
            return true;
        }

        // ------------------------------------------------------------------
        // PIN verification using a while loop (maximum 3 attempts, break on success)
        // ------------------------------------------------------------------
        public bool VerifyPin()
        {
            int attempts = 0;
            bool verified = false;

            while (attempts < 3)
            {
                Console.Write("Enter 4-digit PIN: ");
                string enteredPin = Console.ReadLine() ?? string.Empty;
                attempts++;

                if (enteredPin.Trim() == pin)
                {
                    verified = true;
                    break;                          // stop PIN verification after success
                }

                int remainingAttempts = 3 - attempts;
                if (remainingAttempts > 0)
                {
                    Console.WriteLine($"Incorrect PIN. Attempts remaining: {remainingAttempts}");
                }
            }

            if (!verified)
            {
                Console.WriteLine("Account Temporarily Locked. Too many incorrect PIN attempts.");
                return false;
            }

            Console.WriteLine("PIN verified successfully.");
            return true;
        }

        // ------------------------------------------------------------------
        // Instance method: Deposit(amount)  -> if-else statement
        // Returns true only when the deposit succeeds (failed ones are not recorded).
        // ------------------------------------------------------------------
        public bool Deposit(decimal amount)
        {
            if (amount > 0)
            {
                if (!isActive)
                {
                    Console.WriteLine("Warning: This account is inactive. Deposit is not allowed.");
                    return false;
                }

                decimal previousBalance = balance;   // local variable
                balance += amount;
                RecordTransaction("Deposit", amount, previousBalance);
                DisplayTransactionSummary("Deposit", amount, previousBalance);
                return true;
            }
            else
            {
                Console.WriteLine("Invalid deposit amount. Amount must be greater than zero.");
                return false;
            }
        }

        // ------------------------------------------------------------------
        // Instance method: Withdraw(amount) -> nested if-else validation
        // ------------------------------------------------------------------
        public bool Withdraw(decimal amount)
        {
            bool success = false;

            if (isActive)
            {
                if (amount > 0)
                {
                    if (amount <= MAXIMUM_WITHDRAWAL)
                    {
                        if (balance >= amount)
                        {
                            if (balance - amount >= MINIMUM_BALANCE)
                            {
                                decimal previousBalance = balance;   // local variable
                                balance -= amount;
                                RecordTransaction("Withdrawal", amount, previousBalance);
                                DisplayTransactionSummary("Withdrawal", amount, previousBalance);
                                success = true;
                            }
                            else
                            {
                                Console.WriteLine($"Withdrawal failed: Rs. {MINIMUM_BALANCE:N2} minimum balance must be maintained.");
                                Console.WriteLine($"Available amount you can withdraw: Rs. {Math.Max(0m, balance - MINIMUM_BALANCE):N2}");
                            }
                        }
                        else
                        {
                            Console.WriteLine("Withdrawal failed: Insufficient balance.");
                        }
                    }
                    else
                    {
                        Console.WriteLine($"Withdrawal failed: Maximum withdrawal limit is Rs. {MAXIMUM_WITHDRAWAL:N2} per transaction.");
                    }
                }
                else
                {
                    Console.WriteLine("Invalid withdrawal amount. Amount must be greater than zero.");
                }
            }
            else
            {
                Console.WriteLine("Warning: This account is inactive. Withdrawal is not allowed.");
            }

            return success;
        }

        // ------------------------------------------------------------------
        // Instance method: CheckBalance() -> returns the current balance
        // ------------------------------------------------------------------
        public decimal CheckBalance()
        {
            if (!isActive)
            {
                Console.WriteLine("Warning: This account is inactive.");
            }

            return balance;
        }

        // ------------------------------------------------------------------
        // Instance method: GetCustomerCategory() -> else-if ladder
        // ------------------------------------------------------------------
        public string GetCustomerCategory()
        {
            decimal currentBalance = balance;

            if (currentBalance >= 100000m)
            {
                return "Platinum";
            }
            else if (currentBalance >= 50000m)
            {
                return "Gold";
            }
            else if (currentBalance >= 10000m)
            {
                return "Silver";
            }
            else
            {
                return "Regular";
            }
        }

        // ------------------------------------------------------------------
        // Instance method: DisplayAccountDetails()
        // ------------------------------------------------------------------
        public void DisplayAccountDetails()
        {
            Console.WriteLine();
            Console.WriteLine("====================================");
            Console.WriteLine("         BANK ACCOUNT DETAILS       ");
            Console.WriteLine("====================================");
            Console.WriteLine($"Bank Name       : {bankName}");
            Console.WriteLine($"Account Number  : {accountNumber}");
            Console.WriteLine($"Account Holder  : {accountHolderName}");
            Console.WriteLine($"Account Type    : {accountType}");
            Console.WriteLine($"Age             : {age}");
            Console.WriteLine($"Gender          : {gender}");
            Console.WriteLine($"Account Balance : Rs. {balance:N2}");
            Console.WriteLine($"Customer Type   : {GetCustomerCategory()}");
            Console.WriteLine($"Interest Rate   : {GetInterestRate()}% per annum");
            Console.WriteLine($"Created On      : {accountCreatedDate:dd-MM-yyyy HH:mm:ss}");

            // if statement: check whether the account is active
            if (isActive)
            {
                Console.WriteLine("Account Status  : Active");
            }
            else
            {
                Console.WriteLine("Account Status  : Inactive");
                Console.WriteLine("Warning: This account is inactive. Please contact the bank.");
            }
        }

        // ------------------------------------------------------------------
        // Instance method: DisplayTransactions() -> foreach loop over List<Transaction>
        // ------------------------------------------------------------------
        public void DisplayTransactions()
        {
            Console.WriteLine();
            Console.WriteLine("====================================");
            Console.WriteLine("         TRANSACTION DETAILS        ");
            Console.WriteLine("====================================");
            Console.WriteLine($"Account Number : {accountNumber} ({accountHolderName})");

            if (transactions.Count == 0)
            {
                Console.WriteLine("No transactions found for this account.");
                return;
            }

            Console.WriteLine();
            foreach (Transaction transaction in transactions)
            {
                Console.WriteLine(transaction);
            }

            Console.WriteLine();
            Console.WriteLine($"Total transactions on this account: {transactions.Count}");
        }

        // ------------------------------------------------------------------
        // Switch expression: returns the annual interest rate for an account type
        // ------------------------------------------------------------------
        public decimal GetInterestRate()
        {
            decimal rate = accountType switch
            {
                "Savings" => 4m,
                "Current" => 0m,
                "Salary" => 3.5m,
                _ => 0m
            };
            return rate;
        }

        // ------------------------------------------------------------------
        // Instance method: CalculateInterest() -> annual interest on current balance
        // ------------------------------------------------------------------
        public decimal CalculateInterest()
        {
            decimal rate = GetInterestRate();
            decimal annualInterest = balance * rate / 100m;
            return Math.Round(annualInterest, 2);
        }

        // Displays the annual interest and a 5-year compound-interest projection (for loop).
        public void ShowInterestProjection()
        {
            Console.WriteLine();
            Console.WriteLine("====================================");
            Console.WriteLine("         INTEREST CALCULATION       ");
            Console.WriteLine("====================================");

            decimal rate = GetInterestRate();
            decimal annualInterest = CalculateInterest();
            Console.WriteLine($"Account Number          : {accountNumber}");
            Console.WriteLine($"Account Type            : {accountType}");
            Console.WriteLine($"Current Balance         : Rs. {balance:N2}");
            Console.WriteLine($"Interest Rate           : {rate}% per annum");
            Console.WriteLine($"Annual Interest (Year 1): Rs. {annualInterest:N2}");
            Console.WriteLine();
            Console.WriteLine("Projected Balance for the Next 5 Years (Annual Compound Interest):");

            decimal projectedBalance = balance;      // local variable
            for (int year = 1; year <= 5; year++)
            {
                projectedBalance = Math.Round(projectedBalance + (projectedBalance * rate / 100m), 2);
                Console.WriteLine($"  Year {year} : Rs. {projectedBalance:N2}");
            }
        }

        // ------------------------------------------------------------------
        // Instance method: TransferAmount(receiver, amount)
        // Validates both accounts, keeps the minimum balance, records the
        // transfer in both account histories and updates the shared counters.
        // ------------------------------------------------------------------
        public bool TransferAmount(BankAccount receiver, decimal amount)
        {
            if (!isActive)
            {
                Console.WriteLine("Transfer failed: Sender account is inactive.");
                return false;
            }
            else if (!receiver.isActive)
            {
                Console.WriteLine("Transfer failed: Receiver account is inactive.");
                return false;
            }
            else if (receiver.accountNumber == accountNumber)
            {
                Console.WriteLine("Transfer failed: Sender and receiver account cannot be the same.");
                return false;
            }
            else if (amount <= 0)
            {
                Console.WriteLine("Transfer failed: Transfer amount must be greater than zero.");
                return false;
            }
            else if (balance - amount < MINIMUM_BALANCE)
            {
                Console.WriteLine("Transfer failed: Insufficient balance. Sender must maintain the minimum balance of " +
                                  $"Rs. {MINIMUM_BALANCE:N2}.");
                return false;
            }
            else
            {
                decimal senderPreviousBalance = balance;          // local variables
                decimal receiverPreviousBalance = receiver.balance;

                balance -= amount;
                RecordTransaction("Transfer Out", amount, senderPreviousBalance);

                receiver.balance += amount;
                receiver.RecordTransaction("Transfer In", amount, receiverPreviousBalance);

                Console.WriteLine();
                Console.WriteLine("====================================");
                Console.WriteLine("          TRANSFER DETAILS          ");
                Console.WriteLine("====================================");
                Console.WriteLine($"Sender Account    : {accountNumber} ({accountHolderName})");
                Console.WriteLine($"Receiver Account  : {receiver.accountNumber} ({receiver.accountHolderName})");
                Console.WriteLine($"Transfer Amount   : Rs. {amount:N2}");
                Console.WriteLine($"Sender Previous   : Rs. {senderPreviousBalance:N2}");
                Console.WriteLine($"Sender New Balance: Rs. {balance:N2}");
                Console.WriteLine($"Receiver Previous : Rs. {receiverPreviousBalance:N2}");
                Console.WriteLine($"Receiver New Bal. : Rs. {receiver.balance:N2}");
                Console.WriteLine("Transfer Completed Successfully!");
                return true;
            }
        }

        // ------------------------------------------------------------------
        // Private helpers
        // ------------------------------------------------------------------
        private void RecordTransaction(string transactionType, decimal amount, decimal previousBalance)
        {
            nextTransactionId++;
            Transaction transaction = new Transaction(nextTransactionId, transactionType, amount,
                DateTime.Now, previousBalance, balance);
            transactions.Add(transaction);
            totalTransactions++;
        }

        private void DisplayTransactionSummary(string transactionType, decimal amount, decimal previousBalance)
        {
            Console.WriteLine();
            Console.WriteLine("====================================");
            Console.WriteLine("          TRANSACTION DETAILS       ");
            Console.WriteLine("====================================");
            Console.WriteLine($"Transaction Type : {transactionType}");
            Console.WriteLine($"Transaction ID   : {nextTransactionId}");
            Console.WriteLine($"Account Number   : {accountNumber}");
            Console.WriteLine($"{(transactionType == "Deposit" ? "Deposit Amount  " : "Withdraw Amount ")} : Rs. {amount:N2}");
            Console.WriteLine($"Previous Balance : Rs. {previousBalance:N2}");
            Console.WriteLine($"Updated Balance  : Rs. {balance:N2}");
            Console.WriteLine($"Date & Time      : {DateTime.Now:dd-MM-yyyy HH:mm:ss}");
            Console.WriteLine();
            Console.WriteLine("Transaction Completed Successfully!");
        }

        // ------------------------------------------------------------------
        // Static methods (called through the class name: BankAccount.Method())
        // ------------------------------------------------------------------
        public static void DisplayBankName()
        {
            Console.WriteLine("====================================");
            Console.WriteLine($"   {bankName.ToUpperInvariant()} - BANKING MANAGEMENT SYSTEM");
            Console.WriteLine("====================================");
        }

        public static void DisplayMenu()
        {
            Console.WriteLine();
            Console.WriteLine("1. Create Bank Account");
            Console.WriteLine("2. Deposit Amount");
            Console.WriteLine("3. Withdraw Amount");
            Console.WriteLine("4. Check Balance");
            Console.WriteLine("5. Display Account Details");
            Console.WriteLine("6. Display Transaction History");
            Console.WriteLine("7. Calculate Interest");
            Console.WriteLine("8. Transfer Amount");
            Console.WriteLine("9. Display Bank Statistics");
            Console.WriteLine("10. Exit");
            Console.WriteLine("11. Concept Demonstrations (pass by value, ref, out, object state)");
            Console.WriteLine();
            Console.Write("Enter your choice: ");
        }

        // Validates that the account number is positive and has 10 to 14 digits.
        public static bool ValidateAccountNumber(long number)
        {
            if (number <= 0)
            {
                return false;
            }

            int digitCount = 0;
            long remaining = number;
            while (remaining > 0)
            {
                digitCount++;
                remaining /= 10;
            }

            return digitCount >= 10 && digitCount <= 14;
        }

        public static bool ValidatePin(string? pin)
        {
            if (string.IsNullOrEmpty(pin) || pin.Length != 4)
            {
                return false;
            }

            foreach (char character in pin)
            {
                if (!char.IsDigit(character))
                {
                    return false;
                }
            }

            return true;
        }

        // Finds an account in the shared static list (returns null when not found).
        public static BankAccount? FindAccount(long accountNumber)
        {
            foreach (BankAccount account in accounts)
            {
                if (account.accountNumber == accountNumber)
                {
                    return account;
                }
            }

            return null;
        }

        public static void DisplayBankStatistics()
        {
            int activeAccounts = 0;               // local variables
            decimal totalBankBalance = 0m;

            foreach (BankAccount account in accounts)
            {
                totalBankBalance += account.balance;
                if (account.isActive)
                {
                    activeAccounts++;
                }
            }

            Console.WriteLine();
            Console.WriteLine("====================================");
            Console.WriteLine("          BANK STATISTICS           ");
            Console.WriteLine("====================================");
            Console.WriteLine($"Bank Name            : {bankName}");
            Console.WriteLine($"Total Accounts       : {totalAccounts}");
            Console.WriteLine($"Active Accounts      : {activeAccounts}");
            Console.WriteLine($"Total Transactions   : {totalTransactions}");
            Console.WriteLine($"Total Deposits Held  : Rs. {totalBankBalance:N2}");
            Console.WriteLine($"Minimum Balance Rule : Rs. {MINIMUM_BALANCE:N2}");
            Console.WriteLine($"Maximum Withdrawal   : Rs. {MAXIMUM_WITHDRAWAL:N2}");
            Console.WriteLine();
            Console.WriteLine("Registered Accounts:");
            Console.WriteLine($"  {"Account Number",-16} {"Account Holder",-20} {"Type",-10} {"Balance",14}  {"Category",-10} Status");
            foreach (BankAccount account in accounts)
            {
                string status = account.isActive ? "Active" : "Inactive";
                Console.WriteLine($"  {account.accountNumber,-16} {account.accountHolderName,-20} {account.accountType,-10} " +
                                  $"Rs. {account.balance,9:N2}  {account.GetCustomerCategory(),-10} {status}");
            }
        }

        // ------------------------------------------------------------------
        // Method parameter demonstrations (called from menu option 11)
        // ------------------------------------------------------------------

        // 1. Pass by value: the method receives a copy, so the caller's balance is unchanged.
        public static decimal CalculateAnnualInterest(decimal balance, decimal interestRate)
        {
            decimal interestAmount = balance * interestRate / 100m;
            return interestAmount;
        }

        // 2. ref parameter: the method works on the caller's original variable.
        public static void UpdateBalance(ref decimal balance, decimal transactionAmount)
        {
            balance += transactionAmount;
        }

        // 3. out parameters: the method returns three calculated values through out parameters.
        public static void CalculateLoanDetails(decimal loanAmount, decimal annualInterestRate, int years,
            out decimal totalInterest, out decimal totalRepayment, out decimal monthlyInstallment)
        {
            totalInterest = loanAmount * annualInterestRate * years / 100m;
            totalRepayment = loanAmount + totalInterest;
            int totalMonths = years * 12;
            monthlyInstallment = totalMonths > 0 ? totalRepayment / totalMonths : totalRepayment;
        }

        public static void DemonstratePassByValue()
        {
            Console.WriteLine("--- 1. Pass by Value: CalculateAnnualInterest(balance, rate) ---");
            decimal balance = 10000m;             // local variables
            decimal interestRate = 4m;
            Console.WriteLine($"Balance before method call : Rs. {balance:N2}");
            Console.WriteLine($"Interest Rate              : {interestRate}%");

            decimal interestAmount = CalculateAnnualInterest(balance, interestRate);

            Console.WriteLine($"Interest Amount            : Rs. {interestAmount:N2}");
            Console.WriteLine($"Original Balance           : Rs. {balance:N2} (unchanged - pass by value)");
        }

        public static void DemonstrateRefParameter()
        {
            Console.WriteLine("--- 2. ref Parameter: UpdateBalance(ref balance, amount) ---");
            decimal balance = 5000m;              // local variables
            decimal depositAmount = 2000m;
            Console.WriteLine($"Original Balance : Rs. {balance:N2}");
            Console.WriteLine($"Deposit Amount   : Rs. {depositAmount:N2}");

            UpdateBalance(ref balance, depositAmount);

            Console.WriteLine($"Updated Balance  : Rs. {balance:N2} (changed - ref parameter)");
        }

        public static void DemonstrateOutParameter()
        {
            Console.WriteLine("--- 3. out Parameter: CalculateLoanDetails(principal, rate, years, out ...) ---");
            decimal loanAmount = 100000m;         // local variables
            decimal interestRate = 10m;
            int years = 2;
            Console.WriteLine($"Loan Amount    : Rs. {loanAmount:N2}");
            Console.WriteLine($"Interest Rate  : {interestRate}% per annum");
            Console.WriteLine($"Duration       : {years} years");

            CalculateLoanDetails(loanAmount, interestRate, years,
                out decimal totalInterest, out decimal totalRepayment, out decimal monthlyInstallment);

            Console.WriteLine($"Total Interest    : Rs. {totalInterest:N2}");
            Console.WriteLine($"Total Repayment   : Rs. {totalRepayment:N2}");
            Console.WriteLine($"Monthly Installment: Rs. {monthlyInstallment:N2}");
        }

        public static void DemonstrateObjectState()
        {
            Console.WriteLine("--- 4. Instance variables vs static variables ---");

            if (accounts.Count >= 2)
            {
                BankAccount firstAccount = accounts[0];
                BankAccount secondAccount = accounts[1];
                Console.WriteLine($"Object 1 -> Account: {firstAccount.accountNumber}, Holder: {firstAccount.accountHolderName}, " +
                                  $"Type: {firstAccount.accountType}, Balance: Rs. {firstAccount.balance:N2}");
                Console.WriteLine($"Object 2 -> Account: {secondAccount.accountNumber}, Holder: {secondAccount.accountHolderName}, " +
                                  $"Type: {secondAccount.accountType}, Balance: Rs. {secondAccount.balance:N2}");
                Console.WriteLine("Each object keeps its own copy of the instance variables (different holders/balances).");
                Console.WriteLine($"Shared static values -> Bank Name: {bankName}, Total Accounts: {totalAccounts}, " +
                                  $"Total Transactions: {totalTransactions}");
                Console.WriteLine("The static values are one shared copy used by every BankAccount object.");
            }
            else
            {
                Console.WriteLine("Create at least two accounts to compare object state.");
            }
        }
    }
}
