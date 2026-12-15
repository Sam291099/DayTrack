
export interface TimeEntry {
  id: number;
  activityId: number;
  startTime: string;
  endTime: string | null;
  durationSeconds: number | null;
}
