using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Models;

namespace KrishiKavach.Api.Services;

public interface IClaimService
{
    Task<ClaimResponseDto> SubmitClaimAsync(ClaimRequestDto request, IFormFile? damagePhoto = null, IFormFile? claimDocument = null);
    Task<List<ClaimResponseDto>> GetAllClaimsAsync();
    Task<ClaimResponseDto> GetClaimByIdAsync(long claimId);
    Task<List<ClaimResponseDto>> GetClaimsByFarmerIdAsync(long farmerId);
    Task<List<ClaimResponseDto>> GetClaimsByPolicyIdAsync(long policyId);
    Task<List<ClaimResponseDto>> GetClaimsByInspectorIdAsync(long inspectorId);
    Task<List<ClaimResponseDto>> GetClaimsByInsurerIdAsync(long insurerId);
    Task<List<ClaimResponseDto>> GetClaimsByStatusAsync(ClaimStatus status);
    Task<ClaimResponseDto> AssignInspectorAsync(long claimId, long inspectorId);
    Task<ClaimResponseDto> ApproveByInspectorAsync(long claimId, IFormFile? inspectionReport, bool? isApproved = null, string? remarks = null);
    Task<ClaimResponseDto> RejectByInspectorAsync(long claimId, string remark);
    Task<ClaimResponseDto> SettleByInsurerAsync(long claimId, double compensationAmount);
    Task<ClaimResponseDto> RejectByInsurerAsync(long claimId, string remark);
    Task<ClaimResponseDto> SetDeletedAsync(long claimId, bool deleted);
}
