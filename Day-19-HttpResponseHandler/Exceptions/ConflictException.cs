namespace HttpResponseHandler.Exceptions;

/// <summary>409 Conflict - the resource already exists (for example a duplicate email).</summary>
public class ConflictException : ClientErrorException
{
    public const int Code = 409;
    public const string Name = "Conflict";
    public const string DefaultMessage = "The resource already exists. Duplicate data is not allowed.";

    public ConflictException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
