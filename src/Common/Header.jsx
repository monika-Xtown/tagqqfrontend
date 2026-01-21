
import { useEffect, useState, useRef } from "react";
import {
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  BellOutlined,
  MailOutlined,
  LockOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { Dropdown, message, Badge, Popover, Button } from "antd";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import NotificationPopover from "./Notificationdrawer";
import { PartnerService } from "../pages/Agent/Services/PartnerService";
import Changepassword from "../pages/Admin/Settings/Users/changepassword";

const Header = ({ isSidebarOpen, toggleSidebar }) => {
  const navigate = useNavigate();
  const { auth } = useAuth();

  const [popVisible, setPopVisible] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [resetVisible, setResetVisible] = useState(false);

  const userBtnRef = useRef(null);

  const username =
    auth?.profile?.admin_username || auth?.profile?.useragent_name;
  const email = auth?.profile?.admin_email || auth?.profile?.email;

  useEffect(() => {
    let interval;

    const fetchNotificationCount = async () => {
      try {
        const resp = await PartnerService.getOrderQrnot(1, 1, "", "", false, true);
        setTotalCount(resp.data.data.meta.total || 0);
      } catch (err) {
        console.error("Failed to load notification count", err);
      }
    };

    // First load
    fetchNotificationCount();

    // Refresh every 10 seconds
    interval = setInterval(fetchNotificationCount, 10000);

    return () => clearInterval(interval);
  }, []);


  const handleLogout = () => {
    message.success("Logged out");
    sessionStorage.clear();
    navigate("/");
  };

  const dropdownItems = [
    {
      key: "username",
      icon: <UserOutlined />,
      label: username
        ? username.charAt(0).toUpperCase() + username.slice(1).toLowerCase()
        : "-"
    }
    ,
    {
      key: "email",
      icon: <MailOutlined />,
      label: <span style={{ fontSize: 12 }}>{email}</span>,
    },
    { key: "resetPassword", icon: <LockOutlined />, label: "Reset Password" },
    { key: "logout", icon: <LogoutOutlined />, label: "Logout", danger: true },
  ];

  const handleMenuClick = ({ key }) => {
    if (key === "logout") handleLogout();
    if (key === "resetPassword") setResetVisible(true);
  };

  return (
    <div className="flex justify-between items-center h-12 px-4 py-2 sticky top-0 z-50 bg-[#7443ec]">
      {/* Sidebar Toggle */}
      <button
        onClick={toggleSidebar}
        className={`text-lg text-gray-100 p-2 transform transition-transform ${isSidebarOpen ? "hover:-translate-x-1" : "hover:translate-x-1"
          }`}
      >
        {isSidebarOpen ? (
          <MenuFoldOutlined style={{ color: "white" }} />
        ) : (
          <MenuUnfoldOutlined style={{ color: "white" }} />
        )}
      </button>

      <div className="flex items-center ">
        {/* Notifications */}
        <Badge count={totalCount} size="small">
          <button
            onClick={() => setPopVisible(true)}
            className="text-lg bg-[#7443ec] p-1 rounded-full  hover:bg-gray-400  transition-colors"
          // className="text-lg bg-[#7443ec] p-1 rounded-full  transition-colors"

          >
            <BellOutlined style={{ color: "white" }} className="text-xl" />
          </button>
        </Badge>

        <NotificationPopover
          visible={popVisible}
          setVisible={setPopVisible}
          navigate={navigate}
        />

        {/* User Dropdown */}
        <Dropdown
          menu={{ items: dropdownItems, onClick: handleMenuClick }}
          trigger={["click"]}
        >
          <Button
            ref={userBtnRef}
            type="text"
            className="flex items-center gap-1 p-1 "
          >
            <UserOutlined style={{ color: "white" }} className="text-xl hover:bg-gray-400 rounded-full p-1" />
          </Button>
        </Dropdown>
        {/* Reset Password Popover */}
        <Popover
          content={
            <div className="relative w-64  bg-white ">
              <Button
                type="text"
                size="small"
                className="absolute text-gray-400 hover:text-gray-700"
                icon={<CloseOutlined />}
                onClick={() => setResetVisible(false)}
              />
              <Changepassword />
            </div>
          }
          open={resetVisible}
          onOpenChange={setResetVisible}
          placement="bottomRight"
          getPopupContainer={() => document.body}
        />
      </div>

    </div>
  );
};

export default Header;
