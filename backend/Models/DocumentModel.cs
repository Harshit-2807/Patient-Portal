namespace PatientPortal.Api.Models;

public class DocumentModel
{
    
    public int Id { get; set; }
    public string FileName { get; set; }
    public string FilePath { get; set; }
    public long FileSize { get; set; }
    public DateTime CreatedAt { get; set; }
}