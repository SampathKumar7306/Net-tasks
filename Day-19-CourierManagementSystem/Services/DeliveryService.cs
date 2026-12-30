namespace CourierManagement.Services;
using CourierManagement.Exceptions;
using CourierManagement.Interfaces;
using CourierManagement.Models;

/// <summary>
/// Delivery operations: tracking, status updates, cancellation, billing
/// (named tuples), statistics (named tuple + deconstruction) and the dynamic
/// type demonstration.
/// </summary>
public class DeliveryService
{
    public const decimal GstRate = 0.18m; // 18% GST

    public static readonly string[] ValidStatuses =
    {
        "Booked", "In Transit", "Out for Delivery", "Delivered", "Cancelled"
    };

    private readonly ShipmentService _shipmentService;

    public DeliveryService(ShipmentService shipmentService)
    {
        _shipmentService = shipmentService;
    }

    // ------------------------------------------------------------------
    // Tracking
    // ------------------------------------------------------------------

    /// <summary>
    /// Tracks a shipment. Express and International shipments are tracked via
    /// the ITrackable interface; the base details are used for Domestic shipments.
    /// </summary>
    public TrackingDetails TrackShipment(string shipmentId)
    {
        Shipment shipment = _shipmentService.FindShipment(shipmentId);

        if (shipment is ITrackable trackable)
        {
            // Interface reference -> loose coupling; only ITrackable members are visible here.
            return trackable.TrackShipment();
        }

        // DomesticShipment does not implement ITrackable: build its tracking record from base data.
        return new TrackingDetails(shipment.ShipmentId, ResolveLocation(shipment), shipment.DeliveryStatus, DateTime.Now);
    }

    private static string ResolveLocation(Shipment shipment)
    {
        return shipment.DeliveryStatus switch
        {
            "Booked" => shipment.Source,
            "In Transit" => "Regional Hub",
            "Out for Delivery" => shipment.Destination,
            "Delivered" => shipment.Destination,
            "Cancelled" => shipment.Source,
            _ => shipment.Source
        };
    }

    // ------------------------------------------------------------------
    // Status update / cancellation
    // ------------------------------------------------------------------

    public Shipment UpdateDeliveryStatus(string shipmentId, string newStatus)
    {
        Shipment shipment = _shipmentService.FindShipment(shipmentId);

        string? canonical = ValidStatuses.FirstOrDefault(
            s => string.Equals(s, newStatus?.Trim(), StringComparison.OrdinalIgnoreCase));

        if (canonical is null)
        {
            throw new ArgumentException(
                $"'{newStatus}' is not a valid delivery status. Valid statuses: {string.Join(", ", ValidStatuses)}.",
                nameof(newStatus));
        }

        if (shipment.DeliveryStatus == "Cancelled" && canonical != "Cancelled")
        {
            throw new InvalidOperationException("A cancelled shipment cannot change its delivery status.");
        }

        if (canonical == "Delivered" && shipment is IDeliverable deliverable)
        {
            // Delivered through the IDeliverable interface reference.
            deliverable.DeliverShipment();
        }
        else
        {
            shipment.UpdateDeliveryStatus(canonical);
            Console.WriteLine($"Delivery status of {shipment.ShipmentId} updated to '{canonical}'.");
        }

        return shipment;
    }

    public Shipment CancelShipment(string shipmentId)
    {
        Shipment shipment = _shipmentService.FindShipment(shipmentId);

        if (shipment.DeliveryStatus == "Delivered")
        {
            throw new InvalidOperationException($"Shipment {shipment.ShipmentId} is already delivered and cannot be cancelled.");
        }
        if (shipment.DeliveryStatus == "Cancelled")
        {
            throw new InvalidOperationException($"Shipment {shipment.ShipmentId} is already cancelled.");
        }

        shipment.UpdateDeliveryStatus("Cancelled");
        return shipment;
    }

    // ------------------------------------------------------------------
    // Named tuples
    // ------------------------------------------------------------------

