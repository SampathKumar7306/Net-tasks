namespace HttpResponseHandler.Exceptions;

/// <summary>
/// Base exception for 4xx client-side error responses. Concrete client errors
/// pass their own status code and status name to this constructor.
/// </summary>
public class ClientErrorException : HttpResponseException
{
    public ClientErrorException(int statusCode, string statusName, string requestUrl, string message)
        : base(statusCode, statusName, requestUrl, message)
    {
    }

    public ClientErrorException(
        int statusCode,
        string statusName,
        string requestUrl,
        string message,
        Exception innerException)
        : base(statusCode, statusName, requestUrl, message, innerException)
    {
    }
}
