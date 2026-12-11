using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace KrishiKavach.Api.Services;

public class PaymentService : IPaymentService
{
    private readonly AppDbContext _db;
    private readonly RazorpaySettings _razorpay;
    private readonly IHttpClientFactory _httpClientFactory;

    public PaymentService(
        AppDbContext db,
        IOptions<RazorpaySettings> razorpayOptions,
        IHttpClientFactory httpClientFactory)
    {
        _db = db;
        _razorpay = razorpayOptions.Value;
        _httpClientFactory = httpClientFactory;
    }

    public async Task<RazorpayOrderResponseDto> CreateOrderAsync(CreatePaymentOrderRequestDto request)
    {
        EnsureRazorpayConfigured();

        var application = await _db.InsuranceApplications
            .FirstOrDefaultAsync(a => a.ApplicationId == request.ApplicationId && !a.Deleted)
            ?? throw new ResourceNotFoundException($"Insurance application not found with id : {request.ApplicationId}");

        if (application.ApplicationStatus != ApplicationStatus.APPROVED)
        {
            throw new BadRequestException("Payment can be made only for an approved application.");
        }

        if (application.PaymentStatus == PaymentStatus.SUCCESS)
        {
            throw new ConflictException("Premium has already been paid for this application.");
        }

        var amountInPaise = (long)Math.Round(application.PremiumAmount * 100.0, MidpointRounding.AwayFromZero);
        if (amountInPaise < 100)
        {
            throw new BadRequestException("Premium amount must be at least ₹1.00 (100 paise) for Razorpay.");
        }

        var razorpayOrderId = await CreateRazorpayOrderRemoteAsync(application.ApplicationId, amountInPaise);

        var payment = new Payment
        {
            ApplicationId = application.ApplicationId,
            RazorpayOrderId = razorpayOrderId,
            Amount = application.PremiumAmount,
            Currency = "INR",
            PaymentMethod = string.IsNullOrWhiteSpace(request.PaymentMethod)
                ? "RAZORPAY"
                : request.PaymentMethod.Trim().ToUpperInvariant(),
            PaymentStatus = PaymentStatus.PENDING,
            PaymentDate = DateTime.UtcNow
        };

        _db.Payments.Add(payment);
        await _db.SaveChangesAsync();

        return new RazorpayOrderResponseDto
        {
            PaymentId = payment.PaymentId,
            ApplicationId = application.ApplicationId,
            OrderId = razorpayOrderId,
            Amount = application.PremiumAmount,
            AmountInPaise = amountInPaise,
            Currency = "INR",
            KeyId = _razorpay.KeyId
        };
    }

    public async Task<PaymentResponseDto> VerifyAndCompletePaymentAsync(VerifyPaymentRequestDto request)
    {
        EnsureRazorpayConfigured();

        var payment = await _db.Payments
            .FirstOrDefaultAsync(p => p.RazorpayOrderId == request.RazorpayOrderId)
            ?? throw new ResourceNotFoundException("Payment order not found.");

        if (payment.ApplicationId != request.ApplicationId)
        {
            throw new BadRequestException("Order does not belong to the specified application.");
        }

        if (payment.PaymentStatus == PaymentStatus.SUCCESS)
        {
            var existingPolicyNumber = await _db.Policies
                .Where(p => p.ApplicationId == payment.ApplicationId && !p.Deleted)
                .Select(p => p.PolicyNumber)
                .FirstOrDefaultAsync();

            return MapToDto(payment, existingPolicyNumber);
        }

        if (!VerifyHmacSha256Signature(request.RazorpayOrderId, request.RazorpayPaymentId, request.RazorpaySignature))
        {
            payment.PaymentStatus = PaymentStatus.FAILED;
            await _db.SaveChangesAsync();
            throw new BadRequestException("Invalid Razorpay payment signature.");
        }

        var application = await _db.InsuranceApplications
            .FirstOrDefaultAsync(a => a.ApplicationId == request.ApplicationId && !a.Deleted)
            ?? throw new ResourceNotFoundException($"Insurance application not found with id : {request.ApplicationId}");

        if (application.ApplicationStatus != ApplicationStatus.APPROVED)
        {
            throw new BadRequestException("Payment can only be verified for an approved application.");
        }

        await using var transaction = await _db.Database.BeginTransactionAsync();

        payment.RazorpayPaymentId = request.RazorpayPaymentId;
        payment.PaymentStatus = PaymentStatus.SUCCESS;
        payment.PaymentDate = DateTime.UtcNow;

        application.PaymentStatus = PaymentStatus.SUCCESS;

        var policy = await _db.Policies
            .FirstOrDefaultAsync(p => p.ApplicationId == application.ApplicationId && !p.Deleted);

        if (policy is null)
        {
            var today = DateTime.UtcNow.Date;
            policy = new Policy
            {
                ApplicationId = application.ApplicationId,
                PolicyNumber = $"POL-{Guid.NewGuid().ToString("N")[..8].ToUpperInvariant()}",
                CoverageAmount = application.CoverageAmount,
                PremiumAmount = application.PremiumAmount,
                StartDate = today,
                EndDate = today.AddYears(1),
                Status = PolicyStatus.ACTIVE,
                Deleted = false
            };
            _db.Policies.Add(policy);
        }

        await _db.SaveChangesAsync();
        await transaction.CommitAsync();

        return MapToDto(payment, policy.PolicyNumber);
    }

