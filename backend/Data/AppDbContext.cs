using Microsoft.EntityFrameworkCore;
using PatientPortal.Api.Models;

namespace PatientPortal.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<DocumentModel> Documents { get; set; }
}