import { useEffect, useState, useRef } from "react";
import TagQRDesign from "../../../components/TagQRDesign";
import {
  Button,
  Form,
  Input,
  message,
  Modal,
  Space,
  Table,
  Tag,
  Select,
  Dropdown,
  Menu,
  Typography,
  Divider,
  Drawer,
  Popconfirm,
} from "antd";
import {
  MoreOutlined,
  EyeOutlined,
  DownloadOutlined,
  PrinterOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
} from "@ant-design/icons";

import { publicUrlService } from "../../Admin/services/qrservice";
import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import { PartnerService } from "../../Agent/Services/PartnerService";

const { Option } = Select;
const { Text } = Typography;

const AdminNotPaidQrCodeTable = () => {
  const [form] = Form.useForm();
  const [qrList, setQrList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [viewingQr, setViewingQr] = useState(null);
  const [editingQr, setEditingQr] = useState(null);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const qrPrintRef = useRef(null);
  const [messageApi, contextHolder] = message.useMessage();
  const [qrListModal, setQrListModal] = useState({
    visible: false,
    record: null,
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchText, setSearchText] = useState("");

  const fetchQrs = async (
    page = pagination.current,
    pageSize = pagination.pageSize
  ) => {
    setLoading(true);
    try {
      const resp = await PartnerService.getOrderQr(
        page,
        pageSize,
        "",
        "desc",
        undefined,
        undefined,
        false,
        null,
        true
      );

      const { data, meta } = resp.data.data;
      setQrList(data);
      setPagination((p) => ({
        ...p,
        total: meta.total,
        current: meta.currentPage,
        pageSize: meta.limit ?? p.pageSize,
      }));
    } catch {
      messageApi.error("Data Not found");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQrs();
  }, [pagination.current, pagination.pageSize]);

  const handleTableChange = (pagination) => {
    setPagination((p) => ({
      ...p,
      current: pagination.current,
      pageSize: pagination.pageSize,
    }));
  };

  // ✅ Fixed Delete Handler
  const handleDeleteOrder = async (record) => {
    try {
      setLoading(true);
      const res = await PartnerService.deleteOrder(record.id);

      // ✅ Many APIs return success as boolean or string — handle both
      if (res?.success === true || res?.status === "success") {
        message.success(`✅ Order ${record.order_code} deleted successfully`);
        await fetchQrs(); // refresh table immediately
      } else {
        message.warning(res?.message || "⚠️ Failed to delete order");
      }
    } catch (error) {
      console.error("Delete error:", error);
      message.error("❌ Failed to delete order");
    } finally {
      setLoading(false);
    }
  };

  const handleQrView = async (qr) => {
    setLoading(true);
    try {
      const resp = await publicUrlService.getPublicUrlById(qr.id);
      setViewingQr(resp.data);
    } catch {
      messageApi.error("Failed to fetch QR details");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (rec) => {
    setEditingQr(rec);
    setIsEditModalVisible(true);
  };

  const handleUpdate = async (values) => {
    setLoading(true);
    try {
      await publicUrlService.updatePublicUrl(editingQr.id, {
        status: values.status,
      });
      messageApi.success(`Updated status to ${values.status}`);
      setIsEditModalVisible(false);
      fetchQrs();
    } catch {
      messageApi.error("Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    if (!qrPrintRef.current) {
      messageApi.error("QR preview not mounted yet!");
      return;
    }

    try {
      const dataUrl = await toPng(qrPrintRef.current, {
        quality: 1,
        filter: (node) => {
          if (typeof node.closest === "function") {
            return !node.closest(".ant-btn");
          }
          return true;
        },
      });

      const pdf = new jsPDF("portrait", "pt", "a4");
      const pageW = pdf.internal.pageSize.getWidth() - 40;
      const imgProps = pdf.getImageProperties(dataUrl);
      const pageH = (imgProps.height * pageW) / imgProps.width;

      pdf.addImage(dataUrl, "PNG", 20, 20, pageW, pageH);
      pdf.save(`qr-${viewingQr.id || "preview"}.pdf`);
      messageApi.success("Successfully downloaded PDF");
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to generate PDF");
    }
  };

  const handleBulkDownloadPDF = async () => {
    const qrData = qrListModal.record;

    if (!qrData?.public_urls?.length) {
      messageApi.error("No QR codes to download!");
      return;
    }

    try {
      const pdf = new jsPDF("portrait", "pt", "a3");
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();

      const cols = 3;
      const rows = 3;
      const qrPerPage = cols * rows;

      const cellW = pageW / cols;
      const cellH = pageH / rows;

      const container = document.createElement("div");
      container.style.position = "fixed";
      container.style.top = "-9999px";
      container.style.left = "-9999px";
      document.body.appendChild(container);

      const { createRoot } = await import("react-dom/client");
      const root = createRoot(container);

      const qrList = Array.from({ length: qrData.no_of_qr_ordered }).map(
        (_, i) => (
          <div
            key={i}
            id={`qr-${i}`}
            style={{ padding: "16px", background: "white" }}
          >
            <TagQRDesign
              value={`${window.location.origin}/public-url/${qrData.public_urls[0].id}`}
            />
          </div>
        )
      );

      root.render(<>{qrList}</>);

      await new Promise((resolve) => setTimeout(resolve, 800));

      for (let i = 0; i < qrData.no_of_qr_ordered; i++) {
        if (i > 0 && i % qrPerPage === 0) pdf.addPage();

        const qrDiv = container.querySelector(`#qr-${i}`);
        if (!qrDiv) continue;

        const dataUrl = await toPng(qrDiv, {
          pixelRatio: 3,
          cacheBust: true,
          backgroundColor: "white",
          filter: (node) => !node.classList?.contains("ant-btn"),
        });

        const col = i % cols;
        const row = Math.floor((i % qrPerPage) / cols);

        const x = col * cellW + 20;
        const y = row * cellH + 20;
        const imgW = cellW - 40;
        const imgH = cellH - 40;

        pdf.addImage(dataUrl, "PNG", x, y, imgW, imgH);
      }

      root.unmount();
      document.body.removeChild(container);

      pdf.save(`qr-bulk-${qrData.order_code}.pdf`);
      messageApi.success("Successfully downloaded bulk PDF");
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to generate bulk PDF");
    }
  };

  const handlePrint = async () => {
    if (!qrPrintRef.current) return;

    try {
      const dataUrl = await toPng(qrPrintRef.current, {
        pixelRatio: 3,
        backgroundColor: "white",
      });
      const printWindow = window.open("", "_blank");
      if (!printWindow) return;

      printWindow.document.write(`
        <html>
          <head>
            <title>Print QR</title>
            <style>
              body { display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
              img { max-width: 100%; max-height: 100%; }
            </style>
          </head>
          <body>
            <img src="${dataUrl}" />
          </body>
        </html>
      `);
      printWindow.document.close();

      printWindow.onload = () => {
        printWindow.focus();
        printWindow.print();
        printWindow.close();
      };
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to print QR");
    }
  };

  const statusColors = {
    processing: "orange",
    delivered: "green",
    fulfillment: "blue",
  };

  const filteredQrList = qrList.filter(
    (item) =>
      item.order_code?.toLowerCase().includes(searchText.toLowerCase()) ||
      item.admin?.admin_username
        ?.toLowerCase()
        .includes(searchText.toLowerCase())
  );

  const orderColumns = [
    {
      title: "S.No.",
      render: (_, __, idx) =>
        (pagination.current - 1) * pagination.pageSize + idx + 1,
    },
    { title: "Order No", dataIndex: "order_code", key: "order_code" },
    {
      title: "Admin",
      dataIndex: ["admin", "admin_username"],
      key: "admin_username",
      render: (text) => {
        if (!text) return "-";
        return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
      },
    },

    {
      title: "Admin Email",
      dataIndex: ["admin", "admin_email"],
      key: "admin_email",
    },
    {
      title: "Quantity",
      dataIndex: "no_of_qr_ordered",
      key: "qty",
      filters: [
        { text: "1-100", value: "1-100" },
        { text: "101-500", value: "101-500" },
        { text: "501-1000", value: "501-1000" },
        { text: "1001-5000", value: "1001-5000" },
        { text: "5001-10000", value: "5001-10000" },
        { text: "10000+", value: "10000+" },
      ],
      onFilter: (value, record) => {
        const quantity = record.no_of_qr_ordered;
        if (value === "1-100") return quantity >= 1 && quantity <= 100;
        if (value === "101-500") return quantity >= 101 && quantity <= 500;
        if (value === "501-1000") return quantity >= 501 && quantity <= 1000;
        if (value === "1001-5000") return quantity >= 1001 && quantity <= 5000;
        if (value === "5001-10000")
          return quantity >= 5001 && quantity <= 10000;
        if (value === "10000+") return quantity > 10000;
        return true;
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      filters: [
        { text: "Processing", value: "processing" },
        { text: "Fulfillment", value: "fulfillment" },
        { text: "Delivered", value: "delivered" },
        { text: "Paid", value: "Paid" },
        { text: "Not Paid", value: "Not Paid" },
      ],
      onFilter: (value, record) => record.status === value,
      render: (st) => (
        <Tag color={statusColors[st] || "default"}>
          {st.charAt(0).toUpperCase() + st.slice(1)}
        </Tag>
      ),
    },
    // {
    //   title: "Actions",
    //   key: "actions",
    //   render: (_, rec) => (
    //     <Space>
    //       <Tag
    //         color="blue"
    //         className="cursor-pointer"
    //         icon={<EyeOutlined />}
    //         onClick={() =>
    //           setQrListModal({
    //             visible: true,
    //             record: rec,
    //             current: 1,
    //             pageSize: 10,
    //             total: rec.public_urls?.length ?? 0,
    //           })
    //         }
    //       >
    //         View
    //       </Tag>

    //       <Popconfirm
    //         title={`Are you sure you want to delete Order #${rec.order_code}?`}
    //         okText="Yes"
    //         cancelText="No"
    //         onConfirm={() => handleDeleteOrder(rec)}
    //       >
    //         <Tag color="red" className="cursor-pointer" icon={<DeleteOutlined />}>
    //           Delete
    //         </Tag>
    //       </Popconfirm>
    //     </Space>
    //   ),
    // },
    {
      title: "Actions",
      key: "actions",
      render: (_, rec) => {
        const menu = (
          <Menu>
            <Menu.Item
              key="view"
              icon={<EyeOutlined style={{ color: "#1890ff" }} />}
              onClick={() =>
                setQrListModal({
                  visible: true,
                  record: rec,
                  current: 1,
                  pageSize: 10,
                  total: rec.public_urls?.length ?? 0,
                })
              }
            >
              View
            </Menu.Item>

            <Menu.Item key="delete" icon={<DeleteOutlined />}>
              <Popconfirm
                title={`Are you sure you want to delete Order #${rec.order_code}?`}
                okText="Yes"
                cancelText="No"
                onConfirm={() => handleDeleteOrder(rec)}
              >
                <span style={{ color: "red" }}>Delete</span>
              </Popconfirm>
            </Menu.Item>
          </Menu>
        );

        return (
          <Dropdown overlay={menu} trigger={["click"]}>
            <Button
              type="text"
              icon={<MoreOutlined style={{ fontSize: 18 }} />}
              className="cursor-pointer"
            />
          </Dropdown>
        );
      },
    },
  ];

  const qrColumns = [
    {
      title: "S.No",
      render: (_, __, idx) =>
        (qrListModal.current - 1) * qrListModal.pageSize + idx + 1,
    },
    {
      title: "Username",
      dataIndex: ["user", "username"],
      key: "username",
      render: (text) =>
        text ? text.charAt(0).toUpperCase() + text.slice(1) : "-",
    },
    {
      title: "Email",
      dataIndex: ["user", "email"],
      key: "email",
      render: (text) => text || "-",
    },
    {
      title: "Phone",
      dataIndex: ["user", "phone"],
      key: "phone",
      render: (text) => text || "-",
    },

    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => new Date(date).toLocaleString(),
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, rec) => (
        <Space>
          <Tag
            color="blue"
            type="link"
            className="cursor-pointer"
            icon={<EyeOutlined />}
            onClick={() => handleQrView(rec)}
          >
            View QR
          </Tag>
        </Space>
      ),
    },
  ];

  return (
    <>
      {contextHolder}
      <div style={{ background: "#f0f2f5", padding: "16px" }}>
        <div style={{ marginBottom: "16px", width: "300px" }}>
          {/* <Input
            placeholder="Search by Admin Name or Order No"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            size="middle"
          /> */}
          <Input
            placeholder="Search by Admin Name or Order No"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            size="middle"
            prefix={<SearchOutlined className="text-gray-400" />} // ✅ added icon
          />
        </div>

        <Table
          loading={loading}
          columns={orderColumns}
          dataSource={filteredQrList}
          rowKey="id"
          pagination={{
            ...pagination,
            showSizeChanger: true,
            onChange: (page, pageSize) =>
              handleTableChange({ current: page, pageSize }),
            showTotal: (t) => `Total ${t} orders`,
          }}
          onChange={handleTableChange}
          className="overflow-auto"
        />
        <Drawer
          title="QR Preview"
          placement="right"
          open={!!viewingQr}
          onClose={() => setViewingQr(null)}
          width={400}
        >
          {viewingQr && (
            <>
              <div
                ref={qrPrintRef}
                className="print-area-qr"
                style={{
                  textAlign: "center",
                  padding: 16,
                  border: "none",
                  boxShadow: "none",
                  background: "transparent",
                }}
              >
                <div
                  style={{
                    background: "none",
                    padding: 0,
                    borderRadius: 0,
                    display: "inline-block",
                    border: "none",
                  }}
                >
                  <TagQRDesign
                    value={`${window.location.origin}/public-url/${viewingQr.id}`}
                    style={{ border: "none", background: "none" }}
                  />
                </div>
              </div>
              <Divider />
              <Space style={{ display: "flex", justifyContent: "center" }}>
                <Button
                  icon={<DownloadOutlined />}
                  onClick={handleDownloadPDF}
                  loading={loading}
                >
                  Download PDF
                </Button>
                <Button
                  icon={<PrinterOutlined />}
                  onClick={handlePrint}
                  loading={loading}
                >
                  Print
                </Button>
              </Space>
            </>
          )}
        </Drawer>

        <Modal
          title={`QRs for Order #${qrListModal.record?.order_code || ""}`}
          open={qrListModal.visible}
          onCancel={() =>
            setQrListModal({
              visible: false,
              record: null,
              current: 1,
              pageSize: 10,
              total: 0,
            })
          }
          footer={null}
          width={1200}
        >
          <div className="flex justify-end items-center mb-4 mr-6">
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={handleBulkDownloadPDF}
              disabled={!qrListModal.record?.public_urls?.length}
              loading={loading}
              className="!bg-[#5a43d6] !text-white border hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6]"
            >
              Download Bulk PDF
            </Button>
          </div>

          <Table
            columns={qrColumns}
            dataSource={
              qrListModal.record?.public_urls?.slice(
                (qrListModal.current - 1) * qrListModal.pageSize,
                qrListModal.current * qrListModal.pageSize
              ) || []
            }
            rowKey="id"
            pagination={{
              current: qrListModal.current,
              pageSize: qrListModal.pageSize,
              total: qrListModal.total,
              showSizeChanger: true,
              onChange: (page, pageSize) =>
                setQrListModal((prev) => ({
                  ...prev,
                  current: page,
                  pageSize,
                })),
              showTotal: (total) => `Total ${total} QR codes`,
            }}
            scroll={{ y: 400 }}
            className="overflow-auto"
          />
        </Modal>

        <Modal
          title="Edit QR Status"
          open={isEditModalVisible}
          onCancel={() => setIsEditModalVisible(false)}
          onOk={() => form.submit()}
          confirmLoading={loading}
        >
          <Form
            form={form}
            onFinish={handleUpdate}
            initialValues={{ status: editingQr?.status }}
          >
            <Form.Item
              name="status"
              label="Status"
              rules={[{ required: true }]}
            >
              <Select>
                <Option value="Paid">Paid</Option>
                <Option value="Not Paid">Not Paid</Option>
              </Select>
            </Form.Item>
          </Form>
        </Modal>

        <style jsx="true" global>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .print-area-qr,
            .print-area-qr * {
              visibility: visible;
            }
            .print-area-qr {
              position: absolute;
              top: 10vh;
              left: 50%;
              transform: translateX(-50%);
            }
            .hide-in-print {
              display: none !important;
            }
          }
        `}</style>
      </div>
    </>
  );
};

export default AdminNotPaidQrCodeTable;
