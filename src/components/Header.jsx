// import React, { useState } from "react";
// import {
//   LogoutOutlined,
//   UserOutlined,
//   BellOutlined,
//   HomeOutlined,
//   CarOutlined,
//   ShoppingOutlined,
// } from "@ant-design/icons";
// import { Dropdown, message, Input, Space, Badge } from "antd";
// import { useNavigate, useLocation } from "react-router-dom";
// import { useAuth } from "../context/authContext";

// const { Search } = Input;

// const UserHeader = () => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { logout } = useAuth();
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

//   const isActive = (path) => location.pathname === path;
//   const navigateTo = (path) => {
//     navigate(path);
//     setIsMobileMenuOpen(false);
//   };

//   const handleMenuClick = ({ key }) => {
//     if (key === "logout") {
//       message.success("Logged out");
//       logout();
//       navigate("/", { replace: true });
//     }
//   };

//   const userMenuItems = [
//     {
//       key: "logout",
//       icon: <LogoutOutlined />,
//       label: "Logout",
//       danger: true,
//     },
//   ];

//   return (
// <div
//   className="w-full shadow-lg px-4 py-2 sticky top-0 z-50"
//   style={{
// backgroundImage: "linear-gradient(to right, lightblue 20%)"
//   }}
// >


//       <div className="flex items-center justify-between px-2">
//         <div className="flex items-center gap-2">
//           <img
//             src="/src/assets/tagqq_logo.png"
//             className="h-10 w-10"
//             alt="Logo"
//           />
//         </div>

//         <div className="hidden lg:block">
//           <Search
//             placeholder="Search"
//             style={{ width: "350px", color: "#3a6158" }}
//           />
//         </div>

//         <div className="hidden md:flex items-center gap-3">
//           {[
//             { icon: <HomeOutlined />, label: "Home", path: "/home" },
//             { icon: <UserOutlined />, label: "Profile", path: "/profile" },
//             { icon: <CarOutlined />, label: "Vehicle", path: "/uservehicle" },
//             { icon: <ShoppingOutlined />, label: "Order", path: "/order" },
//           ].map((item) => (
//             <Space
//               key={item.path}
//               onClick={() => navigateTo(item.path)}
//               className={`
//     relative cursor-pointer p-2 group font-bold
//     ${
//       isActive(item.path)
//         ? "text-[#143eff]"
//         : "text-[#143eff] hover:text-[#143eff]"
//     }
//   `}
//             >
//               <div
//                 className={`
//       text-xl transition-colors duration-500
//       ${isActive(item.path) ? "text-[#143eff]" : "group-hover:text-[#143eff]"}
//     `}
//               >
//                 {item.icon}
//               </div>

//               <span className="hidden sm:inline">{item.label}</span>

//               {/* Before/After gradient underline */}
//               <span className="absolute left-0 bottom-0 w-full h-[2px] overflow-hidden">
//                 {/* Left half: pink→blue */}
//                 <span
//                   className={`
//         absolute left-0 bottom-0 h-full w-1/2
//         bg-gradient-to-r from-[#fa1af6] to-[#143eff]
//         transform transition-transform duration-500
//         origin-left
//         ${
//           isActive(item.path)
//             ? "scale-x-100"
//             : "scale-x-0 group-hover:scale-x-100"
//         }
//       `}
//                 ></span>
//                 {/* Right half: blue→pink */}
//                 <span
//                   className={`
//         absolute right-0 bottom-0 h-full w-1/2
//         bg-gradient-to-l from-[#fa1af6] to-[#143eff]
//         transform transition-transform duration-500
//         origin-right
//         ${
//           isActive(item.path)
//             ? "scale-x-100"
//             : "scale-x-0 group-hover:scale-x-100"
//         }
//       `}
//                 ></span>
//               </span>
//             </Space>
//           ))}

//           <div
//             onClick={() => navigateTo("/notification")}
//             className="relative cursor-pointer p-2 group"
//           >
//             <Badge
//               count={9}
//               overflowCount={10}
//               style={{ fontSize: "10px", padding: "0px" }}
//             >
//               <BellOutlined
//                 className="text-xl transition"
//                 style={{ color: "#3a6158" }}
//               />
//             </Badge>
//             <span
//               className={`absolute left-0 -bottom-1 h-0.5 bg-[#3a6158] transition-all duration-300 group-hover:w-full ${
//                 isActive("/notification") ? "w-full" : "w-0"
//               }`}
//             />
//           </div>

//           <Dropdown
//             menu={{ items: userMenuItems, onClick: handleMenuClick }}
//             placement="bottomRight"
//             trigger={["click"]}
//           >
//             <LogoutOutlined className="text-xl cursor-pointer text-[#3a6158]" />
//           </Dropdown>
//         </div>

//         {/* Mobile menu toggle */}
//         <div className="md:hidden">
//           <button
//             onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
//             className="text-[#3a6158] text-2xl focus:outline-none"
//           >
//             ☰
//           </button>
//         </div>
//       </div>

