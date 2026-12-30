namespace HttpResponseHandler.Exceptions;

/// <summary>308 Permanent Redirect - permanent new location; the HTTP method is preserved.</summary>
public class PermanentRedirectException : RedirectionException
{
    public const int Code = 308;
    public const string Name = "Permanent Redirect";
    public const string DefaultMessage = "The requested resource has moved permanently to a new location. The request method is preserved.";

    public PermanentRedirectException(string requestUrl, string redirectUrl, string? message = null)
        : base(Code, Name, requestUrl, redirectUrl, message ?? DefaultMessage)
    {
    }
}
