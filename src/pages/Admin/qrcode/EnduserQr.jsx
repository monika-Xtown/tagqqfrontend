import React, { useState, useEffect, useRef } from "react";
import jsPDF from "jspdf";
import {
  Button,
  message,
  Modal,
  Tag,
  Table,
  Dropdown,
  Menu,
  Input,
} from "antd";
import { InputNumber } from "antd";

import {
  EyeOutlined,
  DownloadOutlined,
  DeleteOutlined,
  MoreOutlined,
  ExclamationCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { EndUserReorder } from "../../Agent/Services/enduserReorder";
import QRCode from "qrcode";
import TagQRDesign from "../../../components/TagQRDesign";
import html2canvas from "html2canvas";
import { Pagination } from "antd"; // added Pagination import

const EndUserQrCodePage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [selectedQR, setSelectedQR] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchText, setSearchText] = useState("");
  const [messageApi, contextHolder] = message.useMessage();
  const qrCanvasRef = useRef(null);
  const [modal, contextModal] = Modal.useModal();
  const [qrCount, setQrCount] = useState(1);

  const capitalize = (str) => {
    if (!str) return "";
    return str
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const fetchOrderData = async (page = 1, pageSize = 10, search = "") => {
    setLoading(true);
    try {
      const response = await EndUserReorder.getAllReorders(
        page,
        pageSize,
        search
      );
      const ordersData = Array.isArray(response.data) ? response.data : [];
      const total = response.total ?? 0;

      const tableData = ordersData.map((item, idx) => {
        const datePart = item.createdAt
          ? new Date(item.createdAt)
              .toISOString()
              .slice(0, 10)
              .replace(/-/g, "")
          : "00000000";

        return {
          key: item.id,
          sno: (page - 1) * pageSize + idx + 1,
          reorderId: `ORD-${datePart}-${String(idx + 1).padStart(4, "0")}`,
          userName: item.user?.username || "-",
          email: item.user?.email || "-",
          paymentDate: item.payment_date
            ? new Date(item.payment_date).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })
            : "-",
          qrStatus: item.qr?.status || "-",
          amount: item.reorderPayment?.amount ?? "0",
          deliveryAddress: item.deliveryAddress
            ? `${capitalize(item.deliveryAddress.address1)}, ${capitalize(
                item.deliveryAddress.district
              )}, ${capitalize(item.deliveryAddress.state)}, ${capitalize(
                item.deliveryAddress.country
              )} - ${item.deliveryAddress.pincode}`
            : "-",
          rawData: item,
        };
      });

      setOrders(tableData);
      setPagination({ current: page, pageSize, total });
    } catch (error) {
      console.error("Error fetching reorders:", error);
      messageApi.error("Failed to load reorders");
      setOrders([]);
      setPagination({ current: 1, pageSize: 10, total: 0 });
    } finally {
      setLoading(false);
    }
  };
  // const downloadMultipleQRAsPDF = async () => {
  //   if (!qrCount || qrCount < 1) {
  //     messageApi.error("Enter valid QR count");
  //     return;
  //   }

  //   const pdf = new jsPDF({
  //     orientation: "portrait",
  //     unit: "pt",
  //     format: "a4",
  //   });

  //   const pageWidth = pdf.internal.pageSize.getWidth();
  //   const imgSize = 250;
  //   const marginX = (pageWidth - imgSize) / 2;

  //   for (let i = 0; i < qrCount; i++) {
  //     // Create temporary container
  //     const tempDiv = document.createElement("div");
  //     tempDiv.style.position = "fixed";
  //     tempDiv.style.left = "-9999px";
  //     document.body.appendChild(tempDiv);

  //     // Render QR
  //     const qrValue = `${selectedQR.rawData.qr.id}-${i + 1}`;
  //     const qrComponent = (
  //       <TagQRDesign value={`http://192.168.1.17:5174/public-url/${qrValue}`} />
  //     );

  //     // Render React component
  //     import("react-dom/client").then(({ createRoot }) => {
  //       const root = createRoot(tempDiv);
  //       root.render(qrComponent);
  //     });

  //     await new Promise((res) => setTimeout(res, 300));

  //     const canvas = await html2canvas(tempDiv, { scale: 3 });
  //     const imgData = canvas.toDataURL("image/png");

  //     if (i > 0) pdf.addPage();

  //     pdf.text(`QR Code ${i + 1}`, pageWidth / 2, 40, { align: "center" });
  //     pdf.addImage(imgData, "PNG", marginX, 70, imgSize, imgSize);

  //     document.body.removeChild(tempDiv);
  //   }

  //   pdf.save(`QR-${selectedQR.rawData.qr.id}-${qrCount}.pdf`);
  // };
  const downloadMultipleQRAsPDF = async () => {
    if (!qrCount || qrCount < 1) {
      messageApi.error("Enter valid QR count");
      return;
    }

    const pdf = new jsPDF({
      orientation: "landscape", // 👈 IMPORTANT for horizontal layout
      unit: "pt",
      format: "a4",
    });

    const pageWidth = pdf.internal.pageSize.getWidth();

    const qrSize = 140; // QR size
    const gap = 20; // gap between QRs
    const startX = 40; // left margin
    const startY = 100; // vertical position

    for (let i = 0; i < qrCount; i++) {
      // Add new page after every 4 QRs
      if (i > 0 && i % 4 === 0) {
        pdf.addPage();
      }

      const tempDiv = document.createElement("div");
      tempDiv.style.position = "fixed";
      tempDiv.style.left = "-9999px";
      document.body.appendChild(tempDiv);

      const qrValue = `${selectedQR.rawData.qr.id}-${i + 1}`;

      const { createRoot } = await import("react-dom/client");
      const root = createRoot(tempDiv);
      root.render(
        <TagQRDesign value={`http://192.168.1.17:5174/public-url/${qrValue}`} />
      );

      await new Promise((res) => setTimeout(res, 300));

      const canvas = await html2canvas(tempDiv, { scale: 3 });
      const imgData = canvas.toDataURL("image/png");

      const positionInRow = i % 4;
      const x = startX + positionInRow * (qrSize + gap);

      pdf.addImage(imgData, "PNG", x, startY, qrSize, qrSize);

      document.body.removeChild(tempDiv);
    }

    pdf.save(`QR-${selectedQR.rawData.qr.id}-${qrCount}.pdf`);
  };

  const handleDelete = async (record) => {
    try {
      const reorderId = record.rawData?.id;
      if (!reorderId) {
        message.error("Invalid reorder ID!");
        return;
      }

      await EndUserReorder.deleteReorder(reorderId);
      message.success("Reorder deleted successfully!");
      fetchOrderData(pagination.current, pagination.pageSize, searchText);
    } catch (error) {
      console.error("Error deleting reorder:", error);
      message.error("Failed to delete reorder!");
    }
  };

  const showDeleteConfirm = (record) => {
    modal.confirm({
      title: "Are you sure you want to delete this reorder?",
      icon: <ExclamationCircleOutlined style={{ color: "#faad14" }} />,
      okText: "Yes, Delete",
      okType: "danger",
      cancelText: "No",
      centered: true,
      onOk: () => handleDelete(record),
    });
  };

  const handleViewReorder = (record) => {
    setSelectedQR(record);
    setQrModalVisible(true);
  };

  const downloadQRAsPDF = async () => {
    const qrElement = document.querySelector("#styled-qr-preview");
    if (!qrElement) {
      messageApi.error("QR not found.");
      return;
    }

    const canvas = await html2canvas(qrElement, { scale: 3 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: "a4",
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const imgWidth = 250;
    const marginX = (pageWidth - imgWidth) / 2;

    pdf.text("QR Code", pageWidth / 2, 40, { align: "center" });
    pdf.addImage(imgData, "PNG", marginX, 60, imgWidth, imgWidth);

    pdf.save(`QR-${selectedQR.rawData.qr.id}.pdf`);
  };

  useEffect(() => {
    if (qrModalVisible && selectedQR?.rawData?.qr?.id && qrCanvasRef.current) {
      QRCode.toCanvas(
        qrCanvasRef.current,
        selectedQR.rawData.qr.id,
        { width: 256, margin: 2, color: { dark: "#000", light: "#fff" } },
        (error) => {
          if (error) console.error("QR Error:", error);
        }
      );
    }
  }, [qrModalVisible, selectedQR]);

  const handleTableChange = (page, pageSize) => {
    fetchOrderData(page, pageSize, searchText);
  };

  const reorderColumns = [
    { title: "S.No.", dataIndex: "sno", key: "sno", width: 80, fixed: "left" },
    {
      title: "Reorder ID",
      dataIndex: "reorderId",
      key: "reorderId",
      width: 180,
    },
    {
      title: "User Name",
      dataIndex: "userName",
      key: "userName",
      width: 150,
      render: (text) =>
        text ? text.charAt(0).toUpperCase() + text.slice(1) : "",
    },
    {
      title: "Payment Date",
      dataIndex: "paymentDate",
      key: "paymentDate",
      width: 150,
    },
    { title: "Email", dataIndex: "email", key: "email", width: 200 },
    // {
    //   title: "QR Status",
    //   dataIndex: "qrStatus",
    //   key: "qrStatus",
    //   width: 120,
    //   render: (val) => <Tag color="blue">{val}</Tag>,
    // },
    {
      title: "QR Status",
      dataIndex: "qrStatus",
      key: "qrStatus",
      width: 150,
      filters: [
        { text: "Active", value: "Active" },
        { text: "Inactive", value: "Inactive" },
      ],
      onFilter: (value, record) => record.qrStatus === value,
      render: (val) => (
        <Tag color={val === "Active" ? "green" : "red"}>{val}</Tag>
      ),
    },

    {
      title: "Amount",
      dataIndex: "amount",
      key: "amount",
      width: 100,
      render: (val) => `₹${val}`,
    },
    {
      title: "Delivery Address",
      dataIndex: "deliveryAddress",
      key: "deliveryAddress",
      width: 300,
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      fixed: "right",
      render: (_, record) => {
        const menu = (
          <Menu
            items={[
              {
                key: "view",
                label: (
                  <span onClick={() => handleViewReorder(record)}>
                    <EyeOutlined
                      style={{ marginRight: 8, color: "#41add8ff" }}
                    />
                    View
                  </span>
                ),
              },
              {
                key: "delete",
                label: (
                  <span onClick={() => showDeleteConfirm(record)}>
                    <DeleteOutlined style={{ marginRight: 8, color: "red" }} />
                    Delete
                  </span>
                ),
              },
            ]}
          />
        );

        return (
          <Dropdown overlay={menu} trigger={["click"]}>
            <Button
              type="text"
              icon={<MoreOutlined style={{ fontSize: 18 }} />}
            />
          </Dropdown>
        );
      },
    },
  ];

  useEffect(() => {
    fetchOrderData(1, 10);
  }, []);

  const filteredOrders = orders.filter((item) => {
    const lower = searchText.toLowerCase();
    return (
      item.userName.toLowerCase().includes(lower) ||
      item.reorderId.toLowerCase().includes(lower) ||
      item.email.toLowerCase().includes(lower)
    );
  });

  return (
    <>
      {contextHolder}
      {contextModal}

      <div className="bg-gray-100 p-2">
        <h3 className="text-2xl font-semibold">EndUser QR Code Management</h3>
        <div className="flex justify-between items-center mb-4 mt-9 ">
          <Input
            placeholder="Search User Name, Reorder ID, or Email"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            prefix={<SearchOutlined style={{ color: "#1d1b1bff" }} />}
            style={{ width: 300 }}
            onPressEnter={() => {}}
          />
        </div>

        <Table
          rowKey="key"
          columns={reorderColumns}
          dataSource={filteredOrders}
          loading={loading}
          pagination={false}
        />

        {/* --- ANT DESIGN PAGINATION BELOW TABLE --- */}
        <div className="mt-4 flex justify-end">
          <Pagination
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            showSizeChanger
            pageSizeOptions={["10", "20", "50", "100"]}
            showTotal={(total, range) =>
              `Showing ${range[0]}-${range[1]} of ${total}`
            }
            onChange={(page, pageSize) => handleTableChange(page, pageSize)}
          />
        </div>

        <Modal
          title="Reorder Details & QR Code"
          open={qrModalVisible}
          footer={null}
          onCancel={() => setQrModalVisible(false)}
          width={600}
          centered
          bodyStyle={{
            maxHeight: "100vh",
            overflowY: "auto",
            padding: "16px 24px",
          }}
        >
          {selectedQR && (
            <div className="text-center">
              <div id="styled-qr-preview" className="flex justify-center my-4">
                <TagQRDesign
                  value={`http://192.168.1.17:5174/public-url/${selectedQR.rawData.qr.id}`}
                />
              </div>

              {/* <Button
                type="primary"
                icon={<DownloadOutlined />}
                onClick={downloadQRAsPDF}
                className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
              >
                Download QR
              </Button> */}
              <div className="flex items-center justify-center gap-3 my-4">
                <InputNumber
                  min={1}
                  max={100}
                  value={qrCount}
                  onChange={(value) => setQrCount(value)}
                  placeholder="No of QRs"
                />

                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  onClick={downloadMultipleQRAsPDF}
                  className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
                >
                  Download QR
                </Button>
              </div>

              <div className="text-left max-w-md mx-auto space-y-1 text-sm">
                <p>
                  <strong>User:</strong> {selectedQR.userName}
                </p>
                <p>
                  <strong>Email:</strong> {selectedQR.email}
                </p>
                <p>
                  <strong>QR Status:</strong>{" "}
                  <Tag color="blue">{selectedQR.qrStatus}</Tag>
                </p>
                <p>
                  <strong>Delivery Address:</strong>
                </p>
                <p className="text-xs text-gray-600 ml-4">
                  {selectedQR.deliveryAddress}
                </p>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </>
  );
};

export default EndUserQrCodePage;
