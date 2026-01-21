// import React, { createContext, useContext, useState, useEffect } from "react";
// import api from "../services/api";
// import { authService } from "../services/authService";

// const AuthContext = createContext(null);

// export const AuthProvider = ({ children }) => {
//   const [auth, setAuth] = useState({ profile: null, role: null });
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     (async () => {
//       const token = sessionStorage.getItem("token");
//       const role = sessionStorage.getItem("role");
//       if (token && role) {
//         api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
//         try {
//           const profile = await authService.fetchMe(role);
//           setAuth({ profile, role });
//         } catch {
//           sessionStorage.clear();
//           setAuth({ profile: null, role: null });
//         }
//       }
//       setLoading(false);
//     })();
//   }, []);

//   const login = async (role, { identifier, password }) => {
//     setLoading(true);
//     try {
//       const token = await authService.login(role, { identifier, password });
//       sessionStorage.setItem("token", token);
//       sessionStorage.setItem("role", role);
//       api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

//       const profile = await authService.fetchMe(role);
//       setAuth({ profile, role });
//       return profile;

//     } finally {
//       setLoading(false);
//     }
//   };

//   const updateUser = (newUserData) => {
//     setAuth((prevAuth) => {
//       const updatedUser = {
//         ...prevAuth.profile.user,
//         ...newUserData,
//       };
//       const newAuth = {
//         ...prevAuth,
//         profile: {
//           ...prevAuth.profile,
//           user: updatedUser,
//         },
//       };
//       return newAuth;
//     });
//   };

//   const logout = () => {
//     sessionStorage.clear();
//     delete api.defaults.headers.common["Authorization"];
//     setAuth({ profile: null, role: null });
//   };

//   return (
//     <AuthContext.Provider value={{ auth, loading, login, logout, updateUser }}>
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const ctx = useContext(AuthContext);
//   if (!ctx) throw new Error("useAuth must be used within AuthProvider");
//   return ctx;
// };
import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState({ profile: null, role: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const token = sessionStorage.getItem("token");
      const role = sessionStorage.getItem("role");
      if (token && role) {
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        try {
          const profile = await authService.fetchMe(role);
          setAuth({ profile, role });
        } catch {
          sessionStorage.clear();
          setAuth({ profile: null, role: null });
        }
      }
      setLoading(false);
    })();
  }, []);
  useEffect(() => {
    console.log("🧾 user_id:", localStorage.getItem("user_id"));
    console.log("🧾 user:", JSON.parse(localStorage.getItem("user") || "{}"));
  }, []);

  // const login = async (role, { identifier, password }) => {
  //   setLoading(true);
  //   try {
  //     const token = await authService.login(role, { identifier, password });
  //     sessionStorage.setItem("token", token);
  //     sessionStorage.setItem("role", role);
  //     api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

  //     const profile = await authService.fetchMe(role);
  //     setAuth({ profile, role });
  //     return profile;

  //   } finally {
  //     setLoading(false);
  //   }
  // };
  // const login = async (role, { identifier, password }) => {
  //   setLoading(true);
  //   try {
  //     const token = await authService.login(role, { identifier, password });
  //     sessionStorage.setItem("token", token);
  //     sessionStorage.setItem("role", role);
  //     api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

  //     const profile = await authService.fetchMe(role);
  //     setAuth({ profile, role });

  //     // ✅ Store user info for other components
  //     if (profile?.user?.id) {
  //       localStorage.setItem("user_id", profile.user.id);
  //       localStorage.setItem("user", JSON.stringify(profile.user));
  //     }

  //     return profile;
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const login = async (role, { identifier, password }) => {
    setLoading(true);
    try {
      const { accessToken, refreshToken } = await authService.login(role, {
        identifier,
        password,
      });

      sessionStorage.setItem("token", accessToken);
      sessionStorage.setItem("refresh_token", refreshToken);
      sessionStorage.setItem("role", role);

      api.defaults.headers.common["Authorization"] = `Bearer ${accessToken}`;

      const profile = await authService.fetchMe(role);
      setAuth({ profile, role });
      return profile;
    } finally {
      setLoading(false);
    }
  };

  const updateUser = (newUserData) => {
    setAuth((prevAuth) => {
      const updatedUser = {
        ...prevAuth.profile.user,
        ...newUserData,
      };
      const newAuth = {
        ...prevAuth,
        profile: {
          ...prevAuth.profile,
          user: updatedUser,
        },
      };
      return newAuth;
    });
  };

  const logout = () => {
    sessionStorage.clear();
    localStorage.removeItem("user");
    localStorage.removeItem("user_id");
    delete api.defaults.headers.common["Authorization"];
    setAuth({ profile: null, role: null });
  };

  return (
    <AuthContext.Provider value={{ auth, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
