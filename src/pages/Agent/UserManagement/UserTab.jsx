import { Tabs } from "antd";
import User from "../../Agent/UserManagement/Users";
import { QrcodeOutlined, PlusCircleOutlined } from "@ant-design/icons";

const AgentUserTab = () => {
  const items = [
    {
      key: "1",
      label: (
        <span className="flex items-center gap-2">
          <QrcodeOutlined />
          App Users
        </span>
      ),
      children: <User />,
    },
    {
      key: "2",
      label: (
        <span className="flex items-center gap-2">
          <PlusCircleOutlined />
          Customers
        </span>
      ),
      children: <User />,
    },
  ];

  return (
    <div className="p-4">
      <div
        // className="shadow-md"
      >
        <h1 className="text-lg sm:text-xl md:text-2xl lg:text-xl xl:text-xl font-semibold tracking-tight leading-tight  mb-2 md:mb-2">
          User Management
        </h1>

        <Tabs
          defaultActiveKey="1"
          items={items}
          size="large"
          className="modern-tabs"
          animated={{ tabPane: true }}
          style={{
            marginTop: "1rem",
          }}
        />
      </div>
    </div>
  );
};

export default AgentUserTab;
