namespace HttpResponseHandler.Exceptions;

/// <summary>429 Too Many Requests - the client has exceeded the allowed request limit.</summary>
public class TooManyRequestsException : ClientErrorException
{
    public const int Code = 429;
    public const string Name = "Too Many Requests";
    public const string DefaultMessage = "The request limit has been exceeded. Please try again later.";

    public TooManyRequestsException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
