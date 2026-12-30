namespace HttpResponseHandler.Exceptions;

/// <summary>422 Unprocessable Content - valid request format but invalid field values.</summary>
public class UnprocessableContentException : ClientErrorException
{
    public const int Code = 422;
    public const string Name = "Unprocessable Content";
    public const string DefaultMessage = "The request format is valid, but the submitted field values are invalid.";

    public UnprocessableContentException(string requestUrl, string? message = null)
        : base(Code, Name, requestUrl, message ?? DefaultMessage)
    {
    }
}
