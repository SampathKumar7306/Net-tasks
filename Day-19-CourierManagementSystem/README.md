# Day 19 (Task 1) – Courier and Logistics Management System (C# Console Application)

A menu-driven C# console application (`net10.0`, ImplicitUsings + Nullable enabled) that
demonstrates inheritance, interfaces, early/late binding, method overloading and
overriding, records, structs, tuples, `dynamic`, built-in exception handling and custom
exceptions. No databases, external APIs or NuGet packages are used — customers, shipments
and tracking details are kept in memory.

## Project Structure

```text
Day-19-CourierManagementSystem/
├── CourierManagementSystem.csproj
├── Program.cs                          # Menu loop (options 1-12 + demo options 13-14)
├── Models/
│   ├── Shipment.cs                     # Base class (abstract-free, virtual members)
│   ├── DomesticShipment.cs             # Shipment -> DomesticShipment (single-level)
│   ├── ExpressShipment.cs              # DomesticShipment -> ExpressShipment (multilevel) + ITrackable, IDeliverable
│   ├── InternationalShipment.cs        # Shipment -> InternationalShipment + ITrackable, IInsurable, IDeliverable
│   ├── Customer.cs                     # record Customer
│   ├── PackageDimensions.cs            # struct PackageDimensions : IMeasurable
│   └── TrackingDetails.cs              # record TrackingDetails
├── Interfaces/
│   ├── ITrackable.cs                   # TrackShipment(), GetCurrentLocation()
│   ├── IInsurable.cs                   # CalculateInsurance(), DisplayInsuranceDetails()
│   ├── IDeliverable.cs                 # DeliverShipment(), UpdateDeliveryStatus()
│   └── IMeasurable.cs                  # CalculateVolume(), CalculateVolumetricWeight(), DisplayDimensions()
├── Services/
│   ├── ShipmentService.cs              # Customers, bookings, validation, overloaded CalculateCharge
│   └── DeliveryService.cs              # Tracking, status updates, cancellation, bills, statistics, dynamic demo
├── Exceptions/
│   ├── InvalidWeightException.cs
│   ├── ShipmentNotFoundException.cs
│   ├── InvalidDestinationException.cs
│   └── DeliveryLimitExceededException.cs
├── Utilities/
│   └── InputHelper.cs                  # Console reading + Parse/TryParse helpers
├── sample-input.txt                    # Scripted run through all menu options
└── README.md
```

Namespaces: `CourierManagement.Models`, `CourierManagement.Interfaces`,
`CourierManagement.Services`, `CourierManagement.Exceptions`,
`CourierManagement.Utilities` and `CourierManagementSystem` (Program).

## How to Run

```powershell
cd E:\.Net-tasks\Day-19-CourierManagementSystem
dotnet build
dotnet run
```

Scripted run:

```powershell
Get-Content .\sample-input.txt | dotnet run
```

## Class Hierarchy & Interfaces

```text
Shipment (base: ShipmentId, SenderName, ReceiverName, Source, Destination, Weight,
          BookingDate, DeliveryStatus; virtual CalculateDeliveryCharge / DisplayShipmentDetails)
├── DomesticShipment (+ Distance, State)                    rate: Rs. 50/kg
│   └── ExpressShipment (+ PriorityLevel, ExpectedDeliveryHours)
│       implements ITrackable, IDeliverable                 + Rs. 200 express surcharge
└── InternationalShipment (+ DestinationCountry, CustomsCharge, InternationalShippingCharge)
    implements ITrackable, IInsurable, IDeliverable         rate: Rs. 500/kg, 5% insurance

PackageDimensions (struct) implements IMeasurable             volume = L x W x H, volumetric weight = volume / 5000
```

- **Single-level inheritance:** `DomesticShipment : Shipment`.
- **Multilevel inheritance:** `ExpressShipment : DomesticShipment : Shipment`.
- **Hierarchical inheritance:** `DomesticShipment` and `InternationalShipment` both derive from `Shipment`; `ExpressShipment` also shares the `Shipment` base through `DomesticShipment`.
- **Multiple interface implementation:** `ExpressShipment` (`ITrackable`, `IDeliverable`), `InternationalShipment` (`ITrackable`, `IInsurable`, `IDeliverable`), `PackageDimensions` (`IMeasurable`).
- **Hybrid:** `ExpressShipment` combines multilevel class inheritance with interfaces.
- **`base` keyword:** subclasses call `base(...)`, `base.CalculateDeliveryCharge()` and `base.DisplayShipmentDetails()`.
- **Interface references:** tracking, insurance and delivery demos use `ITrackable`, `IInsurable`, `IDeliverable` and `IMeasurable` variables (loose coupling).

