namespace HttpResponseHandler.Exceptions;

/// <summary>302 Found - the resource was found at a different location temporarily.</summary>
public class FoundRedirectException : RedirectionException
{
    public const int Code = 302;
    public const string Name = "Found";
    public const string DefaultMessage = "The requested resource was found at a different location.";

    public FoundRedirectException(string requestUrl, string redirectUrl, string? message = null)
        : base(Code, Name, requestUrl, redirectUrl, message ?? DefaultMessage)
    {
    }
}
