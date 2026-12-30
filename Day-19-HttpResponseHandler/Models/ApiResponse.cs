using System.Text;

namespace HttpResponseHandler.Models;

/// <summary>
/// Positional record that represents a simulated HTTP response.
/// <see cref="Data"/> is a nullable object because responses such as
/// 204 No Content do not return a body.
/// </summary>
public record ApiResponse(
    int StatusCode,
    string StatusName,
    string Message,
    object? Data,
    DateTime Timestamp)
{
    /// <summary>Formats the response for display with <c>ToString()</c>.</summary>
    public override string ToString()
    {
        var builder = new StringBuilder();
        builder.AppendLine($"Status Code : {StatusCode}");
        builder.AppendLine($"Status Name : {StatusName}");
        builder.AppendLine($"Message     : {Message}");
        builder.AppendLine($"Data        : {Data ?? "null"}");
        builder.Append($"Timestamp   : {Timestamp:yyyy-MM-dd HH:mm:ss}");
        return builder.ToString();
    }
}
