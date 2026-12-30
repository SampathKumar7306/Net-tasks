namespace HttpResponseHandler.Exceptions;

/// <summary>408 Request Timeout - the request was not received within the allowed time.</summary>
public class RequestTimeoutException : ClientErrorException
{
    public const int Code = 408;
    public const string Name = "Request Timeout";
    public const string DefaultMessage = "The request was not received within the allowed time.";

    public RequestTimeoutException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
