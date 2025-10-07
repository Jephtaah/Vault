"use client";
import DropzoneComponent from "react-dropzone";
import { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { Upload, FileX, AlertCircle, Check } from "lucide-react";

export default function Dropzone() {

  const [loading, setLoading] = useState(false);
  const { isLoaded, isSignedIn, user } = useUser();

  const onDrop = (acceptedFiles: File[]) => {
    acceptedFiles.forEach((file) => {
      const reader = new FileReader();

      reader.onabort = () => console.log("file reading was aborted");
      reader.onerror = () => console.log("file reading failed");
      reader.onload = async () => {
        await uploadPost(file);
      }
      reader.readAsArrayBuffer(file);
    })
  };

  const uploadPost = async (file: File) => {
    if (loading) return;
    if (!user) return;

    setLoading(true);

    // do the upload

    setLoading(false);
  }

  const maxSize = 1024 * 1024 * 20; // 20MB

  return (
    <DropzoneComponent
      minSize={0}
      maxSize={maxSize}
      onDrop={(acceptedFiles) => console.log(acceptedFiles)}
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
                  isDragActive &&
                    !isDragReject &&
                    "bg-primary/20 text-primary scale-110",
                  isDragReject && "bg-red-500/20 text-red-500",
                  isFileTooLarge && "bg-yellow-500/20 text-yellow-500",
                  !isDragActive &&
                    !isDragReject &&
                    !isFileTooLarge &&
                    "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                )}
              >
                {isDragReject ? (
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
                    isDragActive && !isDragReject && "text-primary",
                    isDragReject && "text-red-500",
                    isFileTooLarge && "text-yellow-500",
                    !isDragActive &&
                      !isDragReject &&
                      !isFileTooLarge &&
                      "text-foreground"
                  )}
                >
                  {isDragReject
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
