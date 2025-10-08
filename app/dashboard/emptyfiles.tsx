import { FileX } from "lucide-react";

export default function EmptyFiles() {
  return (
    <div className="w-full flex flex-col items-center justify-center gap-4 p-12 border-2 border-border rounded-lg bg-muted/20 min-h-[400px]">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-muted text-muted-foreground">
        <FileX className="w-8 h-8" />
      </div>
      <div className="text-center space-y-2">
        <p className="text-lg font-medium text-foreground">No files uploaded yet</p>
        <p className="text-sm text-muted-foreground">Upload files to get started</p>
      </div>
    </div>
  )
}