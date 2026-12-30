namespace CourierManagement.Utilities;
using System.Globalization;
using CourierManagement.Models;

/// <summary>
/// Console input helpers. Numeric parsing uses double.Parse / int.Parse /
/// decimal.Parse inside try/catch so FormatException and OverflowException are
/// genuinely raised, caught, reported and retried.
/// </summary>
public static class InputHelper
{
    /// <summary>Reads a raw line. Throws EndOfStreamException when piped input ends.</summary>
    public static string ReadLine(string prompt)
    {
        Console.Write(prompt);
        string? input = Console.ReadLine();
        if (input is null)
        {
            throw new EndOfStreamException("No more input is available on the input stream.");
        }
        return input.Trim();
    }

    /// <summary>Reads a non-empty string, re-prompting until valid.</summary>
    public static string ReadNonEmptyString(string prompt, string fieldName = "Value")
    {
        while (true)
        {
            string value = ReadLine(prompt);
            if (value.Length > 0)
            {
                return value;
            }
            Console.WriteLine($"  {fieldName} cannot be empty. Please try again.");
        }
    }

    /// <summary>Reads an integer using int.Parse; handles FormatException and OverflowException.</summary>
    public static int ReadInt(string prompt, int min = int.MinValue, int max = int.MaxValue)
    {
        while (true)
        {
            string input = ReadLine(prompt);
            try
            {
                int value = int.Parse(input, NumberStyles.Integer, CultureInfo.InvariantCulture);
                if (value < min || value > max)
                {
                    Console.WriteLine($"  Value must be between {min} and {max}. Please try again.");
                    continue;
                }
                return value;
            }
            catch (FormatException)
            {
                Console.WriteLine("  Invalid number format. Please enter a whole number (e.g., 5).");
            }
            catch (OverflowException)
            {
                Console.WriteLine("  Number is outside the valid Int32 range. Please try again.");
            }
        }
    }

    /// <summary>Reads a double using double.Parse; handles FormatException and OverflowException.</summary>
    public static double ReadDouble(string prompt)
    {
        while (true)
        {
            string input = ReadLine(prompt);
            try
            {
                return double.Parse(input, NumberStyles.Float, CultureInfo.InvariantCulture);
            }
            catch (FormatException)
            {
                Console.WriteLine("  Invalid number format. Please enter a numeric value (e.g., 10.5).");
            }
            catch (OverflowException)
            {
                Console.WriteLine("  Number is too large or too small for a double. Please try again.");
            }
        }
    }

    /// <summary>Reads a double that must be greater than zero (used for distance and dimensions).</summary>
    public static double ReadPositiveDouble(string prompt)
    {
        while (true)
        {
            double value = ReadDouble(prompt);
            if (double.IsFinite(value) && value > 0)
            {
                return value;
            }
            Console.WriteLine("  Value must be a finite number greater than 0. Please try again.");
        }
    }

    /// <summary>Reads a decimal using decimal.Parse; handles FormatException and OverflowException.</summary>
    public static decimal ReadDecimal(string prompt, decimal min = decimal.MinValue)
    {
        while (true)
        {
            string input = ReadLine(prompt);
            try
            {
                decimal value = decimal.Parse(input, NumberStyles.Number, CultureInfo.InvariantCulture);
                if (value < min)
                {
                    Console.WriteLine($"  Value must be at least {min}. Please try again.");
                    continue;
                }
                return value;
            }
            catch (FormatException)
            {
                Console.WriteLine("  Invalid amount format. Please enter a numeric value (e.g., 500).");
            }
            catch (OverflowException)
            {
                Console.WriteLine("  Amount is too large or too small for a decimal. Please try again.");
            }
        }
    }

    /// <summary>Reads a yes/no answer; anything other than y/yes or n/no is rejected.</summary>
    public static bool AskYesNo(string prompt)
    {
        while (true)
        {
            string answer = ReadLine(prompt).ToLowerInvariant();
            if (answer == "y" || answer == "yes")
            {
                return true;
            }
            if (answer == "n" || answer == "no")
            {
                return false;
            }
            Console.WriteLine("  Please answer 'y' or 'n'.");
        }
    }

    /// <summary>Reads package dimensions in centimetres and returns a PackageDimensions struct.</summary>
    public static PackageDimensions ReadDimensions()
    {
        Console.WriteLine("Enter package dimensions (in cm):");
        double length = ReadPositiveDouble("  Length : ");
        double width = ReadPositiveDouble("  Width  : ");
        double height = ReadPositiveDouble("  Height : ");
        return new PackageDimensions(length, width, height);
    }
}
