namespace HttpResponseHandler.Exceptions;

/// <summary>500 Internal Server Error - an unexpected server failure occurred.</summary>
public class InternalServerErrorException : ServerErrorException
{
    public const int Code = 500;
    public const string Name = "Internal Server Error";
    public const string DefaultMessage = "An unexpected server failure occurred while processing the request.";

    public InternalServerErrorException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