//       {isMobileMenuOpen && (
//         <div className="flex flex-col mt-2 gap-2 md:hidden">
//           {[
//             { icon: <HomeOutlined />, label: "Home", path: "/home" },
//             { icon: <UserOutlined />, label: "Profile", path: "/profile" },
//             { icon: <CarOutlined />, label: "Vehicle", path: "/uservehicle" },
//             { icon: <ShoppingOutlined />, label: "Order", path: "/order" },
//             {
//               icon: <BellOutlined />,
//               label: "Notification",
//               path: "/notification",
//             },
//           ].map((item) => (
//             <div
//               key={item.path}
//               onClick={() => navigateTo(item.path)}
//               className={`flex items-center gap-2 px-4 rounded-md text-[#3a6158] hover:bg-[#3a6158] hover:text-white transition ${
//                 isActive(item.path)
//                   ? "underline underline-offset-4 font-medium"
//                   : ""
//               }`}
//             >
//               <span className="text-lg">{item.icon}</span>
//               <span>{item.label}</span>
//             </div>
//           ))}

//           <div
//             onClick={() => handleMenuClick({ key: "logout" })}
//             className="flex items-center gap-2 px-4 cursor-pointer hover:bg-[#3a6158] hover:text-white transition"
//           >
//             <LogoutOutlined />
//             <span>Logout</span>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default UserHeader;
import React, { useState } from "react";
import {
  LogoutOutlined,
  UserOutlined,
  BellOutlined,
  HomeOutlined,
  CarOutlined,
  ShoppingOutlined,
  LockOutlined,
} from "@ant-design/icons";
import { Dropdown, message, Input, Space, Badge, Modal } from "antd";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/authContext";
import Changepassword from "../pages/Admin/Settings/Users/changepassword"; // import your component

const { Search } = Input;

const UserHeader = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isResetModalVisible, setIsResetModalVisible] = useState(false);

  const isActive = (path) => location.pathname === path;
  const navigateTo = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  const handleMenuClick = ({ key }) => {
    if (key === "logout") {
      message.success("Logged out");
      logout();
      navigate("/", { replace: true });
    }
    if (key === "resetPassword") {
      setIsResetModalVisible(true);
    }
  };

  const userMenuItems = [
    {
      key: "resetPassword",
      icon: <LockOutlined />,
      label: "Reset Password",
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      danger: true,
    },
  ];

  return (
    <div
      className="w-full shadow-lg px-4 py-2 sticky top-0 z-50"
      style={{ backgroundImage: "linear-gradient(to right, lightblue 20%)" }}
    >
      <div className="flex items-center justify-between px-2">
        <div className="flex items-center gap-2">
          <img
            src="/src/assets/tagqq_logo.png"
            className="h-10 w-10"
            alt="Logo"
          />
        </div>

        <div className="hidden lg:block">
          <Search placeholder="Search" style={{ width: "350px", color: "#3a6158" }} />
        </div>

        <div className="hidden md:flex items-center gap-3">
          {[ 
            { icon: <HomeOutlined />, label: "Home", path: "/home" },
            { icon: <UserOutlined />, label: "Profile", path: "/profile" },
            { icon: <CarOutlined />, label: "Vehicle", path: "/uservehicle" },
            { icon: <ShoppingOutlined />, label: "Order", path: "/order" },
          ].map((item) => (
            <Space
              key={item.path}
              onClick={() => navigateTo(item.path)}
              className={`relative cursor-pointer p-2 group font-bold ${
                isActive(item.path) ? "text-[#143eff]" : "text-[#143eff] hover:text-[#143eff]"
              }`}
            >
              <div className={`text-xl transition-colors duration-500 ${isActive(item.path) ? "text-[#143eff]" : "group-hover:text-[#143eff]"}`}>
                {item.icon}
              </div>
              <span className="hidden sm:inline">{item.label}</span>
            </Space>
          ))}

          <div
            onClick={() => navigateTo("/notification")}
            className="relative cursor-pointer p-2 group"
          >
            <Badge count={9} overflowCount={10} style={{ fontSize: "10px", padding: "0px" }}>
              <BellOutlined className="text-xl transition" style={{ color: "#3a6158" }} />
            </Badge>
          </div>

          <Dropdown menu={{ items: userMenuItems, onClick: handleMenuClick }} placement="bottomRight" trigger={["click"]}>
            <LogoutOutlined className="text-xl cursor-pointer text-[#3a6158]" />
          </Dropdown>
        </div>

        <div className="md:hidden">
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-[#3a6158] text-2xl focus:outline-none"
          >
            ☰
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div className="flex flex-col mt-2 gap-2 md:hidden">
          {[ 
            { icon: <HomeOutlined />, label: "Home", path: "/home" },
            { icon: <UserOutlined />, label: "Profile", path: "/profile" },
            { icon: <CarOutlined />, label: "Vehicle", path: "/uservehicle" },
            { icon: <ShoppingOutlined />, label: "Order", path: "/order" },
            { icon: <BellOutlined />, label: "Notification", path: "/notification" },
          ].map((item) => (
            <div
              key={item.path}
              onClick={() => navigateTo(item.path)}
              className={`flex items-center gap-2 px-4 rounded-md text-[#3a6158] hover:bg-[#3a6158] hover:text-white transition`}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}

          <div
            onClick={() => setIsResetModalVisible(true)}
            className="flex items-center gap-2 px-4 cursor-pointer hover:bg-[#3a6158] hover:text-white transition"
          >
            <LockOutlined />
            <span>Reset Password</span>
          </div>

          <div
            onClick={() => handleMenuClick({ key: "logout" })}
            className="flex items-center gap-2 px-4 cursor-pointer hover:bg-[#3a6158] hover:text-white transition"
          >
            <LogoutOutlined />
            <span>Logout</span>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      <Modal
        title="Reset Password"
        open={isResetModalVisible}
        onCancel={() => setIsResetModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <Changepassword />
      </Modal>
    </div>
  );
};

export default UserHeader;
