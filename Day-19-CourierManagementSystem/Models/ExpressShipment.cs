namespace CourierManagement.Models;
using CourierManagement.Interfaces;

/// <summary>
/// Multilevel inheritance: ExpressShipment -> DomesticShipment -> Shipment.
/// Hybrid inheritance: class inheritance + ITrackable + IDeliverable interfaces.
/// </summary>
public class ExpressShipment : DomesticShipment, ITrackable, IDeliverable
{
    public string PriorityLevel { get; set; }
    public int ExpectedDeliveryHours { get; set; }

    // TrackingDetails record stored for this shipment (updated on every TrackShipment call).
    private TrackingDetails? _trackingDetails;

    public ExpressShipment(string shipmentId, string senderName, string receiverName,
        string source, string destination, double weight, DateTime bookingDate,
        double distance, string state, string priorityLevel, int expectedDeliveryHours,
        string deliveryStatus = "Booked")
        : base(shipmentId, senderName, receiverName, source, destination, weight,
               bookingDate, distance, state, deliveryStatus)
    {
        PriorityLevel = priorityLevel;
        ExpectedDeliveryHours = expectedDeliveryHours;
    }

    /// <summary>Express charge = domestic charge (base) + Rs. 200 express surcharge.</summary>
    public override decimal CalculateDeliveryCharge()
    {
        return base.CalculateDeliveryCharge() + ExpressSurcharge;
    }

    public override void DisplayShipmentDetails()
    {
        base.DisplayShipmentDetails();
        Console.WriteLine($"Express Charge    : Rs. {ExpressSurcharge:N2}");
        Console.WriteLine($"Priority Level    : {PriorityLevel}");
        Console.WriteLine($"Expected Delivery : {ExpectedDeliveryHours} hours");
    }

    // ---------------- ITrackable ----------------
    public TrackingDetails TrackShipment()
    {
        _trackingDetails = new TrackingDetails(ShipmentId, GetCurrentLocation(), DeliveryStatus, DateTime.Now);
        return _trackingDetails;
    }

    public string GetCurrentLocation()
    {
        return ResolveCurrentLocation();
    }

    // ---------------- IDeliverable ----------------
    public void DeliverShipment()
    {
        UpdateDeliveryStatus("Delivered");
        Console.WriteLine($"[Delivery] Express shipment {ShipmentId} delivered to {ReceiverName} at {Destination}.");
    }

    /// <summary>Parameterless interface method: marks the shipment as Delivered.</summary>
    public void UpdateDeliveryStatus()
    {
        UpdateDeliveryStatus("Delivered");
    }
}
