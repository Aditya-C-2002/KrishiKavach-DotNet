using System.Linq.Expressions;
using KrishiKavach.Api.Data;
using KrishiKavach.Api.DTOs;
using KrishiKavach.Api.Helpers;
using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Services;

public class InsuranceApplicationService : IInsuranceApplicationService
{
    private readonly AppDbContext _db;
    private readonly IFileStorageService _fileStorage;
    private readonly IPaymentService _paymentService;

    public InsuranceApplicationService(
        AppDbContext db,
        IFileStorageService fileStorage,
        IPaymentService paymentService)
    {
        _db = db;
        _fileStorage = fileStorage;
        _paymentService = paymentService;
    }

    public async Task<InsuranceApplicationResponseDto> AddNewApplicationAsync(
        InsuranceApplicationRequestDto request,
        IFormFile? landRecord = null,
        IFormFile? cropPhoto = null,
        IFormFile? aadhaar = null)
    {
        var (farmer, crop, plan, insurer) = await ResolveDependenciesAsync(request);

        var duplicateExists = await _db.InsuranceApplications
            .AnyAsync(a => !a.Deleted
                && a.FarmerId == farmer.FarmerId
                && a.CropId == crop.CropId
                && a.PlanId == plan.PlanId
                && (a.ApplicationStatus == ApplicationStatus.PENDING || a.ApplicationStatus == ApplicationStatus.APPROVED));

        if (duplicateExists)
        {
            throw new ConflictException(
                "An active or pending insurance application already exists for this crop and plan.");
        }

        var application = new InsuranceApplication
        {
            FarmerId = farmer.FarmerId,
            CropId = crop.CropId,
            PlanId = plan.PlanId,
            InsurerId = insurer.InsurerId,
            CoverageAmount = request.CoverageAmount,
            PremiumRate = request.PremiumRate,
            PremiumAmount = request.CoverageAmount * request.PremiumRate / 100.0,
            ApplicationDate = request.ApplicationDate.ToDateTime(TimeOnly.MinValue),
            ApplicationStatus = ApplicationStatus.PENDING,
            PaymentStatus = PaymentStatus.PENDING,
            Deleted = false
        };

        if (landRecord is not null && landRecord.Length > 0)
            application.LandDocumentPath = await _fileStorage.StoreFileAsync(landRecord);
        if (cropPhoto is not null && cropPhoto.Length > 0)
            application.CropPhotoPath = await _fileStorage.StoreFileAsync(cropPhoto);
        if (aadhaar is not null && aadhaar.Length > 0)
            application.AadhaarDocumentPath = await _fileStorage.StoreFileAsync(aadhaar);

        _db.InsuranceApplications.Add(application);
        await _db.SaveChangesAsync();

        application.Farmer = farmer;
        application.Crop = crop;
        application.InsurancePlan = plan;
        application.Insurer = insurer;

        return MapToDto(application);
    }

    public async Task UploadDocumentsAsync(long applicationId, IFormFile? aadhaar, IFormFile? landDocument, IFormFile? cropPhoto)
    {
        var application = await _db.InsuranceApplications
            .FirstOrDefaultAsync(a => a.ApplicationId == applicationId && !a.Deleted)
            ?? throw new ResourceNotFoundException($"Application not found with id : {applicationId}");

        if (aadhaar is not null && aadhaar.Length > 0)
            application.AadhaarDocumentPath = await _fileStorage.StoreFileAsync(aadhaar);
        if (landDocument is not null && landDocument.Length > 0)
            application.LandDocumentPath = await _fileStorage.StoreFileAsync(landDocument);
        if (cropPhoto is not null && cropPhoto.Length > 0)
            application.CropPhotoPath = await _fileStorage.StoreFileAsync(cropPhoto);

        await _db.SaveChangesAsync();
    }

    public async Task<InsuranceApplicationResponseDto> GetApplicationByIdAsync(long applicationId)
    {
        var application = await _db.InsuranceApplications
            .AsNoTracking()
            .Include(a => a.Farmer)
            .Include(a => a.Crop)
            .Include(a => a.InsurancePlan)
            .Include(a => a.Insurer)
            .FirstOrDefaultAsync(a => a.ApplicationId == applicationId && !a.Deleted)
            ?? throw new ResourceNotFoundException($"Insurance application not found with id : {applicationId}");

        return MapToDto(application);
    }

    public Task<List<InsuranceApplicationResponseDto>> GetAllApplicationsAsync()
        => QueryApplicationsAsync(a => !a.Deleted);

