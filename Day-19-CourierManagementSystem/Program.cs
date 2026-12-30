using System.Globalization;
using CourierManagement.Exceptions;
using CourierManagement.Interfaces;
using CourierManagement.Models;
using CourierManagement.Services;
using CourierManagement.Utilities;

namespace CourierManagementSystem;

internal class Program
{
    private static ShipmentService _shipmentService = null!;
    private static DeliveryService _deliveryService = null!;

    private static void Main(string[] args)
    {
        _shipmentService = new ShipmentService();
        _deliveryService = new DeliveryService(_shipmentService);

        try
        {
            DemoRecords(); // Records demo runs once at startup.

            bool exitRequested = false;
            while (!exitRequested)
            {
                exitRequested = RunMenu();
            }
        }
        catch (EndOfStreamException)
        {
            Console.WriteLine("\nInput stream ended. Exiting application gracefully.");
        }
        catch (Exception ex)
        {
            Console.WriteLine($"\nUnexpected application error: {ex.GetType().Name}: {ex.Message}");
        }

        Console.WriteLine("\nThank you for using the Courier and Logistics Management System. Goodbye!");
    }

    // ======================================================================
    // Menu
    // ======================================================================

    private static bool RunMenu()
    {
        Console.WriteLine();
        Console.WriteLine("========================================");
        Console.WriteLine("     COURIER AND LOGISTICS SYSTEM");
        Console.WriteLine("========================================");
        Console.WriteLine("1. Register Customer");
        Console.WriteLine("2. Book Domestic Shipment");
        Console.WriteLine("3. Book International Shipment");
        Console.WriteLine("4. Book Express Shipment");
        Console.WriteLine("5. Display All Shipments");
        Console.WriteLine("6. Track Shipment");
        Console.WriteLine("7. Calculate Delivery Charges");
        Console.WriteLine("8. Calculate Package Dimensions");
        Console.WriteLine("9. Update Delivery Status");
        Console.WriteLine("10. Cancel Shipment");
        Console.WriteLine("11. Display Shipment Statistics");
        Console.WriteLine("12. Exit");
        Console.WriteLine("13. Exception Handling & Concepts Demo");
        Console.WriteLine("14. Records, Tuples & Dynamic Demo");
        Console.WriteLine();

        try
        {
            int choice = InputHelper.ReadInt("Enter your choice: ", 1, 14);
            switch (choice)
            {
                case 1: RegisterCustomer(); break;
                case 2: BookShipment("Domestic"); break;
                case 3: BookShipment("International"); break;
                case 4: BookShipment("Express"); break;
                case 5: DisplayAllShipments(); break;
                case 6: TrackShipmentOption(); break;
                case 7: CalculateDeliveryChargesOption(); break;
                case 8: CalculatePackageDimensionsOption(); break;
                case 9: UpdateDeliveryStatusOption(); break;
                case 10: CancelShipmentOption(); break;
                case 11: DisplayStatisticsOption(); break;
                case 12: return true;
                case 13: RunExceptionDemos(); DemoInterfacesAndBinding(); break;
                case 14: RunRecordsTuplesDynamicDemo(); break;
            }
        }
        catch (EndOfStreamException)
        {
            throw; // Let Main end the application cleanly when piped input is exhausted.
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Unexpected error: {ex.GetType().Name}: {ex.Message}");
        }
        return false;
    }

    // ======================================================================
    // 1. Register Customer
    // ======================================================================

    private static void RegisterCustomer()
    {
        Console.WriteLine("\n--- Register Customer ---");
        try
        {
            string name = InputHelper.ReadNonEmptyString("Customer Name  : ", "Customer name");
            string email = InputHelper.ReadNonEmptyString("Email          : ", "Email");
            string phone = InputHelper.ReadNonEmptyString("Phone Number   : ", "Phone number");
            string address = InputHelper.ReadNonEmptyString("Address        : ", "Address");

            Customer customer = _shipmentService.RegisterCustomer(name, email, phone, address);
            Console.WriteLine("\nCustomer registered successfully!");
            Console.WriteLine($"Customer ID : {customer.CustomerId}");
            Console.WriteLine($"Record      : {customer}");
        }
        catch (ArgumentException ex)
        {
            Console.WriteLine($"Validation error ({ex.GetType().Name}): {ex.Message}");
        }
        finally
        {
            Console.WriteLine("Customer registration operation completed.");
        }
    }

    // ======================================================================
    // 2, 3, 4. Booking (Domestic / International / Express)
    // ======================================================================

