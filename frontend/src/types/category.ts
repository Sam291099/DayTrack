
export interface Category {
  id: number;
  name: string;
  color: string | null;
}

export interface CategoryRequest {
  name: string;
  color: string;
}
