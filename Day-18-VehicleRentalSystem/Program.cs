using System.Globalization;

namespace VehicleRentalSystem
{
    /// <summary>
    /// Entry point and menu-driven console interface for the Vehicle Rental
    /// Management System. All fleet, customer and booking logic lives in
    /// <see cref="RentalService"/>; this class only reads input, validates it
    /// with TryParse and calls the right service method.
    /// </summary>
    public class Program
    {
        public static void Main(string[] args)
        {
            Console.Title = "Vehicle Rental Management System";

            RentalService service = new RentalService();
            SeedSampleData(service);

            Console.WriteLine();
            Console.WriteLine("Welcome to DriveEasy Vehicle Rentals - Vehicle Rental Management System");
            Console.WriteLine("Sample fleet and sample customers are loaded. Sample customer PINs are listed in README.md.");

            bool running = true;
            while (running)
            {
                if (!Console.IsOutputRedirected)
                {
                    Console.Clear();
                }

                DisplayMenu();
                Console.Write("Enter your choice: ");
                string? menuInput = Console.ReadLine();

                if (menuInput == null)
                {
                    Console.WriteLine();
                    Console.WriteLine("Input ended. Exiting the application...");
                    break;
                }

                switch (menuInput.Trim())
                {
                    case "1":
                        AddVehicle(service);
                        break;
                    case "2":
                        service.DisplayAllVehicles();
                        break;
                    case "3":
                        service.DisplayAvailableVehicles();
                        break;
                    case "4":
                        RegisterCustomer(service);
                        break;
                    case "5":
                        SearchVehicle(service);
                        break;
                    case "6":
                        BookVehicle(service);
                        break;
                    case "7":
                        ReturnVehicle(service);
                        break;
                    case "8":
                        CalculateRentalBill();
                        break;
                    case "9":
                        service.DisplayBookingHistory();
                        break;
                    case "10":
                        service.DisplayCompanyStatistics();
                        break;
                    case "11":
                        Console.WriteLine();
                        Console.WriteLine("Thank you for using DriveEasy Vehicle Rentals. Goodbye!");
                        running = false;
                        break;
                    case "12":
                        ShowConceptDemonstrations(service);
                        break;
                    default:
                        Console.WriteLine();
                        Console.WriteLine("Invalid choice. Please enter a number from 1 to 11 (or 12 for concept demonstrations).");
                        break;
                }

                if (running)
                {
                    Pause();
                }
            }
        }

        // ------------------------------------------------------------------
        // Sample data: 2 Cars, 2 Bikes and 2 Trucks (task requires at least two
        // objects of each vehicle type) plus 2 sample customers.
        // ------------------------------------------------------------------
        private static void SeedSampleData(RentalService service)
        {
            Console.WriteLine("[Sample Data] Adding 6 sample vehicles to the fleet (2 Cars, 2 Bikes, 2 Trucks)...");
            Console.WriteLine("              The constructor messages below show constructor chaining, base(...) and execution order.");

            // Init-only property RegistrationNumber is assigned in the object initializer.
            service.AddVehicle(
                new Car(101, "Hyundai Creta", 1500m, "White", 5, "Petrol", true) { RegistrationNumber = "AP39AB1234" },
                displayDetails: false);
            service.AddVehicle(
                new Car(102, "Honda City", 1800m, "Silver", 5, "Diesel", true) { RegistrationNumber = "TS09CD5678" },
                displayDetails: false);
            service.AddVehicle(
                new Bike(103, "Royal Enfield Classic 350", 500m, "Black", 350, true, 35m) { RegistrationNumber = "AP39EF9012" },
                displayDetails: false);
            service.AddVehicle(
                new Bike(104, "Honda Activa 6G", 350m, "Grey", 110, true, 50m) { RegistrationNumber = "TS08GH3456" },
                displayDetails: false);
            service.AddVehicle(
                new Truck(105, "Tata Ace Gold", 3000m, "Blue", "1 Ton", 4, 1000m) { RegistrationNumber = "AP39IJ7890" },
                displayDetails: false);
            service.AddVehicle(
                new Truck(106, "Ashok Leyland Dost", 4500m, "Yellow", "2.5 Ton", 6, 2500m) { RegistrationNumber = "TS07KL2345" },
                displayDetails: false);

            Console.WriteLine("Sample fleet loaded: 6 vehicles (IDs 101-106).");
            Console.WriteLine();

            Console.WriteLine("[Sample Data] Registering 2 sample customers...");
            Customer ravi = service.RegisterCustomer(
                customerName: "Ravi Kumar",
                email: "ravi.kumar@example.com",
                phoneNumber: "9876543210",
                age: 30,
                city: "Hyderabad");
            // Write-only property: the PIN is assigned but can never be read back or displayed.
            ravi.CustomerPin = "1234";

            Customer priya = service.RegisterCustomer(
                city: "Bengaluru",
                phoneNumber: "9123456780",
                age: 27,
                email: "priya.sharma@example.com",
                customerName: "Priya Sharma");
            priya.CustomerPin = "5678";

            Console.WriteLine("Sample customers loaded: Ravi Kumar (sample PIN 1234) and Priya Sharma (sample PIN 5678).");
        }

