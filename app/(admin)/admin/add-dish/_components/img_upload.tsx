import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { forwardRef, useImperativeHandle, useState } from "react";
import { FileWithPath, useDropzone } from "react-dropzone";

export type ImgUploadRef = {
  imgFile: FileWithPath;
  error: (msg: string) => void;
};

const ImgUpload = forwardRef<ImgUploadRef, {}>((props, ref) => {
  const [state, setState] = useState<{ status: "ERROR" | "GOOD"; message?: string }>();

  const { getRootProps, getInputProps, acceptedFiles } = useDropzone({
    accept: { "image/jpeg": [".jpeg", ".jpg"], "image/png": [".png"] },
    maxFiles: 1,
    maxSize: 3 * 1024 * 1024, // 3MB
    onDropAccepted: () => setState({ status: "GOOD" }),
    onDropRejected: (rejectedFiles) => {
      setState({ status: "ERROR", message: rejectedFiles[0].errors[0].message });
    },
    validator: (file) => {
      if (file.size > 3 * 1024 * 1024) {
        return {
          code: "file-too-large",
          message: "File size must be less than 3MB",
        };
      }
      if (file.type !== "image/jpeg" && file.type !== "image/png") {
        return {
          code: "file-type-not-supported",
          message: "File type must be jpeg or png",
        };
      }

      return null;
    },
  });

  useImperativeHandle(ref, () => ({
    imgFile: acceptedFiles[0],
    error: (msg: string) => setState({ status: "ERROR", message: msg }),
  }));

  return (
    <div className="flex flex-col gap-3">
      {/* Drag & Drop component */}
      <div
        {...getRootProps()}
        className={cn(
          state?.status === "ERROR" ? "border-red-500" : "border-green-500",
          "text-center border-dashed p-4 rounded border-2",
        )}
      >
        <input {...getInputProps()} />
        <span className="text-sm text-muted-foreground">
          Drag your file to start uploading (max 3MB)
        </span>

        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-muted-foreground">or</span>
          <Separator className="flex-1" />
        </div>

        <Button variant={"outline"} type="button">
          Browse files
        </Button>
      </div>

      {state?.status === "ERROR" && (
        <p className="text-sm font-medium text-destructive">{state.message}</p>
      )}

      {/* Thumbnail */}
      {acceptedFiles.map((file, i) => {
        const preview = URL.createObjectURL(file);

        return (
          <div key={i} className="flex items-center gap-3 border rounded-lg p-3">
            <div className="relative w-[100px] h-[100px]">
              <Image
                src={preview}
                alt="Dish preview"
                fill
                className="object-contain"
                onLoad={() => {
                  // prevent memory leaks
                  URL.revokeObjectURL(preview);
                }}
              />
            </div>
            <div>
              <span className="text-sm">{file.name}</span> <br />
              <span className="text-sm text-muted-foreground">
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
});

ImgUpload.displayName = "ImgUpload";

export default ImgUpload;
