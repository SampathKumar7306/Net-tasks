# Day 18 – Vehicle Rental Management System (C# Console Application)

A console-based Vehicle Rental Management System built with .NET 10 (`net10.0`,
ImplicitUsings + Nullable enabled). It demonstrates method parameters (`out`, `in`,
named arguments, `params`, optional parameters), static/non-static methods, method
overloading, method overriding, type casting, constructors (parameterless, parameterized,
copy, static, private, constructor chaining) and inheritance.

No databases, external APIs or NuGet packages are used — data is kept in `List<T>` collections.

## Project Structure

| File | Purpose |
|------|---------|
| `VehicleRentalSystem.csproj` | .NET 10 console project |
| `Vehicle.cs` | Base class: fields, constants, readonly field, properties, constructors, static + non-static methods, virtual `CalculateRental` / `DisplayVehicleDetails`, parameter demos |
| `Car.cs` | `Vehicle` subclass: `NumberOfSeats`, `FuelType`, `IsACAvailable`; adds Rs. 500 insurance charge |
| `Bike.cs` | `Vehicle` subclass: `EngineCapacity`, `HelmetAvailable`, `Mileage`; adds Rs. 100 helmet charge |
| `Truck.cs` | `Vehicle` subclass: `LoadingCapacity`, `NumberOfWheels`, `MaximumLoad`; adds Rs. 1000 loading charge |
| `Customer.cs` | Registered customer: auto-implemented properties + write-only `CustomerPin` |
| `Rental.cs` | Confirmed booking / invoice; computes subtotal, discount, GST and final amount from the overridden `CalculateRental` |
| `RentalConfiguration.cs` | Private constructor + static factory method `Create()` |
| `RentalService.cs` | Fleet/customers/bookings lists, booking & returning rules, overloaded `CalculateBill`, `SearchVehicle`, `DisplayBooking`, concept demonstrations |
| `Program.cs` | Menu loop (1–11 as specified, plus 12 for concept demonstrations) and input validation with `TryParse` |
| `sample-input.txt` | Scripted run through every menu operation |
| `README.md` | This file |

## How to Run

```powershell
cd E:\.Net-tasks\Day-18-VehicleRentalSystem
dotnet build
dotnet run
```

Scripted run with the sample input:

```powershell
Get-Content .\sample-input.txt | dotnet run
```

## Sample Data Loaded at Startup

### Fleet (2 Cars, 2 Bikes, 2 Trucks)

| ID | Type | Name | Price/Day | Add-on charge | Registration | Specific data |
|----|------|------|-----------|---------------|--------------|---------------|
| 101 | Car | Hyundai Creta | Rs. 1500 | Insurance Rs. 500 | AP39AB1234 | 5 seats, Petrol, AC |
| 102 | Car | Honda City | Rs. 1800 | Insurance Rs. 500 | TS09CD5678 | 5 seats, Diesel, AC |
| 103 | Bike | Royal Enfield Classic 350 | Rs. 500 | Helmet Rs. 100 | AP39EF9012 | 350 cc, helmet, 35 km/l |
| 104 | Bike | Honda Activa 6G | Rs. 350 | Helmet Rs. 100 | TS08GH3456 | 110 cc, helmet, 50 km/l |
| 105 | Truck | Tata Ace Gold | Rs. 3000 | Loading Rs. 1000 | AP39IJ7890 | 1 Ton, 4 wheels, 1000 kg |
| 106 | Truck | Ashok Leyland Dost | Rs. 4500 | Loading Rs. 1000 | TS07KL2345 | 2.5 Ton, 6 wheels, 2500 kg |

### Sample Customers

| Customer ID | Name | Email | Phone | Age | City | Sample PIN |
|-------------|------|-------|-------|-----|------|------------|
| 101 | Ravi Kumar | ravi.kumar@example.com | 9876543210 | 30 | Hyderabad | `1234` |
| 102 | Priya Sharma | priya.sharma@example.com | 9123456780 | 27 | Bengaluru | `5678` |

PINs are assigned through the write-only `CustomerPin` property and are never printed by the application.

## Menu

```text
========================================
       VEHICLE RENTAL MANAGEMENT
========================================

1. Add Vehicle
2. Display All Vehicles
3. Display Available Vehicles
4. Register Customer
5. Search Vehicle
6. Book Vehicle
7. Return Vehicle
8. Calculate Rental Bill
9. Display Booking History
10. Display Company Statistics
11. Exit
12. Concept Demonstrations (constructors, casting, parameters, overloading)
```

