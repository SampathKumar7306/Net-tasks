namespace VehicleRentalSystem
{
    /// <summary>
    /// Truck inherits from Vehicle and adds truck-specific properties, a fixed loading
    /// charge in CalculateRental() and truck-specific details in DisplayVehicleDetails().
    /// </summary>
    public class Truck : Vehicle
    {
        public const decimal LoadingCharge = 1000m;

        // Truck-specific properties
        public string LoadingCapacity { get; set; } = "1 Ton";
        public int NumberOfWheels { get; set; }
        public decimal MaximumLoad { get; set; }         // in kg

        // Parameterless constructor -> chains to the base parameterless constructor
        public Truck() : base()
        {
            LoadingCapacity = "1 Ton";
            NumberOfWheels = 4;
            MaximumLoad = 1000m;
            Console.WriteLine("  [Truck] parameterless constructor executed: 1 Ton, 4 wheels, 1000 kg maximum load.");
        }

        // Parameterized constructor -> initialises common data through base(...)
        public Truck(int vehicleId, string vehicleName, decimal rentalPricePerDay, string vehicleColor,
            string loadingCapacity, int numberOfWheels, decimal maximumLoad)
            : base(vehicleId, vehicleName, rentalPricePerDay, vehicleColor)
        {
            LoadingCapacity = loadingCapacity;
            NumberOfWheels = numberOfWheels;
            MaximumLoad = maximumLoad;
            Console.WriteLine($"  [Truck] constructor executed: {LoadingCapacity}, {NumberOfWheels} wheels, maximum load {MaximumLoad} kg.");
        }

        public override string VehicleType => "Truck";
        public override decimal FixedAddOnCharge => LoadingCharge;
        public override string AddOnChargeName => "Loading Charge";

        // Base rental (price x days) + Rs. 1000 fixed loading charge
        public override decimal CalculateRental(int days)
        {
            return base.CalculateRental(days) + LoadingCharge;
        }

        // Reuses the common display through base.DisplayVehicleDetails() and adds truck details
        public override void DisplayVehicleDetails()
        {
            base.DisplayVehicleDetails();
            Console.WriteLine($"Loading Capacity    : {LoadingCapacity}");
            Console.WriteLine($"Number of Wheels    : {NumberOfWheels}");
            Console.WriteLine($"Maximum Load        : {MaximumLoad} kg");
        }
    }
}
