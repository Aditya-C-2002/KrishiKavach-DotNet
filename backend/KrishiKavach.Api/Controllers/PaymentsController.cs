using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace KrishiKavach.Api.Controllers;

[ApiController]
[Route("payments")]
[Authorize(Roles = "FARMER,INSURER,ADMIN")]
public class PaymentsController : ControllerBase
{
    private readonly IPaymentService _paymentService;

    public PaymentsController(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    [HttpPost("create-order")]
    public async Task<ActionResult<RazorpayOrderResponseDto>> CreateOrder([FromBody] CreatePaymentOrderRequestDto request)
    {
        return Ok(await _paymentService.CreateOrderAsync(request));
    }

    [HttpPost("verify")]
    public async Task<ActionResult<PaymentResponseDto>> VerifyPayment([FromBody] VerifyPaymentRequestDto request)
    {
        return Ok(await _paymentService.VerifyAndCompletePaymentAsync(request));
    }

    [HttpGet("application/{applicationId:long}")]
    public async Task<ActionResult<List<PaymentResponseDto>>> GetPaymentsByApplication(long applicationId)
    {
        return Ok(await _paymentService.GetPaymentsByApplicationAsync(applicationId));
    }

    [HttpGet]
    [Authorize(Roles = "INSURER,ADMIN")]
    public async Task<ActionResult<List<PaymentResponseDto>>> GetAllPayments()
    {
        return Ok(await _paymentService.GetAllPaymentsAsync());
    }
}
