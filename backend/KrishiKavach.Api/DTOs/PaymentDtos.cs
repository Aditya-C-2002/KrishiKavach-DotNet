using System.ComponentModel.DataAnnotations;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.DTOs;

public class CreatePaymentOrderRequestDto
{
    [Required(ErrorMessage = "Application ID is required")]
    public long ApplicationId { get; set; }

    public string? PaymentMethod { get; set; } = "RAZORPAY";
}

public class RazorpayOrderResponseDto
{
    public long PaymentId { get; set; }
    public long ApplicationId { get; set; }
    public string OrderId { get; set; } = string.Empty;
    public double Amount { get; set; }
    public long AmountInPaise { get; set; }
    public string Currency { get; set; } = "INR";
    public string KeyId { get; set; } = string.Empty;
}

public class VerifyPaymentRequestDto
{
    [Required(ErrorMessage = "Application ID is required")]
    public long ApplicationId { get; set; }

    [Required(ErrorMessage = "Razorpay Order ID is required")]
    public string RazorpayOrderId { get; set; } = string.Empty;

    [Required(ErrorMessage = "Razorpay Payment ID is required")]
    public string RazorpayPaymentId { get; set; } = string.Empty;

    [Required(ErrorMessage = "Razorpay Signature is required")]
    public string RazorpaySignature { get; set; } = string.Empty;
}

public class PaymentResponseDto
{
    public long PaymentId { get; set; }
    public long ApplicationId { get; set; }
    public string RazorpayOrderId { get; set; } = string.Empty;
    public string? RazorpayPaymentId { get; set; }
    public double Amount { get; set; }
    public string Currency { get; set; } = "INR";
    public string PaymentMethod { get; set; } = "RAZORPAY";
    public PaymentStatus PaymentStatus { get; set; }
    public DateTime PaymentDate { get; set; }
    public string? PolicyNumber { get; set; }
}
