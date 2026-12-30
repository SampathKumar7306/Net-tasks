namespace HttpResponseHandler.Exceptions;

/// <summary>400 Bad Request - the request data is invalid.</summary>
public class BadRequestException : ClientErrorException
{
    public const int Code = 400;
    public const string Name = "Bad Request";
    public const string DefaultMessage = "Invalid request data. Please check the request and try again.";

    public BadRequestException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
