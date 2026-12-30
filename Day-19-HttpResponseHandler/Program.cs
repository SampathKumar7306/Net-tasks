using HttpResponseHandler.Services;

namespace HttpResponseHandler;

/// <summary>
/// Menu-driven console application that simulates HTTP responses and custom
/// exception handling for 2xx, 3xx, 4xx and 5xx status codes.
/// </summary>
internal static class Program
{
    private static readonly int[] SuccessCodes = { 200, 201, 202, 204 };
    private static readonly int[] RedirectionCodes = { 301, 302, 303, 304, 307, 308 };
    private static readonly int[] ClientErrorCodes = { 400, 401, 403, 404, 405, 408, 409, 422, 429 };
    private static readonly int[] ServerErrorCodes = { 500, 501, 502, 503, 504 };

    private static readonly Dictionary<int, string> StatusNames = new()
    {
        [200] = "OK",
        [201] = "Created",
        [202] = "Accepted",
        [204] = "No Content",
        [301] = "Moved Permanently",
        [302] = "Found",
        [303] = "See Other",
        [304] = "Not Modified",
        [307] = "Temporary Redirect",
        [308] = "Permanent Redirect",
        [400] = "Bad Request",
        [401] = "Unauthorized",
        [403] = "Forbidden",
        [404] = "Not Found",
        [405] = "Method Not Allowed",
        [408] = "Request Timeout",
        [409] = "Conflict",
        [422] = "Unprocessable Content",
        [429] = "Too Many Requests",
        [500] = "Internal Server Error",
        [501] = "Not Implemented",
        [502] = "Bad Gateway",
        [503] = "Service Unavailable",
        [504] = "Gateway Timeout"
    };

    // Simulated request URL used for each status code scenario.
    private static readonly Dictionary<int, string> ScenarioUrls = new()
    {
        [200] = "/api/profile",
        [201] = "/api/users",
        [202] = "/api/reports/generate",
        [204] = "/api/users/42",
        [301] = "/api/v1/profile",
        [302] = "/api/v1/profile",
        [303] = "/api/v1/profile",
        [304] = "/api/profile",
        [307] = "/api/v1/orders/42",
        [308] = "/api/v1/orders/42",
        [400] = "/api/orders",
        [401] = "/api/login",
        [403] = "/api/admin/dashboard",
        [404] = "/api/users/999",
        [405] = "/api/users/42",
        [408] = "/api/reports/download",
        [409] = "/api/register",
        [422] = "/api/register",
        [429] = "/api/search",
        [500] = "/api/orders",
        [501] = "/api/recommendations",
        [502] = "/api/payments",
        [503] = "/api/reports",
        [504] = "/api/reports/export"
    };

    private static void Main()
    {
        var service = new HttpResponseService();
        bool running = true;

        while (running)
        {
            DisplayMenu();
            Console.Write("Enter your choice: ");
            string? input = Console.ReadLine();

            if (input is null)
            {
                Console.WriteLine();
                Console.WriteLine("Input stream ended. Exiting the application.");
                break;
            }

            switch (input.Trim())
            {
                case "1":
                    HandleCategory(service, "SIMULATE SUCCESSFUL RESPONSE (2xx)", SuccessCodes);
                    break;

                case "2":
                    HandleCategory(service, "SIMULATE REDIRECTION RESPONSE (3xx)", RedirectionCodes);
                    break;

                case "3":
                    HandleCategory(service, "SIMULATE CLIENT-SIDE ERROR (4xx)", ClientErrorCodes);
                    break;

                case "4":
                    HandleCategory(service, "SIMULATE SERVER-SIDE ERROR (5xx)", ServerErrorCodes);
                    break;

                case "5":
                    HandleCustomStatusCode(service);
                    break;

                case "6":
                    service.DisplayRequestHistory();
                    break;

                case "7":
                    DisplayStatistics(service);
                    break;

                case "8":
                    Console.WriteLine();
                    Console.WriteLine("Thank you for using the HTTP Response Handling System. Goodbye!");
                    running = false;
                    break;

                default:
                    Console.WriteLine();
                    Console.WriteLine("Invalid choice. Please enter a number between 1 and 8.");
                    break;
            }
        }
    }

