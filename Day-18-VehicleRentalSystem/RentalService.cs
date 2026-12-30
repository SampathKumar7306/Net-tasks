namespace VehicleRentalSystem
{
    /// <summary>
    /// Central service for the Vehicle Rental Management System.
    /// Holds the fleet, registered customers and booking history, and implements
    /// booking / returning rules, method overloading (<see cref="CalculateBill(decimal)"/>,
    /// <see cref="SearchVehicle(int)"/>, <see cref="DisplayBooking(int, string)"/>)
    /// and the mandatory concept demonstrations.
    /// </summary>
    public class RentalService
    {
        private readonly List<Vehicle> vehicles = new List<Vehicle>();
        private readonly List<Customer> customers = new List<Customer>();
        private readonly List<Rental> bookings = new List<Rental>();

        // Created through the static factory method because RentalConfiguration's
        // constructor is private.
        private readonly RentalConfiguration configuration = RentalConfiguration.Create();

        public IReadOnlyList<Vehicle> Vehicles => vehicles;
        public IReadOnlyList<Customer> Customers => customers;
        public IReadOnlyList<Rental> Bookings => bookings;
        public RentalConfiguration Configuration => configuration;

        // ------------------------------------------------------------------
        // Fleet and customer management
        // ------------------------------------------------------------------

        public Vehicle? FindVehicleById(int vehicleId)
        {
            foreach (Vehicle vehicle in vehicles)
            {
                if (vehicle.VehicleId == vehicleId)
                {
                    return vehicle;
                }
            }

            return null;
        }

        // Adds a vehicle to the fleet. The details are displayed unless the caller
        // (for example sample-data loading) passes displayDetails: false.
        public bool AddVehicle(Vehicle vehicle, bool displayDetails = true)
        {
            if (vehicle == null)
            {
                Console.WriteLine("Cannot add a null vehicle.");
                return false;
            }

            if (FindVehicleById(vehicle.VehicleId) != null)
            {
                Console.WriteLine($"A vehicle with ID {vehicle.VehicleId} already exists in the fleet. Vehicle was not added.");
                return false;
            }

            vehicles.Add(vehicle);
            Console.WriteLine($"Vehicle '{vehicle.VehicleName}' (ID {vehicle.VehicleId}) added to the fleet successfully.");

            if (displayDetails)
            {
                vehicle.DisplayVehicleDetails();
            }

            return true;
        }

        public void DisplayAllVehicles()
        {
            Console.WriteLine();
            Console.WriteLine("========================================");
            Console.WriteLine("            ALL VEHICLES");
            Console.WriteLine("========================================");

            if (vehicles.Count == 0)
            {
                Console.WriteLine("No vehicles in the fleet yet. Use menu option 1 to add a vehicle.");
                Console.WriteLine();
                return;
            }

            foreach (Vehicle vehicle in vehicles)
            {
                // Virtual call: the runtime type decides which DisplayVehicleDetails() runs.
                vehicle.DisplayVehicleDetails();
            }

            int availableCount = 0;
            foreach (Vehicle vehicle in vehicles)
            {
                if (vehicle.IsAvailable)
                {
                    availableCount++;
                }
            }

            Console.WriteLine();
            Console.WriteLine($"Total vehicles: {vehicles.Count} | Available: {availableCount} | Rented: {vehicles.Count - availableCount}");
            Console.WriteLine();
        }

        public void DisplayAvailableVehicles()
        {
            Console.WriteLine();
            Console.WriteLine("========================================");
            Console.WriteLine("          AVAILABLE VEHICLES");
            Console.WriteLine("========================================");

            int availableCount = 0;
            foreach (Vehicle vehicle in vehicles)
            {
                if (vehicle.IsAvailable)
                {
                    availableCount++;
                    vehicle.DisplayVehicleDetails();
                }
            }

            if (availableCount == 0)
            {
                Console.WriteLine("No vehicles are currently available for rent.");
            }
            else
            {
                Console.WriteLine();
                Console.WriteLine($"Available vehicles: {availableCount} of {vehicles.Count}");
            }

            Console.WriteLine();
        }

        // Registers a customer. The method is called with named arguments (in
        // different orders) from Program and from the concept demonstrations.
        public Customer RegisterCustomer(string customerName, string email, string phoneNumber, int age, string city)
        {
            Customer customer = new Customer
            {
                CustomerName = customerName.Trim(),
                CustomerEmail = email.Trim(),
                PhoneNumber = phoneNumber.Trim(),
                Age = age,
                City = city.Trim()
            };

            customers.Add(customer);
            Console.WriteLine($"Customer registered successfully. Customer ID: {customer.CustomerId}");
            customer.DisplayCustomerDetails();
            return customer;
        }

        // ------------------------------------------------------------------
        // Method overloading: SearchVehicle (same name, different parameter types)
        // ------------------------------------------------------------------

        // Overload 1: search by vehicle ID.
        public Vehicle? SearchVehicle(int vehicleId)
        {
            Console.WriteLine();
            Console.WriteLine($"SearchVehicle(int vehicleId) -> searching for vehicle ID {vehicleId}...");

            Vehicle? vehicle = FindVehicleById(vehicleId);
            if (vehicle == null)
            {
                Console.WriteLine($"No vehicle found with ID {vehicleId}.");
                return null;
            }

            Console.WriteLine($"Vehicle found with ID {vehicleId}:");
            vehicle.DisplayVehicleDetails();
            return vehicle;
        }

        // Overload 2: search by vehicle name (partial, case-insensitive match).
        public List<Vehicle> SearchVehicle(string vehicleName)
        {
            Console.WriteLine();
            Console.WriteLine($"SearchVehicle(string vehicleName) -> searching for name containing '{vehicleName}'...");

            List<Vehicle> matches = new List<Vehicle>();
            foreach (Vehicle vehicle in vehicles)
            {
                if (vehicle.VehicleName.Contains(vehicleName.Trim(), StringComparison.OrdinalIgnoreCase))
                {
                    matches.Add(vehicle);
                }
            }

            if (matches.Count == 0)
            {
                Console.WriteLine($"No vehicles found with a name containing '{vehicleName}'.");
                return matches;
            }

            Console.WriteLine($"Found {matches.Count} vehicle(s) matching '{vehicleName}':");
            foreach (Vehicle vehicle in matches)
            {
                vehicle.DisplayVehicleDetails();
            }

            return matches;
        }

        // Overload 3: search by maximum rental price per day.
        public List<Vehicle> SearchVehicle(decimal maximumRentalPrice)
        {
            Console.WriteLine();
            Console.WriteLine($"SearchVehicle(decimal maximumRentalPrice) -> searching for price <= Rs. {maximumRentalPrice:N2} per day...");

            List<Vehicle> matches = new List<Vehicle>();
            foreach (Vehicle vehicle in vehicles)
            {
                if (vehicle.RentalPricePerDay <= maximumRentalPrice)
                {
                    matches.Add(vehicle);
                }
            }

            if (matches.Count == 0)
            {
                Console.WriteLine($"No vehicles found with a rental price up to Rs. {maximumRentalPrice:N2} per day.");
                return matches;
            }

            Console.WriteLine($"Found {matches.Count} vehicle(s) with rental price up to Rs. {maximumRentalPrice:N2} per day:");
            foreach (Vehicle vehicle in matches)
            {
                Console.WriteLine($"  ID {vehicle.VehicleId} | {vehicle.VehicleType,-5} | {vehicle.VehicleName,-28} | Rs. {vehicle.RentalPricePerDay,10:N2}/day | {(vehicle.IsAvailable ? "Available" : "Rented")}");
            }

            return matches;
        }

        // ------------------------------------------------------------------
        // Booking and returning (optional parameters + named arguments)
        // ------------------------------------------------------------------

        // Books a vehicle. rentalDays, insuranceRequired and discountPercentage are
        // optional: they can be omitted, supplied positionally, or supplied by name.
        public Rental? BookVehicle(int vehicleId, string customerName, int rentalDays = 1,
            bool insuranceRequired = false, decimal discountPercentage = 0m)
        {
            if (string.IsNullOrWhiteSpace(customerName))
            {
                Console.WriteLine("Booking failed: customer name is required.");
                return null;
            }

            Vehicle? vehicle = FindVehicleById(vehicleId);
            if (vehicle == null)
            {
                Console.WriteLine($"Booking failed: vehicle with ID {vehicleId} was not found.");
                return null;
            }

            if (!vehicle.IsAvailable)
            {
                Console.WriteLine($"Booking failed: vehicle '{vehicle.VehicleName}' (ID {vehicle.VehicleId}) is already rented.");
                return null;
            }

            if (!Vehicle.ValidateRentalDays(rentalDays))
            {
                Console.WriteLine($"Booking failed: rental days must be between 1 and {Vehicle.MAX_RENTAL_DAYS}. Received {rentalDays}.");
                return null;
            }

            if (discountPercentage < 0m || discountPercentage > 100m)
            {
                Console.WriteLine($"Booking failed: discount percentage must be between 0 and 100. Received {discountPercentage}.");
                return null;
            }

            // params parameter: called with no arguments when insurance is not required
            // and with one argument when the optional insurance charge is added.
            decimal optionalCharges = insuranceRequired
                ? Vehicle.CalculateTotalAdditionalCharges(configuration.OptionalInsuranceCharge)
                : Vehicle.CalculateTotalAdditionalCharges();

            Console.WriteLine();
            Console.WriteLine($"Processing booking for '{vehicle.VehicleName}' (ID {vehicle.VehicleId}) for {rentalDays} day(s)...");

            // Mark the vehicle unavailable before creating the invoice.
            if (!vehicle.RentVehicle())
            {
                return null;
            }

            // Keep the computed properties (TotalRentalAmount / GSTAmount) consistent.
            vehicle.RentalDays = rentalDays;

            Rental rental = new Rental(
                Rental.GenerateBookingId(),
                vehicle,
                customerName.Trim(),
                rentalDays,
                discountPercentage,
                optionalCharges);

            bookings.Add(rental);
            Vehicle.RegisterBooking(rental.FinalAmount);

            Console.WriteLine($"Optional charges : Rs. {optionalCharges:N2} ({(insuranceRequired ? "optional insurance included" : "no optional insurance")})");
            rental.DisplayInvoice();
            Console.WriteLine();
            Console.WriteLine("Vehicle Booked Successfully!");
            return rental;
        }

        // Returns a rented vehicle and marks its active booking as Returned.
        public bool ReturnVehicle(int vehicleId)
        {
            Vehicle? vehicle = FindVehicleById(vehicleId);
            if (vehicle == null)
            {
                Console.WriteLine($"Return failed: vehicle with ID {vehicleId} was not found.");
                return false;
            }

            if (vehicle.IsAvailable)
            {
                Console.WriteLine($"Vehicle '{vehicle.VehicleName}' (ID {vehicle.VehicleId}) is already available. Nothing to return.");
                return false;
            }

            vehicle.ReturnVehicle();
            vehicle.RentalDays = 1;

            Rental? activeBooking = null;
            for (int i = bookings.Count - 1; i >= 0; i--)
            {
                if (bookings[i].VehicleId == vehicleId && bookings[i].Status == "Booked")
                {
                    activeBooking = bookings[i];
                    break;
                }
            }

            if (activeBooking != null)
            {
                activeBooking.MarkReturned();
                Console.WriteLine($"Booking {activeBooking.BookingId} for {activeBooking.CustomerName} has been marked as Returned.");
            }
            else
            {
                Console.WriteLine("No active booking record was found for this vehicle; it is now marked available.");
            }

            Console.WriteLine($"Vehicle '{vehicle.VehicleName}' is available for rent again.");
            return true;
        }

        // ------------------------------------------------------------------
        // Method overloading: CalculateBill (same name, different parameter counts)
        // These are static methods; the compiler chooses the overload from the
        // number of arguments supplied.
        // ------------------------------------------------------------------

        // Overload 1: price only -> 1 day, no discount, plus GST.
        public static decimal CalculateBill(decimal price)
        {
            Console.WriteLine($"  [CalculateBill(decimal price)] called: Rs. {price:N2} for 1 day (no discount).");
            return CalculateBill(price, 1, 0m);
        }

        // Overload 2: price and days -> no discount, plus GST.
        public static decimal CalculateBill(decimal price, int days)
        {
            Console.WriteLine($"  [CalculateBill(decimal price, int days)] called: Rs. {price:N2} for {days} day(s) (no discount).");
            return CalculateBill(price, days, 0m);
        }

        // Overload 3: price, days and discount -> discount applied before GST.
        public static decimal CalculateBill(decimal price, int days, decimal discount)
        {
            Console.WriteLine($"  [CalculateBill(decimal price, int days, decimal discount)] called: Rs. {price:N2} for {days} day(s) with {discount:0.##}% discount.");

            if (price <= 0m)
            {
                throw new ArgumentOutOfRangeException(nameof(price), "Rental price must be greater than zero.");
            }

            if (!Vehicle.ValidateRentalDays(days))
            {
                throw new ArgumentOutOfRangeException(nameof(days), $"Rental days must be between 1 and {Vehicle.MAX_RENTAL_DAYS}.");
            }

            if (discount < 0m || discount > 100m)
            {
                throw new ArgumentOutOfRangeException(nameof(discount), "Discount must be between 0 and 100.");
            }

            decimal subtotal = price * days;
            decimal discountAmount = Math.Round(subtotal * discount / 100m, 2, MidpointRounding.AwayFromZero);
            decimal taxableAmount = subtotal - discountAmount;
            decimal gstAmount = Vehicle.CalculateGST(taxableAmount);
            return Math.Round(taxableAmount + gstAmount, 2, MidpointRounding.AwayFromZero);
        }

        // ------------------------------------------------------------------
        // Method overloading: DisplayBooking (same parameter types, different order)
        // ------------------------------------------------------------------

        // Overload 1: booking ID first, then customer name.
        public void DisplayBooking(int bookingId, string customerName)
        {
            Rental? booking = null;
            foreach (Rental item in bookings)
            {
                if (item.BookingId == bookingId &&
                    string.Equals(item.CustomerName, customerName, StringComparison.OrdinalIgnoreCase))
                {
                    booking = item;
                    break;
                }
            }

            if (booking == null)
            {
                Console.WriteLine($"  No booking found with ID {bookingId} for customer '{customerName}'.");
                return;
            }

            Console.WriteLine($"  Booking found: {booking}");
        }

        // Overload 2: customer name first, then booking ID.
        // Delegates to the first overload - the compiler picks this overload because
        // the arguments are (string, int) instead of (int, string).
        public void DisplayBooking(string customerName, int bookingId)
        {
            Console.WriteLine($"  [DisplayBooking(string customerName, int bookingId)] called for '{customerName}' and booking {bookingId}.");
            DisplayBooking(bookingId, customerName);
        }

        public void DisplayBookingHistory()
        {
            Console.WriteLine();
            Console.WriteLine("========================================");
            Console.WriteLine("           BOOKING HISTORY");
            Console.WriteLine("========================================");

            if (bookings.Count == 0)
            {
                Console.WriteLine("No bookings yet. Use menu option 6 to book a vehicle.");
                Console.WriteLine();
                return;
            }

            Console.WriteLine($"{"Booking ID",-11} {"Customer",-16} {"Vehicle",-26} {"Days",4} {"Final Amount",14} {"Status",-9} {"Booked On",-17}");
            Console.WriteLine(new string('-', 105));

            decimal totalRevenue = 0m;
            foreach (Rental booking in bookings)
            {
                totalRevenue += booking.FinalAmount;
                Console.WriteLine($"{booking.BookingId,-11} {booking.CustomerName,-16} {booking.VehicleName,-26} {booking.RentalDays,4} {booking.FinalAmount,14:N2} {booking.Status,-9} {booking.BookingDate:dd-MM-yyyy HH:mm}");
            }

            Console.WriteLine(new string('-', 105));
            int activeCount = 0;
            foreach (Rental booking in bookings)
            {
                if (booking.Status == "Booked")
                {
                    activeCount++;
                }
            }

            Console.WriteLine($"Total bookings: {bookings.Count} | Active: {activeCount} | Returned: {bookings.Count - activeCount}");
            Console.WriteLine($"Total amount of listed bookings: Rs. {totalRevenue:N2}");
            Console.WriteLine();

            // Demonstrate the two DisplayBooking overloads with the first booking.
            Rental firstBooking = bookings[0];
            Console.WriteLine("DisplayBooking overloads (same name, swapped parameter order):");
            Console.WriteLine($"  DisplayBooking({firstBooking.BookingId}, \"{firstBooking.CustomerName}\"):");
            DisplayBooking(firstBooking.BookingId, firstBooking.CustomerName);
            Console.WriteLine($"  DisplayBooking(\"{firstBooking.CustomerName}\", {firstBooking.BookingId}):");
            DisplayBooking(firstBooking.CustomerName, firstBooking.BookingId);
            Console.WriteLine();
        }

        public void DisplayCompanyStatistics()
        {
            Vehicle.DisplayStatistics();

            int availableCount = 0;
            foreach (Vehicle vehicle in vehicles)
            {
                if (vehicle.IsAvailable)
                {
                    availableCount++;
                }
            }

            int activeRentals = 0;
            int returnedRentals = 0;
            foreach (Rental booking in bookings)
            {
                if (booking.Status == "Booked")
                {
                    activeRentals++;
                }
                else if (booking.Status == "Returned")
                {
                    returnedRentals++;
                }
            }

            Console.WriteLine($"Customers Registered    : {customers.Count}");
            Console.WriteLine($"Vehicles Available      : {availableCount} of {vehicles.Count}");
            Console.WriteLine($"Active Rentals          : {activeRentals}");
            Console.WriteLine($"Returned Rentals        : {returnedRentals}");
            Console.WriteLine();
            Console.WriteLine("Rental configuration (created with RentalConfiguration.Create()):");
            Console.WriteLine($"  Currency              : {configuration.Currency}");
            Console.WriteLine($"  GST Rate              : {configuration.GstRate}%");
            Console.WriteLine($"  Maximum Rental Days   : {configuration.MaxRentalDays}");
            Console.WriteLine($"  Optional Insurance    : Rs. {configuration.OptionalInsuranceCharge:N2} (added only when insuranceRequired = true)");
            Console.WriteLine();
        }

        // ------------------------------------------------------------------
        // Concept demonstrations (menu option 12)
        // ------------------------------------------------------------------

        // 1. Implicit casting, explicit casting, upcasting and downcasting.
        public void DemonstrateTypeCasting()
        {
            Console.WriteLine("Implicit type casting (automatic, smaller -> larger, no data loss):");
            byte byteValue = 200;
            int intFromByte = byteValue;
            Console.WriteLine($"  byte  {byteValue,12} -> int    {intFromByte}");

            int intValue = 150;
            long longFromInt = intValue;
            Console.WriteLine($"  int   {intValue,12} -> long   {longFromInt}");

            int anotherInt = 75;
            double doubleFromInt = anotherInt;
            Console.WriteLine($"  int   {anotherInt,12} -> double {doubleFromInt}");

            char charValue = 'A';
            int intFromChar = charValue;
            string charLabel = "'" + charValue + "'";
            Console.WriteLine($"  char  {charLabel,12} -> int    {intFromChar} (Unicode code point of 'A')");
            Console.WriteLine();

            Console.WriteLine("Explicit type casting (cast operator required, data may be truncated or lost):");
            double doubleValue = 1234.78;
            int intFromDouble = (int)doubleValue;
            Console.WriteLine($"  double  {doubleValue,10} -> int {intFromDouble,-12} (.78 truncated)");

            decimal decimalValue = 9876.99m;
            int intFromDecimal = (int)decimalValue;
            Console.WriteLine($"  decimal {decimalValue,10} -> int {intFromDecimal,-12} (.99 truncated)");

            long bigLong = 3000000000L;
            int intFromLong = (int)bigLong;
            Console.WriteLine($"  long    {bigLong,10} -> int {intFromLong,-12} (overflows int.MaxValue = {int.MaxValue}, data loss!)");

            int charCode = 97;
            char charFromInt = (char)charCode;
            Console.WriteLine($"  int     {charCode,10} -> char '{charFromInt}'");
            Console.WriteLine();

            Console.WriteLine("Upcasting (Car / Bike / Truck object stored in a Vehicle reference -> runtime polymorphism):");

            Vehicle? carReference = null;
            Vehicle? bikeReference = null;
            Vehicle? truckReference = null;

            foreach (Vehicle vehicle in vehicles)
            {
                if (carReference == null && vehicle is Car)
                {
                    carReference = vehicle;      // upcasting is implicit
                }
                else if (bikeReference == null && vehicle is Bike)
                {
                    bikeReference = vehicle;
                }
                else if (truckReference == null && vehicle is Truck)
                {
                    truckReference = vehicle;
                }
            }

            if (carReference != null)
            {
                ShowPolymorphicRental(carReference, 2);
            }

            if (bikeReference != null)
            {
                ShowPolymorphicRental(bikeReference, 2);
            }

            if (truckReference != null)
            {
                ShowPolymorphicRental(truckReference, 2);
            }

            if (carReference == null && bikeReference == null && truckReference == null)
            {
                Console.WriteLine("  No fleet vehicles available for the upcasting demonstration.");
            }

            Console.WriteLine();

            Console.WriteLine("Downcasting (Vehicle reference -> derived type, checked with the 'is' operator / pattern matching):");

            // Valid downcast: Vehicle reference holding a Car object -> Car reference.
            if (carReference is Car car)
            {
                Console.WriteLine($"  Car downcast OK  : '{car.VehicleName}' -> {car.NumberOfSeats} seats, fuel {car.FuelType}, AC {(car.IsACAvailable ? "Yes" : "No")} (Car-specific properties).");
            }

            // Valid downcast: Vehicle reference holding a Bike object -> Bike reference.
            if (bikeReference is Bike bike)
            {
                Console.WriteLine($"  Bike downcast OK : '{bike.VehicleName}' -> {bike.EngineCapacity} cc, helmet {(bike.HelmetAvailable ? "available" : "not available")}, mileage {bike.Mileage} km/l (Bike-specific properties).");
            }

            // Valid downcast: Vehicle reference holding a Truck object -> Truck reference.
            if (truckReference is Truck truck)
            {
                Console.WriteLine($"  Truck downcast OK: '{truck.VehicleName}' -> {truck.LoadingCapacity} capacity, {truck.NumberOfWheels} wheels, maximum load {truck.MaximumLoad} kg (Truck-specific properties).");
            }

            // Invalid downcast check: the same Bike reference is NOT a Car.
            // Checking with 'is' first prevents an InvalidCastException.
            if (bikeReference != null)
            {
                Vehicle vehicleReference = bikeReference;
                if (vehicleReference is Car wrongCar)
                {
                    Console.WriteLine($"  Unexpected: '{wrongCar.VehicleName}' is a Car.");
                }
                else
                {
                    Console.WriteLine("  Invalid downcast: vehicleReference holds a Bike, not a Car -> 'is Car' returned false, so no InvalidCastException occurred.");
                }

                // 'as' returns null instead of throwing when the types are incompatible.
                Car? carFromBike = vehicleReference as Car;
                Console.WriteLine(carFromBike == null
                    ? "  'vehicleReference as Car' returned null (safe failed downcast)."
                    : "  'vehicleReference as Car' unexpectedly succeeded.");
            }
        }

        private static void ShowPolymorphicRental(Vehicle vehicle, int days)
        {
            decimal basePart = vehicle.RentalPricePerDay * days;
            decimal finalPart = vehicle.CalculateRental(days);
            Console.WriteLine(
                $"  Vehicle reference -> {vehicle.VehicleType,-5} '{vehicle.VehicleName}': " +
                $"Rs. {vehicle.RentalPricePerDay:N0} x {days} = Rs. {basePart:N0} + {vehicle.AddOnChargeName} Rs. {vehicle.FixedAddOnCharge:N0} = Rs. {finalPart:N0}");
        }

        // 2. Parameterless, chained, static, private and copy constructors.
        public void DemonstrateConstructors()
        {
            Console.WriteLine("Parameterless constructor + constructor chaining:");
            Console.WriteLine("  Car() calls base() -> Vehicle() -> Vehicle(id, name) -> Vehicle(id, name, price) -> main Vehicle constructor.");
            Car defaultCar = new Car();
            Console.WriteLine($"  Default Car -> ID {defaultCar.VehicleId}, '{defaultCar.VehicleName}', {defaultCar.NumberOfSeats} seats, {defaultCar.FuelType}, AC {(defaultCar.IsACAvailable ? "Yes" : "No")}, available = {defaultCar.IsAvailable}.");
            Console.WriteLine("  (This demo Car was NOT added to the fleet list.)");
            Console.WriteLine();

            Console.WriteLine("Copy constructor (Vehicle(Vehicle existingVehicle)):");
            Vehicle source = vehicles.Count > 0
                ? vehicles[0]
                : new Vehicle(0, "Source Vehicle", 1000m, "White");
            Vehicle copy = new Vehicle(source);
            Console.WriteLine($"  Source -> ID {source.VehicleId}, '{source.VehicleName}', Rs. {source.RentalPricePerDay:N2}/day, {source.VehicleColor}");
            Console.WriteLine($"  Copy   -> ID {copy.VehicleId}, '{copy.VehicleName}', Rs. {copy.RentalPricePerDay:N2}/day, {copy.VehicleColor}");
            Console.WriteLine($"  Different unique ID assigned to the copy? {source.VehicleId != copy.VehicleId}. The copy was NOT added to the fleet list.");
            Console.WriteLine();

            Console.WriteLine("Private constructor + static factory method (RentalConfiguration):");
            RentalConfiguration demoConfiguration = RentalConfiguration.Create();
            demoConfiguration.DisplayConfiguration();
            Console.WriteLine("  Direct 'new RentalConfiguration()' is impossible outside the class because its constructor is private.");
            Console.WriteLine();

            Console.WriteLine("Static constructor:");
            Console.WriteLine($"  The Vehicle static constructor ran exactly once, when Vehicle was first used. It set the company name and reset the static counters.");
            Console.WriteLine($"  Vehicle.TotalVehicles now = {Vehicle.TotalVehicles} (includes every Vehicle/subclass object created in this run, even demo objects not added to the fleet).");
        }

        // 3. out, in, named arguments, params and optional parameters.
        public void DemonstrateMethodParameters()
        {
            Console.WriteLine("1) out parameters - Vehicle.CalculateRentalBill(price: Rs. 1000, days: 5):");
            Vehicle.CalculateRentalBill(1000m, 5, out decimal baseAmount, out decimal gstAmount, out decimal finalAmount);
            Console.WriteLine($"   Base Rental Amount  : Rs. {baseAmount:N2}");
            Console.WriteLine($"   GST Amount (18%)    : Rs. {gstAmount:N2}");
            Console.WriteLine($"   Final Rental Amount : Rs. {finalAmount:N2}");
            Console.WriteLine();

            Console.WriteLine("2) in parameter - Vehicle.DisplayRentalPrice(in price):");
            decimal samplePrice = 1000m;
            Vehicle.DisplayRentalPrice(in samplePrice);
            Console.WriteLine("   The price parameter is read-only inside the method; assigning to it there would be a compile error.");
            Console.WriteLine();

            Console.WriteLine("3) Named arguments - RegisterCustomer() called with arguments in two different orders:");
            Customer first = RegisterCustomer(
                customerName: "Anita Sharma",
                email: "anita.sharma@example.com",
                phoneNumber: "9876501234",
                age: 28,
                city: "Hyderabad");
            Customer second = RegisterCustomer(
                city: "Pune",
                age: 34,
                phoneNumber: "9123456780",
                email: "vikram.singh@example.com",
                customerName: "Vikram Singh");
            Console.WriteLine($"   Demo customers registered: {first.CustomerName} (ID {first.CustomerId}) and {second.CustomerName} (ID {second.CustomerId}).");
            Console.WriteLine();

            Console.WriteLine("4) params parameter - Vehicle.CalculateTotalAdditionalCharges(...):");
            Console.WriteLine($"   Zero arguments                          -> Rs. {Vehicle.CalculateTotalAdditionalCharges():N2}");
            Console.WriteLine($"   Two arguments (100, 500)                -> Rs. {Vehicle.CalculateTotalAdditionalCharges(100m, 500m):N2}");
            Console.WriteLine($"   Three arguments (100, 500, 200)         -> Rs. {Vehicle.CalculateTotalAdditionalCharges(100m, 500m, 200m):N2}  (Helmet 100 + Insurance 500 + GPS 200)");
            Console.WriteLine($"   Five arguments (100, 500, 200, 150, 250)-> Rs. {Vehicle.CalculateTotalAdditionalCharges(100m, 500m, 200m, 150m, 250m):N2}");
            Console.WriteLine();

            Console.WriteLine("5) Optional parameters - BookVehicle(vehicleId, customerName, rentalDays = 1, insuranceRequired = false, discountPercentage = 0):");
            Vehicle? firstAvailable = FindFirstAvailableVehicle();
            if (firstAvailable == null)
            {
                Console.WriteLine("   No available vehicle in the fleet - skipping the optional-parameter booking demonstration.");
                return;
            }

            Console.WriteLine("   a) Optional parameters combined with named arguments (insuranceRequired is omitted, so its default false is used):");
            BookVehicle(
                vehicleId: firstAvailable.VehicleId,
                customerName: "Ravi Kumar",
                rentalDays: 3,
                discountPercentage: 10m);
            Console.WriteLine();

            Vehicle? secondAvailable = FindFirstAvailableVehicle();
            if (secondAvailable != null)
            {
                Console.WriteLine("   b) Only the required parameters are supplied (rentalDays = 1, insuranceRequired = false, discountPercentage = 0 by default):");
                BookVehicle(secondAvailable.VehicleId, "Priya Sharma");
                Console.WriteLine();
            }
            else
            {
                Console.WriteLine("   b) No second available vehicle - skipping the required-parameters-only booking demonstration.");
                Console.WriteLine();
            }

            Vehicle? thirdAvailable = FindFirstAvailableVehicle();
            if (thirdAvailable != null)
            {
                Console.WriteLine("   c) All parameters supplied positionally (rentalDays = 2, insuranceRequired = true, discountPercentage = 5):");
                BookVehicle(thirdAvailable.VehicleId, "Arjun Mehta", 2, true, 5m);
                Console.WriteLine();
            }
            else
            {
                Console.WriteLine("   c) No third available vehicle - skipping the all-parameters booking demonstration.");
                Console.WriteLine();
            }

            Console.WriteLine("   These demonstration bookings can be returned with menu option 7 (Return Vehicle).");
        }

        private Vehicle? FindFirstAvailableVehicle()
        {
            foreach (Vehicle vehicle in vehicles)
            {
                if (vehicle.IsAvailable)
                {
                    return vehicle;
                }
            }

            return null;
        }

        // 4. Static and non-static method overloading.
        public void DemonstrateMethodOverloading()
        {
            Console.WriteLine("Static method overloading - CalculateBill() (compiler selects by argument count):");
            decimal billOneParameter = CalculateBill(1500m);
            decimal billTwoParameters = CalculateBill(1500m, 3);
            decimal billThreeParameters = CalculateBill(1500m, 3, 10m);
            Console.WriteLine($"  CalculateBill(1500m)         = Rs. {billOneParameter,10:N2}   [1 argument : 1 day, no discount, 18% GST]");
            Console.WriteLine($"  CalculateBill(1500m, 3)      = Rs. {billTwoParameters,10:N2}   [2 arguments: 3 days, no discount, 18% GST]");
            Console.WriteLine($"  CalculateBill(1500m, 3, 10m) = Rs. {billThreeParameters,10:N2}   [3 arguments: 3 days, 10% discount, 18% GST]");
            Console.WriteLine();

            Console.WriteLine("Non-static method overloading - SearchVehicle() (compiler selects by argument type):");
            if (vehicles.Count > 0)
            {
                Vehicle firstVehicle = vehicles[0];
                Console.WriteLine($"  SearchVehicle({firstVehicle.VehicleId})  -> int overload");
                SearchVehicle(firstVehicle.VehicleId);
                Console.WriteLine($"  SearchVehicle(\"{firstVehicle.VehicleName}\") -> string overload");
                SearchVehicle(firstVehicle.VehicleName);
            }

            Console.WriteLine("  SearchVehicle(1000m) -> decimal overload");
            SearchVehicle(1000m);
            Console.WriteLine();

            Console.WriteLine("Non-static method overloading - DisplayBooking() (compiler selects by argument order):");
            if (bookings.Count > 0)
            {
                Rental booking = bookings[0];
                Console.WriteLine($"  DisplayBooking({booking.BookingId}, \"{booking.CustomerName}\") -> (int bookingId, string customerName) overload");
                DisplayBooking(booking.BookingId, booking.CustomerName);
                Console.WriteLine($"  DisplayBooking(\"{booking.CustomerName}\", {booking.BookingId}) -> (string customerName, int bookingId) overload");
                DisplayBooking(booking.CustomerName, booking.BookingId);
            }
            else
            {
                Console.WriteLine("  No bookings yet. Book a vehicle (menu option 6) and run this demonstration again to see both DisplayBooking overloads.");
            }
        }
    }
}
