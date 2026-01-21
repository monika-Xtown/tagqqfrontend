import api from "../../../services/api";

export const CaptainServices = {
  getCaptains: async ({
    page = 1,
    limit = 10,
    is_master = true,
    search = "",
    exportType,
  } = {}) => {
    try {
      const isPDF = exportType === "pdf";

      const response = await api.get("/captain/captain", {
        params: {
          page,
          limit,
          is_master,
          ...(search && { search }),
          ...(isPDF && { export: "pdf" }),
        },
        responseType: isPDF ? "blob" : "json",
      });

      return response;
    } catch (error) {
      console.error("Error fetching all captains:", error);
      throw error;
    }
  },

  getCaptain: async (id) => {
    try {
      const response = await api.get(`/captain/captain/${id}`);
      return response.data;
    } catch (error) {
      return error.response.data;
    }
  },

  createCaptain: async (data) => {
    try {
      const isFormData = data instanceof FormData;
      const response = await api.post("/captain/captain/register", data, {
        // headers: {
        //   "Content-Type": isFormData
        //     ? "multipart/form-data"
        //     : "application/json",
        // },
      });
      return response;
    } catch (error) {
      return error.response;
    }
  },

  updateCaptain: async (id, formData) => {
    try {
      const response = await api.put(`/captain/captain/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response;
    } catch (error) {
      return error.response;
    }
  },

  deleteCaptain: async (id) => {
    try {
      const response = await api.delete(`/captain/captain/${id}`);
      return response.data;
    } catch (error) {
      return error.response.data;
    }
  },
  restoreCaptain: async (id) => {
    try {
      const response = await api.patch(`/captain/captain/restore/${id}`);
      return response;
    } catch (error) {
      return error.response.data;
    }
  },
};
