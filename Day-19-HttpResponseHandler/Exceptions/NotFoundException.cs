namespace HttpResponseHandler.Exceptions;

/// <summary>404 Not Found - the requested resource does not exist.</summary>
public class NotFoundException : ClientErrorException
{
    public const int Code = 404;
    public const string Name = "Not Found";
    public const string DefaultMessage = "The requested resource does not exist.";

    public NotFoundException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
