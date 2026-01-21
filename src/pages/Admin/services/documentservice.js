import api from "../../../services/api";

export const documentService = {
  getdocument: async (params) => {
    try {
      const response = await api.get("/enduser/docs", { params });
      return response;
    } catch (error) {
      console.error("Error of an getdocs", error);
      throw error;
    }
  },
};
