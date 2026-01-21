
import { Menu } from "antd";
import {
  DashboardOutlined,
  QrcodeOutlined,
  UserOutlined,
  CarOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  FileTextOutlined,
  SettingOutlined,
  FilePdfOutlined,
  UsergroupAddOutlined,
  ScheduleOutlined,
  FundOutlined,
} from "@ant-design/icons";
import { FaAmbulance, FaTint } from "react-icons/fa";
import fulllogo from "../../assets/fulllogo.svg";
// import Dark from "../assets/Dark Logo.png";
import Dark from "../../assets/Dark Logo.png";
import company from "../../assets/company_logo.png";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

const Sidebar = ({ collapsed, selectedParent, setSelectedParent }) => {
  const navigate = useNavigate();
  const {
    auth: { role },
  } = useAuth();

  const superAdminMenus = [
    {
      key: "dashboard",
      path: "/dashboard",
      icon: <DashboardOutlined />,
      label: "Dashboard",
    },
    {
      key: "adminusers",
      path: "/adminusers",
      icon: <UserOutlined />,
      label: "Admin Users",
    },
    {
      key: "user-management",
      path: "/usertab",
      icon: <TeamOutlined />,
      label: "User Management",
    },
    {
      key: "partner config",
      path: "/targetassign",
      icon: <UsergroupAddOutlined />,
      label: "Captain Target",
    },
    {
      key: "captain attendance",
      path: "/captainattendance",
      icon: <ScheduleOutlined />,
      label: "Captain Attendance",
    },
    {
      key: "poster",
      path: "/poster",
      icon: <QrcodeOutlined />,
      label: "Poster Upload",
    },
    {
      key: "order-management",
      path: "/partnerordertracking",
      icon: <ShoppingCartOutlined />,
      label: "Order Management",
    },
    {
      key: "qrcodetab",
      path: "/qrcodetab",
      icon: <QrcodeOutlined />,
      label: "QR Code Management",
    },
    {
      key: "documnet",
      path: "/document",
      icon: <FileTextOutlined />,
      // style={{ color: "#e74c3c" }}
      label: "Customer Document",
    },
    // {
    //   key: "ambulance",
    //   path: "/ambulance",
    //   icon: <FaAmbulance size={14} />,
    //   label: "Ambulance Directory",
    // },
    {
      key: "vehicle",
      path: "/vehicle",
      icon: <CarOutlined />,
      label: "Vehicle Registry",
    },
    {
      key: "blood",
      path: "/blood",
      icon: <FaTint size={12} />,
      // style={{ color: "#e74c3c" }}
      label: "Blood Donor",
    },
    {
      key: "Tab",
      path: "/tab",
      icon: < FundOutlined />,
      label: "Money Hub",
    },

    {
      key: "reports",
      path: "/reportTab",
      icon: <FileTextOutlined />,
      label: "Reports",
    },
    {
      key: "settings",
      path: "/admin/adminsettingstab",
      icon: <SettingOutlined />,
      label: "Settings",
    },
  ];

  const partnerMenus = [
    {
      key: "dashboard",
      path: "/agentdashboard",
      icon: <DashboardOutlined />,
      label: "Dashboard",
    },
    {
      key: "agentusers",
      path: "/agentusers",
      icon: <UserOutlined />,
      label: "User Management",
    },
    {
      key: "orderqr",
      path: "/orderqr",
      icon: <QrcodeOutlined />,
      label: "Order QR",
    },
    {
      key: "purchaseqr",
      path: "/purchaseqr",
      icon: <QrcodeOutlined />,
      label: "QR Order History",
    },

    {
      key: "bank",
      path: "/bank",
      icon: <QrcodeOutlined />,
      label: "Bank",
    },
    {
      key: "agentreport",
      path: "/agentreport",
      icon: <FilePdfOutlined />,
      label: "Report",
    },
    {
      key: "agentsetting",
      path: "/agentsetting",
      icon: <SettingOutlined />,
      label: "Setting",
    },
  ];

  const menuItems =
    role === "superadmin"
      ? superAdminMenus
      : role === "useragent"
        ? partnerMenus
        : [];

  const handleMenuClick = (info) => {
    const selectedItem = menuItems.find((item) => item.key === info.key);
    if (selectedItem) {
      navigate(selectedItem.path);
      setSelectedParent(info.key === selectedParent ? null : info.key);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white overflow-auto">
      {/* Logo Section */}
      <div className="py-4 lg:py-6 px-2 lg:px-4">
        <div className="relative w-[60%] lg:w-[80%] mx-auto aspect-square">
          <img
            src={fulllogo}
            alt="OnScan"
            className={`w-full h-full object-contain rounded-lg transition-all duration-300 
          ${collapsed ? "scale-75 w-12 h-12 lg:w-16 lg:h-16" : "scale-100"}
        `}
          />
        </div>
      </div>

      {/* Menu Section */}
      <Menu
        mode="inline"
        className="border-r-0 flex-grow"
        items={menuItems}
        onClick={handleMenuClick}
        selectedKeys={[selectedParent]}
        style={{
          fontSize: "15px",
          fontWeight: "500",
          backgroundColor: "white",
        }}
        inlineCollapsed={collapsed}
      />

      <div
        style={{
          textAlign: "center",
          padding: "12px 0",
          position: "absolute",
          bottom: "10px",
          width: "100%",
        }}
      >
        {/* <p className="text-sm font-medium text-[#7443ec] mb-2">Powered By</p> */}
        <div
          className="mt-auto flex justify-center items-center py-3 border-t border-gray-100 bg-white"
          style={{
            position: "sticky",
            bottom: 0,
            width: "100%",
            zIndex: 10,
          }}
        >
          <img
            src={collapsed ? Dark : company}
            alt="Company Logo"
            style={{
              width: collapsed ? "60px" : "100px",
              height: "45px",
              objectFit: "contain",
              transition: "all 0.3s ease-in-out",
            }}
          />
        </div>

      </div>
    </div>
  );
};

export default Sidebar;
