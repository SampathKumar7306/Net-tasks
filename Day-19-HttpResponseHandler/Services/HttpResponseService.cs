using HttpResponseHandler.Exceptions;
using HttpResponseHandler.Models;

namespace HttpResponseHandler.Services;

/// <summary>
/// Simulates HTTP request processing for the console application.
///
/// HandleResponse(int) maps a status code to an <see cref="ApiResponse"/> record
/// (2xx and 304 Not Modified) or throws the matching custom exception
/// (301/302/303/307/308 and every 4xx / 5xx code).
///
/// ProcessRequest() wraps the whole request in try / catch / finally, uses ordered
/// catch blocks, exception filters (when), rethrowing with <c>throw;</c> and
/// records statistics and request history.
/// </summary>
public class HttpResponseService
{
    private const string CategorySuccess = "Success";
    private const string CategoryRedirection = "Redirection";
    private const string CategoryCachedRedirection = "Redirection (Cached)";
    private const string CategoryClientError = "Client-Side Error";
    private const string CategoryServerError = "Server-Side Error";
    private const string CategoryUnexpected = "Unexpected Error";

    private readonly List<RequestHistoryEntry> _history = new();

    /// <summary>Cached response that a later 304 Not Modified response can reuse.</summary>
    private ApiResponse _cachedResponse;

    private string _currentRequestUrl = "/api/profile";
    private string _currentRequestMethod = "GET";

    // Response statistics counters.
    private int _totalRequests;
    private int _successfulResponses;
    private int _redirectionResponses;
    private int _clientErrors;
    private int _serverErrors;

    // Static variable: shared by every HttpResponseService instance in the process.
    private static int _globalRequestCount;

    // Counts how many times an exception was rethrown with `throw;`.
    private int _rethrowCount;

    public HttpResponseService()
    {
        // Seed the cache so that 304 Not Modified can always reuse a previous response.
        _cachedResponse = new ApiResponse(
            200,
            "OK",
            "Cached profile response from an earlier successful request.",
            new { Resource = "Profile", User = "Demo User", Version = "v1" },
            DateTime.Now);
    }

    /// <summary>Total requests processed by every service instance in this process (static).</summary>
    public static int GlobalRequestCount => _globalRequestCount;

    /// <summary>Number of exceptions rethrown with <c>throw;</c>.</summary>
    public int RethrowCount => _rethrowCount;

    /// <summary>Read-only view of processed requests.</summary>
    public IReadOnlyList<RequestHistoryEntry> History => _history;

    /// <summary>The URL of the request currently being processed.</summary>
    public string CurrentRequestUrl => _currentRequestUrl;

    /// <summary>The HTTP method of the request currently being processed.</summary>
    public string CurrentRequestMethod => _currentRequestMethod;

    /* ======================================================================
       REQUEST PROCESSING
       ====================================================================== */

