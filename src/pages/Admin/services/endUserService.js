import api from "../../../services/api";

export const userService = {
  createUser: async (payload) => {
    try {
      const response = await api.post("/enduser/users/register", payload);
      return response;
    } catch (error) {
      console.error(" Error in createUser:", error.message);
    }
  },
  getUsers: async (params) => {
    try {
      const isPDF = params?.export === "pdf";

      const response = await api.get("/enduser/users", {
        params,
        responseType: isPDF ? "blob" : "json", 
      });

      return response;
    } catch (error) {
      console.error("Error in getUsers:", error.message);
      throw error;
    }
  },

  updateUser: async (id, payload) => {
    try {
      const response = await api.put(`/enduser/users/${id}`, payload);
      return response;
    } catch (error) {
      console.error(" Error in updateUser:", error.message);
    }
  },
  deleteUser: async (id) => {
    try {
      const response = await api.delete(`/enduser/users/${id}`);
      return response;
    } catch (error) {
      console.error(" Error in deleteUser:", error.message);
    }
  },
  getUserById: async (id) => {
    try {
      const response = await api.get(`/enduser/users/${id}`);
      return response;
    } catch (error) {
      console.error(" Error in getUserById:", error.message);
    }
  },
  restoreUser: async (id) => {
    try {
      const response = await api.patch(`/enduser/users/restore/${id}`);
      return response;
    } catch (error) {
      console.error(
        " Error in restoreUser:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};

export const profileService = {
  createProfile: async (payload) => {
    try {
      const response = await api.post("/enduser/profile", payload);
      return response;
    } catch (error) {
      console.error(" Error in Create Profile:", error.message);
    }
  },

  getProfile: async (params) => {
    try {
      const response = await api.get("/enduser/profile", { params });
      return response;
    } catch (error) {
      console.error(" Error in Get Profile:", error.message);
    }
  },

  updateProfile: async (id, payload) => {
    try {
      const response = await api.put(`/enduser/profile/${id}`, payload);
      return response;
    } catch (error) {
      console.error(" Error in Create Profile:", error.message);
    }
  },
};

export const VechicleService = {
  VerifyVechicle: async (payload) => {
    try {
      const response = await api.post("/enduser/rc-full", payload);
      return response;
    } catch (error) {
      console.error(
        " Error in RC verification:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  getVechicle: async (params) => {
    try {
      const response = await api.get("/enduser/profile", { params });
      return response;
    } catch (error) {
      console.error(
        " Error in RC verification:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};
