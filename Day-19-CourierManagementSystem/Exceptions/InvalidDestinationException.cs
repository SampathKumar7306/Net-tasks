namespace CourierManagement.Exceptions;

/// <summary>Thrown when the destination is empty or equals the source.</summary>
public class InvalidDestinationException : Exception
{
    public const string DefaultMessage = "Please provide a valid shipment destination.";

    public InvalidDestinationException() : base(DefaultMessage) { }

    public InvalidDestinationException(string message) : base(message) { }
}
