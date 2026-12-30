namespace VehicleRentalSystem
{
    /// <summary>
    /// Holds company-wide rental settings.
    /// The constructor is private, so the only way to obtain an object is the
    /// static factory method Create(). Writing 'new RentalConfiguration()' outside
    /// this class does not compile.
    /// </summary>
    public class RentalConfiguration
    {
        public string CompanyName { get; }
        public string Currency { get; }
        public decimal GstRate { get; }
        public int MaxRentalDays { get; }
        public decimal OptionalInsuranceCharge { get; }

        // Private constructor: prevents direct object creation from outside the class.
        private RentalConfiguration()
        {
            CompanyName = Vehicle.CompanyName;
            Currency = "INR (Rs.)";
            GstRate = Vehicle.GST_RATE;
            MaxRentalDays = Vehicle.MAX_RENTAL_DAYS;
            OptionalInsuranceCharge = 500m;
        }

        // Static factory method: creates and returns the configuration object.
        public static RentalConfiguration Create()
        {
            return new RentalConfiguration();
        }

        public void DisplayConfiguration()
        {
            Console.WriteLine("========================================");
            Console.WriteLine("         RENTAL CONFIGURATION");
            Console.WriteLine("========================================");
            Console.WriteLine($"Company Name              : {CompanyName}");
            Console.WriteLine($"Currency                  : {Currency}");
            Console.WriteLine($"GST Rate                  : {GstRate}%");
            Console.WriteLine($"Maximum Rental Days       : {MaxRentalDays}");
            Console.WriteLine($"Optional Insurance Charge : Rs. {OptionalInsuranceCharge:N2}");
            Console.WriteLine("Instance created through RentalConfiguration.Create() - the constructor is private.");
        }
    }
}
