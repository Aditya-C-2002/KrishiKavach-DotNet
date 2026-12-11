using KrishiKavach.Api.DTOs;

namespace KrishiKavach.Api.Services;

public interface IPolicyService
{
    Task<PolicyResponseDto> AddNewPolicyAsync(PolicyRequestDto request);
    Task<PolicyResponseDto> GetPolicyByIdAsync(long policyId);
    Task<List<PolicyResponseDto>> GetAllPoliciesAsync();
    Task<PolicyResponseDto> UpdatePolicyAsync(long policyId, PolicyRequestDto request);
    Task<PolicyResponseDto> GetPolicyByApplicationIdAsync(long applicationId);
    Task<List<PolicyResponseDto>> GetPoliciesByFarmerIdAsync(long farmerId);
    Task<List<PolicyResponseDto>> GetPoliciesByInsurerIdAsync(long insurerId);
    Task<PolicyResponseDto> SetDeletedAsync(long policyId, bool deleted);
}