    private static void BookShipment(string shipmentType)
    {
        Console.WriteLine($"\n--- Book {shipmentType} Shipment ---");
        while (true)
        {
            try
            {
                string sender = InputHelper.ReadNonEmptyString("Sender Name         : ", "Sender name");
                string receiver = InputHelper.ReadNonEmptyString("Receiver Name       : ", "Receiver name");
                string source = InputHelper.ReadNonEmptyString("Source              : ", "Source");
                string destination = InputHelper.ReadNonEmptyString("Destination         : ", "Destination");
                double weight = InputHelper.ReadDouble("Package Weight (kg) : ");

                // Custom-exception validation (InvalidWeightException / InvalidDestinationException).
                _shipmentService.ValidateWeight(weight);
                _shipmentService.ValidateDestination(source, destination);

                PackageDimensions dimensions = InputHelper.ReadDimensions();

                Shipment shipment;
                decimal insuranceCharge = 0m;
                decimal customsCharge = 0m;
                double distance = 0;
                string state = string.Empty;
                string priorityLevel = string.Empty;
                int expectedHours = 0;
                string destinationCountry = string.Empty;

                if (shipmentType == "Domestic")
                {
                    distance = InputHelper.ReadPositiveDouble("Distance (km)       : ");
                    state = InputHelper.ReadNonEmptyString("State               : ", "State");
                    shipment = _shipmentService.BookDomesticShipment(sender, receiver, source, destination, weight, distance, state);
                    if (InputHelper.AskYesNo("Add shipment insurance (flat Rs. 100)? (y/n): "))
                    {
                        insuranceCharge = Shipment.FlatInsuranceCharge;
                    }
                }
                else if (shipmentType == "Express")
                {
                    distance = InputHelper.ReadPositiveDouble("Distance (km)       : ");
                    state = InputHelper.ReadNonEmptyString("State               : ", "State");
                    priorityLevel = ReadPriorityLevel();
                    expectedHours = InputHelper.ReadInt("Expected Delivery Hours (1-72): ", 1, 72);
                    shipment = _shipmentService.BookExpressShipment(sender, receiver, source, destination, weight, distance, state, priorityLevel, expectedHours);
                    if (InputHelper.AskYesNo("Add shipment insurance (flat Rs. 100)? (y/n): "))
                    {
                        insuranceCharge = Shipment.FlatInsuranceCharge;
                    }
                }
                else
                {
                    destinationCountry = InputHelper.ReadNonEmptyString("Destination Country : ", "Destination country");
                    customsCharge = InputHelper.ReadDecimal("Customs Charge (Rs.): ", 0m);
                    InternationalShipment international = _shipmentService.BookInternationalShipment(
                        sender, receiver, source, destination, weight, destinationCountry, customsCharge);

                    // Insurance through an IInsurable interface reference (loose coupling).
                    IInsurable insurable = international;
                    insuranceCharge = insurable.CalculateInsurance();
                    shipment = international;
                }

                PrintBookingConfirmation(shipment, dimensions, insuranceCharge, customsCharge,
                    distance, state, priorityLevel, expectedHours, destinationCountry);
                break;
            }
            catch (InvalidWeightException ex)
            {
                ShowCustomException(ex);
                Console.WriteLine("  Please enter a valid package weight. Re-entering shipment details...\n");
            }
            catch (InvalidDestinationException ex)
            {
                ShowCustomException(ex);
                Console.WriteLine("  Source and destination must be valid and different. Re-entering shipment details...\n");
            }
            catch (DeliveryLimitExceededException ex)
            {
                ShowCustomException(ex);
                Console.WriteLine("  Please try booking again tomorrow.");
                break;
            }
            catch (FormatException ex)
            {
                Console.WriteLine($"Format error: {ex.Message} Re-entering shipment details...\n");
            }
            catch (OverflowException ex)
            {
                Console.WriteLine($"Overflow error: {ex.Message} Re-entering shipment details...\n");
            }
            catch (ArgumentOutOfRangeException ex)
            {
                Console.WriteLine($"Argument out of range: {ex.Message} Re-entering shipment details...\n");
            }
            catch (ArgumentException ex)
            {
                Console.WriteLine($"Invalid argument: {ex.Message} Re-entering shipment details...\n");
            }
            finally
            {
                Console.WriteLine("Booking attempt completed (finally block).");
            }
        }
    }

    private static string ReadPriorityLevel()
    {
        while (true)
        {
            string value = InputHelper.ReadNonEmptyString("Priority Level (High/Medium/Low): ", "Priority level");
            switch (value.ToLowerInvariant())
            {
                case "high": return "High";
                case "medium": return "Medium";
                case "low": return "Low";
                default:
                    Console.WriteLine("  Priority must be High, Medium or Low. Please try again.");
                    break;
            }
        }
    }

