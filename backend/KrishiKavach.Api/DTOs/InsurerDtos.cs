using System.ComponentModel.DataAnnotations;

namespace KrishiKavach.Api.DTOs;

public class InsurerRequestDto
{
    [Required(ErrorMessage = "Company name is required")]
    [MaxLength(100, ErrorMessage = "Company name cannot exceed 100 characters")]
    public string CompanyName { get; set; } = string.Empty;

    [Required(ErrorMessage = "Contact person is required")]
    [MaxLength(100, ErrorMessage = "Contact person cannot exceed 100 characters")]
    public string ContactPerson { get; set; } = string.Empty;

    [Required(ErrorMessage = "Phone number is required")]
    [RegularExpression("^[0-9]{10}$", ErrorMessage = "Phone number must contain exactly 10 digits")]
    public string PhoneNumber { get; set; } = string.Empty;

    [Required(ErrorMessage = "User ID is required")]
    public long UserId { get; set; }
}

public class InsurerResponseDto
{
    public long InsurerId { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string? ContactPerson { get; set; }
    public string? PhoneNumber { get; set; }
    public long? UserId { get; set; }
    public string? Username { get; set; }
    public string? Email { get; set; }
    public bool Deleted { get; set; }
}
