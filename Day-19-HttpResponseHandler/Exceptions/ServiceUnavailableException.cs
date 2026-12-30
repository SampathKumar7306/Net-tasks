namespace HttpResponseHandler.Exceptions;

/// <summary>503 Service Unavailable - the server is under maintenance or temporarily overloaded.</summary>
public class ServiceUnavailableException : ServerErrorException
{
    public const int Code = 503;
    public const string Name = "Service Unavailable";
    public const string DefaultMessage = "Server is temporarily unavailable due to maintenance or temporary overload.";

    public ServiceUnavailableException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