    private static void PrintBookingConfirmation(Shipment shipment, PackageDimensions dimensions,
        decimal insuranceCharge, decimal customsCharge, double distance, string state,
        string priorityLevel, int expectedHours, string destinationCountry)
    {
        // Late binding: the base reference calls the overridden method of the actual object.
        decimal deliveryCharge = shipment.CalculateDeliveryCharge();

        // For International shipments, the customs charge is billed separately below.
        decimal billDeliveryCharge = deliveryCharge;
        if (shipment is InternationalShipment international)
        {
            billDeliveryCharge = deliveryCharge - international.CustomsCharge;
        }

        Console.WriteLine();
        Console.WriteLine("========================================");
        Console.WriteLine("          SHIPMENT BOOKING DETAILS");
        Console.WriteLine("========================================");
        Console.WriteLine($"Shipment ID       : {shipment.ShipmentId}");
        Console.WriteLine($"Shipment Type     : {shipment.GetType().Name.Replace("Shipment", string.Empty)}");
        Console.WriteLine($"Sender Name       : {shipment.SenderName}");
        Console.WriteLine($"Receiver Name     : {shipment.ReceiverName}");
        Console.WriteLine($"Source            : {shipment.Source}");
        Console.WriteLine($"Destination       : {shipment.Destination}");
        Console.WriteLine($"Package Weight    : {shipment.Weight:0.##} kg");
        Console.WriteLine($"Delivery Status   : {shipment.DeliveryStatus}");
        Console.WriteLine($"Booking Date      : {shipment.BookingDate:dd-MM-yyyy HH:mm:ss}");
        Console.WriteLine($"Dimensions (cm)   : {dimensions.Length:0.##} x {dimensions.Width:0.##} x {dimensions.Height:0.##}");
        Console.WriteLine($"Volume            : {dimensions.CalculateVolume():0.##} cm3");
        Console.WriteLine($"Volumetric Weight : {dimensions.CalculateVolumetricWeight():0.##} kg");

        switch (shipment)
        {
            case ExpressShipment express:
                Console.WriteLine($"Distance          : {distance:0.##} km");
                Console.WriteLine($"State             : {state}");
                Console.WriteLine($"Priority Level    : {priorityLevel}");
                Console.WriteLine($"Expected Delivery : {expectedHours} hours");
                Console.WriteLine($"  (Express is also a DomesticShipment: base.Distance = {express.Distance:0.##} km, base.State = {express.State})");
                break;
            case DomesticShipment domestic:
                Console.WriteLine($"Distance          : {domestic.Distance:0.##} km");
                Console.WriteLine($"State             : {domestic.State}");
                break;
            case InternationalShipment intl:
                Console.WriteLine($"Destination Country : {destinationCountry}");
                Console.WriteLine($"International Shipping Charge : Rs. {intl.InternationalShippingCharge:N2} ({intl.Weight:0.##} kg x Rs. {Shipment.InternationalRatePerKg:0})");
                Console.WriteLine($"Customs Charge                : Rs. {intl.CustomsCharge:N2}");
                break;
        }

        Console.WriteLine();
        Console.WriteLine("========================================");
        Console.WriteLine("             SHIPMENT INVOICE");
        Console.WriteLine("========================================");
        switch (shipment)
        {
            case ExpressShipment express:
                Console.WriteLine($"Base Delivery Charge  : Rs. {(decimal)express.Weight * Shipment.DomesticRatePerKg:N2}  ({express.Weight:0.##} kg x Rs. {Shipment.DomesticRatePerKg:0})");
                Console.WriteLine($"Express Charge        : Rs. {Shipment.ExpressSurcharge:N2}");
                Console.WriteLine($"Insurance Charge      : Rs. {insuranceCharge:N2}");
                Console.WriteLine($"Delivery Charge       : Rs. {deliveryCharge:N2}");
                break;
            case DomesticShipment domestic:
                Console.WriteLine($"Base Delivery Charge  : Rs. {(decimal)domestic.Weight * Shipment.DomesticRatePerKg:N2}  ({domestic.Weight:0.##} kg x Rs. {Shipment.DomesticRatePerKg:0})");
                Console.WriteLine($"Insurance Charge      : Rs. {insuranceCharge:N2}");
                Console.WriteLine($"Delivery Charge       : Rs. {deliveryCharge:N2}");
                break;
            case InternationalShipment intl:
                Console.WriteLine($"International Shipping: Rs. {intl.InternationalShippingCharge:N2}  ({intl.Weight:0.##} kg x Rs. {Shipment.InternationalRatePerKg:0})");
                Console.WriteLine($"Customs Charge        : Rs. {intl.CustomsCharge:N2}");
                Console.WriteLine($"Insurance Charge (5%) : Rs. {insuranceCharge:N2}");
                Console.WriteLine($"Delivery Charge (Intl shipping + customs) : Rs. {deliveryCharge:N2}");
                break;
        }

        // Named tuple returned from CalculateShipmentBill and deconstructed here.
        var (subtotal, gstAmount, finalAmount) = _deliveryService.CalculateShipmentBill(
            billDeliveryCharge, insuranceCharge, customsCharge);

        Console.WriteLine("----------------------------------------");
        Console.WriteLine($"Subtotal              : Rs. {subtotal:N2}");
        Console.WriteLine($"GST (18%)             : Rs. {gstAmount:N2}");
        Console.WriteLine("----------------------------------------");
        Console.WriteLine($"Final Amount          : Rs. {finalAmount:N2}");
        Console.WriteLine("----------------------------------------");
        Console.WriteLine();
        Console.WriteLine($"Shipment Booked Successfully! Shipment ID: {shipment.ShipmentId}");
    }

    // ======================================================================
    // 5. Display All Shipments (through Shipment base references)
    // ======================================================================

    private static void DisplayAllShipments()
    {
        Console.WriteLine("\n--- All Shipments ---");
        IReadOnlyList<Shipment> shipments = _shipmentService.GetAllShipments();
        if (shipments.Count == 0)
        {
            Console.WriteLine("No shipments have been booked yet.");
            return;
        }

        Console.WriteLine($"Total Shipments: {shipments.Count}  |  Customers Registered: {_shipmentService.GetAllCustomers().Count}");
        int index = 1;
        foreach (Shipment shipment in shipments) // base reference -> virtual methods dispatch at runtime
        {
            Console.WriteLine();
            Console.WriteLine($"--- Shipment #{index++} ---");
            shipment.DisplayShipmentDetails();
            Console.WriteLine("----------------------------------------");
        }
    }

    // ======================================================================
    // 6. Track Shipment
    // ======================================================================

