using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PatientPortal.Api.Data;
using PatientPortal.Api.Models;

namespace PatientPortal.Api.Controllers;

[ApiController]
[Route("api/documents")]
public class DocumentsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly string _uploadsPath;

    public DocumentsController(AppDbContext db, IConfiguration configuration)
    {
        _db = db;
        _uploadsPath = configuration["StorageSettings:BasePath"] ?? "uploads";
        Console.WriteLine(Directory.GetCurrentDirectory());

        if (!Directory.Exists(_uploadsPath))
            Directory.CreateDirectory(_uploadsPath);
    }

    [HttpPost("upload")]
    public async Task<IActionResult> UploadDocument(IFormFile? file)
    {
        if (file == null || file.Length <= 0 || file.ContentType != "application/pdf")
        {
            return BadRequest("Invalid PDF file");
        }

        string filePath = Path.Combine(_uploadsPath, file.FileName);
        await using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        DocumentModel document = new()
        {
            FileName = file.FileName,
            FilePath = filePath,
            FileSize = file.Length,
            CreatedAt = DateTime.UtcNow
        };

        _db.Documents.Add(document);
        await _db.SaveChangesAsync();
        return Ok("File uploaded successfully.");
    }

    [HttpGet]
    public async Task<IActionResult> GetDocuments()
    {
        var docs = await _db.Documents.ToListAsync();
        return Ok(docs);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetDocumentById(int id)
    {
        var doc = await _db.Documents.FindAsync(id);
        if (doc == null)
            return NotFound();

        var fileBytes = await System.IO.File.ReadAllBytesAsync(doc.FilePath);
        return File(fileBytes, "application/pdf", doc.FileName);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteDocument(int id)
    {
        var doc = await _db.Documents.FindAsync(id);
        if (doc == null)
            return NotFound();

        System.IO.File.Delete(doc.FilePath);
        _db.Documents.Remove(doc);
        await _db.SaveChangesAsync();

        return Ok("File deleted successfully.");
    }
}