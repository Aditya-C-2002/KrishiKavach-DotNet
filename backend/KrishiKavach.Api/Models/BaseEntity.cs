using System.ComponentModel.DataAnnotations.Schema;

namespace KrishiKavach.Api.Models;

/// <summary>
/// Shared audit and soft-delete columns matching the existing MySQL tables.
/// </summary>
public abstract class BaseEntity
{
    [Column("created_at")]
    public DateTime? CreatedAt { get; set; }

    [Column("updated_at")]
    public DateTime? UpdatedAt { get; set; }

    [Column("deleted")]
    public bool Deleted { get; set; }
}
