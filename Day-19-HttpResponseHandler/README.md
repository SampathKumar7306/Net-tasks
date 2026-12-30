# Day 19 (Task 2) – HTTP Response & Custom Exception Handling System

A menu-driven C# console application (`net10.0`) that simulates HTTP requests and
responses and maps HTTP status codes to a positional **record** (`ApiResponse`) or
to a hierarchy of **custom exceptions** derived from `Exception`.

No ASP.NET Core, external APIs, databases or real credentials are used — every
request and response is simulated.

## Project Structure

```text
Day-19-HttpResponseHandler/
├── HttpResponseHandler.csproj
├── Program.cs                          # Menu-driven console UI
├── Models/
│   ├── ApiResponse.cs                  # Positional record + ToString()
│   └── RequestHistoryEntry.cs          # History record + static sequence counter
├── Services/
│   └── HttpResponseService.cs          # HandleResponse, ProcessRequest and helpers
├── Exceptions/
│   ├── HttpResponseException.cs        # Base custom exception (StatusCode, StatusName, RequestUrl, Timestamp)
│   ├── RedirectionException.cs         # + RedirectUrl
│   ├── ClientErrorException.cs
│   ├── ServerErrorException.cs
│   ├── MovedPermanentlyException.cs    # 301
│   ├── FoundRedirectException.cs       # 302
│   ├── SeeOtherException.cs            # 303
│   ├── TemporaryRedirectException.cs   # 307
│   ├── PermanentRedirectException.cs   # 308
│   ├── BadRequestException.cs          # 400
│   ├── UnauthorizedException.cs        # 401
│   ├── ForbiddenException.cs           # 403
│   ├── NotFoundException.cs            # 404
│   ├── MethodNotAllowedException.cs    # 405
│   ├── RequestTimeoutException.cs      # 408
│   ├── ConflictException.cs            # 409
│   ├── UnprocessableContentException.cs# 422
│   ├── TooManyRequestsException.cs     # 429
│   ├── InternalServerErrorException.cs # 500
│   ├── NotImplementedException.cs      # 501 (custom; not System.NotImplementedException)
│   ├── BadGatewayException.cs          # 502
│   ├── ServiceUnavailableException.cs  # 503
│   └── GatewayTimeoutException.cs      # 504
├── sample-input.txt                    # Scripted run through every supported status code
└── README.md
```

## Namespaces

- `HttpResponseHandler` – `Program`
- `HttpResponseHandler.Models` – `ApiResponse`, `RequestHistoryEntry`
- `HttpResponseHandler.Services` – `HttpResponseService`
- `HttpResponseHandler.Exceptions` – all custom exception classes

## Exception Hierarchy

```text
Exception
└── HttpResponseException                 (StatusCode, StatusName, RequestUrl, Timestamp)
    ├── RedirectionException              (+ RedirectUrl)
    │   ├── MovedPermanentlyException     301
    │   ├── FoundRedirectException        302
    │   ├── SeeOtherException             303
    │   ├── TemporaryRedirectException    307  (preserves HTTP method)
    │   └── PermanentRedirectException    308  (preserves HTTP method)
    ├── ClientErrorException
    │   ├── BadRequestException           400
    │   ├── UnauthorizedException         401
    │   ├── ForbiddenException            403
    │   ├── NotFoundException             404
    │   ├── MethodNotAllowedException     405
    │   ├── RequestTimeoutException       408
    │   ├── ConflictException             409
    │   ├── UnprocessableContentException 422
    │   └── TooManyRequestsException      429
    └── ServerErrorException
        ├── InternalServerErrorException  500
        ├── NotImplementedException       501
        ├── BadGatewayException           502
        ├── ServiceUnavailableException   503
        └── GatewayTimeoutException       504
```

Each concrete class is in its own file, uses `base(...)` to call its parent constructor,
and initialises its own status code and status name. `HttpResponseException` passes the
message to the base `Exception` constructor and stamps the `Timestamp`.

## HTTP Status Codes Handled

