"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, FileUp, Loader2, CheckCircle2, AlertCircle, X, Plus } from "lucide-react";
import { UploadItem } from "@/types/storage";
import { formatBytes } from "@/lib/formatters";

interface FileUploaderProps {
  onUploadSuccess: (filename: string) => void;
  onError: (filename: string, error: string) => void;
}

export function FileUploader({ onUploadSuccess, onError }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadQueue, setUploadQueue] = useState<UploadItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  const handleFiles = (files: File[]) => {
    const newItems: UploadItem[] = files.map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      file,
      progress: 0,
      status: "pending",
    }));

    setUploadQueue((prev) => [...newItems, ...prev]);

    newItems.forEach((item) => {
      uploadFile(item);
    });
  };

  const uploadFile = async (item: UploadItem) => {
    setUploadQueue((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, status: "uploading", progress: 30 } : i))
    );

    try {
      const formData = new FormData();
      formData.append("file", item.file);

      const response = await fetch("/api/objects", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Erro ao realizar upload.");
      }

      setUploadQueue((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, status: "success", progress: 100 } : i))
      );

      onUploadSuccess(item.file.name);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Falha no envio do arquivo.";
      setUploadQueue((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, status: "error", progress: 0, errorMessage: message } : i
        )
      );
      onError(item.file.name, message);
    }
  };

  const removeQueueItem = (id: string) => {
    setUploadQueue((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCompleted = () => {
    setUploadQueue((prev) =>
      prev.filter((item) => item.status === "uploading" || item.status === "pending")
    );
  };

  const hasCompleted = uploadQueue.some((i) => i.status === "success" || i.status === "error");

  return (
    <div className="space-y-3">
      {/* Drag & Drop Box */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative cursor-pointer rounded-xl border-2 border-dashed p-5 text-center flex flex-col items-center justify-center transition-opacity duration-200 ${
          isDragging
            ? "border-blue-500 bg-blue-500/5 dark:bg-blue-500/10 opacity-70"
            : "border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/30 opacity-90 hover:opacity-100"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileSelect}
          className="hidden"
        />

        <div className="w-10 h-10 mb-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
          <UploadCloud className="w-5 h-5" />
        </div>

        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
          Arraste e solte arquivos aqui
        </p>
        <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
          ou clique para selecionar do dispositivo
        </p>

        <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-2xs">
          <Plus className="w-3 h-3" />
          <span>Escolher arquivos</span>
        </div>
      </div>

      {/* Upload Queue Details */}
      {uploadQueue.length > 0 && (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5">
              <FileUp className="w-3.5 h-3.5 text-blue-500" />
              Fila ({uploadQueue.length})
            </span>
            {hasCompleted && (
              <button
                onClick={clearCompleted}
                className="text-[11px] text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
              >
                Limpar concluídos
              </button>
            )}
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {uploadQueue.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-2 rounded-lg bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-100 dark:border-zinc-800/80 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0 flex-1 mr-2">
                  {item.status === "uploading" && (
                    <Loader2 className="w-3.5 h-3.5 text-blue-500 animate-spin shrink-0" />
                  )}
                  {item.status === "success" && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  )}
                  {item.status === "error" && (
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  )}
                  {item.status === "pending" && (
                    <div className="w-3.5 h-3.5 rounded-full border-2 border-zinc-300 dark:border-zinc-600 shrink-0" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-medium text-zinc-800 dark:text-zinc-200 truncate">
                      {item.file.name}
                    </p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      {formatBytes(item.file.size)}
                      {item.status === "error" && item.errorMessage && (
                        <span className="text-rose-500 ml-1 font-medium">
                          • {item.errorMessage}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {item.status === "uploading" && (
                    <span className="text-zinc-500 font-mono text-[10px]">Enviando...</span>
                  )}
                  {item.status === "success" && (
                    <span className="text-emerald-600 dark:text-emerald-400 font-medium text-[10px]">
                      OK
                    </span>
                  )}
                  <button
                    onClick={() => removeQueueItem(item.id)}
                    className="p-0.5 rounded text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
                    title="Remover"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
