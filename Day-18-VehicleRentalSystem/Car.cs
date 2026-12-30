namespace VehicleRentalSystem
{
    /// <summary>
    /// Car inherits from Vehicle and adds car-specific properties, a fixed insurance
    /// charge in CalculateRental() and car-specific details in DisplayVehicleDetails().
    /// </summary>
    public class Car : Vehicle
    {
        public const decimal InsuranceCharge = 500m;

        // Car-specific properties
        public int NumberOfSeats { get; set; }
        public string FuelType { get; set; } = "Petrol";
        public bool IsACAvailable { get; set; }

        // Parameterless constructor -> chains to the base parameterless constructor
        public Car() : base()
        {
            NumberOfSeats = 5;
            FuelType = "Petrol";
            IsACAvailable = true;
            Console.WriteLine("  [Car] parameterless constructor executed: 5 seats, Petrol, AC available.");
        }

        // Parameterized constructor -> initialises common data through base(...)
        public Car(int vehicleId, string vehicleName, decimal rentalPricePerDay, string vehicleColor,
            int numberOfSeats, string fuelType, bool isACAvailable)
            : base(vehicleId, vehicleName, rentalPricePerDay, vehicleColor)
        {
            NumberOfSeats = numberOfSeats;
            FuelType = fuelType;
            IsACAvailable = isACAvailable;
            Console.WriteLine($"  [Car] constructor executed: {NumberOfSeats} seats, {FuelType}, AC = {(IsACAvailable ? "Yes" : "No")}.");
        }

        public override string VehicleType => "Car";
        public override decimal FixedAddOnCharge => InsuranceCharge;
        public override string AddOnChargeName => "Insurance Charge";

        // Base rental (price x days) + Rs. 500 fixed insurance charge
        public override decimal CalculateRental(int days)
        {
            return base.CalculateRental(days) + InsuranceCharge;
        }

        // Reuses the common display through base.DisplayVehicleDetails() and adds car details
        public override void DisplayVehicleDetails()
        {
            base.DisplayVehicleDetails();
            Console.WriteLine($"Number of Seats     : {NumberOfSeats}");
            Console.WriteLine($"Fuel Type           : {FuelType}");
            Console.WriteLine($"AC Available        : {(IsACAvailable ? "Yes" : "No")}");
        }
    }
}
