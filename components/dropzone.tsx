"use client";
import DropzoneComponent from "react-dropzone";
import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { Upload, FileX, AlertCircle, Check, Loader2 } from "lucide-react";
import { useSupabaseClient } from "@/lib/supabase-client";
import { toast } from "sonner";

interface DropzoneProps {
  onUploadComplete?: () => void;
}

export default function Dropzone({ onUploadComplete }: DropzoneProps) {
  const [loading, setLoading] = useState(false);
  const { isLoaded, isSignedIn, user } = useUser();
  const client = useSupabaseClient();

  const onDrop = (acceptedFiles: File[]) => {
    if (!user) {
      toast.error("You must be signed in to upload files");
      return;
    }

    acceptedFiles.forEach((file) => {
      uploadPost(file);
    });
  };

  const uploadPost = async (file: File) => {
    if (loading) return;
    if (!user) {
      toast.error("You must be signed in to upload files");
      return;
    }

    setLoading(true);
    const toastId = toast.loading(`Uploading ${file.name}...`);

    try {
      console.log("Starting upload for:", file.name);
      console.log("User ID:", user.id);
      console.log("Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL);

      const fileName = `${Date.now()}_${file.name}`;
      const filePath = `${user.id}/${fileName}`;
      console.log("Upload path:", filePath);

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await client.storage
        .from("vault-files")
        .upload(filePath, file);

      if (uploadError) {
        console.error("Storage upload error:", uploadError);
        console.error("Upload error details:", JSON.stringify(uploadError, null, 2));
        throw new Error(uploadError.message);
      }

      console.log("Storage upload successful:", uploadData);

      // Save metadata to database
      const { data: dbData, error: dbError } = await client.from("files").insert({
        user_id: user.id,
        file_name: file.name,
        file_size: file.size,
        file_type: file.type || "application/octet-stream",
        storage_path: filePath,
      });

      if (dbError) {
        console.error("Database insert error:", dbError);
        console.error("DB error details:", JSON.stringify(dbError, null, 2));
        // Clean up uploaded file if database insert fails
        await client.storage.from("vault-files").remove([filePath]);
        throw new Error(dbError.message);
      }

      console.log("Database insert successful:", dbData);
      toast.success(`${file.name} uploaded successfully`, { id: toastId });

      // Trigger refresh of file list
      if (onUploadComplete) {
        onUploadComplete();
      }
    } catch (err) {
      console.error("Error uploading file:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
      toast.error(`Failed to upload ${file.name}: ${errorMessage}`, { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  const maxSize = 1024 * 1024 * 20; // 20MB

  return (
    <DropzoneComponent
      minSize={0}
      maxSize={maxSize}
      onDrop={onDrop}
      disabled={loading}
    >
      {({
        getRootProps,
        getInputProps,
        isDragActive,
        isDragReject,
        fileRejections,
      }) => {
        const isFileTooLarge =
          fileRejections.length > 0 && fileRejections[0].file.size > maxSize;
        return (
          <section className="w-full">
            <div
              {...getRootProps()}
              className={cn(
                "relative w-full h-64 border-2 border-border rounded-lg transition-all duration-200 ease-in-out cursor-pointer group",
                "flex flex-col items-center justify-center gap-4 p-8",
                "hover:border-primary/50 hover:bg-primary/5",
                loading && "opacity-50 cursor-not-allowed pointer-events-none",
                isDragActive &&
                  !isDragReject &&
                  "border-primary bg-primary/10 scale-[1.02]",
                isDragReject && "border-red-500 bg-red-500/10",
                isFileTooLarge && "border-yellow-500 bg-yellow-500/10",
                !isDragActive &&
                  !isDragReject &&
                  !isFileTooLarge &&
                  "border-border bg-muted/20"
              )}
            >
              <input {...getInputProps()} />

              {/* Icon */}
              <div
                className={cn(
                  "flex items-center justify-center w-16 h-16 rounded-full transition-all duration-200",
                  loading && "bg-primary/20 text-primary",
                  isDragActive &&
                    !isDragReject &&
                    !loading &&
                    "bg-primary/20 text-primary scale-110",
                  isDragReject && "bg-red-500/20 text-red-500",
                  isFileTooLarge && "bg-yellow-500/20 text-yellow-500",
                  !isDragActive &&
                    !isDragReject &&
                    !isFileTooLarge &&
                    !loading &&
                    "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                )}
              >
                {loading ? (
                  <Loader2 className="w-8 h-8 animate-spin" />
                ) : isDragReject ? (
                  <FileX className="w-8 h-8" />
                ) : isFileTooLarge ? (
                  <AlertCircle className="w-8 h-8" />
                ) : isDragActive ? (
                  <Check className="w-8 h-8" />
                ) : (
                  <Upload className="w-8 h-8" />
                )}
              </div>

              {/* Main Text */}
              <div className="text-center space-y-2">
                <p
                  className={cn(
                    "text-lg font-medium transition-colors",
                    loading && "text-primary",
                    isDragActive && !isDragReject && !loading && "text-primary",
                    isDragReject && "text-red-500",
                    isFileTooLarge && "text-yellow-500",
                    !isDragActive &&
                      !isDragReject &&
                      !isFileTooLarge &&
                      !loading &&
                      "text-foreground"
                  )}
                >
                  {loading
                    ? "Uploading file..."
                    : isDragReject
                    ? "File type not accepted"
                    : isFileTooLarge
                    ? "File is too large"
                    : isDragActive
                    ? "Drop to upload this file!"
                    : "Drop files here or click to browse"}
                </p>

                {!isDragActive && !isDragReject && !isFileTooLarge && (
                  <p className="text-sm text-muted-foreground">
                    Maximum file size: 20MB
                  </p>
                )}

                {isFileTooLarge && (
                  <p className="text-sm text-yellow-600">
                    Please select a file smaller than 20MB
                  </p>
                )}

                {isDragReject && (
                  <p className="text-sm text-red-600">
                    Please try a different file type
                  </p>
                )}
              </div>

              {/* Upload hint */}
              {!isDragActive && !isDragReject && !isFileTooLarge && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
                  <span>Drag & drop or click to select</span>
                  <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
                </div>
              )}
            </div>
          </section>
        );
      }}
    </DropzoneComponent>
  );
}
