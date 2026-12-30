namespace VehicleRentalSystem
{
    /// <summary>
    /// One confirmed booking / rental invoice. All amounts are calculated in the
    /// constructor from the vehicle's overridden CalculateRental() method, so the
    /// invoice reflects runtime polymorphism (base rental + fixed subclass charge).
    /// </summary>
    public class Rental
    {
        private static int nextBookingId = 1000;

        // Booking identity and snapshot details
        public int BookingId { get; }
        public int VehicleId { get; }
        public string CustomerName { get; } = string.Empty;
        public string VehicleName { get; } = string.Empty;
        public string VehicleType { get; } = string.Empty;
        public string RegistrationNumber { get; } = string.Empty;
        public int RentalDays { get; }
        public decimal RentalPricePerDay { get; }
        public DateTime BookingDate { get; }

        // Invoice breakdown
        public decimal BaseRentalAmount { get; }          // price per day x days
        public string AddOnChargeName { get; } = string.Empty; // Insurance / Helmet / Loading charge
        public decimal AddOnCharge { get; }               // fixed subclass charge (500 / 100 / 1000)
        public decimal OptionalCharges { get; }           // optional insurance passed through params
        public decimal Subtotal { get; }                  // overridden CalculateRental(days) + optional charges
        public decimal DiscountPercentage { get; }
        public decimal DiscountAmount { get; }
        public decimal TaxableAmount { get; }
        public decimal GstAmount { get; }
        public decimal FinalAmount { get; }

        // Booking status changes only through MarkReturned().
        public string Status { get; private set; }

        private Rental()
        {
            Status = "Booked";
        }

        public Rental(int bookingId, Vehicle vehicle, string customerName, int rentalDays,
            decimal discountPercentage, decimal optionalCharges) : this()
        {
            BookingId = bookingId;
            VehicleId = vehicle.VehicleId;
            CustomerName = customerName;
            VehicleName = vehicle.VehicleName;
            VehicleType = vehicle.VehicleType;
            RegistrationNumber = vehicle.RegistrationNumber;
            RentalDays = rentalDays;
            RentalPricePerDay = vehicle.RentalPricePerDay;
            BookingDate = DateTime.Now;

            BaseRentalAmount = vehicle.RentalPricePerDay * rentalDays;
            AddOnChargeName = vehicle.AddOnChargeName;
            AddOnCharge = vehicle.FixedAddOnCharge;
            OptionalCharges = optionalCharges;

            // Virtual call: Car adds 500, Bike adds 100, Truck adds 1000 to the base rental.
            Subtotal = vehicle.CalculateRental(rentalDays) + optionalCharges;

            DiscountPercentage = discountPercentage;
            DiscountAmount = Math.Round(Subtotal * discountPercentage / 100m, 2, MidpointRounding.AwayFromZero);
            TaxableAmount = Subtotal - DiscountAmount;
            GstAmount = Vehicle.CalculateGST(TaxableAmount);
            FinalAmount = TaxableAmount + GstAmount;
        }

        // Generates the next booking ID (1001, 1002, ...).
        public static int GenerateBookingId()
        {
            nextBookingId++;
            return nextBookingId;
        }

        public void MarkReturned()
        {
            Status = "Returned";
        }

        public void DisplayInvoice()
        {
            Console.WriteLine();
            Console.WriteLine("========================================");
            Console.WriteLine("            RENTAL INVOICE");
            Console.WriteLine("========================================");
            Console.WriteLine();
            Console.WriteLine($"Booking ID          : {BookingId}");
            Console.WriteLine($"Customer Name       : {CustomerName}");
            Console.WriteLine($"Vehicle Name        : {VehicleName}");
            Console.WriteLine($"Vehicle Type        : {VehicleType}");
            Console.WriteLine($"Registration Number : {RegistrationNumber}");
            Console.WriteLine($"Rental Days         : {RentalDays}");
            Console.WriteLine($"Booking Date        : {BookingDate:dd-MM-yyyy HH:mm:ss}");
            Console.WriteLine();
            Console.WriteLine($"Base Rental Amount  : Rs. {BaseRentalAmount:N2}");
            Console.WriteLine($"{AddOnChargeName,-20}: Rs. {AddOnCharge:N2}");
            Console.WriteLine($"Optional Charges    : Rs. {OptionalCharges:N2}");
            Console.WriteLine($"Subtotal            : Rs. {Subtotal:N2}");
            Console.WriteLine($"Discount ({DiscountPercentage:0.##}%)     : Rs. {DiscountAmount:N2}");
            Console.WriteLine($"Taxable Amount      : Rs. {TaxableAmount:N2}");
            Console.WriteLine($"GST ({Vehicle.GST_RATE:0.##}%)           : Rs. {GstAmount:N2}");
            Console.WriteLine("----------------------------------------");
            Console.WriteLine($"Final Rental Amount : Rs. {FinalAmount:N2}");
            Console.WriteLine("----------------------------------------");
            Console.WriteLine($"Booking Status      : {Status}");
        }

        public override string ToString()
        {
            return $"Booking {BookingId} | {CustomerName,-14} | {VehicleType,-5} {VehicleName,-24} | " +
                   $"{RentalDays,2} day(s) | Final: Rs. {FinalAmount,10:N2} | {Status,-8} | {BookingDate:dd-MM-yyyy HH:mm}";
        }
    }
}
