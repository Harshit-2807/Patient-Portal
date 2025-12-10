## 🚀 Overview

Patient Portal is a full-stack web application built for uploading, viewing, downloading, and deleting medical documents.
It includes:

* A **React + Vite + TypeScript** frontend
* An **ASP.NET Core Web API (.NET 8)** backend
* A **PostgreSQL** database for metadata
* Modern UX with drag-and-drop uploads, sorting, modal dialogs, and toast notifications

This project is developed as part of the **Full Stack Developer Assessment**.

---

## 🏗️ **Tech Stack**

### **Frontend**

* React (TypeScript)
* Vite
* Tailwind CSS
* Axios
* react-hot-toast

### **Backend**

* ASP.NET Core Web API (.NET 8)
* Entity Framework Core (Npgsql provider)
* PostgreSQL
* Swagger for API testing (only in development)

### **Tools**

* VS Code / Rider
* Postman
* Git + GitHub

---

## 📁 **Folder Structure**

```
PatientPortal/
│
├── backend/
│   ├── Controllers/
│   ├── Models/
│   ├── Migrations/
│   ├── uploads/                 # Stored PDF files
│   ├── appsettings.json
│   └── Program.cs
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── UploadDocument.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
└── README.md
└── design.md
└── .gitignore
```

---

## 🗄️ **Database Schema**

### Table: **Documents**

| Column    | Type          | Description        |
| --------- | ------------- | ------------------ |
| id        | int (PK)      | Auto-increment     |
| fileName  | text          | Original file name |
| filePath  | text          | Actual file path   |
| fileSize  | long          | Size in bytes      |
| createdAt | timestamp UTC | Time of upload     |

---

## 🎯 **Features**

### ✅ Document Upload

* Modal-based upload dialog
* Drag & drop PDF upload
* MIME validation (PDF only)
* Auto-refresh after upload

### ✅ Document Listing

* Table layout similar to Windows Explorer
* Sorting on:

  * File name
  * File size
  * Created date
* Clean empty state when no files exist

### ✅ Download & Delete

* Download PDF by ID
* Delete removes both:

  * Disk file
  * Database row

### ✅ User Experience Enhancements

* Toast notifications
* Glassmorphic tooltips
* File size in KB with 2 decimal precision
* Fully responsive UI

---

## ▶️ **How to Run the Backend (ASP.NET Core)**

### **1. Enter backend folder**

```sh
cd backend
```

### **2. Update DB connection string**

In `appsettings.json`:

```json
"ConnectionStrings": {
  "DefaultConnection": "Host=localhost;Port=5432;Database=patientdb;Username=postgres;Password=yourpassword;"
}
```

### **3. Apply migrations**

```sh
dotnet ef database update
```

### **4. Run backend**

```sh
dotnet run
```

The API runs on:

```
http://localhost:5109
```

Swagger UI (dev only):

```
http://localhost:5109/swagger
```

---

## ▶️ **How to Run the Frontend (React + Vite)**

### **1. Enter frontend folder**

```sh
cd frontend
```

### **2. Install dependencies**

```sh
npm install
```

### **3. Set API base URL**

Create `.env` file:

```
VITE_API_BASE_URL=http://localhost:5109/documents
```

### **4. Start development server**

```sh
npm start
```

Frontend runs on:

```
http://localhost:5173
```

---

## 🔌 **API Endpoints**

### **POST /documents/upload**

Upload a PDF file

Example (cURL):

```sh
curl -X POST http://localhost:5109/documents/upload \
  -F "file=@report.pdf"
```

---

### **GET /documents**

Retrieve all document metadata

```sh
curl http://localhost:5109/documents
```

---

### **GET /documents/{id}**

Download file by ID

```sh
curl -O http://localhost:5109/documents/3
```

---

### **DELETE /documents/{id}**

Delete a file

```sh
curl -X DELETE http://localhost:5109/documents/3
```

---

## 🧪 **Testing**

You may test the backend through:

* Postman
* curl

Frontend automatically reflects changes after each upload/delete.

---

## 🛡️ **Assumptions**

* Only PDF uploads are allowed.
* Auth is not required (single user system).
* Files stored locally inside `/uploads` folder.
* Actual PDF content is not stored in database—only metadata.
* Max upload size reasonable for medical PDFs (< 10 MB).

---

## 📦 Deployment Notes

For real-world scaling:

* Save files to AWS S3 / Azure Blob
* Serve uploads via CDN
* Add authentication (JWT)
* Add pagination for large file sets
* Move to Docker Compose for full-stack deployment

---

## 🙌 **Author**

[Harshit Patel](https://linkedin.com/in/harshit-patel264)

Full Stack Developer (React + .NET)