## Early Binding, Late Binding & Overloading

- **Early binding (compile-time):** overloaded `ShipmentService.CalculateCharge(...)`:
  - `CalculateCharge(double weight)`
  - `CalculateCharge(double weight, double distance)`
  - `CalculateCharge(double weight, double distance, decimal insuranceCharge)`
  The compiler picks the overload from the argument list (shown in menu 7 output).
- **Late binding (runtime):** `Shipment shipment = ...; shipment.CalculateDeliveryCharge()` calls the override for the actual object type (Domestic / Express / International). `CalculateDeliveryCharge()`, `DisplayShipmentDetails()` and related members are `virtual` / `override`.
- **Charges:** Domestic = kg × Rs. 50; Express = Domestic + Rs. 200; International = kg × Rs. 500 + customs charge; flat insurance Rs. 100 (Domestic/Express) or 5% (International). GST 18% is applied by `DeliveryService.CalculateShipmentBill(...)`.

## Modern C# Types

- **Records:** `Customer` and `TrackingDetails` positional records → value-based equality (`customer1 == customer2`, `Equals`), `with` expression creates a modified copy without changing the original, compiler-generated `ToString()`. Demoed at startup and from menu option 14.
- **Structs:** `PackageDimensions` is a value type; assigning it copies the value (modifying the copy does not affect the original), and it implements `IMeasurable`.
- **Tuples:** `CalculateShipmentBill` returns a named tuple `(Subtotal, GstAmount, FinalAmount)`; `GetShipmentStatistics` returns `(TotalShipments, DeliveredShipments, PendingShipments, CancelledShipments)`. Both are accessed by name and deconstructed (`var (a, b, c) = ...`).
- **Dynamic:** `DeliveryService.DemoDynamicTracking()` builds a `dynamic` tracking object and resolves its members at runtime (menu option 14).

## Exception Handling

**Built-in exceptions handled across the app:** `FormatException`, `OverflowException`,
`ArgumentOutOfRangeException`, `ArgumentException`, `InvalidOperationException`,
`NullReferenceException`, `IndexOutOfRangeException`, `DivideByZeroException`,
`FileNotFoundException` and `EndOfStreamException` (piped input ends gracefully).

**Custom exceptions** (in `CourierManagement.Exceptions`, all derive from `Exception`):

| Exception | When it is thrown |
|-----------|-------------------|
| `InvalidWeightException` | Weight is ≤ 0, > 50 kg, NaN or infinite (`ShipmentService.ValidateWeight`) |
| `InvalidDestinationException` | Destination is empty or equals the source (`ValidateDestination`) |
| `ShipmentNotFoundException` | Tracking, charging, status update or cancellation of an unknown shipment ID (`FindShipment`) |
| `DeliveryLimitExceededException` | More than 20 shipments booked in one day (`EnsureBookingAllowed`) |

Exception filters (`when`), rethrowing (`throw;`), `finally` blocks and inner exceptions
are demonstrated in `Program.RunExceptionDemos()` (menu option 13). Invalid menu entries
and bad numeric input never crash the application.

## Menu

```text
========================================
     COURIER AND LOGISTICS SYSTEM
========================================
1. Register Customer
2. Book Domestic Shipment
3. Book International Shipment
4. Book Express Shipment
5. Display All Shipments
6. Track Shipment
7. Calculate Delivery Charges
8. Calculate Package Dimensions
9. Update Delivery Status
10. Cancel Shipment
11. Display Shipment Statistics
12. Exit
13. Exception Handling & Concepts Demo
14. Records, Tuples & Dynamic Demo
```

Options 1–12 are the required menu; 13 and 14 are additive demonstration options for
the mandatory concept checklist.

### Booking Flow (options 2–4)

