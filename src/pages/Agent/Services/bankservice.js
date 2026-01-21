import api from "../../../services/api";

const bankService = {
  getBankDetails: async (page = 1, limit = 5) => {
    try {
      const res = await api.get(`/captain/captain_profile`, {
        params: { page, limit },
      });
      console.log("🟢 API Response:", res.data);
      return res.data; 
    } catch (error) {
      console.error("❌ Error fetching bank details:", error);
      throw error;
    }
  },

  addBankDetails: async (payload) => {
    try {
      const res = await api.post("/captain/captain_profile", payload);
      return res.data;
    } catch (error) {
      console.error("❌ Error adding bank details:", error);
      throw error;
    }
  },

  updateBankDetails: async (id, payload) => {
    try {
      const res = await api.put(`/captain/captain_profile/${id}`, payload);
      return res.data;
    } catch (error) {
      console.error("❌ Error updating bank details:", error);
      throw error;
    }
  },

  deleteBankDetails: async (id) => {
    try {
      const res = await api.delete(`/captain/captain_profile/${id}`);
      return res.data;
    } catch (error) {
      console.error("❌ Error deleting bank details:", error);
      throw error;
    }
  },
};

export default bankService;
