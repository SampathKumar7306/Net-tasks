using System.Globalization;

namespace BankingManagement
{
    /// <summary>
    /// Entry point and menu-driven user interface for the Banking Management System.
    /// All banking logic lives in BankAccount; this class only reads input,
    /// calls the right method and prints the results.
    /// </summary>
    public class Program
    {
        public static void Main(string[] args)
        {
            Console.Title = "Banking Management System";
            BankAccount.InitializeSampleAccounts();

            Console.WriteLine("Welcome to ABC Bank - Banking Management System");
            Console.WriteLine("Sample accounts are loaded for testing. Sample PINs are listed in README.md.");

            int choice = 0;
            do
            {
                // Console.Clear() is used only when a real console is attached.
                if (!Console.IsOutputRedirected)
                {
                    Console.Clear();
                }

                BankAccount.DisplayBankName();
                BankAccount.DisplayMenu();

                string? menuInput = Console.ReadLine();
                if (menuInput == null)
                {
                    Console.WriteLine();
                    Console.WriteLine("Input ended. Exiting the application...");
                    break;
                }

                if (!int.TryParse(menuInput.Trim(), NumberStyles.Integer, CultureInfo.InvariantCulture, out int selectedOption))
                {
                    Console.WriteLine("Invalid menu option. Please enter a number from 1 to 11.");
                    Pause();
                    continue;
                }

                choice = selectedOption;

                switch (choice)
                {
                    case 1:
                        CreateBankAccount();
                        break;
                    case 2:
                        DepositAmount();
                        break;
                    case 3:
                        WithdrawAmount();
                        break;
                    case 4:
                        CheckBalance();
                        break;
                    case 5:
                        DisplayAccountDetails();
                        break;
                    case 6:
                        DisplayTransactionHistory();
                        break;
                    case 7:
                        CalculateInterest();
                        break;
                    case 8:
                        TransferAmount();
                        break;
                    case 9:
                        DisplayBankStatistics();
                        break;
                    case 10:
                        Console.WriteLine();
                        Console.WriteLine("Thank you for using ABC Bank. Goodbye!");
                        break;
                    case 11:
                        ShowConceptDemonstrations();
                        break;
                    default:
                        Console.WriteLine("Invalid menu option. Please enter a number from 1 to 11.");
                        break;
                }

                if (choice != 10)
                {
                    Pause();
                }
            }
            while (choice != 10);
        }

        // Pauses the screen between operations. Console.ReadKey() only works when
        // a real console is attached, so it is skipped for redirected (piped) input.
        private static void Pause()
        {
            Console.WriteLine();
            if (!Console.IsInputRedirected)
            {
                Console.Write("Press any key to continue...");
                Console.ReadKey(true);
                Console.WriteLine();
            }
        }

        // Reads an account number with TryParse and looks the account up.
        private static BankAccount? SelectAccount(string operation)
        {
            Console.WriteLine();
            Console.Write($"{operation} - Enter account number: ");
            string? input = Console.ReadLine();
            if (input == null)
            {
                return null;
            }

            if (!long.TryParse(input.Trim(), NumberStyles.None, CultureInfo.InvariantCulture, out long accountNumber))
            {
                Console.WriteLine("Invalid account number format. Please enter digits only.");
                return null;
            }

            BankAccount? account = BankAccount.FindAccount(accountNumber);
            if (account == null)
            {
                Console.WriteLine($"Account {accountNumber} not found. Please check the account number.");
            }

            return account;
        }

        // Shared PIN check for sensitive operations (withdraw, balance, details, history, interest, transfer).
        private static bool VerifyAccountPin(BankAccount account)
        {
            return account.VerifyPin();
        }

        // Choice 1: Create Bank Account
        private static void CreateBankAccount()
        {
            BankAccount newAccount = new BankAccount();
            newAccount.CreateAccount();
        }

        // Choice 2: Deposit Amount (single deposit + optional batch deposit using continue)
        private static void DepositAmount()
        {
            BankAccount? account = SelectAccount("Deposit Amount");
            if (account == null)
            {
                return;
            }

            Console.Write("Enter deposit amount: ");
            string? amountInput = Console.ReadLine();
            if (amountInput == null)
            {
                Console.WriteLine("No amount entered.");
                return;
            }

            if (!decimal.TryParse(amountInput.Trim(), NumberStyles.Number, CultureInfo.InvariantCulture, out decimal amount))
            {
                Console.WriteLine("Invalid amount. Please enter a valid number.");
                return;
            }

            account.Deposit(amount);

            Console.Write("Process a batch of multiple deposit amounts? (y/n): ");
            string? batchChoice = Console.ReadLine();
            if (batchChoice != null && batchChoice.Trim().StartsWith("y", StringComparison.OrdinalIgnoreCase))
            {
                ProcessBatchDeposits(account);
            }
        }

        // Processes several deposit amounts, skipping invalid or non-positive values with 'continue'.
        private static void ProcessBatchDeposits(BankAccount account)
        {
            Console.WriteLine();
            Console.WriteLine("--- Batch Deposit: invalid amounts are skipped using continue ---");
            Console.Write("Enter deposit amounts separated by spaces: ");
            string? line = Console.ReadLine();
            if (line == null)
            {
                Console.WriteLine("No amounts entered.");
                return;
            }

            string[] tokens = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            if (tokens.Length == 0)
            {
                Console.WriteLine("No amounts entered.");
                return;
            }

            int processedCount = 0;               // local variables
            int skippedCount = 0;

            foreach (string token in tokens)
            {
                if (!decimal.TryParse(token, NumberStyles.Number, CultureInfo.InvariantCulture, out decimal amount) || amount <= 0)
                {
                    Console.WriteLine($"Skipped '{token}': not a valid positive deposit amount.");
                    skippedCount++;
                    continue;                     // jump to the next amount
                }

                if (account.Deposit(amount))
                {
                    processedCount++;
                }
                else
                {
                    skippedCount++;
                }
            }

            Console.WriteLine($"Batch deposit finished. Processed: {processedCount}, Skipped: {skippedCount}.");
        }

