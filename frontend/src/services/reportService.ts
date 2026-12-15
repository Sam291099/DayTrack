
import api from "./api";
import type { Report } from "../types/report";

const reportService = {
  getOverview: (startDate: string, endDate: string) =>
    api.get<Report>("/reports/overview", {
      params: {
        startDate,
        endDate,
      },
    }),
};

export default reportService;
