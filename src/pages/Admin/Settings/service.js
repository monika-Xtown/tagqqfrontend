import api from "../../../services/api";

export const thirdPartyApiKeyService = {
  createApiKey: async (payload) => {
    try {
      const response = await api.post("/thirdpartyapi/apikeys", payload);
      return response;
    } catch (error) {
      console.error("Error in createApiKey:", error.message);
    }
  },

  listApiKeys: async ({ limit = 10, page = 1, search = "" }) => {
    try {
      const response = await api.get(`/thirdpartyapi/apikeys`, {
        params: { limit, page, search },
      });
      return response;
    } catch (error) {
      console.error("Error in listApiKeys:", error.message);
    }
  },

  getApiKeyById: async (id) => {
    try {
      const response = await api.get(`/thirdpartyapi/apikeys/${id}`);
      return response;
    } catch (error) {
      console.error("Error in getApiKeyById:", error.message);
    }
  },

  updateApiKey: async (id, payload) => {
    try {
      const response = await api.put(`/thirdpartyapi/apikeys/${id}`, payload);
      return response;
    } catch (error) {
      console.error("Error in updateApiKey:", error.message);
    }
  },

  deleteApiKey: async (id) => {
    try {
      const response = await api.delete(`/thirdpartyapi/apikeys/${id}`);
      return response;
    } catch (error) {
      console.error("Error in deleteApiKey:", error.message);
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
