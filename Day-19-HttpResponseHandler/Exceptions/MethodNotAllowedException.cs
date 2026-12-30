namespace HttpResponseHandler.Exceptions;

/// <summary>405 Method Not Allowed - the HTTP method is not supported by the resource.</summary>
public class MethodNotAllowedException : ClientErrorException
{
    public const int Code = 405;
    public const string Name = "Method Not Allowed";
    public const string DefaultMessage = "The HTTP method used is not supported by this resource.";

    public MethodNotAllowedException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
