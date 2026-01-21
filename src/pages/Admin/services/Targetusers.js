import api from "../../../services/api";

export const setTargetService = {
  getAllTarget: async (params = {}) => {
    try {
      const response = await api.get("/captain/captain-configs", { params });
      return response;
    } catch (error) {
      console.error("Error getting targets:", error);
      throw error;
    }
  },
  getTargetbuId: async (id) => {
    try {
      const response = await api.get(`/captain/captain-configs/${id}`);
      return response;
    } catch (error) {
      console.error("Error getting targets:", error);
      throw error;
    }
  },

  createTarget: async (payload) => {
    try {
      const response = await api.post("/captain/captain-configs", payload);
      return response;
    } catch (error) {
      console.error("Error creating target:", error);
      throw error;
    }
  },

  updateTarget: async (id, payload) => {
    try {
      const response = await api.put(`/captain/captain-configs/${id}`, payload);
      return response;
    } catch (error) {
      console.error("Error updating target:", error);
      throw error;
    }
  },

  deleteTarget: async (id) => {
    try {
      const response = await api.delete(`/captain/captain-configs/${id}`);
      return response;
    } catch (error) {
      console.error("Error deleting target:", error);
      throw error;
    }
  },

  restoreTarget: async (id) => {
    try {
      const response = await api.patch(
        `/captain/captain-configs/restore/${id}`
      );
      return response;
    } catch (error) {
      console.error("Error restoring target:", error);
      throw error;
    }
  },
   verifyPasswords: async (payload) => {
    try {
      const response = await api.post("/admin/admins/verify-password", payload);
      return response;
    } catch (error) {
      console.error("Error in verifyPassword:", error.message);
      throw error;
    }
  },
};
