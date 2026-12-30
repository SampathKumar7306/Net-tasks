namespace CourierManagement.Exceptions;

/// <summary>Thrown when package weight is zero, negative or greater than 50 kg.</summary>
public class InvalidWeightException : Exception
{
    public const string DefaultMessage = "Package weight must be greater than 0 and not exceed 50 kg.";

    public InvalidWeightException() : base(DefaultMessage) { }

    public InvalidWeightException(string message) : base(message) { }
}
