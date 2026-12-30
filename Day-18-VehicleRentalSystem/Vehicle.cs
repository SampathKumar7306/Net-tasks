namespace VehicleRentalSystem
{
    /// <summary>
    /// Base class for every vehicle in the rental fleet.
    /// Contains the common fields, constants, readonly field, properties,
    /// constructors, virtual methods and static helper methods.
    /// </summary>
    public class Vehicle
    {
        // ------------------------------------------------------------------
        // Instance fields (each object gets its own copy)
        // ------------------------------------------------------------------
        private int vehicleId;
        private decimal rentalPricePerDay;
        private string registrationNumber = string.Empty;
        private bool isAvailable;

        // ------------------------------------------------------------------
        // Static fields (one shared copy for the whole class)
        // ------------------------------------------------------------------
        private static string companyName = "DriveEasy Vehicle Rentals";
        private static int totalVehicles = 0;
        private static int totalBookings = 0;
        private static decimal totalRevenue = 0m;
        private static int nextVehicleId = 101;

        // ------------------------------------------------------------------
        // Constant fields
        // ------------------------------------------------------------------
        public const decimal GST_RATE = 18m;
        public const int MAX_RENTAL_DAYS = 30;

        // ------------------------------------------------------------------
        // Readonly field (initialised in the constructor)
        // ------------------------------------------------------------------
        private readonly DateTime registrationDate;

        // ------------------------------------------------------------------
        // Static constructor: runs once, before the first Vehicle object is used
        // ------------------------------------------------------------------
        static Vehicle()
        {
            companyName = "DriveEasy Vehicle Rentals";
            totalVehicles = 0;
            totalBookings = 0;
            totalRevenue = 0m;
            Console.WriteLine("[Static Constructor] Vehicle class initialised: company name set and static counters reset. This runs only once.");
        }

        // ------------------------------------------------------------------
        // Constructor chaining with this()
        // Vehicle() -> Vehicle(id, name) -> Vehicle(id, name, price) -> main constructor
        // totalVehicles is incremented only inside the main constructor (once per object).
        // ------------------------------------------------------------------
        public Vehicle() : this(0, "Unnamed Vehicle")
        {
            Console.WriteLine("  [Vehicle()] parameterless constructor executed: default values, available = true.");
        }

        public Vehicle(int vehicleId, string vehicleName) : this(vehicleId, vehicleName, 1000m)
        {
            Console.WriteLine($"  [Vehicle(vehicleId, vehicleName)] constructor executed for '{VehicleName}'.");
        }

        public Vehicle(int vehicleId, string vehicleName, decimal rentalPricePerDay)
            : this(vehicleId, vehicleName, rentalPricePerDay, "Not Assigned")
        {
            Console.WriteLine($"  [Vehicle(vehicleId, vehicleName, rentalPricePerDay)] constructor executed for '{VehicleName}'.");
        }

        // Main constructor: all initialisation happens here exactly once.
        // 'this' separates the parameters from the instance fields.
        public Vehicle(int vehicleId, string vehicleName, decimal rentalPricePerDay, string vehicleColor)
        {
            if (vehicleId > 0)
            {
                this.vehicleId = vehicleId;
                if (vehicleId >= nextVehicleId)
                {
                    nextVehicleId = vehicleId + 1;      // keep auto-generated IDs unique
                }
            }
            else
            {
                this.vehicleId = nextVehicleId;         // auto-generate a unique ID
                nextVehicleId++;
            }

            VehicleName = string.IsNullOrWhiteSpace(vehicleName) ? "Unnamed Vehicle" : vehicleName.Trim();
            VehicleColor = string.IsNullOrWhiteSpace(vehicleColor) ? "Not Assigned" : vehicleColor.Trim();
            this.rentalPricePerDay = rentalPricePerDay > 0m ? rentalPricePerDay : 1000m;
            this.registrationNumber = string.Empty;     // normally replaced through the init-only property
            this.isAvailable = true;
            this.registrationDate = DateTime.Now;       // readonly field initialised in the constructor

            totalVehicles++;
            Console.WriteLine($"  [Vehicle main constructor] ID {this.vehicleId} created for '{VehicleName}', available = true, totalVehicles = {totalVehicles}.");
        }

        // Copy constructor: copies the configuration of an existing Vehicle and assigns a new unique ID.
        public Vehicle(Vehicle existingVehicle)
            : this(0, existingVehicle.VehicleName, existingVehicle.RentalPricePerDay, existingVehicle.VehicleColor)
        {
            Console.WriteLine($"  [Vehicle copy constructor] configuration copied from ID {existingVehicle.VehicleId}; new unique ID = {vehicleId}.");
        }

        // ------------------------------------------------------------------
        // Properties
        // ------------------------------------------------------------------

        // Read-only property: can be read from outside, modified only inside the class/constructor.
        public int VehicleId
        {
            get { return vehicleId; }
        }

        // Auto-implemented properties
        public string VehicleName { get; set; } = string.Empty;
        public string VehicleColor { get; set; } = string.Empty;

        // Init-only property: can be assigned only during object creation (object initializer).
        // A later assignment such as vehicle.RegistrationNumber = "AP00XX0000"; is a compile error (CS8852).
        public string RegistrationNumber
        {
            get
            {
                return registrationNumber;
            }
            init
            {
                registrationNumber = string.IsNullOrWhiteSpace(value) ? "NOT-ASSIGNED" : value.Trim().ToUpperInvariant();
            }
        }

        // Read-write property with validation: zero or negative prices are rejected.
        public decimal RentalPricePerDay
        {
            get
            {
                return rentalPricePerDay;
            }
            set
            {
                if (value <= 0m)
                {
                    Console.WriteLine($"Invalid rental price Rs. {value:N2}. Price must be greater than zero. " +
                                      $"Previous price Rs. {rentalPricePerDay:N2} is kept.");
                }
                else
                {
                    rentalPricePerDay = value;
                }
            }
        }

        // Read-only properties
        public bool IsAvailable
        {
            get { return isAvailable; }
        }

        public DateTime RegistrationDate
        {
            get { return registrationDate; }
        }

        public string Company => companyName;

        // Rental days used by the computed properties below.
        public int RentalDays { get; set; } = 1;

        // Computed property (expression-bodied): Rental Price Per Day * Rental Days
        public decimal TotalRentalAmount => RentalPricePerDay * RentalDays;

        // Computed property (expression-bodied): TotalRentalAmount * GST Rate / 100
        public decimal GSTAmount => Math.Round(TotalRentalAmount * GST_RATE / 100m, 2, MidpointRounding.AwayFromZero);

        // Static properties: always accessed with the class name (Vehicle.CompanyName, etc.)
        public static string CompanyType => "Vehicle Rental Company";
        public static string CompanyName => companyName;
        public static int TotalVehicles => totalVehicles;
        public static int TotalBookings => totalBookings;
        public static decimal TotalRevenue => totalRevenue;

        // ------------------------------------------------------------------
        // Virtual members (overridden by Car, Bike and Truck)
        // ------------------------------------------------------------------
        public virtual string VehicleType => "Vehicle";
        public virtual decimal FixedAddOnCharge => 0m;
        public virtual string AddOnChargeName => "Add-On Charge";

        // Base rental = price per day * days. Subclasses add their fixed charge.
        public virtual decimal CalculateRental(int days)
        {
            return rentalPricePerDay * days;
        }

        // Displays the common vehicle information. Subclasses call base.DisplayVehicleDetails()
        // and then print their own vehicle-specific properties.
        public virtual void DisplayVehicleDetails()
        {
            Console.WriteLine();
            Console.WriteLine("========================================");
            Console.WriteLine("            VEHICLE DETAILS");
            Console.WriteLine("========================================");
            Console.WriteLine($"Vehicle ID          : {vehicleId}");
            Console.WriteLine($"Vehicle Name        : {VehicleName}");
            Console.WriteLine($"Vehicle Type        : {VehicleType}");
            Console.WriteLine($"Registration Number : {RegistrationNumber}");
            Console.WriteLine($"Vehicle Color       : {VehicleColor}");
            Console.WriteLine($"Rental Price/Day    : Rs. {RentalPricePerDay:N2}");
            Console.WriteLine($"Registration Date   : {registrationDate:dd-MM-yyyy HH:mm:ss}");
            Console.WriteLine($"Rental Days         : {RentalDays} day(s)");
            Console.WriteLine($"Total Rental Amount : Rs. {TotalRentalAmount:N2}  (price x days)");
            Console.WriteLine($"GST Amount (18%)    : Rs. {GSTAmount:N2}");
            Console.WriteLine($"Availability        : {(isAvailable ? "Available" : "Rented")}");
        }

        // ------------------------------------------------------------------
        // Non-static methods
        // ------------------------------------------------------------------
        public bool RentVehicle()
        {
            if (!isAvailable)
            {
                Console.WriteLine($"Vehicle '{VehicleName}' (ID {vehicleId}) is already rented.");
                return false;
            }

            isAvailable = false;
            Console.WriteLine($"Vehicle '{VehicleName}' (ID {vehicleId}) marked as Rented.");
            return true;
        }

        public bool ReturnVehicle()
        {
            if (isAvailable)
            {
                Console.WriteLine($"Vehicle '{VehicleName}' (ID {vehicleId}) is already available.");
                return false;
            }

            isAvailable = true;
            Console.WriteLine($"Vehicle '{VehicleName}' (ID {vehicleId}) marked as Available.");
            return true;
        }

        // Uses the validated RentalPricePerDay property (invalid prices are rejected there).
        public bool UpdateRentalPrice(decimal price)
        {
            Console.WriteLine($"Updating rental price of '{VehicleName}' to Rs. {price:N2}...");
            RentalPricePerDay = price;
            bool updated = rentalPricePerDay == price;
            if (updated)
            {
                Console.WriteLine($"Rental price of '{VehicleName}' updated to Rs. {rentalPricePerDay:N2} per day.");
            }

            return updated;
        }

        // Uses 'this' to call another method of the current object.
        public void ShowRentalForDays(int days)
        {
            Console.WriteLine($"Rental for '{this.VehicleName}' for {days} day(s): Rs. {this.CalculateRental(days):N2}");
        }

        // ------------------------------------------------------------------
        // Static methods (called using the class name: Vehicle.Method())
        // ------------------------------------------------------------------
        public static void DisplayCompanyDetails()
        {
            Console.WriteLine();
            Console.WriteLine("========================================");
            Console.WriteLine("          RENTAL COMPANY DETAILS");
            Console.WriteLine("========================================");
            Console.WriteLine($"Company Name        : {companyName}");
            Console.WriteLine($"Business Type       : {CompanyType}");
            Console.WriteLine($"GST Rate            : {GST_RATE}%");
            Console.WriteLine($"Maximum Rental Days : {MAX_RENTAL_DAYS}");
            Console.WriteLine("Vehicle Types       : Car, Bike, Truck");
            Console.WriteLine("Registration Format : 2 letters + 2 digits + 2 letters + 4 digits (e.g., AP39AB1234)");
        }

        public static void DisplayStatistics()
        {
            Console.WriteLine();
            Console.WriteLine("========================================");
            Console.WriteLine("          COMPANY STATISTICS");
            Console.WriteLine("========================================");
            Console.WriteLine($"Company Name            : {companyName}");
            Console.WriteLine($"Total Vehicles          : {totalVehicles}");
            Console.WriteLine($"Total Bookings          : {totalBookings}");
            Console.WriteLine($"Total Revenue Collected : Rs. {totalRevenue:N2}");
        }

        public static decimal CalculateGST(decimal amount)
        {
            return Math.Round(amount * GST_RATE / 100m, 2, MidpointRounding.AwayFromZero);
        }

        public static bool ValidateRentalDays(int days)
        {
            return days >= 1 && days <= MAX_RENTAL_DAYS;
        }

        // Called by RentalService after a successful booking to update the shared static counters.
        public static void RegisterBooking(decimal bookingAmount)
        {
            totalBookings++;
            totalRevenue += bookingAmount;
        }

        // Validates a registration number such as AP39AB1234.
        public static bool ValidateRegistrationNumber(string? registrationNumber)
        {
            if (string.IsNullOrWhiteSpace(registrationNumber))
            {
                return false;
            }

            string reg = registrationNumber.Trim();
            if (reg.Length != 10)
            {
                return false;
            }

            for (int i = 0; i < reg.Length; i++)
            {
                char character = reg[i];
                bool shouldBeLetter = i < 2 || i == 4 || i == 5;
                if (shouldBeLetter)
                {
                    char upper = char.ToUpperInvariant(character);
                    if (upper < 'A' || upper > 'Z')
                    {
                        return false;
                    }
                }
                else if (character < '0' || character > '9')
                {
                    return false;
                }
            }

            return true;
        }

        // ------------------------------------------------------------------
        // Method parameter demonstrations
        // ------------------------------------------------------------------

        // 1. out parameters: returns base amount, GST and final amount through out parameters.
        public static void CalculateRentalBill(decimal rentalPricePerDay, int rentalDays,
            out decimal baseAmount, out decimal gstAmount, out decimal finalAmount)
        {
            baseAmount = rentalPricePerDay * rentalDays;
            gstAmount = CalculateGST(baseAmount);
            finalAmount = baseAmount + gstAmount;
        }

        // 2. in parameter: read-only reference. The commented line below does not compile:
        //    price = price + 100m;   // CS8331: Cannot assign to 'price' because it is a read-only variable
        public static void DisplayRentalPrice(in decimal price)
        {
            Console.WriteLine($"Rental Price (in parameter, read-only inside the method): Rs. {price:N2}");
        }

        // 3. params parameter: accepts zero or more decimal arguments.
        public static decimal CalculateTotalAdditionalCharges(params decimal[] charges)
        {
            decimal totalCharges = 0m;
            foreach (decimal charge in charges)
            {
                totalCharges += charge;
            }

            return totalCharges;
        }
    }
}
