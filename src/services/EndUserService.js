// src/services/EndUserService.js
import api from "./api";

export const userService = {
  getUsers: async (params = {}) => {
    try {
      const response = await api.get("/enduser/users", { params });
      return response;
    } catch (error) {
      console.error("❌ Error in getUsers:", error.response?.data || error.message);
      throw error;
    }
  },

  createUser: async (payload) => {
    try {
      const response = await api.post("/enduser/users/register", payload);
      return response;
    } catch (error) {
      console.error("❌ Error in createUser:", error.response?.data || error.message);
      throw error;
    }
  },

  updateUser: async (id, payload) => {
    try {
      const response = await api.put(`/enduser/users/${id}`, payload);
      return response;
    } catch (error) {
      console.error("❌ Error in updateUser:", error.response?.data || error.message);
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
      console.error("❌ Error in Create Profile:", error.response?.data || error.message);
      throw error;
    }
  },

  getProfile: async (params) => {
    try {
      const response = await api.get("/enduser/profile", { params });
      return response;
    } catch (error) {
      console.error("❌ Error in Get Profile:", error.response?.data || error.message);
      throw error;
    }
  },

  updateProfile: async (id, payload) => {
    try {
      const response = await api.put(`/enduser/profile/${id}`, payload);
      return response;
    } catch (error) {
      console.error("❌ Error in Update Profile:", error.response?.data || error.message);
      throw error;
    }
  },
};

export const VechicleService = {
  VerifyVechicle: async (payload) => {
    try {
      console.log("🚗 [VechicleService] Sending RC Verify request");
      console.log("📦 [VechicleService] Payload:", JSON.stringify(payload, null, 2));
      
      const response = await api.post("/enduser/rc-full", payload);
      
      console.log("✅ [VechicleService] RC Verify response received");
      console.log("📄 [VechicleService] Response status:", response?.status);
      console.log("📄 [VechicleService] Response data:", response?.data);
      
      return response;
    } catch (error) {
      console.error("❌ [VechicleService] Error in RC verification");
      console.error("🔍 [VechicleService] Error details:", error.response?.data || error.message);
      console.error("🔍 [VechicleService] Status code:", error.response?.status);
      throw error;
    }
  },

  getVechicle: async (params) => {
    try {
      console.log("🚗 [VechicleService] Fetching vehicles with params:", params);
      const response = await api.get("/enduser/profile", { params });
      console.log("✅ [VechicleService] Vehicles fetched successfully");
      return response;
    } catch (error) {
      console.error("❌ [VechicleService] Error in getVechicle:", error.response?.data || error.message);
      throw error;
    }
  },
};
// import api from "./api";

// export const userService = {
//   getUsers: async (params = {}) => {
//     try {
//       const response = await api.get("/enduser/users", params);
//       return response;
//     } catch (error) {
//       console.error(
//         "❌ Error in createUser:",
//         error.response?.data || error.message
//       );
//       throw error;
//     }
//   },

//   createUser: async (payload) => {
//     try {
//       const response = await api.post("/enduser/users/register", payload);
//       return response;
//     } catch (error) {
//       console.error(
//         "❌ Error in createUser:",
//         error.response?.data || error.message
//       );
//       throw error;
//     }
//   },

//   updateUser: async (id, payload) => {
//     try {
//       const response = await api.put(`/enduser/users/${id}`, payload);
//       return response;
//     } catch (error) {
//       console.error("❌ Error in createUser:", error.message);
//     }
//   },
// };

// export const profileService = {
//   createProfile: async (payload) => {
//     try {
//       const response = await api.post("/enduser/profile", payload);
//       return response;
//     } catch (error) {
//       console.error("❌ Error in Create Profile:", error.message);
//     }
//   },

//   getProfile: async (params) => {
//     try {
//       const response = await api.get("/enduser/profile", { params });
//       return response;
//     } catch (error) {
//       console.error("❌ Error in Get Profile:", error.message);
//     }
//   },

//   updateProfile: async (id, payload) => {
//     try {
//       const response = await api.put(`/enduser/profile/${id}`, payload);
//       return response;
//     } catch (error) {
//       console.error("❌ Error in Create Profile:", error.message);
//     }
//   },
// };

// export const VechicleService = {
//   VerifyVechicle: async (payload) => {
//     try {
//       const response = await api.post("/enduser/rc-full", payload);
//       return response;
//     } catch (error) {
//       console.error(
//         "❌ Error in RC verification:",
//         error.response?.data || error.message
//       );
//       throw error;
//     }
//   },

//   getVechicle: async (params) => {
//     try {
//       const response = await api.get("/enduser/profile", { params });
//       return response;
//     } catch (error) {
//       console.error(
//         "❌ Error in RC verification:",
//         error.response?.data || error.message
//       );
//       throw error;
//     }
//   },
// };