        private static void DisplayMenu()
        {
            Console.WriteLine();
            Console.WriteLine("========================================");
            Console.WriteLine("       VEHICLE RENTAL MANAGEMENT");
            Console.WriteLine("========================================");
            Console.WriteLine();
            Console.WriteLine("1. Add Vehicle");
            Console.WriteLine("2. Display All Vehicles");
            Console.WriteLine("3. Display Available Vehicles");
            Console.WriteLine("4. Register Customer");
            Console.WriteLine("5. Search Vehicle");
            Console.WriteLine("6. Book Vehicle");
            Console.WriteLine("7. Return Vehicle");
            Console.WriteLine("8. Calculate Rental Bill");
            Console.WriteLine("9. Display Booking History");
            Console.WriteLine("10. Display Company Statistics");
            Console.WriteLine("11. Exit");
            Console.WriteLine("12. Concept Demonstrations (constructors, casting, parameters, overloading)");
            Console.WriteLine();
        }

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

        // ------------------------------------------------------------------
        // Menu 1: Add Vehicle
        // ------------------------------------------------------------------
        private static void AddVehicle(RentalService service)
        {
            Console.WriteLine();
            Console.WriteLine("ADD VEHICLE");
            Console.WriteLine("-----------");
            Console.WriteLine("Vehicle types: 1. Car   2. Bike   3. Truck");

            if (!TryReadInt("Enter vehicle type (1-3): ", "vehicle type", 1, 3, out int vehicleType)) return;
            if (!TryReadNewVehicleId(service, out int vehicleId)) return;
            if (!TryReadRequired("Enter vehicle name: ", "Vehicle name", out string name)) return;

            if (!TryReadDecimal("Enter rental price per day (Rs.): ", "rental price", 1m, 1000000m, out decimal price)) return;
            if (!TryReadRequired("Enter vehicle color: ", "Vehicle color", out string color)) return;
            if (!TryReadRegistrationNumber(service, out string registrationNumber)) return;

            Vehicle vehicle;
            switch (vehicleType)
            {
                case 1:
                {
                    if (!TryReadInt("Enter number of seats (2-60): ", "number of seats", 2, 60, out int seats)) return;
                    if (!TryReadRequired("Enter fuel type (Petrol/Diesel/CNG/Electric): ", "Fuel type", out string fuelType)) return;
                    bool acAvailable = ReadYesNo("Is AC available? (y/n, default y): ", true);
                    vehicle = new Car(vehicleId, name, price, color, seats, fuelType, acAvailable)
                    {
                        RegistrationNumber = registrationNumber
                    };
                    break;
                }

                case 2:
                {
                    if (!TryReadInt("Enter engine capacity in cc (50-5000): ", "engine capacity", 50, 5000, out int engineCapacity)) return;
                    bool helmetAvailable = ReadYesNo("Is a helmet available? (y/n, default y): ", true);
                    if (!TryReadDecimal("Enter mileage in km/l (1-100): ", "mileage", 1m, 100m, out decimal mileage)) return;
                    vehicle = new Bike(vehicleId, name, price, color, engineCapacity, helmetAvailable, mileage)
                    {
                        RegistrationNumber = registrationNumber
                    };
                    break;
                }

                default:
                {
                    if (!TryReadRequired("Enter loading capacity (e.g. 1 Ton): ", "Loading capacity", out string loadingCapacity)) return;
                    if (!TryReadInt("Enter number of wheels (2-20): ", "number of wheels", 2, 20, out int wheels)) return;
                    if (!TryReadDecimal("Enter maximum load in kg (100-50000): ", "maximum load", 100m, 50000m, out decimal maximumLoad)) return;
                    vehicle = new Truck(vehicleId, name, price, color, loadingCapacity, wheels, maximumLoad)
                    {
                        RegistrationNumber = registrationNumber
                    };
                    break;
                }
            }

            service.AddVehicle(vehicle);
        }

