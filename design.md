## # 1. Tech Stack Choices

### **Q1. Frontend Framework — React (with Vite + TypeScript)**

I chose **React** because:

* It is industry-standard for building modern, component-based UIs.
* Vite provides extremely fast dev server & builds.
* TypeScript improves code reliability and maintainability.
* React ecosystem supports UI libraries, animations, drag-and-drop, etc.

---

### **Q2. Backend Framework — ASP.NET Core Web API**

I chose **ASP.NET Core (.NET 8)** because:

* Very fast and production-ready REST API framework.
* Strong typing, built-in validation, and Middleware pipeline.
* Easy file upload handling with `IFormFile`.
* Entity Framework Core integrates cleanly with PostgreSQL.
* First-class cross-platform support.

---

### **Q3. Database — PostgreSQL**

I chose **PostgreSQL** because:

* Reliable relational DB with strong ACID guarantees.
* Better for production or future scaling compared to SQLite.
* Supports JSON, large files metadata, indexing, and strong type system.
* Free, open-source, and widely used in real applications.

---

### **Q4. Scaling to 1000+ users**

If the application grows, I would consider:

* Moving file storage from local disk → **cloud storage** (AWS S3 / Azure Blob).
* Introducing **user authentication** and user-based isolation.
* Adding **pagination** for document listing.
* Using a **reverse proxy** (Nginx) for handling more concurrent API calls.
* Adding **caching** for metadata queries.
* Deploying frontend + backend using Docker containers.

---

## # 2. Architecture Overview

### **System Flow**

```
+-------------+         +-------------------+        +------------------+
|  Frontend   | <-----> | Backend API (C#)  | <----> |  PostgreSQL DB   |
| React + Vite|         | ASP.NET Core      |        | stores metadata  |
+-------------+         +-------------------+        +------------------+
                                    |
                                    |
                           Local uploads/ folder
                          (stores actual PDF files)
```

### **Flow Description**

1. User uploads a PDF → React sends it via multipart/form-data.
2. Backend validates file, saves it to `/uploads`.
3. Metadata (fileName, fileSize, createdAt) stored in PostgreSQL.
4. Frontend lists all files by calling `/documents`.
5. Download triggers a GET request returning the file stream.
6. Delete removes both:

   * file from `/uploads`
   * record from DB

---

## # 3. API Specification (Required Endpoints)

### **POST /documents/upload**

**Description:** Upload a PDF file
**Request:** multipart/form-data
**Response:**

```json
{
  "id": 1,
  "fileName": "report.pdf",
  "fileSize": 23422,
  "createdAt": "2024-12-10T10:20:00Z"
}
```

---

### **GET /documents**

**Description:** List all uploaded documents
**Response:**

```json
[
  {
    "id": 1,
    "fileName": "report.pdf",
    "fileSize": 23422,
    "createdAt": "2024-12-10T10:20:00Z"
  }
]
```

---

### **GET /documents/{id}**

**Description:** Download a specific file
**Response:** binary (PDF stream)

---

### **DELETE /documents/{id}**

**Description:** Delete a file from disk and database
**Response:**

```json
{ "message": "Deleted" }
```

---

## # 4. Data Flow Description

### **Q5. What happens when a file is uploaded?**

1. User selects or drags a PDF into modal.
2. React sends the file to `/documents/upload`.
3. Backend:

   * Validates PDF MIME type.
   * Saves file inside `/uploads`.
   * Extracts metadata:

     * File name
     * File size
     * Current timestamp
   * Stores metadata in PostgreSQL.
4. Backend returns JSON metadata to frontend.
5. Frontend closes modal and refreshes the table.

---

### **What happens when a file is downloaded?**

1. User clicks "Download".
2. React sends `GET /documents/{id}`.
3. Backend:

   * Finds metadata in DB.
   * Retrieves corresponding PDF from `/uploads`.
   * Streams file back as `application/pdf`.
4. Browser downloads the PDF.

---

## # 5. Assumptions

### **Q6. Assumptions Made**

* No authentication is required (single user system) as per assignment.
* Maximum PDF upload size assumed to be **< 10 MB**.
* All files are PDFs — backend checks `application/pdf` MIME type.
* Document names are trusted as provided by client.
* Files are stored locally for this assignment (not cloud).
* Uploads folder always exists or is created automatically.
