import { useState, useEffect } from "react";
import { Tabs } from "antd";
import { useLocation } from "react-router-dom";     
import { ShopFilled } from "@ant-design/icons";
import AdminOrderTracking from "./UserOrders";
import PartnerOrders from "./PartnerOrders";

const OrderTab = () => {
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
          <ShopFilled />
          User Order Management
        </span>
      ),
      children: <AdminOrderTracking />,
    },
    {
      key: "2",
      label: (
        <span className="flex items-center gap-2">
          <ShopFilled />
          Partner Order Management
        </span>
      ),
      children: <PartnerOrders />,
    },
    // {
    //   key: "3",
    //   label: (
    //     <span className="flex items-center gap-2">
    //       <PlusCircleOutlined />
    //       Users
    //     </span>
    //   ),
    //   children: <EndUserManagement />,
    // },
  ];

  return (
    <div className="p-1">
      <div style={{ padding: "10px" }}>
        <h1 className="text-2xl font-semibold mb-2">Orders Management</h1>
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

export default OrderTab;
