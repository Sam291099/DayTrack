
export interface Goal {
  id: number;
  title: string;
  targetMinutes: number;
  goalDate: string;
  createdAt: string;
}

export interface GoalRequest {
  title: string;
  targetMinutes: number;
  goalDate: string;
}
