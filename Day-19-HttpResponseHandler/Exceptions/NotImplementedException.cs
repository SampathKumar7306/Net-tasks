namespace HttpResponseHandler.Exceptions;

/// <summary>
/// 501 Not Implemented - the server does not support the requested functionality.
/// This is a custom exception; use <c>HttpResponseHandler.Exceptions.NotImplementedException</c>
/// when <c>System.NotImplementedException</c> is also in scope.
/// </summary>
public class NotImplementedException : ServerErrorException
{
    public const int Code = 501;
    public const string Name = "Not Implemented";
    public const string DefaultMessage = "The requested functionality is not implemented by the server.";

    public NotImplementedException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