    private static void TrackShipmentOption()
    {
        Console.WriteLine("\n--- Track Shipment ---");
        try
        {
            string id = InputHelper.ReadNonEmptyString("Enter Shipment ID to track: ", "Shipment ID");
            TrackingDetails tracking = _deliveryService.TrackShipment(id);
            Console.WriteLine();
            Console.WriteLine("Tracking Information");
            Console.WriteLine($"Tracking ID     : {tracking.TrackingId}");
            Console.WriteLine($"Current Location: {tracking.CurrentLocation}");
            Console.WriteLine($"Delivery Status : {tracking.DeliveryStatus}");
            Console.WriteLine($"Updated Date    : {tracking.UpdatedDate:dd-MM-yyyy HH:mm:ss}");
        }
        catch (ShipmentNotFoundException ex)
        {
            ShowCustomException(ex);
        }
        finally
        {
            Console.WriteLine("Track shipment operation completed.");
        }
    }

    // ======================================================================
    // 7. Calculate Delivery Charges
    // ======================================================================

    private static void CalculateDeliveryChargesOption()
    {
        Console.WriteLine("\n--- Calculate Delivery Charges ---");
        try
        {
            string id = InputHelper.ReadNonEmptyString("Enter Shipment ID: ", "Shipment ID");
            Shipment shipment = _shipmentService.FindShipment(id);

            // Late binding: CalculateDeliveryCharge() is virtual and overridden in derived types.
            decimal deliveryCharge = shipment.CalculateDeliveryCharge();
            double distance = shipment is DomesticShipment domestic ? domestic.Distance : 0;

            Console.WriteLine();
            Console.WriteLine($"Shipment Found : {shipment.ShipmentId} ({shipment.GetType().Name})");
            Console.WriteLine($"Weight         : {shipment.Weight:0.##} kg");
            switch (shipment)
            {
                case ExpressShipment express:
                    Console.WriteLine($"  Domestic charge : {express.Weight:0.##} kg x Rs. {Shipment.DomesticRatePerKg:0} = Rs. {(decimal)express.Weight * Shipment.DomesticRatePerKg:N2}");
                    Console.WriteLine($"  Express charge  : Rs. {Shipment.ExpressSurcharge:N2}");
                    break;
                case DomesticShipment domesticShipment:
                    Console.WriteLine($"  Rate            : {Shipment.DomesticRatePerKg:0}/kg, Distance {domesticShipment.Distance:0.##} km, State {domesticShipment.State}");
                    break;
                case InternationalShipment international:
                    Console.WriteLine($"  International   : {international.Weight:0.##} kg x Rs. {Shipment.InternationalRatePerKg:0} = Rs. {international.InternationalShippingCharge:N2}");
                    Console.WriteLine($"  Customs charge  : Rs. {international.CustomsCharge:N2}");
                    Console.WriteLine($"  Destination     : {international.DestinationCountry}");
                    break;
            }
            Console.WriteLine($"Delivery Charge (runtime polymorphism via Shipment base reference): Rs. {deliveryCharge:N2}");

            // Early binding: the compiler chooses the overload from the argument list.
            Console.WriteLine();
            Console.WriteLine("Overload estimates (early binding via ShipmentService.CalculateCharge):");
            Console.WriteLine($"  CalculateCharge(weight)                            = Rs. {_shipmentService.CalculateCharge(shipment.Weight):N2}");
            Console.WriteLine($"  CalculateCharge(weight, distance)                  = Rs. {_shipmentService.CalculateCharge(shipment.Weight, distance):N2}");
            decimal insurance = shipment is IInsurable insurable ? insurable.CalculateInsurance() : Shipment.FlatInsuranceCharge;
            Console.WriteLine($"  CalculateCharge(weight, distance, insuranceCharge) = Rs. {_shipmentService.CalculateCharge(shipment.Weight, distance, insurance):N2}");
        }
        catch (ShipmentNotFoundException ex)
        {
            ShowCustomException(ex);
        }
        catch (InvalidWeightException ex)
        {
            ShowCustomException(ex);
        }
        catch (ArgumentOutOfRangeException ex)
        {
            Console.WriteLine($"Argument out of range: {ex.Message}");
        }
        finally
        {
            Console.WriteLine("Calculate delivery charges operation completed.");
        }
    }

    // ======================================================================
    // 8. Calculate Package Dimensions (struct + IMeasurable + value-type copy)
    // ======================================================================

    private static void CalculatePackageDimensionsOption()
    {
        Console.WriteLine("\n--- Calculate Package Dimensions ---");
        try
        {
            PackageDimensions original = InputHelper.ReadDimensions();

            Console.WriteLine();
            Console.WriteLine("Original PackageDimensions (struct)");
            original.DisplayDimensions();
            Console.WriteLine($"Volume            : {original.CalculateVolume():0.##} cm3");
            Console.WriteLine($"Volumetric Weight : {original.CalculateVolumetricWeight():0.##} kg");

            // Struct assignment copies the value: 'copy' and 'original' are independent.
            PackageDimensions copy = original;
            copy.Length += 10;
            copy.Width += 5;
            copy.Height += 2;

            Console.WriteLine();
            Console.WriteLine("Copied PackageDimensions (after modifying the copy: +10, +5, +2)");
            copy.DisplayDimensions();
            Console.WriteLine($"Volume            : {copy.CalculateVolume():0.##} cm3");
            Console.WriteLine($"Volumetric Weight : {copy.CalculateVolumetricWeight():0.##} kg");

            Console.WriteLine();
            Console.WriteLine("Original PackageDimensions (still unchanged)");
            original.DisplayDimensions();
            Console.WriteLine($"Volume            : {original.CalculateVolume():0.##} cm3");
            Console.WriteLine($"Volumetric Weight : {original.CalculateVolumetricWeight():0.##} kg");
            Console.WriteLine($"Value-type behavior verified (original != copy): {original.CalculateVolume() != copy.CalculateVolume()}");

            // Struct accessed through the IMeasurable interface reference.
            IMeasurable measurable = original;
            Console.WriteLine($"Via IMeasurable interface -> Volume: {measurable.CalculateVolume():0.##} cm3, Volumetric Weight: {measurable.CalculateVolumetricWeight():0.##} kg");
        }
        finally
        {
            Console.WriteLine("Calculate package dimensions operation completed.");
        }
    }

