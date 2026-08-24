"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  File,
  FileText,
  FileCode2,
  FileArchive,
  Image as ImageIcon,
  Music,
  Video,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  LayoutList,
  LayoutGrid,
} from "lucide-react";
import { StorageObject, SortField, SortDirection } from "@/types/storage";
import { formatBytes, formatDate, getFileCategory, FileCategory } from "@/lib/formatters";

interface FileListProps {
  objects: StorageObject[];
  isLoading: boolean;
  onDeleteRequest: (filename: string) => void;
  onError: (title: string, description: string) => void;
}

export function FileList({
  objects,
  isLoading,
  onDeleteRequest,
  onError,
}: FileListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<SortField>("updated");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [downloadingFile, setDownloadingFile] = useState<string | null>(null);

  // Filter and Sort
  const filteredAndSortedObjects = useMemo(() => {
    let result = [...objects];

    // Filter by name
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((obj) => obj.name.toLowerCase().includes(query));
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === "name") {
        comparison = a.name.localeCompare(b.name);
      } else if (sortField === "size") {
        comparison = (a.size || 0) - (b.size || 0);
      } else if (sortField === "updated") {
        comparison = new Date(a.updated).getTime() - new Date(b.updated).getTime();
      }

      return sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [objects, searchQuery, sortField, sortDirection]);

  const handleDownload = async (filename: string) => {
    setDownloadingFile(filename);
    try {
      const encoded = encodeURIComponent(filename);
      const res = await fetch(`/api/objects/${encoded}/signed-url`);

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Erro ao obter link de acesso.");
      }

      const data = await res.json();
      if (data.url) {
        const a = document.createElement("a");
        a.href = data.url;
        a.download = filename;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Não foi possível acessar o arquivo.";
      onError("Erro de Acesso", message);
    } finally {
      setDownloadingFile(null);
    }
  };

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getCategoryIcon = (category: FileCategory) => {
    switch (category) {
      case "image":
        return <ImageIcon className="w-3.5 h-3.5 text-purple-500" />;
      case "pdf":
        return <FileText className="w-3.5 h-3.5 text-rose-500" />;
      case "document":
        return <FileText className="w-3.5 h-3.5 text-blue-500" />;
      case "code":
        return <FileCode2 className="w-3.5 h-3.5 text-emerald-500" />;
      case "archive":
        return <FileArchive className="w-3.5 h-3.5 text-amber-500" />;
      case "audio":
        return <Music className="w-3.5 h-3.5 text-pink-500" />;
      case "video":
        return <Video className="w-3.5 h-3.5 text-indigo-500" />;
      default:
        return <File className="w-3.5 h-3.5 text-zinc-400" />;
    }
  };

  const renderSortHeader = (field: SortField, label: string, widthClass: string) => {
    const isCurrent = sortField === field;
    return (
      <th
        scope="col"
        onClick={() => toggleSort(field)}
        className={`${widthClass} px-3.5 py-2.5 cursor-pointer select-none group transition-colors ${
          isCurrent
            ? "text-zinc-900 dark:text-zinc-100 font-bold"
            : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 font-semibold"
        }`}
      >
        <div className="inline-flex items-center gap-1.5 min-w-0">
          <span className="truncate">{label}</span>
          {isCurrent ? (
            sortDirection === "asc" ? (
              <ArrowUp className="w-3 h-3 text-current shrink-0" />
            ) : (
              <ArrowDown className="w-3 h-3 text-current shrink-0" />
            )
          ) : (
            <ArrowUpDown className="w-3 h-3 text-current opacity-30 group-hover:opacity-80 shrink-0 transition-opacity" />
          )}
        </div>
      </th>
    );
  };

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-4 sm:p-5 shadow-2xs flex flex-col h-full space-y-4">
      {/* Controls: Header, Search & View Mode */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-3 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
            Explorador de Arquivos
          </h2>
          <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700">
            {isLoading ? "..." : filteredAndSortedObjects.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrar arquivos por nome..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition-all"
            />
          </div>

          {/* View Toggle (Table / Grid) */}
          <div className="flex items-center bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-0.5 shrink-0">
            <button
              onClick={() => setViewMode("table")}
              className={`p-1 rounded-md transition-colors ${
                viewMode === "table"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs"
                  : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              }`}
              title="Visualização em Tabela"
            >
              <LayoutList className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1 rounded-md transition-colors ${
                viewMode === "grid"
                  ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-2xs"
                  : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              }`}
              title="Visualização em Grade"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Table View */}
      {viewMode === "table" && (
        <div className="flex-1 overflow-x-auto rounded-xl border border-zinc-100 dark:border-zinc-800/80 min-h-[220px]">
          <table className="w-full text-left text-xs table-fixed">
            <thead className="bg-zinc-50/75 dark:bg-zinc-900 border-b border-zinc-100 dark:border-zinc-800 uppercase text-[10px] tracking-wider sticky top-0">
              <tr>
                {renderSortHeader("name", "Arquivo", "w-[38%] min-w-[130px]")}
                {renderSortHeader("size", "Tamanho", "w-24 sm:w-28")}
                {renderSortHeader("updated", "Modificado", "w-32 sm:w-44")}
                <th scope="col" className="w-28 sm:w-36 px-3.5 py-2.5 text-right font-semibold text-zinc-500 dark:text-zinc-400">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
              {isLoading ? (
                // Fixed Skeleton Rows inside tbody
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-3.5 py-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 bg-zinc-200 dark:bg-zinc-800 rounded-md shrink-0" />
                        <div className="h-3.5 bg-zinc-200 dark:bg-zinc-800 rounded w-3/4 max-w-[160px]" />
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-12" />
                    </td>
                    <td className="px-3.5 py-2.5">
                      <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-20" />
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <div className="h-5 bg-zinc-200 dark:bg-zinc-800 rounded w-14 ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredAndSortedObjects.length === 0 ? (
                // Empty State Row inside tbody
                <tr>
                  <td colSpan={4} className="px-3.5 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mb-2">
                        <File className="w-5 h-5" />
                      </div>
                      {searchQuery ? (
                        <>
                          <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                            Nenhum arquivo correspondente
                          </p>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                            Não encontramos nenhum objeto com o termo &quot;{searchQuery}&quot;.
                          </p>
                        </>
                      ) : (
                        <>
                          <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                            Bucket vazio
                          </p>
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 max-w-xs">
                            Nenhum arquivo no bucket. Arraste arquivos no painel ao lado para começar.
                          </p>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredAndSortedObjects.map((file) => {
                  const category = getFileCategory(file.name);
                  const isDownloading = downloadingFile === file.name;

                  return (
                    <tr
                      key={file.name}
                      className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors group"
                    >
                      {/* Name & Icon */}
                      <td className="px-3.5 py-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-md bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center shrink-0 border border-zinc-200/50 dark:border-zinc-700/50">
                            {getCategoryIcon(category)}
                          </div>
                          <p className="font-medium text-zinc-900 dark:text-zinc-100 truncate text-xs min-w-0" title={file.name}>
                            {file.name}
                          </p>
                        </div>
                      </td>

                      {/* Size */}
                      <td className="px-3.5 py-2 text-zinc-500 dark:text-zinc-400 font-mono text-[11px] whitespace-nowrap truncate">
                        {formatBytes(file.size)}
                      </td>

                      {/* Modified Date */}
                      <td className="px-3.5 py-2 text-zinc-500 dark:text-zinc-400 text-[11px] whitespace-nowrap truncate">
                        {formatDate(file.updated)}
                      </td>

                      {/* Actions */}
                      <td className="px-3.5 py-2 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2.5">
                          {/* Access Button */}
                          <button
                            onClick={() => handleDownload(file.name)}
                            disabled={isDownloading}
                            className={`text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline transition-all cursor-pointer ${
                              isDownloading ? "opacity-30 pointer-events-none cursor-wait" : ""
                            }`}
                            title="Acessar arquivo"
                          >
                            {isDownloading ? "Acessando..." : "Acessar"}
                          </button>

                          {/* Delete Button */}
                          <button
                            onClick={() => onDeleteRequest(file.name)}
                            className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline transition-colors cursor-pointer"
                            title="Excluir arquivo"
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Grid View */}
      {viewMode === "grid" && (
        <div className="min-h-[220px]">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 overflow-y-auto">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 animate-pulse space-y-3"
                >
                  <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                    <div className="space-y-1.5 flex-1">
                      <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-3/4" />
                      <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3" />
                    </div>
                  </div>
                  <div className="pt-2 border-t border-zinc-200/60 dark:border-zinc-800 flex justify-between items-center">
                    <div className="h-2.5 bg-zinc-200 dark:bg-zinc-800 rounded w-16" />
                    <div className="h-5 bg-zinc-200 dark:bg-zinc-800 rounded w-12" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredAndSortedObjects.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[200px]">
              <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 mb-2.5">
                <File className="w-5 h-5" />
              </div>
              {searchQuery ? (
                <>
                  <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    Nenhum arquivo correspondente
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Não encontramos nenhum objeto com o termo &quot;{searchQuery}&quot;.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                    Bucket vazio
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5 max-w-xs">
                    Nenhum arquivo no bucket. Arraste arquivos no painel ao lado para começar.
                  </p>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 overflow-y-auto">
              {filteredAndSortedObjects.map((file) => {
                const category = getFileCategory(file.name);
                const isDownloading = downloadingFile === file.name;

                return (
                  <div
                    key={file.name}
                    className="p-3 rounded-xl border border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 flex flex-col justify-between transition-all hover:border-zinc-300 dark:hover:border-zinc-700"
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-white dark:bg-zinc-800 flex items-center justify-center shrink-0 border border-zinc-200/60 dark:border-zinc-700/60">
                        {getCategoryIcon(category)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate" title={file.name}>
                          {file.name}
                        </p>
                        <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-mono mt-0.5">
                          {formatBytes(file.size)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 pt-2 border-t border-zinc-200/60 dark:border-zinc-800 flex items-center justify-between">
                      <span className="text-[10px] text-zinc-400">
                        {formatDate(file.updated)}
                      </span>

                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => handleDownload(file.name)}
                          disabled={isDownloading}
                          className={`text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline transition-all cursor-pointer ${
                            isDownloading ? "opacity-30 pointer-events-none cursor-wait" : ""
                          }`}
                          title="Acessar arquivo"
                        >
                          {isDownloading ? "Acessando..." : "Acessar"}
                        </button>
                        <button
                          onClick={() => onDeleteRequest(file.name)}
                          className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline transition-colors cursor-pointer"
                          title="Excluir"
                        >
                          Excluir
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