    private static void DisplayMenu()
    {
        Console.WriteLine();
        Console.WriteLine("========================================");
        Console.WriteLine("      HTTP RESPONSE HANDLING SYSTEM");
        Console.WriteLine("========================================");
        Console.WriteLine();
        Console.WriteLine("1. Simulate Successful Response");
        Console.WriteLine("2. Simulate Redirection Response");
        Console.WriteLine("3. Simulate Client-Side Error");
        Console.WriteLine("4. Simulate Server-Side Error");
        Console.WriteLine("5. Enter Custom HTTP Status Code");
        Console.WriteLine("6. Display Request History");
        Console.WriteLine("7. Display Response Statistics");
        Console.WriteLine("8. Exit");
        Console.WriteLine();
    }

    private static void HandleCategory(HttpResponseService service, string title, int[] codes)
    {
        Console.WriteLine();
        Console.WriteLine(title);
        Console.WriteLine(new string('-', title.Length));

        foreach (int code in codes)
        {
            Console.WriteLine($"  {code} - {StatusNames[code]}");
        }

        Console.Write("Enter status code: ");
        string? input = Console.ReadLine();

        if (input is null)
        {
            Console.WriteLine();
            Console.WriteLine("Input stream ended.");
            return;
        }

        if (!int.TryParse(input.Trim(), out int statusCode))
        {
            Console.WriteLine("Invalid status code. Please enter a numeric code from the list above.");
            return;
        }

        if (!codes.Contains(statusCode))
        {
            Console.WriteLine(
                $"Status code {statusCode} does not belong to this category. Please choose one of: {string.Join(", ", codes)}.");
            return;
        }

        ExecuteScenario(service, statusCode);
    }

    private static void HandleCustomStatusCode(HttpResponseService service)
    {
        Console.WriteLine();
        Console.WriteLine("ENTER CUSTOM HTTP STATUS CODE");
        Console.WriteLine("-----------------------------");
        Console.Write("Enter any HTTP status code (for example 200, 304, 418, 503): ");
        string? input = Console.ReadLine();

        if (input is null)
        {
            Console.WriteLine();
            Console.WriteLine("Input stream ended.");
            return;
        }

        if (!int.TryParse(input.Trim(), out int statusCode))
        {
            Console.WriteLine("Invalid input. Please enter a numeric HTTP status code.");
            return;
        }

        ExecuteScenario(service, statusCode);
    }

    /// <summary>
    /// Runs one scenario through <see cref="HttpResponseService.ProcessRequest"/>.
    /// 307 and 308 use the POST method to demonstrate that these redirects
    /// preserve the original HTTP method.
    /// </summary>
    private static void ExecuteScenario(HttpResponseService service, int statusCode)
    {
        string requestUrl = ScenarioUrls.TryGetValue(statusCode, out string? scenarioUrl)
            ? scenarioUrl
            : $"/api/custom/{statusCode}";
        string httpMethod = statusCode is 307 or 308 ? "POST" : "GET";

        service.ProcessRequest(requestUrl, statusCode, httpMethod);
    }

    private static void DisplayStatistics(HttpResponseService service)
    {
        // GetResponseStatistics() returns a named tuple.
        var statistics = service.GetResponseStatistics();

        Console.WriteLine();
        Console.WriteLine("========================================");
        Console.WriteLine("          RESPONSE STATISTICS");
        Console.WriteLine("========================================");
        Console.WriteLine();
        Console.WriteLine($"Total Requests        : {statistics.TotalRequests}");
        Console.WriteLine($"Successful Responses  : {statistics.SuccessfulResponses}");
        Console.WriteLine($"Redirection Responses : {statistics.RedirectionResponses}");
        Console.WriteLine($"Client-Side Errors    : {statistics.ClientSideErrors}");
        Console.WriteLine($"Server-Side Errors    : {statistics.ServerSideErrors}");
        Console.WriteLine();
        Console.WriteLine($"Exceptions rethrown with 'throw;'        : {service.RethrowCount}");
        Console.WriteLine($"Requests processed by all service objects: {HttpResponseService.GlobalRequestCount}");
        Console.WriteLine();
    }
}
