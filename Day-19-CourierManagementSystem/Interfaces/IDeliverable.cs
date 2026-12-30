namespace CourierManagement.Interfaces;

/// <summary>
/// Contract for shipments that can be delivered. The parameterless
/// UpdateDeliveryStatus() deliberately differs from Shipment.UpdateDeliveryStatus(string)
/// so there is no ambiguity: both overloads coexist cleanly.
/// </summary>
public interface IDeliverable
{
    void DeliverShipment();
    void UpdateDeliveryStatus();
}