Option 12 is an addition (same approach as Day 17) that runs every mandatory concept
demonstration that does not naturally fit in the 11 operational menu items. All real
input flows still validate with `TryParse` / range checks and invalid input never crashes the app.

### What each option does

| Option | Behaviour |
|--------|-----------|
| 1. Add Vehicle | Choose Car/Bike/Truck, enter ID (or `0` for auto-generated), name, price, colour, registration number (validated against `Vehicle.ValidateRegistrationNumber`, duplicate check), type-specific properties; creates the object with `base(...)` and `init` registration number, adds it to the fleet and displays details |
| 2. Display All Vehicles | Calls `DisplayVehicleDetails()` through `Vehicle` references (runtime polymorphism) for every vehicle + availability totals |
| 3. Display Available Vehicles | Displays only vehicles with `IsAvailable = true` |
| 4. Register Customer | Reads name, email, phone (10–15 digits), age (18–100), city and 4-digit PIN; calls `RentalService.RegisterCustomer(...)` with named arguments; assigns write-only `CustomerPin` |
| 5. Search Vehicle | Sub-menu calling the three overloads: `SearchVehicle(int vehicleId)`, `SearchVehicle(string vehicleName)`, `SearchVehicle(decimal maximumRentalPrice)` |
| 6. Book Vehicle | Checks the vehicle exists and is available, reads customer name, optional rental days (default 1), optional discount % (default 0) and optional insurance (default no); calls `BookVehicle(...)` with named arguments. Prints the full invoice and `Vehicle Booked Successfully!`; marks the vehicle rented and updates booking counters |
| 7. Return Vehicle | Marks the vehicle available again, sets its active booking status to `Returned` and resets its rental days |
| 8. Calculate Rental Bill | Calls `CalculateBill(price)`, `CalculateBill(price, days)` or `CalculateBill(price, days, discount)` depending on whether days and discount were entered; works for any price, not only fleet vehicles |
| 9. Display Booking History | Lists every booking (ID, customer, vehicle, days, final amount, status, date), totals, then demonstrates both `DisplayBooking` overloads on the first booking |
| 10. Display Company Statistics | `Vehicle.DisplayStatistics()` (total vehicles, bookings, revenue) + customer count, available vehicles, active/returned rentals and rental configuration |
| 11. Exit | Ends the loop |
| 12. Concept Demonstrations | Runs type-casting, constructor, method-parameter and method-overloading demos (details below) |

## Booking Rules & Invoice Calculation

- Customer name must not be empty.
- Vehicle must exist and be available (`IsAvailable == true`).
- Rental days must be between 1 and `Vehicle.MAX_RENTAL_DAYS` (30) — `Vehicle.ValidateRentalDays`.
- Discount must be between 0 and 100.
- Optional insurance adds `RentalConfiguration.OptionalInsuranceCharge` (Rs. 500) through the `params` method `CalculateTotalAdditionalCharges(...)`.
- Invoice maths (`Rental` constructor):
  - `BaseRentalAmount = RentalPricePerDay × RentalDays`
  - `AddOnCharge` = subclass fixed charge via overridden `CalculateRental` (Car +500, Bike +100, Truck +1000)
  - `Subtotal = vehicle.CalculateRental(RentalDays) + OptionalCharges`
  - `DiscountAmount = round(Subtotal × Discount% / 100, 2)`
  - `TaxableAmount = Subtotal − DiscountAmount`
  - `GstAmount = round(TaxableAmount × 18 / 100, 2)`
  - `FinalAmount = TaxableAmount + GstAmount`

### Worked example (matches the task's sample output)

Hyundai Creta (Car, Rs. 1500/day), 3 days, 10% discount, no optional insurance:

| Line | Amount |
|------|--------|
| Base Rental Amount | Rs. 4,500.00 |
| Insurance Charge (fixed car charge) | Rs. 500.00 |
| Subtotal | Rs. 5,000.00 |
| Discount (10%) | Rs. 500.00 |
| Taxable Amount | Rs. 4,500.00 |
| GST (18%) | Rs. 810.00 |
| **Final Rental Amount** | **Rs. 5,310.00** |

Overriding examples: Car 1500×2 + 500 = 3500, Bike 500×2 + 100 = 1100, Truck 3000×2 + 1000 = 7000.

## Mandatory Concepts – Where They Are Demonstrated

### Method Parameters

