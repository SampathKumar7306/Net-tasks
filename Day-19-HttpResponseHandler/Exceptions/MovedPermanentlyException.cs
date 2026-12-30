namespace HttpResponseHandler.Exceptions;

/// <summary>301 Moved Permanently - the resource has a new permanent location.</summary>
public class MovedPermanentlyException : RedirectionException
{
    public const int Code = 301;
    public const string Name = "Moved Permanently";
    public const string DefaultMessage = "The requested resource has moved permanently.";

    public MovedPermanentlyException(string requestUrl, string redirectUrl, string? message = null)
        : base(Code, Name, requestUrl, redirectUrl, message ?? DefaultMessage)
    {
    }
}
