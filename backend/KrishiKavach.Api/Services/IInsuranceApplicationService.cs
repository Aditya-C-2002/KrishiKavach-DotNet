using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.Services;

public interface IInsuranceApplicationService
{
    Task<InsuranceApplicationResponseDto> AddNewApplicationAsync(
        InsuranceApplicationRequestDto request,
        IFormFile? landRecord = null,
        IFormFile? cropPhoto = null,
        IFormFile? aadhaar = null);

    Task UploadDocumentsAsync(long applicationId, IFormFile? aadhaar, IFormFile? landDocument, IFormFile? cropPhoto);
    Task<InsuranceApplicationResponseDto> GetApplicationByIdAsync(long applicationId);
    Task<List<InsuranceApplicationResponseDto>> GetAllApplicationsAsync();
    Task<InsuranceApplicationResponseDto> UpdateApplicationAsync(long applicationId, InsuranceApplicationRequestDto request);
    Task<List<InsuranceApplicationResponseDto>> GetApplicationsByFarmerIdAsync(long farmerId);
    Task<List<InsuranceApplicationResponseDto>> GetApplicationsByCropIdAsync(long cropId);
    Task<List<InsuranceApplicationResponseDto>> GetApplicationsByStatusAsync(ApplicationStatus status);
    Task<List<InsuranceApplicationResponseDto>> GetApplicationsByInsurerIdAsync(long insurerId);
    Task<List<InsuranceApplicationResponseDto>> GetApplicationsByPaymentStatusAsync(PaymentStatus paymentStatus);
    Task<InsuranceApplicationResponseDto> UpdateApplicationStatusAsync(long applicationId, ApplicationStatus status);
    Task<InsuranceApplicationResponseDto> UpdatePaymentStatusAsync(long applicationId, PaymentStatus paymentStatus);
    Task<InsuranceApplicationResponseDto> SetDeletedAsync(long applicationId, bool deleted);
    Task<InsuranceApplicationResponseDto> PayPremiumAsync(long applicationId, PayPremiumRequestDto? request, string paymentMethod);
}
