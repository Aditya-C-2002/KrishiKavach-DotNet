using KrishiKavach.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace KrishiKavach.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Farmer> Farmers => Set<Farmer>();
    public DbSet<Insurer> Insurers => Set<Insurer>();
    public DbSet<Inspector> Inspectors => Set<Inspector>();
    public DbSet<Crop> Crops => Set<Crop>();
    public DbSet<InsurancePlan> InsurancePlans => Set<InsurancePlan>();
    public DbSet<InsuranceApplication> InsuranceApplications => Set<InsuranceApplication>();
    public DbSet<Policy> Policies => Set<Policy>();
    public DbSet<Claim> Claims => Set<Claim>();
    public DbSet<Payment> Payments => Set<Payment>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>()
            .Property(u => u.Role)
            .HasConversion<string>();

        modelBuilder.Entity<Farmer>()
            .Property(f => f.Gender)
            .HasConversion<string>();

        modelBuilder.Entity<Crop>()
            .Property(c => c.CropType)
            .HasConversion<string>();

        modelBuilder.Entity<Crop>()
            .Property(c => c.Season)
            .HasConversion<string>();

        modelBuilder.Entity<InsurancePlan>()
            .Property(p => p.Season)
            .HasConversion<string>();

        modelBuilder.Entity<InsurancePlan>()
            .Property(p => p.CropType)
            .HasConversion<string>();

        modelBuilder.Entity<InsurancePlan>()
            .Property(p => p.Status)
            .HasConversion<string>();

        modelBuilder.Entity<InsuranceApplication>()
            .Property(a => a.ApplicationStatus)
            .HasConversion<string>();

        modelBuilder.Entity<InsuranceApplication>()
            .Property(a => a.PaymentStatus)
            .HasConversion<string>();

        modelBuilder.Entity<Policy>()
            .Property(p => p.Status)
            .HasConversion<string>();

        modelBuilder.Entity<Claim>()
            .Property(c => c.ClaimStatus)
            .HasConversion<string>();

        modelBuilder.Entity<Payment>()
            .Property(p => p.PaymentStatus)
            .HasConversion<string>();
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;

        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt ??= now;
                entry.Entity.UpdatedAt = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = now;
            }
        }

        foreach (var entry in ChangeTracker.Entries<User>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt ??= now;
                entry.Entity.UpdatedAt = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = now;
            }
        }

        foreach (var entry in ChangeTracker.Entries<Payment>())
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt ??= now;
                entry.Entity.UpdatedAt = now;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = now;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}