    // ======================================================================
    // 9. Update Delivery Status
    // ======================================================================

    private static void UpdateDeliveryStatusOption()
    {
        Console.WriteLine("\n--- Update Delivery Status ---");
        try
        {
            string id = InputHelper.ReadNonEmptyString("Enter Shipment ID: ", "Shipment ID");
            Console.WriteLine("Available statuses:");
            for (int i = 0; i < DeliveryService.ValidStatuses.Length; i++)
            {
                Console.WriteLine($"  {i + 1}. {DeliveryService.ValidStatuses[i]}");
            }
            int statusChoice = InputHelper.ReadInt("Select new status (1-5): ", 1, DeliveryService.ValidStatuses.Length);
            string newStatus = DeliveryService.ValidStatuses[statusChoice - 1];

            Shipment updated = _deliveryService.UpdateDeliveryStatus(id, newStatus);
            Console.WriteLine($"Shipment {updated.ShipmentId} status is now '{updated.DeliveryStatus}'.");
        }
        catch (ShipmentNotFoundException ex)
        {
            ShowCustomException(ex);
        }
        catch (InvalidOperationException ex)
        {
            Console.WriteLine($"Operation not allowed: {ex.Message}");
        }
        catch (ArgumentException ex)
        {
            Console.WriteLine($"Invalid argument: {ex.Message}");
        }
        finally
        {
            Console.WriteLine("Update delivery status operation completed.");
        }
    }

    // ======================================================================
    // 10. Cancel Shipment
    // ======================================================================

    private static void CancelShipmentOption()
    {
        Console.WriteLine("\n--- Cancel Shipment ---");
        try
        {
            string id = InputHelper.ReadNonEmptyString("Enter Shipment ID to cancel: ", "Shipment ID");
            Shipment cancelled = _deliveryService.CancelShipment(id);
            Console.WriteLine($"Shipment {cancelled.ShipmentId} has been cancelled. Current status: {cancelled.DeliveryStatus}");
        }
        catch (ShipmentNotFoundException ex)
        {
            ShowCustomException(ex);
        }
        catch (InvalidOperationException ex)
        {
            Console.WriteLine($"Cancellation not allowed: {ex.Message}");
        }
        finally
        {
            Console.WriteLine("Cancel shipment operation completed.");
        }
    }

    // ======================================================================
    // 11. Display Shipment Statistics (named tuple + deconstruction)
    // ======================================================================

    private static void DisplayStatisticsOption()
    {
        Console.WriteLine("\n--- Shipment Statistics ---");
        var stats = _deliveryService.GetShipmentStatistics();

        Console.WriteLine("Accessed through named tuple elements:");
        Console.WriteLine($"  Total Shipments     : {stats.TotalShipments}");
        Console.WriteLine($"  Delivered Shipments : {stats.DeliveredShipments}");
        Console.WriteLine($"  Pending Shipments   : {stats.PendingShipments}");
        Console.WriteLine($"  Cancelled Shipments : {stats.CancelledShipments}");

        // Tuple deconstruction into separate variables.
        var (total, delivered, pending, cancelled) = _deliveryService.GetShipmentStatistics();
        Console.WriteLine("Accessed through tuple deconstruction:");
        Console.WriteLine($"  Total={total}, Delivered={delivered}, Pending={pending}, Cancelled={cancelled}");
        Console.WriteLine($"  Registered Customers: {_shipmentService.GetAllCustomers().Count}");
        Console.WriteLine($"  Bookings Today      : {_shipmentService.BookingsToday} / {Shipment.DailyBookingLimit} (remaining: {_shipmentService.RemainingBookingsToday})");
    }

    // ======================================================================
    // Records demo (startup + menu option 14)
    // ======================================================================

    private static void DemoRecords()
    {
        Console.WriteLine("================ RECORDS DEMO (value-based equality, with expression) ================");
        Customer customer1 = new Customer("CUST1001", "Ravi Kumar", "ravi.kumar@example.com", "9876543210", "Vijayawada");
        Customer customer2 = new Customer("CUST1001", "Ravi Kumar", "ravi.kumar@example.com", "9876543210", "Vijayawada");

        Console.WriteLine($"Customer 1: {customer1.CustomerName}, {customer1.Address}");
        Console.WriteLine($"Customer 2: {customer2.CustomerName}, {customer2.Address}");
        Console.WriteLine();

        Console.WriteLine($"Record Equality (customer1 == customer2) : {customer1 == customer2}");
        Console.WriteLine($"customer1.Equals(customer2)              : {customer1.Equals(customer2)}");

        // 'with' expression creates a modified COPY; the original record is unchanged.
        Customer updatedCustomer = customer1 with { Address = "Hyderabad" };

        Console.WriteLine();
        Console.WriteLine($"Original Address : {customer1.Address}");
        Console.WriteLine($"Updated Address  : {updatedCustomer.Address}");
        Console.WriteLine($"customer1 == updatedCustomer            : {customer1 == updatedCustomer}");
        Console.WriteLine($"customer1.Address == \"Vijayawada\" (original unchanged) : {customer1.Address == "Vijayawada"}");
        Console.WriteLine();
        Console.WriteLine("Record ToString():");
        Console.WriteLine($"  customer1       : {customer1}");
        Console.WriteLine($"  customer2       : {customer2}");
        Console.WriteLine($"  updatedCustomer : {updatedCustomer}");
        Console.WriteLine("=======================================================================================");
    }

