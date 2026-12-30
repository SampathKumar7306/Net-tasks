namespace HttpResponseHandler.Exceptions;

/// <summary>
/// Base exception for 5xx server-side error responses. Concrete server errors
/// pass their own status code and status name to this constructor.
/// </summary>
public class ServerErrorException : HttpResponseException
{
    public ServerErrorException(int statusCode, string statusName, string requestUrl, string message)
        : base(statusCode, statusName, requestUrl, message)
    {
    }

    public ServerErrorException(
        int statusCode,
        string statusName,
        string requestUrl,
        string message,
        Exception innerException)
        : base(statusCode, statusName, requestUrl, message, innerException)
    {
    }
}
