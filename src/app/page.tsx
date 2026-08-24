"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Cloud, RefreshCw } from "lucide-react";
import { StorageStats } from "@/components/StorageStats";
import { FileUploader } from "@/components/FileUploader";
import { FileList } from "@/components/FileList";
import { DeleteConfirmModal } from "@/components/DeleteConfirmModal";
import { ToastContainer, ToastMessage, ToastType } from "@/components/Toast";
import { StorageObject } from "@/types/storage";

export default function Home() {
  const [objects, setObjects] = useState<StorageObject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Delete modal state
  const [fileToDelete, setFileToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback(
    (type: ToastType, title: string, description?: string) => {
      const newToast: ToastMessage = {
        id: `${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        type,
        title,
        description,
      };
      setToasts((prev) => [...prev, newToast]);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch objects from backend API
  const fetchObjects = useCallback(
    async (isBackground = false) => {
      if (isBackground) {
        setIsRefreshing(true);
      }

      try {
        const res = await fetch("/api/objects", { cache: "no-store" });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Não foi possível carregar os arquivos.");
        }

        const data: StorageObject[] = await res.json();
        setObjects(data || []);
      } catch (err: unknown) {
        console.error("Error fetching objects:", err);
        const message =
          err instanceof Error
            ? err.message
            : "Falha na conexão com o bucket do Google Cloud Storage.";
        addToast("error", "Erro ao buscar objetos", message);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [addToast]
  );

  useEffect(() => {
    let ignore = false;
    const load = async () => {
      try {
        const res = await fetch("/api/objects", { cache: "no-store" });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Não foi possível carregar os arquivos.");
        }
        const data: StorageObject[] = await res.json();
        if (!ignore) {
          setObjects(data || []);
        }
      } catch (err: unknown) {
        if (!ignore) {
          console.error("Error fetching objects:", err);
          const message =
            err instanceof Error
              ? err.message
              : "Falha na conexão com o bucket do Google Cloud Storage.";
          addToast("error", "Erro ao buscar objetos", message);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    };

    void load();

    return () => {
      ignore = true;
    };
  }, [addToast]);

  // Handle successful file upload
  const handleUploadSuccess = useCallback(
    (filename: string) => {
      addToast("success", "Upload concluído!", `O arquivo "${filename}" foi enviado.`);
      fetchObjects(true);
    },
    [addToast, fetchObjects]
  );

  // Handle upload error
  const handleUploadError = useCallback(
    (filename: string, error: string) => {
      addToast("error", `Falha no upload de "${filename}"`, error);
    },
    [addToast]
  );

  // Trigger delete modal
  const handleDeleteRequest = useCallback((filename: string) => {
    setFileToDelete(filename);
  }, []);

  // Confirm delete
  const handleDeleteConfirm = useCallback(async () => {
    if (!fileToDelete) return;

    setIsDeleting(true);
    try {
      const encoded = encodeURIComponent(fileToDelete);
      const res = await fetch(`/api/objects/${encoded}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Não foi possível remover o arquivo.");
      }

      addToast("success", "Arquivo excluído", `"${fileToDelete}" foi removido do bucket.`);
      setFileToDelete(null);
      fetchObjects(true);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Falha na exclusão.";
      addToast("error", "Erro ao excluir arquivo", message);
    } finally {
      setIsDeleting(false);
    }
  }, [fileToDelete, addToast, fetchObjects]);

  return (
    <div className="min-h-screen bg-zinc-100/60 dark:bg-black text-zinc-900 dark:text-zinc-100 p-3 sm:p-5 lg:p-6 flex flex-col font-sans">
      <div className="max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start flex-1">
        {/* Left Panel: Branding, KPIs & Uploader */}
        <aside className="lg:col-span-5 xl:col-span-4 space-y-4">
          {/* Header Card */}
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-2xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center shadow-2xs shrink-0">
                <Cloud className="w-4.5 h-4.5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                    Cloud Storage
                  </h1>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Google Cloud Platform
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Gerenciador de Armazenamento
                </p>
              </div>
            </div>

            <button
              onClick={() => fetchObjects(true)}
              disabled={isRefreshing || isLoading}
              className={`p-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-opacity duration-200 border border-zinc-200/80 dark:border-zinc-700/80 cursor-pointer ${
                isRefreshing ? "opacity-40 pointer-events-none cursor-wait" : ""
              } disabled:opacity-50`}
              title="Recarregar dados"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Compact Storage KPIs */}
          <StorageStats objects={objects} isLoading={isLoading} />

          {/* Upload Dropzone */}
          <div className="p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-2xs space-y-3">
            <h2 className="text-xs font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
              Enviar Arquivos
            </h2>
            <FileUploader
              onUploadSuccess={handleUploadSuccess}
              onError={handleUploadError}
            />
          </div>
        </aside>

        {/* Right Panel: File Listing & Explorer */}
        <section className="lg:col-span-7 xl:col-span-8 h-full">
          <FileList
            objects={objects}
            isLoading={isLoading}
            onDeleteRequest={handleDeleteRequest}
            onError={(title, description) => addToast("error", title, description)}
          />
        </section>
      </div>

      {/* Modals & Overlays */}
      <DeleteConfirmModal
        isOpen={!!fileToDelete}
        filename={fileToDelete}
        isDeleting={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setFileToDelete(null)}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
