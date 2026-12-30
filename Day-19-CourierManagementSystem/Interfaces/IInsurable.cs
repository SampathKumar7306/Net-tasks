namespace CourierManagement.Interfaces;

/// <summary>Contract for shipments that support insurance calculation.</summary>
public interface IInsurable
{
    decimal CalculateInsurance();
    void DisplayInsuranceDetails();
}
