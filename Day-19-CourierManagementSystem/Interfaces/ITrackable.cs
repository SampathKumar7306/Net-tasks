namespace CourierManagement.Interfaces;
using CourierManagement.Models;

/// <summary>Contract for shipments that can report their tracking information.</summary>
public interface ITrackable
{
    TrackingDetails TrackShipment();
    string GetCurrentLocation();
}
