"use client";

import { useSupabaseClient } from "@/lib/supabase-client";
import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Trash2, File, Loader2, FileText, FileImage, FileArchive, FileAudio, FileVideo, Eye, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface FileRecord {
  id: string;
  user_id: string;
  file_name: string;
  file_size: number;
  file_type: string;
  storage_path: string;
  created_at: string;
}

interface FileListProps {
  refreshTrigger?: number;
}

export function FileList({ refreshTrigger }: FileListProps) {
  const client = useSupabaseClient();
  const { user } = useUser();
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteFileId, setDeleteFileId] = useState<string | null>(null);
  const [viewFileId, setViewFileId] = useState<string | null>(null);
  const [downloadFileId, setDownloadFileId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [viewUrl, setViewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    loadFiles();
  }, [user, refreshTrigger]);

  const loadFiles = async () => {
    if (!user) return;

    setLoading(true);
    try {
      console.log("Loading files for user:", user.id);
      console.log("Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);

      const { data, error } = await client
        .from("files")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching files:", error);
        console.error("Error details:", JSON.stringify(error, null, 2));
        toast.error(`Failed to load files: ${error.message || 'Unknown error'}`);
        setFiles([]);
      } else {
        console.log("Files loaded successfully:", data?.length || 0);
        setFiles(data || []);
      }
    } catch (err) {
      console.error("Error loading files:", err);
      toast.error("Failed to load files");
      setFiles([]);
    } finally {
      setLoading(false);
    }
  };

  const confirmDownload = (fileId: string) => {
    setDownloadFileId(fileId);
  };

  const downloadFile = async () => {
    if (!downloadFileId) return;

    const file = files.find((f) => f.id === downloadFileId);
    if (!file) return;

    setDownloading(true);
    const toastId = toast.loading(`Downloading ${file.file_name}...`);

    try {
      const { data, error } = await client.storage
        .from("vault-files")
        .download(file.storage_path);

      if (error) {
        console.error("Error downloading file:", error);
        throw new Error(error.message);
      }

      // Create download link
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.file_name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success(`${file.file_name} downloaded successfully`, { id: toastId });
    } catch (err) {
      console.error("Download error:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
      toast.error(`Failed to download file: ${errorMessage}`, { id: toastId });
    } finally {
      setDownloading(false);
      setDownloadFileId(null);
    }
  };

  const confirmDelete = (fileId: string) => {
    setDeleteFileId(fileId);
  };

  const confirmView = async (fileId: string) => {
    const file = files.find((f) => f.id === fileId);
    if (!file) return;

    try {
      // Create a signed URL for viewing (expires in 1 hour)
      const { data, error } = await client.storage
        .from("vault-files")
        .createSignedUrl(file.storage_path, 3600);

      if (error) {
        console.error("Error creating signed URL:", error);
        toast.error("Failed to generate preview link");
        return;
      }

      setViewUrl(data.signedUrl);
      setViewFileId(fileId);
    } catch (err) {
      console.error("View error:", err);
      toast.error("Failed to generate preview link");
    }
  };

  const openFileInNewTab = () => {
    if (viewUrl) {
      window.open(viewUrl, "_blank", "noopener,noreferrer");
      toast.success("File opened in new tab");
      setViewFileId(null);
      setViewUrl(null);
    }
  };

  const deleteFile = async () => {
    if (!deleteFileId) return;

    const file = files.find((f) => f.id === deleteFileId);
    if (!file) return;

    setDeleting(true);
    const toastId = toast.loading(`Deleting ${file.file_name}...`);

    try {
      // Delete from storage first
      const { error: storageError } = await client.storage
        .from("vault-files")
        .remove([file.storage_path]);

      if (storageError) {
        console.error("Error deleting from storage:", storageError);
        throw new Error(storageError.message);
      }

      // Delete from database
      const { error: dbError } = await client
        .from("files")
        .delete()
        .eq("id", deleteFileId);

      if (dbError) {
        console.error("Error deleting from database:", dbError);
        throw new Error(dbError.message);
      }

      // Update local state
      setFiles(files.filter((f) => f.id !== deleteFileId));
      toast.success(`${file.file_name} deleted successfully`, { id: toastId });
    } catch (err) {
      console.error("Delete error:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
      toast.error(`Failed to delete file: ${errorMessage}`, { id: toastId });
    } finally {
      setDeleting(false);
      setDeleteFileId(null);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) return <FileImage className="w-5 h-5" />;
    if (fileType.startsWith("video/")) return <FileVideo className="w-5 h-5" />;
    if (fileType.startsWith("audio/")) return <FileAudio className="w-5 h-5" />;
    if (fileType.includes("pdf") || fileType.includes("document") || fileType.includes("text"))
      return <FileText className="w-5 h-5" />;
    if (fileType.includes("zip") || fileType.includes("rar") || fileType.includes("tar"))
      return <FileArchive className="w-5 h-5" />;
    return <File className="w-5 h-5" />;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading your files...</p>
      </div>
    );
  }

  if (files.length === 0) {
    return null; // EmptyFiles component will show in dashboard
  }

  return (
    <>
      <div className="space-y-3">
        {files.map((file) => (
          <Card key={file.id} className="p-4 hover:border-primary/50 transition-colors">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
                  {getFileIcon(file.file_type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{file.file_name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{formatFileSize(file.file_size)}</span>
                    <span>•</span>
                    <span>{formatDate(file.created_at)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => confirmView(file.id)}
                  className="gap-2"
                >
                  <Eye className="w-4 h-4" />
                  View
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => confirmDownload(file.id)}
                  className="gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => confirmDelete(file.id)}
                  className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Download File Confirmation Dialog */}
      <Dialog open={downloadFileId !== null} onOpenChange={() => setDownloadFileId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Download File</DialogTitle>
            <DialogDescription>
              This file will be downloaded to your device&apos;s default download location. Make sure you have enough storage space available.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {downloadFileId && (
              <div className="flex items-center gap-3 p-3 border rounded-lg bg-muted/20">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
                  {getFileIcon(files.find(f => f.id === downloadFileId)?.file_type || "")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {files.find(f => f.id === downloadFileId)?.file_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(files.find(f => f.id === downloadFileId)?.file_size || 0)} • Will be saved to Downloads
                  </p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDownloadFileId(null)}
              disabled={downloading}
            >
              Cancel
            </Button>
            <Button onClick={downloadFile} disabled={downloading} className="gap-2">
              {downloading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Download to Device
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* View File Confirmation Dialog */}
      <Dialog open={viewFileId !== null} onOpenChange={() => {
        setViewFileId(null);
        setViewUrl(null);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Open File in New Tab</DialogTitle>
            <DialogDescription>
              This will open the file in a new browser tab. The file will be viewable for 1 hour via a secure temporary link.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {viewFileId && (
              <div className="flex items-center gap-3 p-3 border rounded-lg bg-muted/20">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground">
                  {getFileIcon(files.find(f => f.id === viewFileId)?.file_type || "")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {files.find(f => f.id === viewFileId)?.file_name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(files.find(f => f.id === viewFileId)?.file_size || 0)}
                  </p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setViewFileId(null);
                setViewUrl(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={openFileInNewTab} className="gap-2">
              <ExternalLink className="w-4 h-4" />
              Open in New Tab
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete File Confirmation Dialog */}
      <Dialog open={deleteFileId !== null} onOpenChange={() => setDeleteFileId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete File</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this file? This action cannot be undone and will permanently remove the file from your vault.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            {deleteFileId && (
              <div className="flex items-center gap-3 p-3 border border-red-200 rounded-lg bg-red-50">
                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center text-red-600">
                  {getFileIcon(files.find(f => f.id === deleteFileId)?.file_type || "")}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate text-red-900">
                    {files.find(f => f.id === deleteFileId)?.file_name}
                  </p>
                  <p className="text-xs text-red-600">
                    {formatFileSize(files.find(f => f.id === deleteFileId)?.file_size || 0)}
                  </p>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteFileId(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              onClick={deleteFile}
              disabled={deleting}
              className="bg-red-600 hover:bg-red-700 text-white gap-2"
            >
              {deleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" />
                  Delete File
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
