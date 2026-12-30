namespace CourierManagement.Models;
using CourierManagement.Interfaces;

/// <summary>
/// Value type (struct) implementing IMeasurable. Assigning a struct copies the
/// value, so changing the copy never affects the original (value-type behaviour).
/// Dimensions are in centimetres; volumetric weight is in kilograms.
/// </summary>
public struct PackageDimensions : IMeasurable
{
    public double Length { get; set; }
    public double Width { get; set; }
    public double Height { get; set; }

    public PackageDimensions(double length, double width, double height)
    {
        Length = length;
        Width = width;
        Height = height;
    }

    /// <summary>Volume = Length x Width x Height (cm³).</summary>
    public double CalculateVolume()
    {
        return Length * Width * Height;
    }

    /// <summary>Volumetric Weight = Volume / 5000 (kg).</summary>
    public double CalculateVolumetricWeight()
    {
        return CalculateVolume() / 5000.0;
    }

    public void DisplayDimensions()
    {
        Console.WriteLine($"Length : {Length:0.##} cm");
        Console.WriteLine($"Width  : {Width:0.##} cm");
        Console.WriteLine($"Height : {Height:0.##} cm");
    }
}