    public async Task<InsuranceApplicationResponseDto> UpdateApplicationAsync(long applicationId, InsuranceApplicationRequestDto request)
    {
        var application = await _db.InsuranceApplications
            .FirstOrDefaultAsync(a => a.ApplicationId == applicationId && !a.Deleted)
            ?? throw new ResourceNotFoundException($"Insurance application not found with id : {applicationId}");

        var (farmer, crop, plan, insurer) = await ResolveDependenciesAsync(request);

        application.FarmerId = farmer.FarmerId;
        application.CropId = crop.CropId;
        application.PlanId = plan.PlanId;
        application.InsurerId = insurer.InsurerId;
        application.CoverageAmount = request.CoverageAmount;
        application.PremiumRate = request.PremiumRate;
        application.PremiumAmount = request.CoverageAmount * request.PremiumRate / 100.0;
        application.ApplicationDate = request.ApplicationDate.ToDateTime(TimeOnly.MinValue);

        await _db.SaveChangesAsync();

        application.Farmer = farmer;
        application.Crop = crop;
        application.InsurancePlan = plan;
        application.Insurer = insurer;

        return MapToDto(application);
    }

    public Task<List<InsuranceApplicationResponseDto>> GetApplicationsByFarmerIdAsync(long farmerId)
        => QueryApplicationsAsync(a => !a.Deleted && a.FarmerId == farmerId);

    public Task<List<InsuranceApplicationResponseDto>> GetApplicationsByCropIdAsync(long cropId)
        => QueryApplicationsAsync(a => !a.Deleted && a.CropId == cropId);

    public Task<List<InsuranceApplicationResponseDto>> GetApplicationsByStatusAsync(ApplicationStatus status)
        => QueryApplicationsAsync(a => !a.Deleted && a.ApplicationStatus == status);

    public Task<List<InsuranceApplicationResponseDto>> GetApplicationsByInsurerIdAsync(long insurerId)
        => QueryApplicationsAsync(a => !a.Deleted && a.InsurerId == insurerId);

    public Task<List<InsuranceApplicationResponseDto>> GetApplicationsByPaymentStatusAsync(PaymentStatus paymentStatus)
        => QueryApplicationsAsync(a => !a.Deleted && a.PaymentStatus == paymentStatus);

    public async Task<InsuranceApplicationResponseDto> UpdateApplicationStatusAsync(long applicationId, ApplicationStatus status)
    {
        var application = await FindWithIncludesAsync(applicationId)
            ?? throw new ResourceNotFoundException($"Insurance application not found with id : {applicationId}");

        application.ApplicationStatus = status;
        if (status == ApplicationStatus.REJECTED)
        {
            application.PaymentStatus = PaymentStatus.FAILED;
        }

        await _db.SaveChangesAsync();
        return MapToDto(application);
    }

    public async Task<InsuranceApplicationResponseDto> UpdatePaymentStatusAsync(long applicationId, PaymentStatus paymentStatus)
    {
        var application = await FindWithIncludesAsync(applicationId)
            ?? throw new ResourceNotFoundException($"Insurance application not found with id : {applicationId}");

        application.PaymentStatus = paymentStatus;
        await _db.SaveChangesAsync();
        return MapToDto(application);
    }

    public async Task<InsuranceApplicationResponseDto> SetDeletedAsync(long applicationId, bool deleted)
    {
        var application = await _db.InsuranceApplications
            .Include(a => a.Farmer)
            .Include(a => a.Crop)
            .Include(a => a.InsurancePlan)
            .Include(a => a.Insurer)
            .FirstOrDefaultAsync(a => a.ApplicationId == applicationId)
            ?? throw new ResourceNotFoundException($"Insurance application not found with id : {applicationId}");

        if (application.Deleted == deleted)
        {
            throw new BadRequestException(deleted
                ? "Insurance application is already deleted."
                : "Insurance application is already active.");
        }

        application.Deleted = deleted;
        await _db.SaveChangesAsync();
        return MapToDto(application);
    }

    public async Task<InsuranceApplicationResponseDto> PayPremiumAsync(
        long applicationId,
        PayPremiumRequestDto? request,
        string paymentMethod)
    {
        if (string.IsNullOrWhiteSpace(request?.RazorpayOrderId)
            || string.IsNullOrWhiteSpace(request?.RazorpayPaymentId)
            || string.IsNullOrWhiteSpace(request?.RazorpaySignature))
        {
            throw new BadRequestException(
                "Verified Razorpay payment details are required. Call POST /payments/create-order first, then verify via POST /payments/verify.");
        }

        await _paymentService.VerifyAndCompletePaymentAsync(new VerifyPaymentRequestDto
        {
            ApplicationId = applicationId,
            RazorpayOrderId = request.RazorpayOrderId,
            RazorpayPaymentId = request.RazorpayPaymentId,
            RazorpaySignature = request.RazorpaySignature
        });

        var updated = await FindWithIncludesAsync(applicationId)
            ?? throw new ResourceNotFoundException($"Insurance application not found with id : {applicationId}");

        return MapToDto(updated);
    }