| Concept | Where |
|---------|-------|
| `out` | `Vehicle.CalculateRentalBill(1000m, 5, out base, out gst, out final)` — demo 12.3; 5000 / 900 / 5900 |
| `in` | `Vehicle.DisplayRentalPrice(in price)` — demo 12.3 (parameter is read-only inside the method; reassigning is a compile error, noted in a comment in `Vehicle.cs`) |
| Named arguments | `RegisterCustomer(...)` called with names in different orders (Program menu 4, sample seeding, demo 12.3); `BookVehicle(...)` in menu 6 and demo 12.3 |
| `params` | `Vehicle.CalculateTotalAdditionalCharges(...)` called with 0, 2, 3 and 5 arguments — demo 12.3; also used for optional insurance in `BookVehicle` |
| Optional parameters | `RentalService.BookVehicle(int vehicleId, string customerName, int rentalDays = 1, bool insuranceRequired = false, decimal discountPercentage = 0m)` — demo 12.3 books with (a) named args + defaults, (b) only required args, (c) all args |

### Methods

| Concept | Where |
|---------|-------|
| Static methods | `Vehicle.DisplayCompanyDetails()`, `DisplayStatistics()`, `CalculateGST()`, `ValidateRentalDays()`, `CalculateRentalBill()`, `DisplayRentalPrice()`, `CalculateTotalAdditionalCharges()`, `RentalService.CalculateBill()` |
| Non-static methods | `DisplayVehicleDetails()`, `RentVehicle()`, `ReturnVehicle()`, `CalculateRental()`, `UpdateRentalPrice()`, `SearchVehicle()`, `DisplayBooking()` |
| Method overloading (static) | `RentalService.CalculateBill(decimal)`, `(decimal, int)`, `(decimal, int, decimal)` — menu 8 and demo 12.4 |
| Method overloading (non-static) | `SearchVehicle(int)` / `SearchVehicle(string)` / `SearchVehicle(decimal)` — menu 5 and demo 12.4; `DisplayBooking(int, string)` / `DisplayBooking(string, int)` — menu 9 and demo 12.4 |
| Method overriding | `Vehicle.CalculateRental(int)` overridden in Car, Bike, Truck; `Vehicle.DisplayVehicleDetails()` overridden using `base.DisplayVehicleDetails()` |
| `virtual` / `override` | `Vehicle.CalculateRental`, `Vehicle.DisplayVehicleDetails` and the virtual `VehicleType`, `FixedAddOnCharge`, `AddOnChargeName` properties |
| Runtime polymorphism | Menu 2 and 3 call `DisplayVehicleDetails()` through `Vehicle` references; `Rental` calls `CalculateRental()` through a `Vehicle` reference; demo 12.1 upcasting |

### Type Casting (demo 12.1)

- **Implicit:** `byte 200 → int`, `int 150 → long`, `int 75 → double`, `char 'A' → int 65`.
- **Explicit:** `double 1234.78 → int 1234`, `decimal 9876.99 → int 9876`, `long 3000000000 → int -1294967296` (overflow/data loss), `int 97 → char 'a'`.
- **Upcasting:** fleet Car/Bike/Truck objects stored in `Vehicle` references; overridden `CalculateRental(2)` produces 3500 / 1100 / 7000.
- **Downcasting:** `is` pattern matching for Car, Bike and Truck; the same Bike reference is tested with `is Car` (false) and `as Car` (null) so no `InvalidCastException` occurs.

### Constructors

| Concept | Where |
|---------|-------|
| Parameterless | `Vehicle()`, `Car()`, `Bike()`, `Truck()` — chained; executed in demo 12.2 |
| Parameterized | `Vehicle(id, name, price, color)`, `Car(...)`, `Bike(...)`, `Truck(...)` — used for sample data and menu 1 |
| Copy constructor | `Vehicle(Vehicle existingVehicle)` — demo 12.2; copies configuration and assigns a new unique ID |
| Static constructor | `static Vehicle()` — runs once on first use, initialises company name and counters, prints a message |
| Private constructor | `RentalConfiguration()` is private; objects are created only via `RentalConfiguration.Create()` — demo 12.2 and `DisplayCompanyStatistics` |
| Constructor overloading | Four `Vehicle` constructors, plus overloaded `Car`/`Bike`/`Truck` constructors |
| Constructor chaining | `Vehicle() : this(0, "Unnamed Vehicle") : ... : main constructor`; `Car/Bike/Truck : base(...)` |
| `this` keyword | `this.vehicleId`, `this.RentalPricePerDay` in `Vehicle`; `this.VehicleName` / `this.CalculateRental` in `ShowRentalForDays` |
| `base` keyword | `Car/Bike/Truck` constructors call `base(...)`; overrides call `base.CalculateRental(days)` and `base.DisplayVehicleDetails()` |

### OOP / Fields / Properties (in `Vehicle.cs` and other model files)

