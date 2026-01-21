import api from "../../../services/api";

export const bloodService = {
  getBlood: async () => {
    try {
      const response = await api.get("/bloodgroup/blood-groups");
      return response.data;
    } catch (error) {
      console.error(
        "❌ Error in blood group service:",
        error.response?.data || error.message
      );
      throw error;
    }
  },
};



