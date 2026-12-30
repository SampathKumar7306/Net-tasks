namespace BankingManagement
{
    /// <summary>
    /// Represents one successful banking transaction.
    /// A transaction object is created only when an operation succeeds,
    /// so failed attempts never appear in the transaction history.
    /// </summary>
    public class Transaction
    {
        // Instance variables (value types + reference type)
        private readonly long transactionId;
        private readonly string transactionType;
        private readonly decimal amount;
        private readonly DateTime transactionDate;
        private readonly decimal previousBalance;
        private readonly decimal remainingBalance;

        public Transaction(long transactionId, string transactionType, decimal amount,
            DateTime transactionDate, decimal previousBalance, decimal remainingBalance)
        {
            this.transactionId = transactionId;
            this.transactionType = transactionType;
            this.amount = amount;
            this.transactionDate = transactionDate;
            this.previousBalance = previousBalance;
            this.remainingBalance = remainingBalance;
        }

        // Read-only properties so the history cannot be modified from outside.
        public long TransactionId => transactionId;
        public string TransactionType => transactionType;
        public decimal Amount => amount;
        public DateTime TransactionDate => transactionDate;
        public decimal PreviousBalance => previousBalance;
        public decimal RemainingBalance => remainingBalance;

        /// <summary>Formats the transaction as one line for the history table.</summary>
        public override string ToString()
        {
            return $"  Tx ID: {transactionId,-6} | Type: {transactionType,-15} | Amount: Rs. {amount,12:N2} | " +
                   $"Date: {transactionDate:dd-MM-yyyy HH:mm:ss} | Previous: Rs. {previousBalance,12:N2} | " +
                   $"Remaining Balance: Rs. {remainingBalance,12:N2}";
        }
    }
}
