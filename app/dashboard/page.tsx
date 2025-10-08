"use client";

import Dropzone from "@/components/dropzone";
import { FileList } from "@/components/file-list";
import EmptyFiles from "./emptyfiles";
import { useState, useEffect } from "react";
import { useSupabaseClient } from "@/lib/supabase-client";
import { useUser } from "@clerk/nextjs";

export default function Dashboard() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [fileCount, setFileCount] = useState<number | null>(null);
  const client = useSupabaseClient();
  const { user } = useUser();

  useEffect(() => {
    if (!user) return;

    const checkFileCount = async () => {
      try {
        console.log("Checking file count for user:", user.id);
        const { count, error } = await client
          .from("files")
          .select("*", { count: "exact", head: true });

        if (error) {
          console.error("Error checking file count:", error);
          setFileCount(0);
        } else {
          console.log("File count:", count);
          setFileCount(count || 0);
        }
      } catch (err) {
        console.error("Error in checkFileCount:", err);
        setFileCount(0);
      }
    };

    checkFileCount();
  }, [user, refreshTrigger, client]);

  const handleUploadComplete = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="flex flex-col justify-center h-auto gap-16 p-8">
      <Dropzone onUploadComplete={handleUploadComplete} />
      <div className="flex flex-col justify-center h-auto gap-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Your Files</h1>
          {fileCount !== null && fileCount > 0 && (
            <span className="text-sm text-muted-foreground">
              {fileCount} {fileCount === 1 ? "file" : "files"}
            </span>
          )}
        </div>
        {fileCount === 0 ? (
          <EmptyFiles />
        ) : (
          <FileList refreshTrigger={refreshTrigger} />
        )}
      </div>
    </div>
  );
}
