
import api from "./api";
import type { TimeEntry } from "../types/timeEntry";

const timeTrackingService = {
  start: (activityId: number) =>
    api.post<TimeEntry>(
      `/activities/${activityId}/time-entries/start`
    ),

  pause: (activityId: number) =>
    api.post<TimeEntry>(
      `/activities/${activityId}/time-entries/pause`
    ),

  resume: (activityId: number) =>
    api.post<TimeEntry>(
      `/activities/${activityId}/time-entries/resume`
    ),

  stop: (activityId: number) =>
    api.post<TimeEntry>(
      `/activities/${activityId}/time-entries/stop`
    ),

  getAll: (activityId: number) =>
    api.get<TimeEntry[]>(
      `/activities/${activityId}/time-entries`
    ),
};

export default timeTrackingService;
