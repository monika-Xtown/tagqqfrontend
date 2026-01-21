import api from "../../../services/api";

export const publicUrlService = {
  createPublicUrl: async (data) => {
    try {
      const response = await api.post("/enduser/public-url", data);
      return response.data;
    } catch (error) {
      console.error("Error creating Public URL:", error);
      throw error;
    }
  },

  listPublicUrls: async (params = {}) => {
    try {
      const response = await api.get("/enduser/public-url", { params });
      return response.data;
    } catch (error) {
      console.error("Error listing Public URLs:", error);
      throw error;
    }
  },

  getPublicUrlById: async (id, params = {}) => {
    try {
      const response = await api.get(`/enduser/public-url/${id}`, { params });
      return response.data;
    } catch (error) {
      console.error(`Error fetching Public URL ${id}:`, error);
      throw error;
    }
  },

  getEmergencyPublicUrl: async (id) => {
    try {
      const response = await api.get(`/enduser/emergency/${id}`, {
        headers: { Authorization: undefined },
      });
      return response.data;
    } catch (error) {
      console.error(`Error fetching Emergency Public URL ${id}:`, error);
      throw error;
    }
  },

  updatePublicUrl: async (id, data) => {
    try {
      const response = await api.put(`/enduser/public-url/${id}`, data);
      return response.data;
    } catch (error) {
      console.error(`Error updating Public URL ${id}:`, error);
      throw error;
    }
  },

  deletePublicUrl: async (id, force = false) => {
    try {
      const response = await api.delete(`/enduser/public-url/${id}`, {
        params: { force },
      });
      return response.data;
    } catch (error) {
      console.error(`Error deleting Public URL ${id}:`, error);
      throw error;
    }
  },

  bulkDeletePublicUrls: async (params = {}, force = false) => {
    try {
      const response = await api.delete("/enduser/public-url", {
        params: { ...params, force },
      });
      return response.data;
    } catch (error) {
      console.error("Error bulk deleting Public URLs:", error);
      throw error;
    }
  },

  restorePublicUrlById: async (id) => {
    try {
      const response = await api.patch(`/enduser/public-url/${id}/restore`);
      return response.data;
    } catch (error) {
      console.error(`Error restoring Public URL ${id}:`, error);
      throw error;
    }
  },

  bulkRestorePublicUrls: async (params = {}) => {
    try {
      const response = await api.patch(
        "/enduser/public-url/restore",
        {},
        {
          params,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error bulk restoring Public URLs:", error);
      throw error;
    }
  },
};