        // Choice 3: Withdraw Amount (PIN protected)
        private static void WithdrawAmount()
        {
            BankAccount? account = SelectAccount("Withdraw Amount");
            if (account == null)
            {
                return;
            }

            // if statement: warn when the account is inactive before asking for the PIN
            if (!account.IsActive)
            {
                Console.WriteLine("Warning: This account is inactive. Withdrawal is not allowed.");
                return;
            }

            if (!VerifyAccountPin(account))
            {
                return;
            }

            Console.Write("Enter withdrawal amount: ");
            string? amountInput = Console.ReadLine();
            if (amountInput == null)
            {
                Console.WriteLine("No amount entered.");
                return;
            }

            if (!decimal.TryParse(amountInput.Trim(), NumberStyles.Number, CultureInfo.InvariantCulture, out decimal amount))
            {
                Console.WriteLine("Invalid amount. Please enter a valid number.");
                return;
            }

            account.Withdraw(amount);
        }

        // Choice 4: Check Balance (PIN protected)
        private static void CheckBalance()
        {
            BankAccount? account = SelectAccount("Check Balance");
            if (account == null)
            {
                return;
            }

            if (!VerifyAccountPin(account))
            {
                return;
            }

            decimal currentBalance = account.CheckBalance();   // instance method with return value
            Console.WriteLine();
            Console.WriteLine("====================================");
            Console.WriteLine("            BALANCE ENQUIRY         ");
            Console.WriteLine("====================================");
            Console.WriteLine($"Account Number  : {account.AccountNumber}");
            Console.WriteLine($"Account Holder  : {account.AccountHolderName}");
            Console.WriteLine($"Current Balance : Rs. {currentBalance:N2}");
            Console.WriteLine($"Customer Type   : {account.GetCustomerCategory()}");
        }

        // Choice 5: Display Account Details (PIN protected)
        private static void DisplayAccountDetails()
        {
            BankAccount? account = SelectAccount("Display Account Details");
            if (account == null)
            {
                return;
            }

            if (!VerifyAccountPin(account))
            {
                return;
            }

            account.DisplayAccountDetails();
        }

        // Choice 6: Display Transaction History (PIN protected)
        private static void DisplayTransactionHistory()
        {
            BankAccount? account = SelectAccount("Display Transaction History");
            if (account == null)
            {
                return;
            }

            if (!VerifyAccountPin(account))
            {
                return;
            }

            account.DisplayTransactions();
        }

        // Choice 7: Calculate Interest (PIN protected)
        private static void CalculateInterest()
        {
            BankAccount? account = SelectAccount("Calculate Interest");
            if (account == null)
            {
                return;
            }

            if (!VerifyAccountPin(account))
            {
                return;
            }

            account.ShowInterestProjection();
        }

        // Choice 8: Transfer Amount (sender PIN protected)
        private static void TransferAmount()
        {
            BankAccount? sender = SelectAccount("Transfer Amount - Sender");
            if (sender == null)
            {
                return;
            }

            if (!sender.IsActive)
            {
                Console.WriteLine("Warning: Sender account is inactive. Transfer is not allowed.");
                return;
            }

            if (!VerifyAccountPin(sender))
            {
                return;
            }

            Console.Write("Enter receiver account number: ");
            string? receiverInput = Console.ReadLine();
            if (receiverInput == null)
            {
                Console.WriteLine("No receiver account entered.");
                return;
            }

            if (!long.TryParse(receiverInput.Trim(), NumberStyles.None, CultureInfo.InvariantCulture, out long receiverNumber))
            {
                Console.WriteLine("Invalid receiver account number format.");
                return;
            }

            BankAccount? receiver = BankAccount.FindAccount(receiverNumber);
            if (receiver == null)
            {
                Console.WriteLine($"Receiver account {receiverNumber} not found.");
                return;
            }

            Console.Write("Enter transfer amount: ");
            string? amountInput = Console.ReadLine();
            if (amountInput == null)
            {
                Console.WriteLine("No amount entered.");
                return;
            }

            if (!decimal.TryParse(amountInput.Trim(), NumberStyles.Number, CultureInfo.InvariantCulture, out decimal amount))
            {
                Console.WriteLine("Invalid amount. Please enter a valid number.");
                return;
            }

            sender.TransferAmount(receiver, amount);   // passing a BankAccount object as a parameter
        }

        // Choice 9: Display Bank Statistics
        private static void DisplayBankStatistics()
        {
            BankAccount.DisplayBankStatistics();
        }

        // Choice 11: Concept demonstrations (pass by value, ref, out, object state)
        private static void ShowConceptDemonstrations()
        {
            Console.WriteLine();
            Console.WriteLine("==================================================");
            Console.WriteLine("   CONCEPT DEMONSTRATIONS: METHOD PARAMETERS      ");
            Console.WriteLine("==================================================");
            BankAccount.DemonstratePassByValue();
            Console.WriteLine();
            BankAccount.DemonstrateRefParameter();
            Console.WriteLine();
            BankAccount.DemonstrateOutParameter();
            Console.WriteLine();
            BankAccount.DemonstrateObjectState();
        }
    }
}
