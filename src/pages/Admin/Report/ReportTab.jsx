import { useState, useEffect } from "react";
import { Tabs } from "antd";
import { useLocation } from "react-router-dom";
import Report from "./AllReport/Report";
import UserReport from "./AllReport/UserReport";
import OrderReport from "./AllReport/OrderReport";
import TransactionReport from "./AllReport/TransactionReport";
import VehicleReport from "./AllReport/VehicleReport";
import {
  UserOutlined,
  PlusCircleOutlined,
  SwapOutlined,
  CarOutlined,
  TeamOutlined,
  MinusCircleOutlined,
} from "@ant-design/icons";
import CaptainTransaction from "./AllReport/Captain/CaptainTransaction";
import CaptainWithdraw from "./AllReport/Captain/CaptainWithdraw";

const ReportTab = () => {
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
          <TeamOutlined />
          Report Dashboard
        </span>
      ),
      children: <Report />,
    },
    {
      key: "2",
      label: (
        <span className="flex items-center gap-2">
          <UserOutlined />
          Users Report
        </span>
      ),
      children: <UserReport />,
    },

    {
      key: "5",
      label: (
        <span className="flex items-center gap-2">
          <CarOutlined />
          Vehicle Report
        </span>
      ),
      children: <VehicleReport />,
    },
    {
      key: "6",
      label: (
        <span className="flex items-center gap-2">
          <SwapOutlined />
          Captain Transaction Report
        </span>
      ),
      children: <CaptainTransaction />,
    },
    {
      key: "7",
      label: (
        <span className="flex items-center gap-2">
          <MinusCircleOutlined />
          Captain Withdrawal
        </span>
      ),
      children: <CaptainWithdraw />,
    },
  ];

  return (
    <div className="p-0">
      <div style={{ padding: "2px" }}>
        <h1 className="text-2xl font-semibold mb-1">Reports</h1>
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

export default ReportTab;
