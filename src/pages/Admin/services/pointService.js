import api from "../../../services/api";

export const Pointservice = {
  getPoints: async () => {
    try {
      const response = await api.get("/admin/pointscount");
      return response;
    } catch (error) {
      console.error(
        "Error of Fetching points",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};
