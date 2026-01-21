import { Tabs } from "antd";
import { DollarOutlined, BankOutlined } from "@ant-design/icons";
import Earnings from "../money hub/Earnings";
import Bank from "../money hub/Bankdetails";

const MoneyHubTab = () => {
  const items = [
    {
      key: "1",
      label: (
        <span className="flex items-center gap-2">
          <DollarOutlined />
          Earnings
        </span>
      ),
      children: <Earnings />,
    },
    {
      key: "2",
      label: (
        <span className="flex items-center gap-2">
          <BankOutlined />
          Bank
        </span>
      ),
      children: <Bank />,
    },
  ];

  return (
    <div className="p-4">
      <div>
        <h1 className="text-lg sm:text-xl md:text-2xl lg:text-xl xl:text-xl font-semibold tracking-tight leading-tight mb-2 md:mb-2">
          Money Hub
        </h1>

        <Tabs
          defaultActiveKey="1"
          items={items}
          size="large"
          className="modern-tabs"
          animated={{ tabPane: true }}
          style={{ marginTop: "2rem" }}
        />
      </div>
    </div>
  );
};

export default MoneyHubTab;
