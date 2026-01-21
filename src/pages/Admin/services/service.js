import api from "../../../services/api";

export const userService = {
  createUser: async (payload) => {
    try {
      const response = await api.post("/admin/admins/register", payload);
      return response;
    } catch (error) {
      console.error(
        " Error in createUser:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  loginUser: async (payload) => {
    try {
      const response = await api.post("/admin/admins/login", payload);
      return response;
    } catch (error) {
      console.error(
        " Error in loginUser:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  getAllUsers: async (params) => {
    try {
      const isPDF = params?.export === "pdf";

      const response = await api.get("/admin/admins", {
        params,
        responseType: isPDF ? "blob" : "json", // ← key change
      });

      return response;
    } catch (error) {
      console.error(
        "Error in getAllUsers:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  getUserProfile: async () => {
    try {
      const response = await api.get("/admin/admins/me");
      return response;
    } catch (error) {
      console.error(
        " Error in getUserProfile:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  updateUser: async (id, payload) => {
    try {
      const response = await api.put(`/admin/admins/${id}`, payload);
      return response;
    } catch (error) {
      console.error(
        " Error in updateUser:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  deleteUser: async (id) => {
    try {
      const response = await api.delete(`/admin/admins/${id}`);
      return response;
    } catch (error) {
      console.error(
        " Error in deleteUser:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};

export const profileService = {
  createProfile: async (payload) => {
    try {
      const response = await api.post("/profile", payload);
      return response;
    } catch (error) {
      console.error(" Error in Create Profile:", error.message);
    }
  },

  getProfile: async (params) => {
    try {
      const response = await api.get("/profile", { params });
      return response;
    } catch (error) {
      console.error(" Error in Get Profile:", error.message);
    }
  },
};