    public async Task<List<PaymentResponseDto>> GetPaymentsByApplicationAsync(long applicationId)
    {
        var policyNumber = await _db.Policies
            .AsNoTracking()
            .Where(p => p.ApplicationId == applicationId && !p.Deleted)
            .Select(p => p.PolicyNumber)
            .FirstOrDefaultAsync();

        var payments = await _db.Payments
            .AsNoTracking()
            .Where(p => p.ApplicationId == applicationId)
            .OrderByDescending(p => p.PaymentDate)
            .ToListAsync();

        return payments.Select(p => MapToDto(p, policyNumber)).ToList();
    }

    public async Task<List<PaymentResponseDto>> GetAllPaymentsAsync()
    {
        var payments = await _db.Payments
            .AsNoTracking()
            .OrderByDescending(p => p.PaymentDate)
            .ToListAsync();

        return payments.Select(p => MapToDto(p, null)).ToList();
    }

    private void EnsureRazorpayConfigured()
    {
        if (string.IsNullOrWhiteSpace(_razorpay.KeyId)
            || string.IsNullOrWhiteSpace(_razorpay.KeySecret)
            || _razorpay.KeyId == "SET_VIA_USER_SECRETS"
            || _razorpay.KeySecret == "SET_VIA_USER_SECRETS")
        {
            throw new BadRequestException("Razorpay KeyId and KeySecret must be configured in User Secrets or environment variables.");
        }
    }

    private async Task<string> CreateRazorpayOrderRemoteAsync(long applicationId, long amountInPaise)
    {
        var client = _httpClientFactory.CreateClient();
        var authToken = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{_razorpay.KeyId}:{_razorpay.KeySecret}"));
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Basic", authToken);

        var payload = new
        {
            amount = amountInPaise,
            currency = "INR",
            receipt = $"kk_app_{applicationId}_{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}"
        };

        using var content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
        using var response = await client.PostAsync("https://api.razorpay.com/v1/orders", content);

        var body = await response.Content.ReadAsStringAsync();
        if (!response.IsSuccessStatusCode)
        {
            throw new BadRequestException($"Razorpay order creation failed ({(int)response.StatusCode}): {body}");
        }

        using var doc = JsonDocument.Parse(body);
        if (!doc.RootElement.TryGetProperty("id", out var idElement) || string.IsNullOrWhiteSpace(idElement.GetString()))
        {
            throw new BadRequestException("Razorpay did not return a valid order id.");
        }

        return idElement.GetString()!;
    }

    private bool VerifyHmacSha256Signature(string orderId, string paymentId, string providedSignature)
    {
        var payload = $"{orderId}|{paymentId}";
        var secretBytes = Encoding.UTF8.GetBytes(_razorpay.KeySecret);
        var payloadBytes = Encoding.UTF8.GetBytes(payload);

        var hashBytes = HMACSHA256.HashData(secretBytes, payloadBytes);
        var expectedHex = Convert.ToHexString(hashBytes).ToLowerInvariant();

        var expectedBytes = Encoding.UTF8.GetBytes(expectedHex);
        var actualBytes = Encoding.UTF8.GetBytes(providedSignature.Trim().ToLowerInvariant());

        return expectedBytes.Length == actualBytes.Length
            && CryptographicOperations.FixedTimeEquals(expectedBytes, actualBytes);
    }

    private static PaymentResponseDto MapToDto(Payment p, string? policyNumber) => new()
    {
        PaymentId = p.PaymentId,
        ApplicationId = p.ApplicationId,
        RazorpayOrderId = p.RazorpayOrderId,
        RazorpayPaymentId = p.RazorpayPaymentId,
        Amount = p.Amount,
        Currency = p.Currency,
        PaymentMethod = p.PaymentMethod,
        PaymentStatus = p.PaymentStatus,
        PaymentDate = p.PaymentDate,
        PolicyNumber = policyNumber
    };
}
