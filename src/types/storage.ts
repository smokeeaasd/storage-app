export interface StorageObject {
  name: string;
  size: number;
  updated: string;
}

export interface UploadItem {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  errorMessage?: string;
}

export type SortField = 'name' | 'size' | 'updated';
export type SortDirection = 'asc' | 'desc';