        // ------------------------------------------------------------------
        // Menu 4: Register Customer
        // ------------------------------------------------------------------
        private static void RegisterCustomer(RentalService service)
        {
            Console.WriteLine();
            Console.WriteLine("REGISTER CUSTOMER");
            Console.WriteLine("-----------------");

            if (!TryReadRequired("Enter customer name: ", "Customer name", out string name)) return;
            if (!TryReadEmail("Enter email: ", out string email)) return;
            if (!TryReadPhone("Enter phone number (10-15 digits): ", out string phone)) return;
            if (!TryReadInt("Enter age (18-100): ", "age", 18, 100, out int age)) return;
            if (!TryReadRequired("Enter city: ", "City", out string city)) return;
            if (!TryReadPin("Set a 4-digit customer PIN: ", out string pin)) return;

            // Named arguments in a different order than the method declaration.
            Customer customer = service.RegisterCustomer(
                city: city,
                customerName: name,
                age: age,
                phoneNumber: phone,
                email: email);

            // CustomerPin is write-only: it can be assigned but never read back.
            customer.CustomerPin = pin;
            Console.WriteLine("Customer PIN stored securely (write-only property, never displayed).");
            Console.WriteLine($"Customer ID {customer.CustomerId} can now book vehicles from menu option 6.");
        }

        // ------------------------------------------------------------------
        // Menu 5: Search Vehicle (calls the three SearchVehicle overloads)
        // ------------------------------------------------------------------
        private static void SearchVehicle(RentalService service)
        {
            Console.WriteLine();
            Console.WriteLine("SEARCH VEHICLE");
            Console.WriteLine("--------------");
            Console.WriteLine("1. Search by Vehicle ID     -> SearchVehicle(int vehicleId)");
            Console.WriteLine("2. Search by Vehicle Name   -> SearchVehicle(string vehicleName)");
            Console.WriteLine("3. Search by Maximum Price  -> SearchVehicle(decimal maximumRentalPrice)");

            if (!TryReadInt("Enter search type (1-3): ", "search type", 1, 3, out int searchType)) return;

            switch (searchType)
            {
                case 1:
                    if (!TryReadInt("Enter vehicle ID: ", "vehicle ID", 1, 1000000, out int vehicleId)) return;
                    service.SearchVehicle(vehicleId);
                    break;

                case 2:
                    if (!TryReadRequired("Enter vehicle name (or part of it): ", "Vehicle name", out string vehicleName)) return;
                    service.SearchVehicle(vehicleName);
                    break;

                default:
                    if (!TryReadDecimal("Enter maximum rental price per day (Rs.): ", "maximum rental price", 1m, 1000000m, out decimal maximumPrice)) return;
                    service.SearchVehicle(maximumPrice);
                    break;
            }
        }

