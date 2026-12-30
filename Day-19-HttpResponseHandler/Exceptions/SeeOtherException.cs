namespace HttpResponseHandler.Exceptions;

/// <summary>303 See Other - the response can be retrieved from another location with a GET request.</summary>
public class SeeOtherException : RedirectionException
{
    public const int Code = 303;
    public const string Name = "See Other";
    public const string DefaultMessage = "The response can be found at another location using a GET request.";

    public SeeOtherException(string requestUrl, string redirectUrl, string? message = null)
        : base(Code, Name, requestUrl, redirectUrl, message ?? DefaultMessage)
    {
    }
}
