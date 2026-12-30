namespace CourierManagement.Models;

/// <summary>
/// Base class of the shipment hierarchy. Holds the details shared by every
/// shipment type and exposes virtual members that derived classes override
/// (late binding / runtime polymorphism).
/// </summary>
public class Shipment
{
    // Rate constants used across the hierarchy (all money values are decimal).
    public const decimal DomesticRatePerKg = 50m;
    public const decimal ExpressSurcharge = 200m;
    public const decimal InternationalRatePerKg = 500m;
    public const decimal FlatInsuranceCharge = 100m;
    public const int DailyBookingLimit = 20;

    public string ShipmentId { get; set; }
    public string SenderName { get; set; }
    public string ReceiverName { get; set; }
    public string Source { get; set; }
    public string Destination { get; set; }
    public double Weight { get; set; }
    public DateTime BookingDate { get; set; }
    public string DeliveryStatus { get; set; }

    public Shipment(string shipmentId, string senderName, string receiverName,
        string source, string destination, double weight, DateTime bookingDate,
        string deliveryStatus = "Booked")
    {
        ShipmentId = shipmentId;
        SenderName = senderName;
        ReceiverName = receiverName;
        Source = source;
        Destination = destination;
        Weight = weight;
        BookingDate = bookingDate;
        DeliveryStatus = deliveryStatus;
    }

    /// <summary>Displays the common shipment details. Derived classes call base and add their own.</summary>
    public virtual void DisplayShipmentDetails()
    {
        Console.WriteLine($"Shipment ID       : {ShipmentId}");
        Console.WriteLine($"Shipment Type     : {GetType().Name.Replace("Shipment", string.Empty)}");
        Console.WriteLine($"Sender Name       : {SenderName}");
        Console.WriteLine($"Receiver Name     : {ReceiverName}");
        Console.WriteLine($"Source            : {Source}");
        Console.WriteLine($"Destination       : {Destination}");
        Console.WriteLine($"Package Weight    : {Weight:0.##} kg");
        Console.WriteLine($"Booking Date      : {BookingDate:dd-MM-yyyy HH:mm}");
        Console.WriteLine($"Delivery Status   : {DeliveryStatus}");
        Console.WriteLine($"Delivery Charge   : Rs. {CalculateDeliveryCharge():N2}");
    }

    /// <summary>
    /// Virtual method: the base implementation charges the domestic rate.
    /// Derived classes override it so the correct charge is picked at runtime.
    /// </summary>
    public virtual decimal CalculateDeliveryCharge()
    {
        return (decimal)Weight * DomesticRatePerKg;
    }

    /// <summary>Updates the delivery status of the shipment.</summary>
    public void UpdateDeliveryStatus(string status)
    {
        DeliveryStatus = status;
    }

    /// <summary>Maps the current delivery status to a human-readable location.</summary>
    protected string ResolveCurrentLocation()
    {
        return DeliveryStatus switch
        {
            "Booked" => Source,
            "In Transit" => "Regional Hub",
            "Out for Delivery" => Destination,
            "Delivered" => Destination,
            "Cancelled" => Source,
            _ => Source
        };
    }
}
