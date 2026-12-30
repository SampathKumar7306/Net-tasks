namespace CourierManagement.Services;
using CourierManagement.Exceptions;
using CourierManagement.Models;

/// <summary>
/// Business logic for customers and shipments: registration, booking,
/// validation, shipment lookup and overloaded charge estimation (early binding).
/// Shipments and customers are kept in List collections (arrays-backed).
/// </summary>
public class ShipmentService
{
    private readonly List<Shipment> _shipments = new();
    private readonly List<Customer> _customers = new();

    private int _nextShipmentNumber = 1001;
    private int _nextCustomerNumber = 1001;

    private int _bookingsToday;
    private DateTime _bookingDate = DateTime.Today;

    public int BookingsToday => _bookingsToday;
    public int RemainingBookingsToday => Math.Max(0, Shipment.DailyBookingLimit - _bookingsToday);

    // ------------------------------------------------------------------
    // Validation (throws the custom exceptions)
    // ------------------------------------------------------------------

    /// <summary>Weight must be greater than 0 and not exceed 50 kg.</summary>
    public void ValidateWeight(double weight)
    {
        if (double.IsNaN(weight) || double.IsInfinity(weight) || weight <= 0 || weight > 50)
        {
            throw new InvalidWeightException("Package weight must be greater than 0 and not exceed 50 kg.");
        }
    }

    /// <summary>Destination cannot be empty and cannot equal the source.</summary>
    public void ValidateDestination(string source, string destination)
    {
        if (string.IsNullOrWhiteSpace(destination) ||
            string.Equals(source?.Trim(), destination.Trim(), StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidDestinationException("Please provide a valid shipment destination.");
        }
    }

    /// <summary>Finds a shipment by ID or throws ShipmentNotFoundException.</summary>
    public Shipment FindShipment(string shipmentId)
    {
        Shipment? shipment = null;
        if (!string.IsNullOrWhiteSpace(shipmentId))
        {
            string key = shipmentId.Trim();
            shipment = _shipments.FirstOrDefault(s => string.Equals(s.ShipmentId, key, StringComparison.OrdinalIgnoreCase));
        }

        if (shipment is null)
        {
            throw new ShipmentNotFoundException("Shipment not found. Please enter a valid shipment ID.");
        }
        return shipment;
    }

    /// <summary>Enforces the daily booking limit of 20 shipments.</summary>
    private void EnsureBookingAllowed()
    {
        if (_bookingDate != DateTime.Today)
        {
            _bookingDate = DateTime.Today;
            _bookingsToday = 0;
        }

        if (_bookingsToday >= Shipment.DailyBookingLimit)
        {
            throw new DeliveryLimitExceededException(
                $"Daily shipment booking limit exceeded. Only {Shipment.DailyBookingLimit} shipments can be booked per day.");
        }
    }

    private string GenerateShipmentId()
    {
        return $"SH{_nextShipmentNumber++}";
    }

    // ------------------------------------------------------------------
    // Customer registration
    // ------------------------------------------------------------------

    public Customer RegisterCustomer(string name, string email, string phoneNumber, string address)
    {
        if (string.IsNullOrWhiteSpace(name))
        {
            throw new ArgumentException("Customer name cannot be empty.", nameof(name));
        }
        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@') || !email.Contains('.'))
        {
            throw new ArgumentException("Please enter a valid email address (for example, name@example.com).", nameof(email));
        }
        if (string.IsNullOrWhiteSpace(phoneNumber) || phoneNumber.Count(char.IsDigit) < 10)
        {
            throw new ArgumentException("Phone number must contain at least 10 digits.", nameof(phoneNumber));
        }
        if (string.IsNullOrWhiteSpace(address))
        {
            throw new ArgumentException("Address cannot be empty.", nameof(address));
        }

        string customerId = $"CUST{_nextCustomerNumber++}";
        Customer customer = new Customer(customerId, name.Trim(), email.Trim(), phoneNumber.Trim(), address.Trim());
        _customers.Add(customer);
        return customer;
    }

    // ------------------------------------------------------------------
    // Booking methods
    // ------------------------------------------------------------------

    public DomesticShipment BookDomesticShipment(string senderName, string receiverName,
        string source, string destination, double weight, double distance, string state)
    {
        ValidateWeight(weight);
        ValidateDestination(source, destination);
        EnsureBookingAllowed();

        string id = GenerateShipmentId();
        DomesticShipment shipment = new DomesticShipment(
            id, senderName, receiverName, source, destination, weight, DateTime.Now, distance, state);
        _shipments.Add(shipment);
        _bookingsToday++;
        return shipment;
    }

    public ExpressShipment BookExpressShipment(string senderName, string receiverName,
        string source, string destination, double weight, double distance, string state,
        string priorityLevel, int expectedDeliveryHours)
    {
        ValidateWeight(weight);
        ValidateDestination(source, destination);
        EnsureBookingAllowed();

        string id = GenerateShipmentId();
        ExpressShipment shipment = new ExpressShipment(
            id, senderName, receiverName, source, destination, weight, DateTime.Now,
            distance, state, priorityLevel, expectedDeliveryHours);
        _shipments.Add(shipment);
        _bookingsToday++;
        return shipment;
    }

    public InternationalShipment BookInternationalShipment(string senderName, string receiverName,
        string source, string destination, double weight, string destinationCountry, decimal customsCharge)
    {
        ValidateWeight(weight);
        ValidateDestination(source, destination);
        EnsureBookingAllowed();

        if (string.IsNullOrWhiteSpace(destinationCountry))
        {
            throw new ArgumentException("Destination country cannot be empty.", nameof(destinationCountry));
        }
        if (customsCharge < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(customsCharge), "Customs charge cannot be negative.");
        }

        string id = GenerateShipmentId();
        InternationalShipment shipment = new InternationalShipment(
            id, senderName, receiverName, source, destination, weight, DateTime.Now, destinationCountry, customsCharge);
        _shipments.Add(shipment);
        _bookingsToday++;
        return shipment;
    }

    // ------------------------------------------------------------------
    // Queries
    // ------------------------------------------------------------------

    public IReadOnlyList<Shipment> GetAllShipments() => _shipments;

    public IReadOnlyList<Customer> GetAllCustomers() => _customers;

    // ------------------------------------------------------------------
    // Early binding: overloaded CalculateCharge() methods.
    // The compiler picks the overload from the argument list at compile time.
    // ------------------------------------------------------------------

    /// <summary>Overload 1: domestic base charge only (Weight x Rs. 50).</summary>
    public decimal CalculateCharge(double weight)
    {
        ValidateWeight(weight);
        return (decimal)weight * Shipment.DomesticRatePerKg;
    }

    /// <summary>Overload 2: base charge + distance surcharge (Rs. 0.50 per km).</summary>
    public decimal CalculateCharge(double weight, double distance)
    {
        ValidateWeight(weight);
        if (double.IsNaN(distance) || double.IsInfinity(distance) || distance < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(distance), "Distance cannot be negative.");
        }
        decimal distanceSurcharge = (decimal)distance * 0.50m;
        return Math.Round((decimal)weight * Shipment.DomesticRatePerKg + distanceSurcharge, 2, MidpointRounding.AwayFromZero);
    }

    /// <summary>Overload 3: base charge + distance surcharge + insurance charge.</summary>
    public decimal CalculateCharge(double weight, double distance, decimal insuranceCharge)
    {
        if (insuranceCharge < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(insuranceCharge), "Insurance charge cannot be negative.");
        }
        return CalculateCharge(weight, distance) + insuranceCharge;
    }
}
