namespace VehicleRentalSystem
{
    /// <summary>
    /// Customer registered with the rental company.
    /// Demonstrates auto-implemented properties (CustomerName, CustomerEmail, PhoneNumber)
    /// and the write-only CustomerPin property.
    /// </summary>
    public class Customer
    {
        private static int nextCustomerId = 100;
        private string customerPin = string.Empty;     // hidden PIN value, never printed

        public Customer()
        {
            nextCustomerId++;
            CustomerId = nextCustomerId;
        }

        // Read-only property (set once in the constructor)
        public int CustomerId { get; }

        // Auto-implemented properties
        public string CustomerName { get; set; } = string.Empty;
        public string CustomerEmail { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public int Age { get; set; }
        public string City { get; set; } = string.Empty;

        // Write-only property: there is only a set accessor, so code outside this class
        // cannot read the PIN. The value is validated and stored in the private field.
        public string CustomerPin
        {
            set
            {
                if (IsValidPinFormat(value))
                {
                    customerPin = value;
                    Console.WriteLine("Customer PIN set successfully (PIN is hidden and never displayed).");
                }
                else
                {
                    Console.WriteLine("Invalid PIN. PIN must contain exactly four digits. Previous PIN is kept.");
                }
            }
        }

        // Used for validation from other classes without exposing the PIN value.
        public static bool IsValidPinFormat(string? pin)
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

        // Lets the application check a PIN typed by the user without ever displaying the stored PIN.
        public bool VerifyPin(string? enteredPin)
        {
            return customerPin.Length == 4 && enteredPin == customerPin;
        }

        public void DisplayCustomerDetails()
        {
            Console.WriteLine($"Customer ID    : {CustomerId}");
            Console.WriteLine($"Customer Name  : {CustomerName}");
            Console.WriteLine($"Email          : {CustomerEmail}");
            Console.WriteLine($"Phone Number   : {PhoneNumber}");
            Console.WriteLine($"Age            : {Age}");
            Console.WriteLine($"City           : {City}");
            Console.WriteLine("Customer PIN   : ******** (write-only, not displayed)");
        }
    }
}
