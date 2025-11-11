export interface Chip {
  id?: string;
  company: string;
  application: string;
  name: string;
  size: string;
  process: string;
  packaging: 'Chiplet' | 'CoWoS' | 'CPO' | 'Normal';
  releaseDate: string;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ChipFormData {
  company: string;
  application: string;
  name: string;
  size: string;
  process: string;
  packaging: 'Chiplet' | 'CoWoS' | 'CPO' | 'Normal';
  releaseDate: string;
  notes?: string;
}

export interface ChipQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  company?: string;
  application?: string;
  packaging?: string;
  name?: string;
}

export interface ChipQueryResult {
  data: Chip[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}