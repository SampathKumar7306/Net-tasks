namespace HttpResponseHandler.Exceptions;

/// <summary>504 Gateway Timeout - the upstream server did not respond within the time limit.</summary>
public class GatewayTimeoutException : ServerErrorException
{
    public const int Code = 504;
    public const string Name = "Gateway Timeout";
    public const string DefaultMessage = "The upstream server did not respond within the time limit.";

    public GatewayTimeoutException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