        // ------------------------------------------------------------------
        // Menu 6: Book Vehicle
        // ------------------------------------------------------------------
        private static void BookVehicle(RentalService service)
        {
            Console.WriteLine();
            Console.WriteLine("BOOK VEHICLE");
            Console.WriteLine("------------");

            if (!TryReadInt("Enter vehicle ID to book: ", "vehicle ID", 1, 1000000, out int vehicleId)) return;

            Vehicle? vehicle = service.FindVehicleById(vehicleId);
            if (vehicle == null)
            {
                Console.WriteLine($"Vehicle with ID {vehicleId} was not found. Use menu option 2 or 5 to see the fleet.");
                return;
            }

            if (!vehicle.IsAvailable)
            {
                Console.WriteLine($"Vehicle '{vehicle.VehicleName}' (ID {vehicle.VehicleId}) is already rented. Choose an available vehicle (menu option 3).");
                return;
            }

            Console.WriteLine($"Selected vehicle: {vehicle.VehicleType} '{vehicle.VehicleName}' at Rs. {vehicle.RentalPricePerDay:N2}/day (+ {vehicle.AddOnChargeName} Rs. {vehicle.FixedAddOnCharge:N2}).");
            if (!TryReadRequired("Enter customer name: ", "Customer name", out string customerName)) return;
            if (!TryReadOptionalInt("Enter rental days (1-30, default 1): ", 1, 1, 30, out int rentalDays, out _)) return;
            if (!TryReadOptionalDecimal("Enter discount % (0-100, default 0): ", 0m, 0m, 100m, out decimal discount, out _)) return;
            bool insuranceRequired = ReadYesNo("Add optional insurance for Rs. 500? (y/n, default n): ", false);

            // Optional parameters combined with named arguments.
            service.BookVehicle(
                vehicleId: vehicleId,
                customerName: customerName,
                rentalDays: rentalDays,
                insuranceRequired: insuranceRequired,
                discountPercentage: discount);
        }

        // ------------------------------------------------------------------
        // Menu 7: Return Vehicle
        // ------------------------------------------------------------------
        private static void ReturnVehicle(RentalService service)
        {
            Console.WriteLine();
            Console.WriteLine("RETURN VEHICLE");
            Console.WriteLine("---------------");

            if (!TryReadInt("Enter vehicle ID to return: ", "vehicle ID", 1, 1000000, out int vehicleId)) return;
            service.ReturnVehicle(vehicleId);
        }

