namespace CourierManagement.Interfaces;

/// <summary>Contract for measurable package dimensions.</summary>
public interface IMeasurable
{
    double CalculateVolume();
    double CalculateVolumetricWeight();
    void DisplayDimensions();
}