    private static void RunRecordsTuplesDynamicDemo()
    {
        Console.WriteLine();
        DemoRecords();

        Console.WriteLine("\n--- Tuples: CalculateShipmentBill(1000, 200, 300) ---");
        var bill = _deliveryService.CalculateShipmentBill(1000m, 200m, 300m);
        Console.WriteLine($"  Named elements -> Subtotal: Rs. {bill.Subtotal:N2}, GST Amount: Rs. {bill.GstAmount:N2}, Final Amount: Rs. {bill.FinalAmount:N2}");

        var (subtotal, gstAmount, finalAmount) = _deliveryService.CalculateShipmentBill(1000m, 200m, 300m);
        Console.WriteLine($"  Deconstructed  -> Subtotal: Rs. {subtotal:N2}, GST Amount: Rs. {gstAmount:N2}, Final Amount: Rs. {finalAmount:N2}");
        Console.WriteLine($"  Expected 1500 / 270 / 1770 -> {(subtotal == 1500m && gstAmount == 270m && finalAmount == 1770m ? "Matched" : "Mismatch")}");

        Console.WriteLine("\n--- Tuples: GetShipmentStatistics() ---");
        var stats = _deliveryService.GetShipmentStatistics();
        Console.WriteLine($"  Named elements -> Total={stats.TotalShipments}, Delivered={stats.DeliveredShipments}, Pending={stats.PendingShipments}, Cancelled={stats.CancelledShipments}");
        var (total, delivered, pending, cancelled) = _deliveryService.GetShipmentStatistics();
        Console.WriteLine($"  Deconstructed  -> Total={total}, Delivered={delivered}, Pending={pending}, Cancelled={cancelled}");

        Console.WriteLine();
        _deliveryService.DemoDynamicTracking();
    }

    // ======================================================================
    // Menu option 13: Exception handling demos (built-in + custom + filters + rethrow)
    // ======================================================================