    /// <summary>
    /// Processes one simulated request end to end: validates the request, runs
    /// scenario checks, calls <see cref="HandleResponse"/>, handles every outcome
    /// with ordered catch blocks and finally prints the completion summary.
    /// Returns the <see cref="ApiResponse"/> for successful / cached requests,
    /// or <c>null</c> when an exception was handled.
    /// </summary>
    public ApiResponse? ProcessRequest(string requestUrl, int statusCode, string httpMethod = "GET")
    {
        _currentRequestUrl = string.IsNullOrWhiteSpace(requestUrl) ? (requestUrl ?? string.Empty) : requestUrl.Trim();
        _currentRequestMethod = string.IsNullOrWhiteSpace(httpMethod) ? "GET" : httpMethod.Trim().ToUpperInvariant();

        _totalRequests++;
        _globalRequestCount++;

        ApiResponse? response = null;

        try
        {
            // Request validation: throws BadRequestException (400) for an invalid URL.
            ValidateRequest(_currentRequestUrl);

            try
            {
                // Route selected scenarios through their dedicated service methods
                // so the validation / authentication / authorization / lookup logic is used.
                switch (statusCode)
                {
                    case 401:
                        // Scenario: login without an authentication token -> 401.
                        AuthenticateUser(authToken: null);
                        break;

                    case 403:
                        // Scenario: access an admin resource as a normal user -> 403.
                        AuthorizeUser(userRole: "User", requiredRole: "Admin");
                        break;

                    case 404:
                        // Scenario: search for a resource using an invalid ID -> 404.
                        FindResource(resourceId: 999, resourceName: "User");
                        break;

                    default:
                        response = HandleResponse(statusCode);
                        break;
                }
            }
            catch (UnauthorizedException)
            {
                // Rethrow the SAME exception with `throw;` (stack trace preserved) so the
                // outer handler and its 401 exception filter below can process it.
                _rethrowCount++;
                throw;
            }

            if (response is null)
            {
                throw new InvalidOperationException("The request finished without producing a response.");
            }

            // Success path: 2xx responses and the cached 304 Not Modified response.
            string category = GetCategoryName(response.StatusCode);
            if (response.StatusCode is >= 200 and < 300)
            {
                _successfulResponses++;
            }
            else
            {
                _redirectionResponses++;
            }

            AddHistory(response.StatusCode, response.StatusName, category, response.Message, null);
            DisplayResponse(_currentRequestUrl, response);
        }
        // 1. Specific custom exceptions with exception filters (when).
        catch (UnauthorizedException ex) when (ex.StatusCode == 401)
        {
            _clientErrors++;
            AddHistory(ex.StatusCode, ex.StatusName, CategoryClientError, ex.Message, ex.GetType().Name);
            DisplayClientError(ex, "Exception filter: when (ex.StatusCode == 401)");
        }
        catch (TooManyRequestsException ex) when (ex.StatusCode == 429)
        {
            _clientErrors++;
            AddHistory(ex.StatusCode, ex.StatusName, CategoryClientError, ex.Message, ex.GetType().Name);
            DisplayClientError(ex, "Exception filter: when (ex.StatusCode == 429)");
        }
        catch (ServiceUnavailableException ex) when (ex.StatusCode == 503)
        {
            _serverErrors++;
            AddHistory(ex.StatusCode, ex.StatusName, CategoryServerError, ex.Message, ex.GetType().Name);
            DisplayServerError(ex, "Exception filter: when (ex.StatusCode == 503)");
        }
        catch (GatewayTimeoutException ex) when (ex.StatusCode == 504)
        {
            _serverErrors++;
            AddHistory(ex.StatusCode, ex.StatusName, CategoryServerError, ex.Message, ex.GetType().Name);
            DisplayServerError(ex, "Exception filter: when (ex.StatusCode == 504)");
        }
        // 2. All redirection exceptions (301, 302, 303, 307, 308).
        catch (RedirectionException ex)
        {
            _redirectionResponses++;
            AddHistory(ex.StatusCode, ex.StatusName, CategoryRedirection, ex.Message, ex.GetType().Name);
            DisplayRedirection(ex);
        }
        // 3. Remaining client-side errors (400, 403, 404, 405, 408, 409, 422).
        catch (ClientErrorException ex)
        {
            _clientErrors++;
            AddHistory(ex.StatusCode, ex.StatusName, CategoryClientError, ex.Message, ex.GetType().Name);
            DisplayClientError(ex, null);
        }
        // 4. Remaining server-side errors (500, 501, 502).
        catch (ServerErrorException ex)
        {
            _serverErrors++;
            AddHistory(ex.StatusCode, ex.StatusName, CategoryServerError, ex.Message, ex.GetType().Name);
            DisplayServerError(ex, null);
        }
        // 5. Fallback for any other HTTP response exception.
        catch (HttpResponseException ex)
        {
            if (ex.StatusCode is >= 300 and < 400)
            {
                _redirectionResponses++;
            }
            else if (ex.StatusCode is >= 400 and < 500)
            {
                _clientErrors++;
            }
            else if (ex.StatusCode is >= 500 and < 600)
            {
                _serverErrors++;
            }

            string category = GetCategoryName(ex.StatusCode);
            AddHistory(ex.StatusCode, ex.StatusName, category, ex.Message, ex.GetType().Name);
            DisplayHttpException(ex, category);
        }
        // 6. Any other exception, for example ArgumentOutOfRangeException for an unsupported code.
        catch (Exception ex)
        {
            string statusName = ex is ArgumentOutOfRangeException ? "Unsupported Status Code" : "Unexpected Error";
            AddHistory(statusCode, statusName, CategoryUnexpected, ex.Message, ex.GetType().Name);
            DisplayUnexpectedError(statusCode, ex);
        }
        finally
        {
            DisplayCompletion();
        }

        return response;
    }

