namespace HttpResponseHandler.Exceptions;

/// <summary>
/// Base custom exception for simulated HTTP error responses.
/// Stores the HTTP status code, status name, original request URL and the
/// timestamp at which the response was created. The error message is passed
/// to the base <see cref="Exception"/> constructor.
/// </summary>
public class HttpResponseException : Exception
{
    /// <summary>HTTP status code, for example 404.</summary>
    public int StatusCode { get; }

    /// <summary>HTTP status name, for example "Not Found".</summary>
    public string StatusName { get; }

    /// <summary>The URL of the original request.</summary>
    public string RequestUrl { get; }

    /// <summary>The moment this response exception was created.</summary>
    public DateTime Timestamp { get; }

    public HttpResponseException(int statusCode, string statusName, string requestUrl, string message)
        : base(message)
    {
        StatusCode = statusCode;
        StatusName = statusName;
        RequestUrl = requestUrl;
        Timestamp = DateTime.Now;
    }

    public HttpResponseException(
        int statusCode,
        string statusName,
        string requestUrl,
        string message,
        Exception innerException)
        : base(message, innerException)
    {
        StatusCode = statusCode;
        StatusName = statusName;
        RequestUrl = requestUrl;
        Timestamp = DateTime.Now;
    }
}