        // ------------------------------------------------------------------
        // Menu 8: Calculate Rental Bill (static CalculateBill overloads)
        // ------------------------------------------------------------------
        private static void CalculateRentalBill()
        {
            Console.WriteLine();
            Console.WriteLine("CALCULATE RENTAL BILL");
            Console.WriteLine("---------------------");
            Console.WriteLine("This uses the overloaded static RentalService.CalculateBill() methods:");
            Console.WriteLine("  CalculateBill(decimal price)");
            Console.WriteLine("  CalculateBill(decimal price, int days)");
            Console.WriteLine("  CalculateBill(decimal price, int days, decimal discount)");
            Console.WriteLine();

            if (!TryReadDecimal("Enter rental price per day (Rs.): ", "rental price", 1m, 1000000m, out decimal price)) return;
            if (!TryReadOptionalInt(
                    "Enter number of days (1-30, press Enter to use the 1-argument overload with 1 day): ",
                    1, 1, 30, out int days, out bool daysDefaulted)) return;

            int daysUsed;
            decimal discountUsed = 0m;
            decimal finalAmount;
            string overloadUsed;

            if (daysDefaulted)
            {
                daysUsed = 1;
                finalAmount = RentalService.CalculateBill(price);
                overloadUsed = "CalculateBill(decimal price)";
            }
            else
            {
                if (!TryReadOptionalDecimal(
                        "Enter discount % (0-100, press Enter to use the 2-argument overload with 0%): ",
                        0m, 0m, 100m, out decimal discount, out bool discountDefaulted)) return;

                daysUsed = days;
                if (discountDefaulted)
                {
                    finalAmount = RentalService.CalculateBill(price, daysUsed);
                    overloadUsed = "CalculateBill(decimal price, int days)";
                }
                else
                {
                    discountUsed = discount;
                    finalAmount = RentalService.CalculateBill(price, daysUsed, discountUsed);
                    overloadUsed = "CalculateBill(decimal price, int days, decimal discount)";
                }
            }

            decimal baseRental = price * daysUsed;
            decimal discountAmount = Math.Round(baseRental * discountUsed / 100m, 2, MidpointRounding.AwayFromZero);
            decimal taxableAmount = baseRental - discountAmount;
            decimal gstAmount = Vehicle.CalculateGST(taxableAmount);

            Console.WriteLine();
            Console.WriteLine($"Overload selected by compiler : {overloadUsed}");
            Console.WriteLine($"Rental Price Per Day          : Rs. {price:N2}");
            Console.WriteLine($"Rental Days                   : {daysUsed}");
            Console.WriteLine($"Base Rental Amount            : Rs. {baseRental:N2}");
            Console.WriteLine($"Discount ({discountUsed:0.##}%)              : Rs. {discountAmount:N2}");
            Console.WriteLine($"Taxable Amount                : Rs. {taxableAmount:N2}");
            Console.WriteLine($"GST ({Vehicle.GST_RATE:0.##}%)                   : Rs. {gstAmount:N2}");
            Console.WriteLine("----------------------------------------");
            Console.WriteLine($"Final Rental Amount           : Rs. {finalAmount:N2}");
            Console.WriteLine("----------------------------------------");
        }

        // ------------------------------------------------------------------
        // Menu 12: Concept demonstrations
        // ------------------------------------------------------------------
        private static void ShowConceptDemonstrations(RentalService service)
        {
            Console.WriteLine();
            Console.WriteLine("========================================");
            Console.WriteLine("         CONCEPT DEMONSTRATIONS");
            Console.WriteLine("========================================");
            Console.WriteLine("Some demonstrations create temporary objects or sample bookings/customers for illustration.");

            Console.WriteLine();
            Console.WriteLine("--- 1. TYPE CASTING: implicit, explicit, upcasting, downcasting ---");
            service.DemonstrateTypeCasting();

            Console.WriteLine();
            Console.WriteLine("--- 2. CONSTRUCTORS: parameterless, copy, static, private, chaining ---");
            service.DemonstrateConstructors();

            Console.WriteLine();
            Console.WriteLine("--- 3. METHOD PARAMETERS: out, in, named, params, optional ---");
            service.DemonstrateMethodParameters();

            Console.WriteLine();
            Console.WriteLine("--- 4. METHOD OVERLOADING: static and non-static ---");
            service.DemonstrateMethodOverloading();
        }

        // ------------------------------------------------------------------
        // Input helpers (all numeric input uses TryParse; nothing crashes on bad input)
        // ------------------------------------------------------------------

        private static bool TryReadRequired(string prompt, string fieldName, out string value)
        {
            while (true)
            {
                Console.Write(prompt);
                string? input = Console.ReadLine();
                if (input == null)
                {
                    Console.WriteLine();
                    Console.WriteLine("Input ended.");
                    value = string.Empty;
                    return false;
                }

                if (!string.IsNullOrWhiteSpace(input))
                {
                    value = input.Trim();
                    return true;
                }

                Console.WriteLine($"{fieldName} cannot be empty. Please try again.");
            }
        }

