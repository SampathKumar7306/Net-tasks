namespace CourierManagement.Models;
using CourierManagement.Interfaces;

/// <summary>
/// Hierarchical inheritance: InternationalShipment IS-A Shipment (sibling of DomesticShipment).
/// Multiple interface implementation: ITrackable, IInsurable and IDeliverable.
/// </summary>
public class InternationalShipment : Shipment, ITrackable, IInsurable, IDeliverable
{
    public const decimal InsuranceRate = 0.05m; // 5% of (international shipping + customs)

    public string DestinationCountry { get; set; }
    public decimal CustomsCharge { get; set; }
    public decimal InternationalShippingCharge { get; set; }

    private TrackingDetails? _trackingDetails;

    public InternationalShipment(string shipmentId, string senderName, string receiverName,
        string source, string destination, double weight, DateTime bookingDate,
        string destinationCountry, decimal customsCharge, string deliveryStatus = "Booked")
        : base(shipmentId, senderName, receiverName, source, destination, weight, bookingDate, deliveryStatus)
    {
        DestinationCountry = destinationCountry;
        CustomsCharge = customsCharge;
        // International shipping component = Weight x Rs. 500 per kg.
        InternationalShippingCharge = (decimal)Weight * InternationalRatePerKg;
    }

    /// <summary>International charge = (Weight x Rs. 500) + Customs Charge.</summary>
    public override decimal CalculateDeliveryCharge()
    {
        return InternationalShippingCharge + CustomsCharge;
    }

    public override void DisplayShipmentDetails()
    {
        base.DisplayShipmentDetails();
        Console.WriteLine($"Destination Country : {DestinationCountry}");
        Console.WriteLine($"Intl. Shipping Chg  : Rs. {InternationalShippingCharge:N2} ({Weight:0.##} kg x Rs. {InternationalRatePerKg:0})");
        Console.WriteLine($"Customs Charge      : Rs. {CustomsCharge:N2}");
        Console.WriteLine($"Insurance (5%)      : Rs. {CalculateInsurance():N2}");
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

    // ---------------- IInsurable ----------------
    public decimal CalculateInsurance()
    {
        return Math.Round((InternationalShippingCharge + CustomsCharge) * InsuranceRate, 2, MidpointRounding.AwayFromZero);
    }

    public void DisplayInsuranceDetails()
    {
        Console.WriteLine($"Insurance Details for {ShipmentId} ({DestinationCountry})");
        Console.WriteLine($"  Insured Value        : Rs. {InternationalShippingCharge + CustomsCharge:N2}");
        Console.WriteLine($"  Insurance Rate       : {InsuranceRate * 100:0}%");
        Console.WriteLine($"  Calculated Insurance : Rs. {CalculateInsurance():N2}");
    }

    // ---------------- IDeliverable ----------------
    public void DeliverShipment()
    {
        UpdateDeliveryStatus("Delivered");
        Console.WriteLine($"[Delivery] International shipment {ShipmentId} delivered to {ReceiverName} in {DestinationCountry}.");
    }

    public void UpdateDeliveryStatus()
    {
        UpdateDeliveryStatus("Delivered");
    }
}
