namespace HttpResponseHandler.Exceptions;

/// <summary>307 Temporary Redirect - temporary new location; the HTTP method is preserved.</summary>
public class TemporaryRedirectException : RedirectionException
{
    public const int Code = 307;
    public const string Name = "Temporary Redirect";
    public const string DefaultMessage = "The requested resource is temporarily available at a new location. The request method is preserved.";

    public TemporaryRedirectException(string requestUrl, string redirectUrl, string? message = null)
        : base(Code, Name, requestUrl, redirectUrl, message ?? DefaultMessage)
    {
    }
}