        private static bool TryReadInt(string prompt, string fieldName, int min, int max, out int value)
        {
            while (true)
            {
                Console.Write(prompt);
                string? input = Console.ReadLine();
                if (input == null)
                {
                    Console.WriteLine();
                    Console.WriteLine("Input ended.");
                    value = 0;
                    return false;
                }

                if (int.TryParse(input.Trim(), NumberStyles.Integer, CultureInfo.InvariantCulture, out value) &&
                    value >= min && value <= max)
                {
                    return true;
                }

                Console.WriteLine($"Invalid {fieldName}. Please enter a whole number between {min} and {max}.");
            }
        }

        private static bool TryReadOptionalInt(string prompt, int defaultValue, int min, int max,
            out int value, out bool usedDefault)
        {
            while (true)
            {
                Console.Write(prompt);
                string? input = Console.ReadLine();
                if (input == null)
                {
                    Console.WriteLine();
                    Console.WriteLine("Input ended.");
                    value = defaultValue;
                    usedDefault = true;
                    return false;
                }

                if (string.IsNullOrWhiteSpace(input))
                {
                    value = defaultValue;
                    usedDefault = true;
                    return true;
                }

                if (int.TryParse(input.Trim(), NumberStyles.Integer, CultureInfo.InvariantCulture, out value) &&
                    value >= min && value <= max)
                {
                    usedDefault = false;
                    return true;
                }

                Console.WriteLine($"Invalid value. Please enter a whole number between {min} and {max}, or press Enter to use the default ({defaultValue}).");
            }
        }

        private static bool TryReadDecimal(string prompt, string fieldName, decimal min, decimal max, out decimal value)
        {
            while (true)
            {
                Console.Write(prompt);
                string? input = Console.ReadLine();
                if (input == null)
                {
                    Console.WriteLine();
                    Console.WriteLine("Input ended.");
                    value = 0m;
                    return false;
                }

                if (decimal.TryParse(input.Trim(), NumberStyles.Number, CultureInfo.InvariantCulture, out value) &&
                    value >= min && value <= max)
                {
                    return true;
                }

                Console.WriteLine($"Invalid {fieldName}. Please enter a number between {min:N2} and {max:N2}.");
            }
        }

        private static bool TryReadOptionalDecimal(string prompt, decimal defaultValue, decimal min, decimal max,
            out decimal value, out bool usedDefault)
        {
            while (true)
            {
                Console.Write(prompt);
                string? input = Console.ReadLine();
                if (input == null)
                {
                    Console.WriteLine();
                    Console.WriteLine("Input ended.");
                    value = defaultValue;
                    usedDefault = true;
                    return false;
                }

                if (string.IsNullOrWhiteSpace(input))
                {
                    value = defaultValue;
                    usedDefault = true;
                    return true;
                }

                if (decimal.TryParse(input.Trim(), NumberStyles.Number, CultureInfo.InvariantCulture, out value) &&
                    value >= min && value <= max)
                {
                    usedDefault = false;
                    return true;
                }

                Console.WriteLine($"Invalid value. Please enter a number between {min:N2} and {max:N2}, or press Enter to use the default ({defaultValue:N2}).");
            }
        }

        private static bool ReadYesNo(string prompt, bool defaultValue)
        {
            while (true)
            {
                Console.Write(prompt);
                string? input = Console.ReadLine();
                if (input == null)
                {
                    return defaultValue;
                }

                string trimmed = input.Trim().ToLowerInvariant();
                if (trimmed.Length == 0)
                {
                    return defaultValue;
                }

                if (trimmed == "y" || trimmed == "yes")
                {
                    return true;
                }

                if (trimmed == "n" || trimmed == "no")
                {
                    return false;
                }

                Console.WriteLine("Please answer 'y' for yes or 'n' for no.");
            }
        }

