import api from "./api";

const endpointMap = {
  superadmin: {
    login: "/admin/admins/login",
    me: "/admin/admins/me",
  },
  useragent: {
    login: "/useragent/useragent/login",
    me: "/useragent/useragent/me",
  },
  enduser: {
    login: "/enduser/users/login",
    me: "/enduser/users/me",
  },
};

// export const authService = {
//   login: async (role, payload) => {
//     const { login: url } = endpointMap[role];
//     const resp = await api.post(url, payload);

//     switch (role) {
//       case "superadmin":
//       case "useragent":
//         return resp.data.data.data.accessToken;
//       case "enduser":
//         return resp.data.data.accessToken;
//       default:
//         throw new Error(`Unknown role "${role}" in authService.login`);
//     }
//   },

//   fetchMe: async (role) => {
//     const { me: url } = endpointMap[role];
//     const resp = await api.get(url);

//     switch (role) {
//       case "superadmin":
//         return resp.data.data.data;
//       case "useragent":
//         return resp.data.data.userAgent;
//       case "enduser":
//         return resp.data.data;
//       default:
//         throw new Error(`Unknown role "${role}" in authService.fetchMe`);
//     }
//   },
// };

// src/services/authService.js

export const authService = {
  login: async (role, payload) => {
    const { login: url } = endpointMap[role];
    const resp = await api.post(url, payload);

    switch (role) {
      case "superadmin":
      case "useragent":
        return {
          accessToken: resp.data.data.data.accessToken,
          refreshToken: resp.data.data.data.refreshToken,
        };
      case "enduser":
        return {
          accessToken: resp.data.data.accessToken,
          refreshToken: resp.data.data.refreshToken,
        };
    }
  },

  refreshToken: async (refreshToken) => {
    const resp = await api.post("/admin/admins/refreshtoken", {
      refreshToken,
    });

    return resp.data.data;
  },

  fetchMe: async (role) => {
    const { me: url } = endpointMap[role];
    const resp = await api.get(url);

    switch (role) {
      case "superadmin":
        return resp.data.data.data;
      case "useragent":
        return resp.data.data.userAgent;
      case "enduser":
        return resp.data.data;
    }
  },
};
