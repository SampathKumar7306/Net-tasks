namespace HttpResponseHandler.Exceptions;

/// <summary>403 Forbidden - the authenticated user does not have the required permission.</summary>
public class ForbiddenException : ClientErrorException
{
    public const int Code = 403;
    public const string Name = "Forbidden";
    public const string DefaultMessage = "You do not have permission to access this resource.";

    public ForbiddenException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
