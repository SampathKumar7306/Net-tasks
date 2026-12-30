namespace CourierManagement.Models;

/// <summary>
/// Single-level inheritance: DomesticShipment IS-A Shipment.
/// ExpressShipment further derives from this class (multilevel inheritance).
/// </summary>
public class DomesticShipment : Shipment
{
    public double Distance { get; set; }      // in kilometres
    public string State { get; set; }

    public DomesticShipment(string shipmentId, string senderName, string receiverName,
        string source, string destination, double weight, DateTime bookingDate,
        double distance, string state, string deliveryStatus = "Booked")
        : base(shipmentId, senderName, receiverName, source, destination, weight, bookingDate, deliveryStatus)
    {
        Distance = distance;
        State = state;
    }

    /// <summary>Domestic delivery charge = Rs. 50 per kg (virtual/override late binding).</summary>
    public override decimal CalculateDeliveryCharge()
    {
        return (decimal)Weight * DomesticRatePerKg;
    }

    public override void DisplayShipmentDetails()
    {
        base.DisplayShipmentDetails();
        Console.WriteLine($"Distance          : {Distance:0.##} km");
        Console.WriteLine($"State             : {State}");
        Console.WriteLine($"Rate Applied      : Rs. {DomesticRatePerKg:0} per kg (Domestic)");
    }
}
