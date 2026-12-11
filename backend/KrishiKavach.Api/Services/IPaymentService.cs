using KrishiKavach.Api.DTOs;

namespace KrishiKavach.Api.Services;

public interface IPaymentService
{
    Task<RazorpayOrderResponseDto> CreateOrderAsync(CreatePaymentOrderRequestDto request);
    Task<PaymentResponseDto> VerifyAndCompletePaymentAsync(VerifyPaymentRequestDto request);
    Task<List<PaymentResponseDto>> GetPaymentsByApplicationAsync(long applicationId);
    Task<List<PaymentResponseDto>> GetAllPaymentsAsync();
}
