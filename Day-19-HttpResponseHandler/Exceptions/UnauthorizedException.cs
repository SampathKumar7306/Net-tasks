namespace HttpResponseHandler.Exceptions;

/// <summary>401 Unauthorized - the authentication token is missing or invalid.</summary>
public class UnauthorizedException : ClientErrorException
{
    public const int Code = 401;
    public const string Name = "Unauthorized";
    public const string DefaultMessage = "Authentication token is missing or invalid.";

    public UnauthorizedException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
