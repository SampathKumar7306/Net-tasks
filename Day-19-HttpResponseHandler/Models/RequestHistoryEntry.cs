namespace HttpResponseHandler.Models;

/// <summary>
/// One processed request stored in the request history.
/// The sequence number comes from a static counter so that every entry
/// created anywhere in the application gets a unique number.
/// </summary>
public record RequestHistoryEntry(
    int Sequence,
    DateTime Timestamp,
    string RequestUrl,
    string HttpMethod,
    int StatusCode,
    string StatusName,
    string Category,
    string Message,
    string? ExceptionType)
{
    // Static variable shared by every RequestHistoryEntry instance.
    private static int _sequenceCounter;

    /// <summary>Returns the next unique history sequence number (1, 2, 3, ...).</summary>
    public static int NextSequence() => ++_sequenceCounter;
}
