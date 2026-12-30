namespace HttpResponseHandler.Exceptions;

/// <summary>502 Bad Gateway - the upstream server returned an invalid response.</summary>
public class BadGatewayException : ServerErrorException
{
    public const int Code = 502;
    public const string Name = "Bad Gateway";
    public const string DefaultMessage = "The upstream server returned an invalid response.";

    public BadGatewayException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