    private static void RunExceptionDemos()
    {
        Console.WriteLine("\n================ EXCEPTION HANDLING DEMOS ================");

        // 1. FormatException
        Console.WriteLine("\n[1] FormatException - entering text instead of package weight");
        try
        {
            double weight = double.Parse("ten", CultureInfo.InvariantCulture);
            Console.WriteLine($"  Parsed weight: {weight}");
        }
        catch (FormatException ex)
        {
            Console.WriteLine($"  Caught FormatException: {ex.Message}");
        }
        finally
        {
            Console.WriteLine("  Weight parsing operation completed (finally).");
        }

        // 2. OverflowException caught with an exception filter (when)
        Console.WriteLine("\n[2] OverflowException - number beyond the Int32 range (exception filter)");
        try
        {
            int value = int.Parse("999999999999999999999", CultureInfo.InvariantCulture);
            Console.WriteLine($"  Parsed value: {value}");
        }
        catch (OverflowException ex) when (ex.Message.Contains("too large", StringComparison.OrdinalIgnoreCase))
        {
            Console.WriteLine($"  Filter matched (ex.Message contains 'too large') -> {ex.GetType().Name}: {ex.Message}");
        }
        catch (OverflowException ex)
        {
            Console.WriteLine($"  Caught OverflowException: {ex.Message}");
        }

        // 3. DivideByZeroException with an exception filter
        Console.WriteLine("\n[3] DivideByZeroException - dividing an integer delivery charge by zero");
        int deliveryCharge = 1000;
        int shipmentCount = 0;
        try
        {
            int chargePerShipment = deliveryCharge / shipmentCount;
            Console.WriteLine($"  Charge per shipment: {chargePerShipment}");
        }
        catch (DivideByZeroException ex) when (shipmentCount == 0)
        {
            Console.WriteLine($"  Filter matched (shipmentCount == 0) -> {ex.GetType().Name}: {ex.Message}");
        }

        // 4. NullReferenceException
        Console.WriteLine("\n[4] NullReferenceException - accessing an uninitialized shipment reference");
        Shipment? uninitializedShipment = null;
        try
        {
            Console.WriteLine($"  Destination: {uninitializedShipment!.Destination}");
        }
        catch (NullReferenceException ex)
        {
            Console.WriteLine($"  Caught NullReferenceException: {ex.Message}");
        }

        // 5. IndexOutOfRangeException
        Console.WriteLine("\n[5] IndexOutOfRangeException - accessing an invalid shipment array index");
        Shipment[] recentShipments = new Shipment[2];
        recentShipments[0] = new DomesticShipment("SH-ARR1", "Ravi Kumar", "Sai Kumar", "Vijayawada", "Hyderabad", 5, DateTime.Now, 275, "Andhra Pradesh");
        recentShipments[1] = new DomesticShipment("SH-ARR2", "Sai Kumar", "Ravi Kumar", "Hyderabad", "Bengaluru", 8, DateTime.Now, 570, "Karnataka");
        try
        {
            Console.WriteLine($"  recentShipments[5]: {recentShipments[5].ShipmentId}");
        }
        catch (IndexOutOfRangeException ex)
        {
            Console.WriteLine($"  Caught IndexOutOfRangeException: {ex.Message} (array length is {recentShipments.Length})");
        }

        // 6. FileNotFoundException
        Console.WriteLine("\n[6] FileNotFoundException - reading a shipment report that does not exist");
        // The directory exists (current directory) but the report file does not,
        // so File.ReadAllLines throws FileNotFoundException.
        string reportPath = "shipment_report_2026.csv";
        try
        {
            string[] lines = File.ReadAllLines(reportPath);
            Console.WriteLine($"  Report lines read: {lines.Length}");
        }
        catch (FileNotFoundException ex)
        {
            Console.WriteLine($"  Caught FileNotFoundException: {ex.Message}");
        }
        finally
        {
            Console.WriteLine("  Shipment report read operation completed (finally).");
        }

        // 7. ArgumentException and ArgumentOutOfRangeException (derived) separated with a filter
        Console.WriteLine("\n[7] ArgumentException / ArgumentOutOfRangeException - invalid arguments to a method");
        try
        {
            CreateShipmentWithInvalidArguments(-5);
        }
        catch (ArgumentException ex) when (ex is not ArgumentOutOfRangeException)
        {
            Console.WriteLine($"  Filtered catch (ArgumentException, not out-of-range) -> {ex.GetType().Name}: {ex.Message}");
        }
        try
        {
            int hours = CalculateExpectedDeliveryHours(-3);
            Console.WriteLine($"  Expected delivery hours: {hours}");
        }
        catch (ArgumentException ex) when (ex is ArgumentOutOfRangeException)
        {
            Console.WriteLine($"  Filtered catch (when ArgumentOutOfRangeException) -> {ex.GetType().Name}: {ex.Message}");
        }

        // 8. Multiple catch blocks in one try/catch/finally
        Console.WriteLine("\n[8] Multiple catch blocks - parsing text and dividing 900 by the result");
        string[] samples = { "abc", "99999999999999999999", "0", "6" };
        foreach (string sample in samples)
        {
            try
            {
                int divisor = int.Parse(sample, CultureInfo.InvariantCulture);
                int result = 900 / divisor;
                Console.WriteLine($"  '{sample}' -> 900 / {divisor} = {result}");
            }
            catch (FormatException ex)
            {
                Console.WriteLine($"  '{sample}' -> FormatException caught: {ex.Message}");
            }
            catch (OverflowException ex)
            {
                Console.WriteLine($"  '{sample}' -> OverflowException caught: {ex.Message}");
            }
            catch (DivideByZeroException ex)
            {
                Console.WriteLine($"  '{sample}' -> DivideByZeroException caught: {ex.Message}");
            }
            finally
            {
                Console.WriteLine($"  Processing of '{sample}' completed (finally).");
            }
        }

        // 9. throw and throw; (rethrow preserves the original stack trace)
        Console.WriteLine("\n[9] Rethrowing with 'throw;' - inner method catches FormatException and rethrows it");
        try
        {
            ParseWeightAndRethrow("not-a-number");
        }
        catch (FormatException ex)
        {
            Console.WriteLine($"  Outer catch received rethrown {ex.GetType().Name}: {ex.Message}");
        }
        finally
        {
            Console.WriteLine("  Rethrow demonstration completed (finally).");
        }

        // 10. Custom exceptions
        Console.WriteLine("\n[10] Custom exceptions");
        TryCustom(() => _shipmentService.ValidateWeight(0));
        TryCustom(() => _shipmentService.ValidateWeight(-10));
        TryCustom(() => _shipmentService.ValidateWeight(55));
        TryCustom(() => _shipmentService.ValidateWeight(10)); // valid - no exception
        TryCustom(() => _shipmentService.FindShipment("SH9999"));
        TryCustom(() => _shipmentService.ValidateDestination("Vijayawada", "vijayawada"));
        TryCustom(() => _shipmentService.ValidateDestination("Vijayawada", "   "));
        TryCustom(() => _shipmentService.CalculateCharge(0));

        Console.WriteLine("\n  Daily booking limit demonstration (separate ShipmentService instance):");
        ShipmentService limitDemoService = new ShipmentService();
        try
        {
            for (int i = 1; i <= Shipment.DailyBookingLimit + 1; i++)
            {
                limitDemoService.BookDomesticShipment("Ravi Kumar", "Sai Kumar", "Vijayawada", "Hyderabad", 2, 275, "Andhra Pradesh");
            }
        }
        catch (DeliveryLimitExceededException ex)
        {
            ShowCustomException(ex);
            Console.WriteLine($"  Shipments accepted before the limit was reached: {limitDemoService.GetAllShipments().Count} (limit = {Shipment.DailyBookingLimit})");
        }
        Console.WriteLine("  (The live application service was not affected by this simulation.)");

        Console.WriteLine("\n================ END OF EXCEPTION DEMOS ================");
    }

