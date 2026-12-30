namespace CourierManagement.Exceptions;

/// <summary>Thrown when the daily booking limit of 20 shipments is exceeded.</summary>
public class DeliveryLimitExceededException : Exception
{
    public const string DefaultMessage = "Daily shipment booking limit exceeded.";

    public DeliveryLimitExceededException() : base(DefaultMessage) { }

    public DeliveryLimitExceededException(string message) : base(message) { }
}
