import axios from "axios";
import React, { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";

interface DocumentModel {
    id: number;
    fileName: string;
    fileSize: number;
    createdAt: string;
}

export default function UploadDocument() {
    type SortDirection = "asc" | "desc";

    const [file, setFile] = useState<File | null>(null);
    const [documents, setDocuments] = useState<DocumentModel[]>([]);
    const [sortColumn, setSortColumn] = useState<keyof DocumentModel>('createdAt');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [showUploadModal, setShowUploadModal] = useState<boolean>(false);

    const fileInputRef = React.useRef<HTMLInputElement | null>(null);

    const apiBaseUrl: string = import.meta.env.VITE_API_BASE_URL as string;

    const formatDate = (date: string): string =>
        new Date(date).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short'
        });

    const sortDocuments = (docs: DocumentModel[], column: keyof DocumentModel, direction: SortDirection) => {
        return [...docs].sort((a, b) => {
            let valA: any = a[column];
            let valB: any = b[column];

            if (column === 'createdAt') {
                valA = new Date(valA).getTime();
                valB = new Date(valB).getTime();
            }

            if (column === 'fileName') {
                valA = valA.toLowerCase();
                valB = valB.toLowerCase();
            }

            if (valA < valB) return direction === 'asc' ? -1 : 1;
            if (valA > valB) return direction === 'asc' ? 1 : -1;
            return 0;
        });
    };

    const handleSort = (column: keyof DocumentModel) => {
        const nextDirection = sortColumn === column && sortDirection === 'asc' ? 'desc' : 'asc';

        setSortColumn(column);
        setSortDirection(nextDirection);

        setDocuments(prev => sortDocuments(prev, column, nextDirection));
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files.length > 0) {
            setFile(event.target.files[0]);
            toast.success("File selected: " + event.target.files[0].name);
        }
    };

    const handleUpload = async () : Promise<boolean> => {
        if (!file) {
            toast.error("Please select a PDF file to upload.");
            return false;
        }

        const formData: FormData = new FormData();
        formData.append("file", file);

        try {
            await axios.post(`${apiBaseUrl}/upload`, formData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            });

            toast.success("File uploaded successfully");
            setFile(null);
            if(fileInputRef.current)
                fileInputRef.current.value = "";

            await fetchDocuments();
            return true;
        }
        catch (e) {
            toast.error("File upload failed");
            return false;
        }
    }

    const fetchDocuments = async () => {
        const response = await axios.get<DocumentModel[]>(apiBaseUrl);
        setDocuments(response.data);
    }

    const handleDelete = async (id: number) => {
        await axios.delete(`${apiBaseUrl}/${id}`);
        toast.success("Document deleted");
        fetchDocuments();
    }

    const handleDownload = async (id: number, fileName: string) => {
        const response = await axios.get(`${apiBaseUrl}/${id}`, {
            responseType: 'blob'
        });

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        toast.success("Download started");
    };

    const handleDragOver = (event: React.DragEvent) => {
        event.preventDefault();
        setIsDragging(true);
    }

    const handleDragLeave = (event: React.DragEvent) => {
        event.preventDefault();
        setIsDragging(false);
    }

    const handleDrop = (event: React.DragEvent) => {
        event.preventDefault();
        setIsDragging(false);

        const droppedFile = event.dataTransfer.files[0];

        if (!droppedFile) return;

        if (droppedFile.type !== "application/pdf") {
            toast.error("Please drop a valid PDF file.");
            return;
        }
        setFile(droppedFile);
        toast.success("File selected: " + droppedFile.name);
    }

    useEffect(() => {
        fetchDocuments();
    }, []);

    // -----UI-----
    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gray-100">
            <Toaster position="top-right" />

            <div className="bg-white shadow-2xl rounded-2xl p-8 w-full max-w-4xl relative">
                <h1 className="text-3xl font-bold mb-8 text-center">Medical Documents</h1>

                {/* Upload button triggerring modal */}
                <div className="flex justify-end mb-6">
                    <button
                        onClick={() => setShowUploadModal(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition"
                    >
                        Add Document
                    </button>
                </div>

                {/* Table or empty state */}
                {documents.length === 0 ? (
                    <div className="text-center py-12 text-gray-500 text-lg">
                        No documents uploaded yet.
                        <br />
                        <span className="text-sm text-gray-400">
                            Upload your medical documents to get started.
                        </span>
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-xl shadow-lg">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-gray-200 border-b">
                                <tr>
                                    <th
                                        onClick={() => handleSort('fileName')}
                                        className="px-4 py-3 font-medium cursor-pointer hover:bg-gray-300"
                                    >
                                        Name {sortColumn === 'fileName' && (sortDirection === 'asc' ? '▲' : '▼')}
                                    </th>
                                    <th
                                        onClick={() => handleSort('fileSize')}
                                        className="px-4 py-3 font-medium cursor-pointer hover:bg-gray-300"
                                    >
                                        Size (KB) {sortColumn === 'fileSize' && (sortDirection === 'asc' ? '▲' : '▼')}
                                    </th>
                                    <th
                                        onClick={() => handleSort('createdAt')}
                                        className="px-4 py-3 font-medium cursor-pointer hover:bg-gray-300"
                                    >
                                        Uploaded At {sortColumn === 'createdAt' && (sortDirection === 'asc' ? '▲' : '▼')}
                                    </th>
                                    <th className="px-4 py-3 font-medium text-center">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {documents.map((doc) => (
                                    <tr key={doc.id} className="border-b hover:bg-gray-50 transition">
                                        <td className="px-4 py-3">{doc.fileName}</td>
                                        <td className="px-4 py-3">{(doc.fileSize / 1024).toFixed(2)}</td>
                                        <td className="px-4 py-3">{formatDate(doc.createdAt)}</td>
                                        <td className="px-4 py-3 flex gap-4 justify-center">
                                            <button
                                                onClick={() => handleDownload(doc.id, doc.fileName)}
                                                className="text-blue-600 hover:underline"
                                            >
                                                Download
                                            </button>
                                            <button
                                                onClick={() => handleDelete(doc.id)}
                                                className="text-red-600 hover:underline"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Upload modal */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-xl relative">

                        <button
                            onClick={() => setShowUploadModal(false)}
                            className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
                        >
                            ✕
                        </button>

                        <h2 className="text-2xl font-bold mb-6 text-center">
                            Upload PDF
                        </h2>

                        <label
                            htmlFor="fileInput"
                            className={`
                                flex flex-col items-center justify-center w-full h-40
                                rounded-xl border-2 border-dashed transition cursor-pointer mb-6
                                ${isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-100"}
                            `}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                        >
                            <p className="text-gray-600 text-sm">
                                {isDragging ? "Drop your PDF here" : "Drag & drop a PDF file here"}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">or click to browse</p>
                        </label>

                        <input
                            id="fileInput"
                            ref={fileInputRef}
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            onChange={handleFileChange}
                        />

                        <div className="flex items-center justify-between mt-4 mb-2">
                            <p className="text-gray-700 text-sm mb-4">
                                {file ? file.name : "No file selected"}
                            </p>

                            <div className="relative group inline-block">
                                <button
                                    onClick={async () => {
                                        const success = await handleUpload();
                                        if(success)
                                            setShowUploadModal(false);
                                    }}
                                    disabled={!file}
                                    className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition"
                                >
                                    Upload
                                </button>

                                {!file && (
                                    <div className="
                                    absolute left-1/2 -translate-x-1/2 mt-3
                                    px-3 py-2 rounded-xl 
                                    text-xs text-black whitespace-nowrap
                                    bg-white/20 backdrop-blur-md shadow-xl 
                                    border border-white/30
                                    opacity-0 group-hover:opacity-100 
                                    transition-opacity duration-300
                                    pointer-events-none"
                                    >
                                        Please select or drop a PDF file to upload.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}