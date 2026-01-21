import { Tabs } from "antd";
import QrCodePage from "./QrCode";
// import QrCodeTable from "./QrCodeTable";
import { QrcodeOutlined } from "@ant-design/icons";
// import NotPaidQrCodeTable from "./NotpaidqrlList";
import AdminQrHub from "./AdminHub";
import EndUserQrCodePage from "./EnduserQr.jsx";
const QrCodeTab = () => {
  const items = [
    {
      key: "1",
      label: (
        <span className="flex items-center gap-2">
          <QrcodeOutlined />
          Partner QR Codes
        </span>
      ),
      children: <QrCodePage />,
    },
    {
      key: "2",
      label: (
        <span className="flex items-center gap-2">
          <QrcodeOutlined />
          Admin Qr Hub
        </span>
      ),
      children: <AdminQrHub />,
    },
    {
      key: "3",
      label: (
        <span className="flex items-center gap-2">
          <QrcodeOutlined />
          Enduser Qr codes
        </span>
      ),
      children:<EndUserQrCodePage/>,
    },
  ];

  return (
    <div className="p-4">
      <div
        // className="shadow-md"
        Styles={{ padding: "24px" }}
      >
        {/* <QrCodePage /> */}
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

export default QrCodeTab;
