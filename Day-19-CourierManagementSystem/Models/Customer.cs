namespace CourierManagement.Models;

/// <summary>
/// Positional record: value-based equality, compiler-generated ToString and
/// non-destructive mutation through the 'with' expression.
/// </summary>
public record Customer(
    string CustomerId,
    string CustomerName,
    string Email,
    string PhoneNumber,
    string Address);
