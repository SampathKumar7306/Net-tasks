namespace HttpResponseHandler.Exceptions;

/// <summary>
/// Base exception for 3xx redirection responses that the application cannot
/// follow automatically. Adds the <see cref="RedirectUrl"/> where the resource
/// is now located. 304 Not Modified does not derive from or throw this type.
/// </summary>
public class RedirectionException : HttpResponseException
{
    /// <summary>The new location of the requested resource.</summary>
    public string RedirectUrl { get; }

    public RedirectionException(
        int statusCode,
        string statusName,
        string requestUrl,
        string redirectUrl,
        string message)
        : base(statusCode, statusName, requestUrl, message)
    {
        RedirectUrl = redirectUrl;
    }

    public RedirectionException(
        int statusCode,
        string statusName,
        string requestUrl,
        string redirectUrl,
        string message,
        Exception innerException)
        : base(statusCode, statusName, requestUrl, message, innerException)
    {
        RedirectUrl = redirectUrl;
    }
}