1. Read sender, receiver, source, destination and package weight.
2. `ValidateWeight` and `ValidateDestination` throw custom exceptions on invalid data; the
   `catch` blocks report the exception and the booking form restarts, with a `finally`
   block after every attempt.
3. Read package dimensions (length, width, height in cm) → `PackageDimensions` struct.
4. Type-specific inputs: Domestic/Express → distance + state; Express → priority level (High/Medium/Low) + expected delivery hours (1–72); International → destination country + customs charge.
5. `ShipmentService` generates the next shipment ID (`SH1001`, `SH1002`, …) and stores the shipment.
6. A booking-confirmation form displays details, dimensions, volume and volumetric weight, the type-specific fields and the invoice:
   base/express/international/customs/insurance charges, then subtotal, GST (18%) and final amount from the named tuple.
7. `Shipment Booked Successfully! Shipment ID: SHxxxx` is printed.

Delivery statuses used: `Booked`, `In Transit`, `Out for Delivery`, `Delivered`, `Cancelled`.
Delivered or cancelled shipments cannot be cancelled; delivered shipments cannot change status.

## Sample Run (`sample-input.txt`)

The scripted input performs:

1. Register customer Ravi Kumar.
2. Book an **Express** shipment (Hyderabad → 10 kg, 30×20×10 cm, 250 km, Telangana, High priority, 24 hours, insurance yes) → **SH1001**.
3. Book an **International** shipment (New York, USA, 8 kg, 20×20×20 cm, customs Rs. 500) → **SH1002**.
4. Book a **Domestic** shipment: first a weight of `-10` triggers `InvalidWeightException` and the form restarts; valid data (5 kg, 10×10×10 cm, 100 km, Andhra Pradesh, no insurance) → **SH1003**.
5. Track SH1001 and an unknown SH9999 (→ `ShipmentNotFoundException`).
6. Calculate delivery charges for SH1001, SH1002 and SH1003.
7. Calculate package dimensions (struct copy behavior + `IMeasurable`).
8. Update SH1001 status to `In Transit`, then to `Delivered`.
9. Cancel SH1003 (allowed) and try to cancel delivered SH1001 (blocked with `InvalidOperationException`).
10. Display all shipments and shipment statistics.
11. Run option 13 (exception + interface demos) and option 14 (records, tuples, dynamic demo).
12. Exit.

### Expected key results

| Shipment | Type | Calculation | Subtotal | GST (18%) | Final |
|----------|------|-------------|----------|-----------|-------|
| SH1001 | Express | 10 × 50 = 500 + 200 express + 100 insurance | Rs. 800.00 | Rs. 144.00 | **Rs. 944.00** |
| SH1002 | International | 8 × 500 = 4000 + 500 customs + 5% insurance (225) | Rs. 4,725.00 | Rs. 850.50 | **Rs. 5,575.50** |
| SH1003 | Domestic | 5 × 50 = 250, no insurance | Rs. 250.00 | Rs. 45.00 | **Rs. 295.00** |

SH1001's invoice matches the task's sample expected output (Rs. 500 base, Rs. 200 express,
Rs. 100 insurance, Rs. 800 subtotal, Rs. 144 GST, Rs. 944 final).

Final statistics from the sample run: **3 shipments — 1 delivered, 1 pending, 1 cancelled**;
1 registered customer; 3 bookings today (of 20 allowed).

## Mandatory Concepts Checklist

- [x] Namespace declaration, `using` keyword, classes/interfaces organised in separate namespaces
- [x] Single-level, multilevel, hierarchical inheritance
- [x] Multiple interface implementation and hybrid inheritance with interfaces
- [x] Interface declaration, implementation and interface references
- [x] `base` keyword
- [x] Early binding (overloaded `CalculateCharge`) and late binding (overridden `CalculateDeliveryCharge` / `DisplayShipmentDetails`)
- [x] `virtual` and `override` keywords
- [x] Records (`Customer`, `TrackingDetails`), value-based equality, `with` expression
- [x] Structs (`PackageDimensions`) and value-type behavior
- [x] Named tuples, tuple deconstruction
- [x] `dynamic` type (menu option 14)
- [x] Built-in exception handling and custom exceptions
- [x] Menu-driven flow with all 12 required options (plus demo options 13–14)
- [x] Unique shipment IDs, booking validation, invoice, tracking records, status maintenance