    private async Task<(Farmer farmer, Crop crop, InsurancePlan plan, Insurer insurer)> ResolveDependenciesAsync(
        InsuranceApplicationRequestDto request)
    {
        var farmer = await _db.Farmers.FirstOrDefaultAsync(f => f.FarmerId == request.FarmerId && !f.Deleted)
            ?? await _db.Farmers.FirstOrDefaultAsync(f => f.UserId == request.FarmerId && !f.Deleted)
            ?? throw new ResourceNotFoundException($"Farmer not found with id : {request.FarmerId}");

        var crop = await _db.Crops.FirstOrDefaultAsync(c => c.CropId == request.CropId && !c.Deleted)
            ?? throw new ResourceNotFoundException($"Crop not found with id : {request.CropId}");

        var plan = await _db.InsurancePlans.FirstOrDefaultAsync(p => p.PlanId == request.InsurancePlanId && !p.Deleted)
            ?? throw new ResourceNotFoundException($"Insurance plan not found with id : {request.InsurancePlanId}");

        var insurer = await _db.Insurers.FirstOrDefaultAsync(i => i.InsurerId == request.InsurerId && !i.Deleted)
            ?? await _db.Insurers.FirstOrDefaultAsync(i => i.UserId == request.InsurerId && !i.Deleted)
            ?? throw new ResourceNotFoundException($"Insurer not found with id : {request.InsurerId}");

        return (farmer, crop, plan, insurer);
    }

    private Task<InsuranceApplication?> FindWithIncludesAsync(long applicationId)
    {
        return _db.InsuranceApplications
            .Include(a => a.Farmer)
            .Include(a => a.Crop)
            .Include(a => a.InsurancePlan)
            .Include(a => a.Insurer)
            .FirstOrDefaultAsync(a => a.ApplicationId == applicationId && !a.Deleted);
    }

    private async Task<List<InsuranceApplicationResponseDto>> QueryApplicationsAsync(
        Expression<Func<InsuranceApplication, bool>> predicate)
    {
        var rows = await _db.InsuranceApplications
            .AsNoTracking()
            .Where(predicate)
            .OrderBy(a => a.ApplicationId)
            .Select(a => new
            {
                a.ApplicationId,
                a.CoverageAmount,
                a.PremiumRate,
                a.PremiumAmount,
                a.ApplicationStatus,
                a.PaymentStatus,
                a.ApplicationDate,
                a.AadhaarDocumentPath,
                a.LandDocumentPath,
                a.CropPhotoPath,
                a.FarmerId,
                FarmerName = a.Farmer.FullName,
                a.CropId,
                CropName = a.Crop.CropName,
                a.PlanId,
                InsurancePlanName = a.InsurancePlan.PlanName,
                a.InsurerId,
                InsurerName = a.Insurer.CompanyName
            })
            .ToListAsync();

        return rows.Select(a => new InsuranceApplicationResponseDto
        {
            ApplicationId = a.ApplicationId,
            CoverageAmount = a.CoverageAmount,
            PremiumRate = a.PremiumRate,
            PremiumAmount = a.PremiumAmount,
            ApplicationStatus = a.ApplicationStatus,
            PaymentStatus = a.PaymentStatus,
            ApplicationDate = DateOnly.FromDateTime(a.ApplicationDate),
            AadhaarDocumentPath = a.AadhaarDocumentPath,
            LandDocumentPath = a.LandDocumentPath,
            CropPhotoPath = a.CropPhotoPath,
            FarmerId = a.FarmerId,
            FarmerName = a.FarmerName,
            CropId = a.CropId,
            CropName = a.CropName,
            InsurancePlanId = a.PlanId,
            InsurancePlanName = a.InsurancePlanName,
            InsurerId = a.InsurerId,
            InsurerName = a.InsurerName
        }).ToList();
    }

    private static InsuranceApplicationResponseDto MapToDto(InsuranceApplication a) => new()
    {
        ApplicationId = a.ApplicationId,
        CoverageAmount = a.CoverageAmount,
        PremiumRate = a.PremiumRate,
        PremiumAmount = a.PremiumAmount,
        ApplicationStatus = a.ApplicationStatus,
        PaymentStatus = a.PaymentStatus,
        ApplicationDate = DateOnly.FromDateTime(a.ApplicationDate),
        AadhaarDocumentPath = a.AadhaarDocumentPath,
        LandDocumentPath = a.LandDocumentPath,
        CropPhotoPath = a.CropPhotoPath,
        FarmerId = a.FarmerId,
        FarmerName = a.Farmer?.FullName ?? string.Empty,
        CropId = a.CropId,
        CropName = a.Crop?.CropName ?? string.Empty,
        InsurancePlanId = a.PlanId,
        InsurancePlanName = a.InsurancePlan?.PlanName ?? string.Empty,
        InsurerId = a.InsurerId,
        InsurerName = a.Insurer?.CompanyName ?? string.Empty
    };
}