- Instance fields (`vehicleId`, `rentalPricePerDay`, `registrationNumber`, `isAvailable`) — each object has its own copy.
- Static fields (`companyName`, `totalVehicles`, `totalBookings`, `totalRevenue`, `nextVehicleId`) — shared counters, accessed via `Vehicle.TotalVehicles`, etc.
- Constants (`GST_RATE = 18`, `MAX_RENTAL_DAYS = 30`), readonly field (`registrationDate`, set in constructor).
- Read-write property with validation (`RentalPricePerDay` rejects zero/negative values), read-only properties (`VehicleId`, `IsAvailable`, `RegistrationDate`, `TotalRentalAmount`, `GSTAmount`), write-only property (`CustomerPin`, exactly 4 digits, never displayed), auto-implemented properties, init-only property (`RegistrationNumber`), computed expression-bodied properties.
- Inheritance: `Car`, `Bike`, `Truck` → `Vehicle`.

## Concept Demonstration Details (option 12)

1. **Type Casting** — implicit, explicit (with truncation and overflow), upcasting and downcasting as listed above.
2. **Constructors** — creates a demo `Car()` (not added to fleet) to show chaining order, a copy of the first fleet vehicle, calls `RentalConfiguration.Create()`, and reports `Vehicle.TotalVehicles`.
3. **Method Parameters** — `out` bill (5000 + 900 GST = 5900), `in` price, named-argument customer registrations, `params` charges (0, 600, 800, 1200), optional-parameter bookings:
   - Hyundai Creta 3 days, 10% discount (named args, insurance defaulted) → Rs. 5,310.00
   - Honda City 1 day, required arguments only → Rs. 2,714.00 (1800 + 500 + 18% GST)
   - Honda Activa 2 days, insurance = true, 5% discount (all arguments) → Rs. 1,457.30 (700 + 100 + 500 optional = 1300; −5% = 1235; +18% GST = 1457.30)
4. **Method Overloading** — `CalculateBill(1500m)` = 1770, `CalculateBill(1500m, 3)` = 5310, `CalculateBill(1500m, 3, 10m)` = 4779; `SearchVehicle` overloads by ID/name/price; both `DisplayBooking` overloads for the first booking.

> Notes:
> - Demo objects (the default `Car` and copy `Vehicle` in option 12) increase `Vehicle.TotalVehicles` because the counter increments in the base constructor, but they are **not** added to the fleet list.
> - Demo bookings in 12.3 are real bookings in the booking history and can be returned with menu 7.
> - Named-argument demos in 12.3 register two sample customers (Anita Sharma, Vikram Singh).

## Sample Run (`sample-input.txt`)

The scripted run executes: display all → display available → all three searches → register customer → book Creta (3 days, 10%, no optional insurance) → attempt to re-book rented Creta (rejected) → book Enfield with optional insurance → return Creta → booking history (both `DisplayBooking` overloads) → statistics → all three `CalculateBill` overloads → add a validated Bike (invalid price and invalid registration are retried) → add a Car with auto ID → option 12 demonstrations → statistics → exit.

Expected amounts:

| Event | Amount |
|-------|--------|
| Booking 1001 — Hyundai Creta, 3 days, 10% discount | Rs. 5,310.00 |
| Booking 1002 — Royal Enfield, 2 days, optional insurance, 5% discount | Rs. 1,793.60 |
| After returning Creta (booking 1001) | 2 bookings: 1 active, 1 returned; revenue Rs. 7,103.60 |
| `CalculateBill(1000)` / `(1000, 5)` / `(1000, 5, 10)` | Rs. 1,180.00 / Rs. 5,900.00 / Rs. 5,310.00 |
| After option 12 demonstrations | 10 total vehicles, 5 bookings, revenue Rs. 16,584.90 (4 active, 1 returned), 5 customers, 4 of 8 fleet vehicles available |

## Mandatory Concepts Checklist

- [x] `out`, `in`, named, `params`, optional parameters
- [x] Static and non-static methods
- [x] Method overloading (static `CalculateBill`, non-static `SearchVehicle` and `DisplayBooking`)
- [x] Method overriding + `virtual` + `override` keywords
- [x] Implicit and explicit type casting, upcasting, downcasting (`is` / `as` guards)
- [x] Parameterless, parameterized, copy, static and private constructors
- [x] Constructor overloading + constructor chaining (`this(...)`)
- [x] `this` and `base` keywords
- [x] Classes, objects, instance/static/constant/readonly fields
- [x] Read-write, read-only, write-only, auto-implemented, init-only and computed properties
- [x] Inheritance and runtime polymorphism
