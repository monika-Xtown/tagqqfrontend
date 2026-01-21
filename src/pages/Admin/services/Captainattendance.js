import api from "../../../services/api";

export const CaptainAttendanceService = {
  getAllattendance: async ({
    page = 1,
    limit = 10,
    captainName = "",
    startDate = null,
    endDate = null,
    // is_master = true,
  } = {}) => {
    try {
      const response = await api.get("/captain/captain_attendance", {
        params: {
          page,
          limit,
          captainName,
          startDate,
          endDate,
          // is_master,
        },
      });

      // ✅ Log the full API response
      console.log("Attendance API Response:", response);

      // Or just log the actual data payload
      console.log("Attendance Data:", response.data);

      return response;
    } catch (error) {
      console.error("Error fetching attendance:", error);
      throw error;
    }
  },

  getAllattendanceExport: async ({
    page = 1,
    limit = 10,
    captainName = "",
    startDate = null,
    endDate = null,
    is_master = true,
    exportType = "pdf",
  } = {}) => {
    try {
      const response = await api.get("/captain/captain_attendance/report", {
        params: {
          page,
          limit,
          captainName,
          startDate,
          endDate,
          is_master,
          exportType,
        },
      });
      return response;
    } catch (error) {
      console.error("Error fetching attendance:", error);
      throw error;
    }
  },

  getAttendanceById: async (id) => {
    try {
      const response = await api.get(`/captain/captain_attendance/${id}`);
      return response;
    } catch (error) {
      console.error("Error of an geetting the attendance", error);
      throw error;
    }
  },
  createAttendance: async (payload) => {
    try {
      const response = await api.post("/captain/captain_attendance", payload);
      return response;
    } catch (error) {
      console.error("Error of an Create the attendance", error);
      throw error;
    }
  },
  updateAttendance: async (id, payload) => {
    try {
      const response = await api.put(
        `/captain/captain_attendance/${id}`,
        payload
      );
      return response;
    } catch (error) {
      console.error("error");
      throw error;
    }
  },
  deleteAttendance: async (id) => {
    try {
      const response = await api.delete(`/captain/captain_attendance/${id}`);
      return response;
    } catch (error) {
      console.error("Error of an Delete the attendance", error);
      throw error;
    }
  },
};