    /// <summary>
    /// Calculates the final shipment bill. Returns a named tuple with
    /// Subtotal, GstAmount (18%) and FinalAmount.
    /// </summary>
    public (decimal Subtotal, decimal GstAmount, decimal FinalAmount) CalculateShipmentBill(
        decimal deliveryCharge, decimal insuranceCharge, decimal customsCharge)
    {
        if (deliveryCharge < 0 || insuranceCharge < 0 || customsCharge < 0)
        {
            throw new ArgumentException("Charges cannot be negative.");
        }

        decimal subtotal = deliveryCharge + insuranceCharge + customsCharge;
        decimal gstAmount = Math.Round(subtotal * GstRate, 2, MidpointRounding.AwayFromZero);
        decimal finalAmount = subtotal + gstAmount;
        return (subtotal, gstAmount, finalAmount);
    }

    /// <summary>
    /// Returns shipment counts as a named tuple. Pending = Booked + In Transit + Out for Delivery.
    /// </summary>
    public (int TotalShipments, int DeliveredShipments, int PendingShipments, int CancelledShipments) GetShipmentStatistics()
    {
        IReadOnlyList<Shipment> all = _shipmentService.GetAllShipments();
        int total = all.Count;
        int delivered = all.Count(s => s.DeliveryStatus == "Delivered");
        int cancelled = all.Count(s => s.DeliveryStatus == "Cancelled");
        int pending = total - delivered - cancelled;
        return (total, delivered, pending, cancelled);
    }

    // ------------------------------------------------------------------
    // Dynamic type demonstration
    // ------------------------------------------------------------------

    /// <summary>
    /// Accepts a dynamic parameter: the actual type is resolved at runtime,
    /// so int, string, TrackingDetails and bool can all be passed.
    /// </summary>
    public void DisplayTrackingInformation(dynamic value)
    {
        Console.WriteLine($"  Tracking Value : {value}");
        Console.WriteLine($"  Runtime Type   : {value.GetType().Name}");
    }

    /// <summary>Demonstrates dynamic variable reassignment, var vs dynamic and a runtime binding error.</summary>
    public void DemoDynamicTracking()
    {
        Console.WriteLine("--- Dynamic Type: same dynamic variable, different runtime types ---");
        dynamic trackingValue = 1001;
        Console.WriteLine("dynamic trackingValue = 1001;");
        DisplayTrackingInformation(trackingValue);

        trackingValue = "TRK-SH1001";
        Console.WriteLine("trackingValue = \"TRK-SH1001\";");
        DisplayTrackingInformation(trackingValue);

        trackingValue = new TrackingDetails("SH1001", "Vijayawada", "Booked", DateTime.Now);
        Console.WriteLine("trackingValue = new TrackingDetails(...);");
        DisplayTrackingInformation(trackingValue);

        trackingValue = true;
        Console.WriteLine("trackingValue = true;");
        DisplayTrackingInformation(trackingValue);

        Console.WriteLine();
        Console.WriteLine("--- var vs dynamic ---");
        var compileTimeValue = "I am a string at compile time";
        dynamic runtimeValue = "I am a string at runtime";
        Console.WriteLine($"var     -> compile-time type {compileTimeValue.GetType().Name}, value: {compileTimeValue}");
        Console.WriteLine($"dynamic -> runtime type      {runtimeValue.GetType().Name}, value: {runtimeValue}");
        // var compileTimeValue = 42;  // Compile error: var is statically typed as string.
        runtimeValue = 42;            // Allowed: dynamic is resolved at runtime.
        Console.WriteLine($"dynamic reassigned to int    : {runtimeValue} ({runtimeValue.GetType().Name})");

        Console.WriteLine();
        Console.WriteLine("--- Runtime binding error (handled) ---");
        try
        {
            dynamic number = 123;
            Console.WriteLine(number.NonExistentMember); // Compiles, fails at runtime.
        }
        catch (Microsoft.CSharp.RuntimeBinder.RuntimeBinderException ex)
        {
            Console.WriteLine($"RuntimeBinderException caught: {ex.Message}");
        }
    }
}
