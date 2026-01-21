import api from "../../../services/api";

export const captainwithdrawservice = {
  getwithdraw: async (params = {}) => {
    try {
      const response = await api.get("/captain/captain_withdraw", params);
      return response;
    } catch (error) {
      console.error("getting error of an withdraw ", error);
      throw error;
    }
  },
  getwithdrawById: async (id) => {
    try {
      const response = await api.get(`/captain/captain_withdraw/${id}`);
      return response;
    } catch (error) {
      console.error("getting error of an withdraw ", error);
      throw error;
    }
  },
  createwithdraw: async (payload) => {
    try {
      const response = await api.post("/captain/captain_withdraw", payload);
      return response;
    } catch (error) {
      console.error("getting error of an withdraw ", error);
      throw error;
    }
  },
  updatewithdraw: async (id, payload) => {
    try {
      const response = await api.put(
        `/captain/captain_withdraw/${id}`,
        payload
      );
      return response;
    } catch (error) {
      console.error("getting error of an withdraw ", error);
      throw error;
    }
  },
  deletewithdraw: async (id) => {
    try {
      const response = await api.delete(`/captain/captain_withdraw/${id}`);
      return response;
    } catch (error) {
      console.error("getting error of an withdraw ", error);
      throw error;
    }
  },
};
