namespace CourierManagement.Exceptions;

/// <summary>Thrown when a shipment ID does not exist or a shipment is unavailable.</summary>
public class ShipmentNotFoundException : Exception
{
    public const string DefaultMessage = "Shipment not found. Please enter a valid shipment ID.";

    public ShipmentNotFoundException() : base(DefaultMessage) { }

    public ShipmentNotFoundException(string message) : base(message) { }
}
