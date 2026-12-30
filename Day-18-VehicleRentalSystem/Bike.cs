namespace VehicleRentalSystem
{
    /// <summary>
    /// Bike inherits from Vehicle and adds bike-specific properties, a fixed helmet
    /// charge in CalculateRental() and bike-specific details in DisplayVehicleDetails().
    /// </summary>
    public class Bike : Vehicle
    {
        public const decimal HelmetCharge = 100m;

        // Bike-specific properties
        public int EngineCapacity { get; set; }          // in cc
        public bool HelmetAvailable { get; set; }
        public decimal Mileage { get; set; }             // in km per litre

        // Parameterless constructor -> chains to the base parameterless constructor
        public Bike() : base()
        {
            EngineCapacity = 110;
            HelmetAvailable = true;
            Mileage = 60m;
            Console.WriteLine("  [Bike] parameterless constructor executed: 110 cc, helmet available, 60 km/l.");
        }

        // Parameterized constructor -> initialises common data through base(...)
        public Bike(int vehicleId, string vehicleName, decimal rentalPricePerDay, string vehicleColor,
            int engineCapacity, bool helmetAvailable, decimal mileage)
            : base(vehicleId, vehicleName, rentalPricePerDay, vehicleColor)
        {
            EngineCapacity = engineCapacity;
            HelmetAvailable = helmetAvailable;
            Mileage = mileage;
            Console.WriteLine($"  [Bike] constructor executed: {EngineCapacity} cc, helmet available = {(HelmetAvailable ? "Yes" : "No")}, mileage = {Mileage} km/l.");
        }

        public override string VehicleType => "Bike";
        public override decimal FixedAddOnCharge => HelmetCharge;
        public override string AddOnChargeName => "Helmet Charge";

        // Base rental (price x days) + Rs. 100 fixed helmet charge
        public override decimal CalculateRental(int days)
        {
            return base.CalculateRental(days) + HelmetCharge;
        }

        // Reuses the common display through base.DisplayVehicleDetails() and adds bike details
        public override void DisplayVehicleDetails()
        {
            base.DisplayVehicleDetails();
            Console.WriteLine($"Engine Capacity     : {EngineCapacity} cc");
            Console.WriteLine($"Helmet Available    : {(HelmetAvailable ? "Yes" : "No")}");
            Console.WriteLine($"Mileage             : {Mileage} km/l");
        }
    }
}
