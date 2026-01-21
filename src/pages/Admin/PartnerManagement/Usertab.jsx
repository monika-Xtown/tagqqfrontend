import { useState, useEffect } from "react";
import { Tabs } from "antd";
import { useLocation } from "react-router-dom";
import Userpage from "../PartnerManagement/UserManagementPage";
import EndUserManagement from "./Enduser";
import UserTable from "./UserManagementTable";
import Captainuser from "./Captain/Captainuser";
import { UserOutlined, PlusCircleOutlined } from "@ant-design/icons";

const UserTab = () => {
  const location = useLocation();
  const initialKey = location.state?.activeTab ?? "1";

  const [activeKey, setActiveKey] = useState(initialKey);

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveKey(location.state.activeTab);
    }
  }, [location.state]);

  const items = [
    {
      key: "1",
      label: (
        <span className="flex items-center gap-2">
          <UserOutlined />
          Users Management
        </span>
      ),
      children: <Userpage />,
    },
    {
      key: "2",
      label: (
        <span className="flex items-center gap-2">
          <UserOutlined />
          Partner Users
        </span>
      ),
      children: <UserTable />,
    },
    {
      key: "3",
      label: (
        <span className="flex items-center gap-2">
          <PlusCircleOutlined />
          End Users
        </span>
      ),
      children: <EndUserManagement />,
    },
    {
      key: "4",
      label: (
        <span className="flex items-center gap-2">
          <UserOutlined />
          Captain Users
        </span>
      ),
      children: <Captainuser />,
    },
  ];

  return (
    <div className="p-0">
      <div style={{ padding: "2px" }}>
        <h1 className="text-2xl font-semibold mb-1">Users Management</h1>
        <Tabs
          activeKey={activeKey}
          onChange={setActiveKey}
          items={items}
          size="large"
          className="modern-tabs"
          animated={{ tabPane: true }}
          style={{ marginTop: "0.5rem" }}
        />
      </div>
    </div>
  );
};

export default UserTab;