| Category | Codes | Result |
|----------|-------|--------|
| 2xx Success | 200 OK, 201 Created, 202 Accepted, 204 No Content | Returns `ApiResponse` (204 has `null` data) |
| 3xx Redirection | 301, 302, 303, 307, 308 | Throws the matching `RedirectionException` subtype |
| 3xx Cached | 304 Not Modified | Returns `ApiResponse` with the cached data; **no exception is thrown** |
| 4xx Client Error | 400, 401, 403, 404, 405, 408, 409, 422, 429 | Throws the matching `ClientErrorException` subtype |
| 5xx Server Error | 500, 501, 502, 503, 504 | Throws the matching `ServerErrorException` subtype |
| Anything else | e.g. 418 | `HandleResponse` throws `ArgumentOutOfRangeException` |

## `HttpResponseService` Methods

| Method | Purpose |
|--------|---------|
| `ProcessRequest(requestUrl, statusCode, httpMethod)` | Full request pipeline inside `try / catch / finally`: validates, runs scenario checks, calls `HandleResponse`, handles exceptions, records history/statistics |
| `HandleResponse(statusCode)` | `switch` over the status code → returns `ApiResponse` for 2xx/304, throws custom exception for 3xx (except 304), 4xx, 5xx, or `ArgumentOutOfRangeException` for unsupported codes |
| `ValidateRequest(requestUrl)` | Throws `BadRequestException` (400) when the URL is empty or does not start with `/` |
| `AuthenticateUser(authToken)` | Throws `UnauthorizedException` (401) when the token is missing/invalid |
| `AuthorizeUser(userRole, requiredRole)` | Throws `UnauthorizedException` (401) for a missing role and `ForbiddenException` (403) for insufficient permission |
| `FindResource(resourceId, name)` | Throws `NotFoundException` (404) when the resource does not exist |
| `RedirectRequest(requestUrl, statusCode)` | Throws the matching redirection exception with original + redirect URL |
| `DisplayResponse(requestUrl, response)` | Prints the response details using `ApiResponse.ToString()` |
| `DisplayRequestHistory()` | Prints the request history table |
| `GetResponseStatistics()` | Returns a **named tuple** `(TotalRequests, SuccessfulResponses, RedirectionResponses, ClientSideErrors, ServerSideErrors)` |

## Exception Handling Concepts Used

- **try / catch / finally** in `ProcessRequest`; the `finally` block prints
  `Request execution completed.`, the execution timestamp and the total number of
  processed requests after every request.
- **Multiple catch blocks** in this order:
  1. Specific custom exceptions with exception filters (`when`)
  2. `RedirectionException`
  3. `ClientErrorException`
  4. `ServerErrorException`
  5. `HttpResponseException`
  6. `Exception`
- **Exception filters (`when`)**:
  - `catch (UnauthorizedException ex) when (ex.StatusCode == 401)`
  - `catch (TooManyRequestsException ex) when (ex.StatusCode == 429)`
  - `catch (ServiceUnavailableException ex) when (ex.StatusCode == 503)`
  - `catch (GatewayTimeoutException ex) when (ex.StatusCode == 504)`
- **`throw`** – every exception is created and thrown with `throw new ...Exception(...)`.
- **Rethrowing with `throw;`** – an inner `catch (UnauthorizedException)` logs and rethrows
  the same exception with `throw;` (stack trace preserved); the outer 401 filter then handles it.
- **304 Not Modified** – reuses `_cachedResponse.Data` from the last 200 response and is
  returned as an `ApiResponse`, not thrown as a redirection exception.
- **307 / 308 method preservation** – the menu runs these scenarios with `POST`; the output
  shows `Request Method : POST` and a note that the method is preserved after the redirect.
- **Static variable** – `RequestHistoryEntry._sequenceCounter` assigns unique history
  sequence numbers; `HttpResponseService._globalRequestCount` counts requests across all
  service instances. `HttpResponseService` keeps the statistics counters as instance fields.
- **Positional record** – `ApiResponse(StatusCode, StatusName, Message, object? Data, Timestamp)`
  with an overridden `ToString()` used by `DisplayResponse`.

## Menu