    private static void TryCustom(Action action)
    {
        try
        {
            action();
            Console.WriteLine("  No exception thrown (input was valid).");
        }
        catch (InvalidWeightException ex)
        {
            Console.WriteLine($"  Caught {ex.GetType().Name} (filter: message mentions weight={ex.Message.Contains("weight", StringComparison.OrdinalIgnoreCase)}): {ex.Message}");
        }
        catch (ShipmentNotFoundException ex)
        {
            Console.WriteLine($"  Caught {ex.GetType().Name}: {ex.Message}");
        }
        catch (InvalidDestinationException ex)
        {
            Console.WriteLine($"  Caught {ex.GetType().Name}: {ex.Message}");
        }
        catch (DeliveryLimitExceededException ex)
        {
            Console.WriteLine($"  Caught {ex.GetType().Name}: {ex.Message}");
        }
        catch (ArgumentException ex)
        {
            Console.WriteLine($"  Caught {ex.GetType().Name}: {ex.Message}");
        }
    }

    private static void CreateShipmentWithInvalidArguments(double weight)
    {
        if (weight <= 0)
        {
            throw new ArgumentException($"Weight must be greater than zero. Received: {weight}", nameof(weight));
        }
    }

    private static int CalculateExpectedDeliveryHours(int hours)
    {
        if (hours <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(hours), hours, "Expected delivery hours must be greater than zero.");
        }
        return hours;
    }

    /// <summary>Catches and rethrows with 'throw;' so the original stack trace is preserved.</summary>
    private static void ParseWeightAndRethrow(string text)
    {
        try
        {
            double weight = double.Parse(text, CultureInfo.InvariantCulture);
            Console.WriteLine($"  Parsed weight: {weight}");
        }
        catch (FormatException)
        {
            Console.WriteLine("  [inner] FormatException caught - rethrowing with 'throw;'.");
            throw;
        }
    }

    // ======================================================================
    // Menu option 13 (part 2): interfaces, loose coupling, early/late binding
    // ======================================================================

    private static void DemoInterfacesAndBinding()
    {
        Console.WriteLine("\n--- Early binding: overloaded CalculateCharge() selected at compile time ---");
        Console.WriteLine($"  CalculateCharge(10)             = Rs. {_shipmentService.CalculateCharge(10):N2}");
        Console.WriteLine($"  CalculateCharge(10, 275)        = Rs. {_shipmentService.CalculateCharge(10, 275):N2}");
        Console.WriteLine($"  CalculateCharge(10, 275, 100m)  = Rs. {_shipmentService.CalculateCharge(10, 275, 100m):N2}");

        Console.WriteLine("\n--- Late binding: CalculateDeliveryCharge() through Shipment base references ---");
        Shipment domestic = new DomesticShipment("DEMO-SH1", "Ravi Kumar", "Sai Kumar", "Vijayawada", "Hyderabad", 10, DateTime.Now, 275, "Andhra Pradesh");
        Shipment express = new ExpressShipment("DEMO-SH2", "Ravi Kumar", "Sai Kumar", "Vijayawada", "Hyderabad", 10, DateTime.Now, 275, "Telangana", "High", 24);
        Shipment international = new InternationalShipment("DEMO-SH3", "Ravi Kumar", "Sai Kumar", "Vijayawada", "Chicago", 10, DateTime.Now, "United States", 500);
        Shipment[] demoFleet = { domestic, express, international };

        foreach (Shipment shipment in demoFleet)
        {
            Console.WriteLine($"  {shipment.ShipmentId} ({shipment.GetType().Name}) -> Rs. {shipment.CalculateDeliveryCharge():N2}");
        }

        Console.WriteLine("\n--- Interface references and loose coupling ---");
        ITrackable trackableExpress = (ExpressShipment)express;
        ITrackable trackableInternational = (InternationalShipment)international;
        IInsurable insurable = (InternationalShipment)international;
        IDeliverable deliverableExpress = (ExpressShipment)express;
        IDeliverable deliverableInternational = (InternationalShipment)international;

        // Passing interface references as method parameters (the methods only know the interface).
        DisplayTrackingViaInterface(trackableExpress);
        DisplayTrackingViaInterface(trackableInternational);
        DisplayInsuranceViaInterface(insurable);
        DeliverViaInterface(deliverableExpress);
        DeliverViaInterface(deliverableInternational);

        Console.WriteLine("  Final demo statuses: " + string.Join(", ", demoFleet.Select(s => $"{s.ShipmentId}={s.DeliveryStatus}")));
    }

    private static void DisplayTrackingViaInterface(ITrackable trackable)
    {
        Console.WriteLine($"  [ITrackable parameter] Current location: {trackable.GetCurrentLocation()}");
        TrackingDetails details = trackable.TrackShipment();
        Console.WriteLine($"  [ITrackable parameter] {details}");
    }

    private static void DisplayInsuranceViaInterface(IInsurable insurable)
    {
        Console.WriteLine($"  [IInsurable parameter] Insurance amount: Rs. {insurable.CalculateInsurance():N2}");
        insurable.DisplayInsuranceDetails();
    }

    private static void DeliverViaInterface(IDeliverable deliverable)
    {
        deliverable.DeliverShipment();
        deliverable.UpdateDeliveryStatus(); // parameterless interface method, idempotent
    }

    // ======================================================================
    // Shared helper
    // ======================================================================

    private static void ShowCustomException(Exception ex)
    {
        Console.WriteLine($"  Exception : {ex.GetType().Name}");
        Console.WriteLine($"  Message   : {ex.Message}");
    }
}
