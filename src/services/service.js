import api from "./api";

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
      const response = await api.get("/admin/admins", { params });
      return response;
    } catch (error) {
      console.error(
        " Error in getAllUsers:",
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

export const ForgetPasswordservice = {
  forgetPassword: async (payload) => {
    try {
      const response = await api.post("/admin/admins/forgot-password", payload);
      return response;
    } catch (error) {
      console.error(" Error in Forget Password:", error.message);
    }
  },
  resetPassword: async (payload) => {
    try {
      const response = await api.post("/admin/admins/reset-password", payload);
      return response;
    } catch (error) {
      console.error(" Error in reset Password:", error.message);
    }
  },
  changePassword: async (payload) => {
    try {
      const response = await api.post("/admin/admins/change-password", payload);
      return response;
    } catch (error) {
      console.error(" Error in Change Password:", error.message);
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

export const AgentForgetPasswordservice = {
  forgetPassword: async (payload) => {
    try {
      const response = await api.post(
        "/useragent/useragent/forgot-password",
        payload
      );
      return response;
    } catch (error) {
      console.error(" Error in Forget Password:", error.message);
    }
  },
  changePassword: async (payload) => {
    try {
      const response = await api.post(
        "/useragent/useragent/reset-password",
        payload
      );
      return response;
    } catch (error) {
      console.error(" Error in Change Password:", error.message);
    }
  },
};