    /// <summary>
    /// Maps an HTTP status code to a successful <see cref="ApiResponse"/> (2xx or 304)
    /// or throws the matching custom exception for 3xx redirections (except 304),
    /// 4xx client errors and 5xx server errors. Unsupported codes throw
    /// <see cref="ArgumentOutOfRangeException"/>.
    /// </summary>
    public ApiResponse HandleResponse(int statusCode)
    {
        switch (statusCode)
        {
            /* ---------------- 2xx Successful Responses ---------------- */
            case 200:
            {
                var response = new ApiResponse(
                    200,
                    "OK",
                    "Request processed successfully.",
                    new { Resource = "Profile", User = "Demo User", Version = "v1" },
                    DateTime.Now);

                // Remember this successful response so a later 304 request can reuse it.
                _cachedResponse = response;
                return response;
            }

            case 201:
                return new ApiResponse(
                    201,
                    "Created",
                    "Resource created successfully.",
                    new { Id = 42, Resource = "User", Name = "New User" },
                    DateTime.Now);

            case 202:
                return new ApiResponse(
                    202,
                    "Accepted",
                    "Request accepted for processing.",
                    new { JobId = "JOB-2026-001", Status = "Queued" },
                    DateTime.Now);

            case 204:
                // 204 No Content intentionally carries null data.
                return new ApiResponse(
                    204,
                    "No Content",
                    "Request completed successfully with no response body.",
                    null,
                    DateTime.Now);

            /* ---------------- 3xx Redirection Responses ---------------- */
            case 301:
            case 302:
            case 303:
            case 307:
            case 308:
                // Always throws the matching RedirectionException.
                return RedirectRequest(_currentRequestUrl, statusCode);

            case 304:
                // 304 is NOT an error and must NOT throw a redirection exception:
                // the cached resource is reused and returned as an ApiResponse.
                return CreateNotModifiedResponse();

            /* ---------------- 4xx Client-Side Errors ---------------- */
            case 400:
                throw new BadRequestException(_currentRequestUrl);

            case 401:
                throw new UnauthorizedException(_currentRequestUrl);

            case 403:
                throw new ForbiddenException(_currentRequestUrl);

            case 404:
                throw new NotFoundException(_currentRequestUrl);

            case 405:
                throw new MethodNotAllowedException(_currentRequestUrl);

            case 408:
                throw new RequestTimeoutException(_currentRequestUrl);

            case 409:
                throw new ConflictException(_currentRequestUrl);

            case 422:
                throw new UnprocessableContentException(_currentRequestUrl);

            case 429:
                throw new TooManyRequestsException(_currentRequestUrl);

            /* ---------------- 5xx Server-Side Errors ---------------- */
            case 500:
                throw new InternalServerErrorException(_currentRequestUrl);

            case 501:
                // Fully qualified because System.NotImplementedException also exists.
                throw new HttpResponseHandler.Exceptions.NotImplementedException(_currentRequestUrl);

            case 502:
                throw new BadGatewayException(_currentRequestUrl);

            case 503:
                throw new ServiceUnavailableException(_currentRequestUrl);

            case 504:
                throw new GatewayTimeoutException(_currentRequestUrl);

            default:
                throw new ArgumentOutOfRangeException(
                    nameof(statusCode),
                    statusCode,
                    $"Unsupported HTTP status code {statusCode}. Supported codes: 200-204, 301-304, 307, 308, 400-405, 408, 409, 422, 429 and 500-504.");
        }
    }

    /* ======================================================================
       REQUEST VALIDATION / AUTHENTICATION / AUTHORIZATION / LOOKUP
       ====================================================================== */