        private static bool TryReadEmail(string prompt, out string email)
        {
            while (true)
            {
                Console.Write(prompt);
                string? input = Console.ReadLine();
                if (input == null)
                {
                    Console.WriteLine();
                    Console.WriteLine("Input ended.");
                    email = string.Empty;
                    return false;
                }

                string trimmed = input.Trim();
                int atIndex = trimmed.IndexOf('@');
                int dotIndex = trimmed.LastIndexOf('.');
                bool looksValid = atIndex > 0 && dotIndex > atIndex + 1 && dotIndex < trimmed.Length - 1 && !trimmed.Contains(' ');

                if (looksValid)
                {
                    email = trimmed;
                    return true;
                }

                Console.WriteLine("Invalid email address. Please enter an address such as name@example.com.");
            }
        }

        private static bool TryReadPhone(string prompt, out string phone)
        {
            while (true)
            {
                Console.Write(prompt);
                string? input = Console.ReadLine();
                if (input == null)
                {
                    Console.WriteLine();
                    Console.WriteLine("Input ended.");
                    phone = string.Empty;
                    return false;
                }

                string trimmed = input.Trim();
                bool allDigits = trimmed.Length >= 10 && trimmed.Length <= 15;
                if (allDigits)
                {
                    foreach (char character in trimmed)
                    {
                        if (!char.IsDigit(character))
                        {
                            allDigits = false;
                            break;
                        }
                    }
                }

                if (allDigits)
                {
                    phone = trimmed;
                    return true;
                }

                Console.WriteLine("Invalid phone number. Please enter 10 to 15 digits with no spaces or symbols.");
            }
        }

        private static bool TryReadPin(string prompt, out string pin)
        {
            while (true)
            {
                Console.Write(prompt);
                string? input = Console.ReadLine();
                if (input == null)
                {
                    Console.WriteLine();
                    Console.WriteLine("Input ended.");
                    pin = string.Empty;
                    return false;
                }

                string trimmed = input.Trim();
                if (Customer.IsValidPinFormat(trimmed))
                {
                    pin = trimmed;
                    return true;
                }

                Console.WriteLine("Invalid PIN. PIN must contain exactly four digits (for example 1234).");
            }
        }

        private static bool TryReadNewVehicleId(RentalService service, out int vehicleId)
        {
            while (true)
            {
                if (!TryReadInt("Enter vehicle ID (1-100000, or 0 for auto-generated): ", "vehicle ID", 0, 100000, out vehicleId))
                {
                    return false;
                }

                if (vehicleId == 0 || service.FindVehicleById(vehicleId) == null)
                {
                    return true;
                }

                Console.WriteLine($"Vehicle ID {vehicleId} already exists. Please enter a different ID or 0 for auto-generated.");
            }
        }

        private static bool TryReadRegistrationNumber(RentalService service, out string registration)
        {
            while (true)
            {
                Console.Write("Enter registration number (2 letters + 2 digits + 2 letters + 4 digits, e.g. AP39AB1234): ");
                string? input = Console.ReadLine();
                if (input == null)
                {
                    Console.WriteLine();
                    Console.WriteLine("Input ended.");
                    registration = string.Empty;
                    return false;
                }

                string trimmed = input.Trim().ToUpperInvariant();
                if (!Vehicle.ValidateRegistrationNumber(trimmed))
                {
                    Console.WriteLine("Invalid registration number format. A valid example is AP39AB1234.");
                    continue;
                }

                bool duplicate = false;
                foreach (Vehicle vehicle in service.Vehicles)
                {
                    if (string.Equals(vehicle.RegistrationNumber, trimmed, StringComparison.OrdinalIgnoreCase))
                    {
                        duplicate = true;
                        break;
                    }
                }

                if (duplicate)
                {
                    Console.WriteLine($"A vehicle with registration number {trimmed} already exists. Please enter a different number.");
                    continue;
                }

                registration = trimmed;
                return true;
            }
        }
    }
}
