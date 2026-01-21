
import api from "../../../services/api";

export const PosterService = {
  getPosterList: async (params = {}) => {
    try {
      const response = await api.get("/admin/poster/", { params });
      return response;
    } catch (error) {
      console.error("Error in getPosterList:", error.response?.data || error.message);
      throw error;
    }
  },

  getPosterDetail: async (id) => {
    try {
      const response = await api.get(`/admin/poster/${id}`);
      return response;
    } catch (error) {
      console.error("Error in getPosterDetail:", error);
      throw error;
    }
  },

  createPoster: async (data) => {
    try {
      const isFormData = data instanceof FormData;
      const response = await api.post("/admin/poster/", data, {
        headers: {
          "Content-Type": isFormData ? "multipart/form-data" : "application/json",
        },
      });
      return response;
    } catch (error) {
      console.error("Error in createPoster:", error);
      throw error;
    }
  },

  updatePoster: async (id, formData) => {
    try {
      const response = await api.put(`/admin/poster/${id}/`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response;
    } catch (error) {
      console.error("Error in updatePoster:", error);
      throw error;
    }
  },

  // ✅ Fixed: Correct full route with /api/v1/onscan/
  restorePoster: async (id) => {
    try {
      const response = await api.patch(`/admin/poster/restore/${id}`);
      console.log("✅ Restore API triggered:", response);
      return response;
    } catch (error) {
      console.error("❌ Error in restorePoster:", error.response?.data || error);
      throw error;
    }
  },

  deletePoster: async (id) => {
    try {
      const response = await api.delete(`/admin/poster/hard-delete/${id}`);
      return response;
    } catch (error) {
      console.error("Error in deletePoster:", error);
      throw error;
    }
  },

  softDeletePoster: async (id) => {
    try {
      const response = await api.delete(`/admin/poster/soft-delete/${id}`);
      console.log("🟡 Soft delete API triggered:", response);
      return response;
    } catch (error) {
      console.error("❌ Error in softDeletePoster:", error.response?.data || error);
      throw error;
    }
  },
};