    /// <summary>Validates that the request URL is present and starts with '/'.</summary>
    public void ValidateRequest(string? requestUrl)
    {
        if (string.IsNullOrWhiteSpace(requestUrl))
        {
            throw new BadRequestException(
                requestUrl ?? string.Empty,
                "Invalid request data: the request URL is missing.");
        }

        if (!requestUrl.StartsWith('/'))
        {
            throw new BadRequestException(
                requestUrl,
                "Invalid request data: the request URL must start with '/'.");
        }
    }

    /// <summary>
    /// Simulates authentication. A missing or invalid token throws
    /// <see cref="UnauthorizedException"/> (401). The demo token is not a real credential.
    /// </summary>
    public void AuthenticateUser(string? authToken)
    {
        if (string.IsNullOrWhiteSpace(authToken))
        {
            throw new UnauthorizedException(
                _currentRequestUrl,
                "Authentication failed: the authentication token is missing or invalid. Please log in and try again.");
        }

        if (!string.Equals(authToken, "demo-valid-token", StringComparison.Ordinal))
        {
            throw new UnauthorizedException(
                _currentRequestUrl,
                "Authentication failed: the provided authentication token is invalid or expired.");
        }
    }

    /// <summary>
    /// Simulates authorization. A user without the required role throws
    /// <see cref="ForbiddenException"/> (403).
    /// </summary>
    public void AuthorizeUser(string? userRole, string requiredRole = "Admin")
    {
        if (string.IsNullOrWhiteSpace(userRole))
        {
            throw new UnauthorizedException(
                _currentRequestUrl,
                "Authentication required: no user role was supplied with the request.");
        }

        if (!string.Equals(userRole, requiredRole, StringComparison.OrdinalIgnoreCase))
        {
            throw new ForbiddenException(
                _currentRequestUrl,
                $"You do not have permission to access this resource. Required role: {requiredRole}.");
        }
    }

    /// <summary>
    /// Simulates a resource lookup. Only resource ID 1 exists in the fictional data
    /// store; any other ID throws <see cref="NotFoundException"/> (404).
    /// </summary>
    public string FindResource(int resourceId, string resourceName = "Resource")
    {
        if (resourceId != 1)
        {
            throw new NotFoundException(
                _currentRequestUrl,
                $"The requested {resourceName.ToLowerInvariant()} with ID {resourceId} does not exist.");
        }

        return $"{resourceName} #{resourceId}";
    }

    /* ======================================================================
       REDIRECTION HELPERS
       ====================================================================== */

    /// <summary>
    /// Simulates a redirect that the client cannot follow automatically and throws
    /// the matching <see cref="RedirectionException"/> subtype with the original and
    /// the new resource location. 307 and 308 preserve the HTTP method.
    /// </summary>
    public ApiResponse RedirectRequest(string requestUrl, int statusCode)
    {
        string redirectUrl = BuildRedirectUrl(requestUrl, statusCode);

        return statusCode switch
        {
            301 => throw new MovedPermanentlyException(requestUrl, redirectUrl),
            302 => throw new FoundRedirectException(requestUrl, redirectUrl),
            303 => throw new SeeOtherException(requestUrl, redirectUrl),
            307 => throw new TemporaryRedirectException(requestUrl, redirectUrl),
            308 => throw new PermanentRedirectException(requestUrl, redirectUrl),
            _ => throw new ArgumentOutOfRangeException(
                nameof(statusCode),
                statusCode,
                "Unsupported redirection status code. Supported codes: 301, 302, 303, 307, 308.")
        };
    }

    /// <summary>Builds a simulated new location for a redirected resource.</summary>
    private static string BuildRedirectUrl(string requestUrl, int statusCode)
    {
        // /api/v1/profile -> /api/v2/profile
        if (requestUrl.Contains("/v1/", StringComparison.OrdinalIgnoreCase))
        {
            return requestUrl.Replace("/v1/", "/v2/", StringComparison.OrdinalIgnoreCase);
        }

        string trimmed = requestUrl.TrimEnd('/');
        return statusCode is 301 or 308 ? $"{trimmed}/moved" : $"{trimmed}/redirected";
    }

    /// <summary>
    /// Builds the 304 Not Modified response. 304 reuses the previously cached
    /// response data instead of throwing a redirection exception.
    /// </summary>
    private ApiResponse CreateNotModifiedResponse()
    {
        return new ApiResponse(
            304,
            "Not Modified",
            "Resource has not changed since the last request. Reusing the cached response.",
            _cachedResponse.Data,
            DateTime.Now);
    }