```text
========================================
      HTTP RESPONSE HANDLING SYSTEM
========================================

1. Simulate Successful Response
2. Simulate Redirection Response
3. Simulate Client-Side Error
4. Simulate Server-Side Error
5. Enter Custom HTTP Status Code
6. Display Request History
7. Display Response Statistics
8. Exit
```

Choosing menu 1–4 lists the supported status codes of that category and asks for a code.
Menu 5 accepts any integer code (an unsupported code is handled gracefully and the app
keeps running). Exceptions never terminate the application.

## How to Run

```bash
cd Day-19-HttpResponseHandler
dotnet run
```

Scripted run with the sample input (all 24 supported codes + unsupported 418, history,
statistics, exit):

```powershell
Get-Content .\sample-input.txt | dotnet run
```

The sample run produces 25 requests: **4 successful, 6 redirection, 9 client-side errors,
5 server-side errors** and 1 unexpected (unsupported 418) entry in history.

## Scenarios Simulated

| Scenario | Status | Where it is simulated |
|----------|--------|-----------------------|
| Login without an authentication token | 401 | `AuthenticateUser(null)` → `UnauthorizedException` |
| Access an admin resource as a normal user | 403 | `AuthorizeUser("User", "Admin")` → `ForbiddenException` |
| Search for a resource using an invalid ID | 404 | `FindResource(999)` → `NotFoundException` |
| Invalid request URL | 400 | `ValidateRequest(...)` → `BadRequestException` |
| Register with an already existing email | 409 | `HandleResponse(409)` → `ConflictException` |
| Invalid registration form | 422 | `HandleResponse(422)` → `UnprocessableContentException` |
| Request limit exceeded | 429 | `HandleResponse(429)` → `TooManyRequestsException` |
| Database operation unexpectedly fails | 500 | `HandleResponse(500)` → `InternalServerErrorException` |
| Functionality not implemented | 501 | `HandleResponse(501)` → custom `NotImplementedException` |
| Upstream returns invalid response | 502 | `HandleResponse(502)` → `BadGatewayException` |
| Server under maintenance | 503 | `HandleResponse(503)` → `ServiceUnavailableException` |
| Upstream response timeout | 504 | `HandleResponse(504)` → `GatewayTimeoutException` |
| Cached resource unchanged | 304 | `HandleResponse(304)` → cached `ApiResponse` |
| Permanent / temporary redirects | 301/302/303/307/308 | `HandleResponse` → `RedirectRequest` → redirection exceptions |
| Profile / resource / job created or accepted | 200/201/202/204 | `HandleResponse` → `ApiResponse` records |

## Mandatory Concepts Checklist

- [x] Namespaces (`Models`, `Services`, `Exceptions`, root)
- [x] Classes and objects
- [x] Constructors (`base` keyword used throughout the exception hierarchy)
- [x] Multilevel inheritance (`Exception` → `HttpResponseException` → `ClientErrorException` → `NotFoundException`)
- [x] Hierarchical inheritance (many concrete exceptions share `RedirectionException`, `ClientErrorException`, `ServerErrorException`)
- [x] Custom exception classes (23 separate files)
- [x] HTTP status codes (all listed 2xx, 3xx, 4xx, 5xx codes)
- [x] Successful responses (200, 201, 202, 204 with `null` data)
- [x] Redirection responses (301, 302, 303, 307, 308) and cached 304
- [x] Client-side errors (400, 401, 403, 404, 405, 408, 409, 422, 429)
- [x] Server-side errors (500, 501, 502, 503, 504)
- [x] try-catch-finally
- [x] Multiple catch blocks in the required order
- [x] `throw` keyword
- [x] Exception rethrowing with `throw;`
- [x] Exception filters with `when` (401, 429, 503, 504)
- [x] Records (`ApiResponse`, `RequestHistoryEntry`)
- [x] Named tuples (`GetResponseStatistics()`)
- [x] Static variables (`RequestHistoryEntry._sequenceCounter`, `HttpResponseService._globalRequestCount`)
- [x] Switch statements (`HandleResponse`, scenario routing)
