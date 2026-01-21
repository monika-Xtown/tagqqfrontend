import api from "../../../services/api";

export const VehicleService = {
  getDashboardStats: async (params = {}) => {
    try {
      const response = await api.get("/admin/dashboard-stats", { params });
      return response;
    } catch (error) {
      console.error("Failed to fetch dashboard stats", error);
      throw error;
    }
  },
};