    /* ======================================================================
       STATISTICS & HISTORY
       ====================================================================== */

    /// <summary>
    /// Returns all response statistics as a named tuple.
    /// </summary>
    public (int TotalRequests, int SuccessfulResponses, int RedirectionResponses, int ClientSideErrors, int ServerSideErrors)
        GetResponseStatistics()
    {
        return (
            _totalRequests,
            _successfulResponses,
            _redirectionResponses,
            _clientErrors,
            _serverErrors);
    }

    private void AddHistory(int statusCode, string statusName, string category, string message, string? exceptionType)
    {
        _history.Add(new RequestHistoryEntry(
            RequestHistoryEntry.NextSequence(),
            DateTime.Now,
            _currentRequestUrl,
            _currentRequestMethod,
            statusCode,
            statusName,
            category,
            message,
            exceptionType));
    }

    /// <summary>Displays every processed request with its outcome.</summary>
    public void DisplayRequestHistory()
    {
        WriteHeader("REQUEST HISTORY");

        if (_history.Count == 0)
        {
            Console.WriteLine("No requests have been processed yet.");
            Console.WriteLine();
            return;
        }

        Console.WriteLine($"{"#",-4} {"Time",-9} {"Code",-5} {"Status Name",-26} {"Category",-22} Result");
        Console.WriteLine(new string('-', 100));

        foreach (RequestHistoryEntry entry in _history)
        {
            string result = entry.ExceptionType ?? "-";
            Console.WriteLine(
                $"{entry.Sequence,-4} {entry.Timestamp:HH:mm:ss}  {entry.StatusCode,-5} {entry.StatusName,-26} {entry.Category,-22} {result}");
            Console.WriteLine($"     URL     : {entry.RequestUrl}  [{entry.HttpMethod}]");
            Console.WriteLine($"     Message : {entry.Message}");
        }

        Console.WriteLine();
        Console.WriteLine($"Total entries in history: {_history.Count}");
        Console.WriteLine();
    }

    private static string GetCategoryName(int statusCode)
    {
        return statusCode switch
        {
            >= 200 and < 300 => CategorySuccess,
            304 => CategoryCachedRedirection,
            >= 300 and < 400 => CategoryRedirection,
            >= 400 and < 500 => CategoryClientError,
            >= 500 and < 600 => CategoryServerError,
            _ => "Unknown"
        };
    }

    /* ======================================================================
       DISPLAY HELPERS
       ====================================================================== */

    /// <summary>
    /// Displays a successful or cached response. The response details are produced
    /// by <see cref="ApiResponse.ToString"/>.
    /// </summary>
    public void DisplayResponse(string requestUrl, ApiResponse response)
    {
        bool notModified = response.StatusCode == 304;
        WriteHeader(notModified ? "HTTP RESPONSE (304 NOT MODIFIED)" : "HTTP RESPONSE");

        Console.WriteLine($"Request URL    : {requestUrl}");
        Console.WriteLine($"Request Method : {_currentRequestMethod}");
        Console.WriteLine($"Category       : {GetCategoryName(response.StatusCode)}");

        if (notModified)
        {
            Console.WriteLine(
                $"Cache          : Resource not modified - reusing the cached response created at {_cachedResponse.Timestamp:yyyy-MM-dd HH:mm:ss}");
        }

        Console.WriteLine();
        Console.WriteLine(response.ToString());
        Console.WriteLine();
    }

    private void DisplayRedirection(RedirectionException ex)
    {
        WriteHeader("REDIRECTION RESPONSE");

        Console.WriteLine($"Request URL    : {ex.RequestUrl}");
        Console.WriteLine($"Request Method : {_currentRequestMethod}");
        Console.WriteLine($"Status Code    : {ex.StatusCode}");
        Console.WriteLine($"Status Name    : {ex.StatusName}");
        Console.WriteLine($"Redirect URL   : {ex.RedirectUrl}");
        Console.WriteLine($"Exception      : {ex.GetType().Name}");
        Console.WriteLine($"Message        : {ex.Message}");

        if (ex is TemporaryRedirectException or PermanentRedirectException)
        {
            string permanence = ex is PermanentRedirectException ? "permanently" : "temporarily";
            Console.WriteLine(
                $"Method Note    : {ex.StatusCode} redirects {permanence} to the new location and PRESERVES the HTTP method ({_currentRequestMethod} stays {_currentRequestMethod}).");
        }
        else
        {
            Console.WriteLine("Method Note    : The client is redirected to the new resource location.");
        }

        Console.WriteLine($"Timestamp      : {ex.Timestamp:yyyy-MM-dd HH:mm:ss}");
        Console.WriteLine();
    }

    private static void DisplayClientError(ClientErrorException ex, string? handlingNote)
    {
        WriteHeader("CLIENT-SIDE ERROR");

        Console.WriteLine($"Request URL : {ex.RequestUrl}");
        Console.WriteLine($"Status Code : {ex.StatusCode}");
        Console.WriteLine($"Status Name : {ex.StatusName}");
        Console.WriteLine($"Exception   : {ex.GetType().Name}");
        Console.WriteLine($"Message     : {ex.Message}");

        if (!string.IsNullOrEmpty(handlingNote))
        {
            Console.WriteLine($"Handled By  : {handlingNote}");
        }

        Console.WriteLine($"Timestamp   : {ex.Timestamp:yyyy-MM-dd HH:mm:ss}");
        Console.WriteLine();
    }

    private static void DisplayServerError(ServerErrorException ex, string? handlingNote)
    {
        WriteHeader("SERVER-SIDE ERROR");

        Console.WriteLine($"Request URL : {ex.RequestUrl}");
        Console.WriteLine($"Status Code : {ex.StatusCode}");
        Console.WriteLine($"Status Name : {ex.StatusName}");
        Console.WriteLine($"Exception   : {ex.GetType().Name}");
        Console.WriteLine($"Message     : {ex.Message}");

        if (!string.IsNullOrEmpty(handlingNote))
        {
            Console.WriteLine($"Handled By  : {handlingNote}");
        }

        Console.WriteLine($"Timestamp   : {ex.Timestamp:yyyy-MM-dd HH:mm:ss}");
        Console.WriteLine();
    }

    private static void DisplayHttpException(HttpResponseException ex, string category)
    {
        WriteHeader("HTTP RESPONSE EXCEPTION");

        Console.WriteLine($"Request URL : {ex.RequestUrl}");
        Console.WriteLine($"Status Code : {ex.StatusCode}");
        Console.WriteLine($"Status Name : {ex.StatusName}");
        Console.WriteLine($"Category    : {category}");
        Console.WriteLine($"Exception   : {ex.GetType().Name}");
        Console.WriteLine($"Message     : {ex.Message}");
        Console.WriteLine($"Timestamp   : {ex.Timestamp:yyyy-MM-dd HH:mm:ss}");
        Console.WriteLine();
    }

    private static void DisplayUnexpectedError(int requestedStatusCode, Exception ex)
    {
        WriteHeader("UNEXPECTED ERROR");

        Console.WriteLine($"Requested Status Code : {requestedStatusCode}");
        Console.WriteLine($"Exception             : {ex.GetType().Name}");
        Console.WriteLine($"Message               : {ex.Message}");
        Console.WriteLine("Info                  : The status code is not supported. The application will keep running.");
        Console.WriteLine($"Timestamp             : {DateTime.Now:yyyy-MM-dd HH:mm:ss}");
        Console.WriteLine();
    }

    private void DisplayCompletion()
    {
        Console.WriteLine("Request execution completed.");
        Console.WriteLine($"Request execution timestamp : {DateTime.Now:yyyy-MM-dd HH:mm:ss}");
        Console.WriteLine($"Total processed requests    : {_totalRequests}");
        Console.WriteLine();
    }

    private static void WriteHeader(string title)
    {
        const int width = 40;
        int padding = Math.Max(0, (width - title.Length) / 2);

        Console.WriteLine();
        Console.WriteLine(new string('=', width));
        Console.WriteLine(new string(' ', padding) + title);
        Console.WriteLine(new string('=', width));
        Console.WriteLine();
    }
}
