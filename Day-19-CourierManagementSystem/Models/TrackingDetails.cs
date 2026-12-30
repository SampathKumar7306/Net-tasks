namespace CourierManagement.Models;

/// <summary>
/// Positional record used to store tracking information for a shipment.
/// </summary>
public record TrackingDetails(
    string TrackingId,
    string CurrentLocation,
    string DeliveryStatus,
    DateTime UpdatedDate);
