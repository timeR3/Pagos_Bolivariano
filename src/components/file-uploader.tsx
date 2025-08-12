"use client";

import { cn } from "@/lib/utils";
import { UploadCloud } from "lucide-react";
import React, { useCallback, useState } from "react";
import { useDropzone, type DropzoneOptions } from "react-dropzone";
import { useToast } from "@/hooks/use-toast";


interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  className?: string;
}

export function FileUploader({ onFileSelect, className }: FileUploaderProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const { toast } = useToast();

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        onFileSelect(file);
        setFileName(file.name);
      }
      if (rejectedFiles.length > 0) {
        toast({
          title: "Archivo no válido",
          description: "Por favor, selecciona un archivo con formato PDF.",
          variant: "destructive",
        });
      }
    },
    [onFileSelect, toast]
  );

  const dropzoneOptions: DropzoneOptions = {
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    multiple: false,
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone(dropzoneOptions);

  return (
    <div
      {...getRootProps()}
      className={cn(
        "border-2 border-dashed border-muted-foreground/50 rounded-lg p-8 text-center cursor-pointer transition-colors duration-300 ease-in-out",
        "hover:border-accent hover:bg-accent/10",
        isDragActive && "border-accent bg-accent/20 scale-105 shadow-lg",
        className
      )}
    >
      <input {...getInputProps()} />
      <UploadCloud className={cn("mx-auto h-12 w-12 text-muted-foreground transition-transform", isDragActive && "scale-110 text-accent")} />
      {isDragActive ? (
        <p className="mt-4 font-semibold text-accent">Suelta el archivo aquí...</p>
      ) : (
        <>
          <p className="mt-4 text-foreground">
            Arrastra y suelta tu archivo PDF aquí, o{" "}
            <span className="font-semibold text-accent">haz clic para seleccionarlo</span>.
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            Solo se aceptan archivos PDF. Máximo 300 páginas.
          </p>
        </>
      )}
      {fileName && !isDragActive && (
        <p className="mt-4 text-sm font-medium text-accent animate-in fade-in">Archivo seleccionado: {fileName}</p>
      )}
    </div>
  );
}
