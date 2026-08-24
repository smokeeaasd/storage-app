"use client";

import React from "react";
import { Files, Database, Clock } from "lucide-react";
import { StorageObject } from "@/types/storage";
import { formatBytes, formatDate } from "@/lib/formatters";

interface StorageStatsProps {
  objects: StorageObject[];
  isLoading: boolean;
}

export function StorageStats({ objects, isLoading }: StorageStatsProps) {
  const totalFiles = objects.length;
  const totalBytes = objects.reduce((acc, curr) => acc + (curr.size || 0), 0);

  const lastUpdated = objects.length > 0
    ? objects.reduce((latest, current) => {
        return new Date(current.updated) > new Date(latest.updated) ? current : latest;
      }, objects[0]).updated
    : null;

  return (
    <div className="grid grid-cols-3 gap-2">
      {/* Total Files */}
      <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
            Arquivos
          </span>
          <div className="w-6 h-6 rounded-md bg-blue-500/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Files className="w-3 h-3" />
          </div>
        </div>
        <div className="mt-1">
          {isLoading ? (
            <div className="h-4 w-8 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
          ) : (
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
              {totalFiles.toLocaleString("pt-BR")}
            </p>
          )}
        </div>
      </div>

      {/* Total Storage Used */}
      <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
            Espaço
          </span>
          <div className="w-6 h-6 rounded-md bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Database className="w-3 h-3" />
          </div>
        </div>
        <div className="mt-1">
          {isLoading ? (
            <div className="h-4 w-12 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
          ) : (
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50 tracking-tight truncate">
              {formatBytes(totalBytes)}
            </p>
          )}
        </div>
      </div>

      {/* Last Updated */}
      <div className="p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 shadow-2xs flex flex-col justify-between">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 truncate">
            Último
          </span>
          <div className="w-6 h-6 rounded-md bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Clock className="w-3 h-3" />
          </div>
        </div>
        <div className="mt-1">
          {isLoading ? (
            <div className="h-4 w-12 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
          ) : (
            <p
              className="text-[11px] font-semibold text-zinc-900 dark:text-zinc-100 truncate"
              title={lastUpdated ? formatDate(lastUpdated) : "Nenhum arquivo"}
            >
              {lastUpdated ? formatDate(lastUpdated).split(" às ")[0] : "-"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
