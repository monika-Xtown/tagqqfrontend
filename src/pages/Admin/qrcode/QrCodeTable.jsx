import { useEffect, useState } from "react";
import {
  Button,
  Form,
  Input,
  message,
  Modal,
  QRCode,
  Space,
  Table,
  Tag,
  Select,
  Dropdown,
  Menu,
  Typography,
} from "antd";
import {
  PlusOutlined,
  MoreOutlined,
  EyeOutlined,
  DownloadOutlined,
  PrinterOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { publicUrlService } from "../services/qrservice";
import jsPDF from "jspdf";
import "jspdf-autotable";

const { Option } = Select;
const { Text } = Typography;

const QrCodeTable = () => {
  const [form] = Form.useForm();
  const [qrList, setQrList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");

  // pagination state
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const [sorter, setSorter] = useState({
    field: "createdAt",
    order: "descend",
  });

  // default to Paid; "All" will show every status
  const [filterStatus, setFilterStatus] = useState("Paid");

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [viewingQr, setViewingQr] = useState(null);

  // Fetch list from server
  const fetchQrs = async () => {
    setLoading(true);
    try {
      const resp = await publicUrlService.listPublicUrls({
        status: filterStatus === "All" ? undefined : filterStatus,
        page: pagination.current,
        limit: pagination.pageSize,
        searchText: searchText.trim() || undefined,
        orderBy: sorter.field,
        order: sorter.order === "ascend" ? "asc" : "desc",
      });

      const { data, meta } = resp.data;
      setQrList(data);

      const totalCount = filterStatus === "All" ? meta.total : data.length;

      setPagination((p) => ({
        ...p,
        total: totalCount,
        current: meta.currentPage,
        pageSize: meta.pageSize,
      }));
    } catch (err) {
      console.error(err);
      message.error("Failed to load QR codes");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQrs();
  }, [
    pagination.current,
    pagination.pageSize,
    sorter,
    filterStatus,
    searchText,
  ]);

  // handle table paging & sorting
  const handleTableChange = (pag, _filters, sort) => {
    setPagination((p) => ({
      ...p,
      current: pag.current,
      pageSize: pag.pageSize,
    }));
    setSorter({
      field: sort.field || "createdAt",
      order: sort.order || "descend",
    });
  };

  // when filterStatus changes, reset to page 1
  const handleStatusChange = (value) => {
    setFilterStatus(value);
    setPagination((p) => ({ ...p, current: 1 }));
  };

  // generate new QRs
  const onGenerate = async ({ numberOfQR }) => {
    setLoading(true);
    try {
      await Promise.all(
        Array.from({ length: numberOfQR }, () =>
          publicUrlService.createPublicUrl({ status: "Not payed" })
        )
      );
      message.success("Generated QR codes");
      form.resetFields();
      setIsModalVisible(false);
      setPagination((p) => ({ ...p, current: 1 }));
      fetchQrs();
    } catch (err) {
      console.error(err);
      message.error("Failed to generate QR codes");
    } finally {
      setLoading(false);
    }
  };

  // view details
  const handleView = async (rec) => {
    setLoading(true);
    try {
      const resp = await publicUrlService.getPublicUrlById(rec.id);
      setViewingQr(resp.data);
      setIsModalVisible(true);
    } catch (err) {
      console.error(err);
      message.error("Failed to fetch details");
    } finally {
      setLoading(false);
    }
  };

  // download QR image
  const handleDownload = (qr) => {
    const canvas = document.querySelector(`#qr-${qr.id} canvas`);
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `${qr.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // print
  const handlePrint = (qr) => {
    handleView(qr);
    setTimeout(() => window.print(), 200);
  };

  // compute count of Paid items
  const paidCount = qrList.filter((q) => q.status === "Paid").length;

  
const handleBulkDownloadPDF = async () => {
  if (!selectedRows.length) return;

  const pdf = new jsPDF({ unit: "px", format: "a4" });

  let x = 20;
  let y = 20;
  const qrSize = 120; // Size of each QR in PDF
  const gap = 20; // Space between QR codes
  let count = 0;

  for (let i = 0; i < selectedRows.length; i++) {
    const qrElement = document.querySelector(`#qr-svg-${selectedRows[i].id}`); 
    if (!qrElement) continue;

    // Serialize SVG to image
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(qrElement);
    if (!source.includes('xmlns="http://www.w3.org/2000/svg"')) {
      source = source.replace(/^<svg/, `<svg xmlns="http://www.w3.org/2000/svg"`);
    }

    const svgUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(source);
    const imgData = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = qrSize;
        canvas.height = qrSize;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, qrSize, qrSize);
        ctx.drawImage(img, 0, 0, qrSize, qrSize);
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = svgUrl;
    });

    pdf.addImage(imgData, "PNG", x, y, qrSize, qrSize);
    pdf.text(selectedRows[i].code || `QR-${i + 1}`, x, y + qrSize + 12); // add code label

    // Adjust position for next QR
    x += qrSize + gap;
    count++;

    // 3 per row -> next row
    if (count % 3 === 0) {
      x = 20;
      y += qrSize + 40;
    }

    // New page after 9 QR codes
    if (count % 9 === 0 && i < selectedRows.length - 1) {
      pdf.addPage();
      x = 20;
      y = 20;
    }
  }

  pdf.save("bulk_qr_codes.pdf");
};

  // table columns
  const columns = [
    {
      title: "S.No",
      width: 70,
      render: (_, __, idx) => {
        const cur = pagination.current || 1;
        const size = pagination.pageSize || qrList.length;
        return (cur - 1) * size + idx + 1;
      },
    },
    {
      title: "Username",
      dataIndex: ["user", "username"],
      key: "username",
    },
    {
      title: "Email",
      dataIndex: ["user", "email"],
      key: "email",
    },
 
  {
      title: "Status",
      dataIndex: "status",
      key: "status",
      filters: statusOptions,
      onFilter: (value, record) => record.status === value,
      render: (s) => (
        <Tag color={statusColors[s] || "default"}>
          {s.charAt(0).toUpperCase() + s.slice(1)}
        </Tag>
      ),
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      sorter: true,
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, rec) => {
        const menu = (
          <Menu>
            <Menu.Item icon={<EyeOutlined />} onClick={() => handleView(rec)}>
              View
            </Menu.Item>
            <Menu.Item
              icon={<DownloadOutlined />}
              onClick={() => handleDownload(rec)}
            >
              Download
            </Menu.Item>
            <Menu.Item
              icon={<PrinterOutlined />}
              onClick={() => handlePrint(rec)}
            >
              Print
            </Menu.Item>
          </Menu>
        );
        return (
          <Dropdown overlay={menu} trigger={["click"]}>
            <Button icon={<MoreOutlined />} />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div className="p-2 bg-gray-100">
      <Space style={{ marginBottom: 16 }}>
       
      </Space>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={qrList}
        columns={columns}
        pagination={pagination}
        onChange={handleTableChange}
        components={{
          header: {
            cell: (props) => (
              <th
                {...props}
                style={{
                  position: "sticky",
                  top: 0,
                  zIndex: 2,
                  padding: "8px 8px",
                  whiteSpace: "nowrap",
                }}
              />
            ),
          },
          body: {
            cell: (props) => (
              <td
                {...props}
                style={{
                  ...props.style,
                  padding: "8px 12px",
                }}
              />
            ),
          },
        }}
      />

      <Modal
        title={viewingQr ? "QR Code Details" : "Generate QR Codes"}
        open={isModalVisible}
        footer={null}
        destroyOnHidden
        onCancel={() => setIsModalVisible(false)}
      >
        {viewingQr ? (
          <div style={{ textAlign: "center" }}>
            <QRCode
              id={`qr-${viewingQr.id}`}
              value={`${window.location.origin}/public-url/${viewingQr.id}`}
              size={200}
            />
            <div style={{ marginTop: 16 }}>
              <p>
                <strong>ID:</strong> {viewingQr.id}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                <Tag color={viewingQr.status === "Paid" ? "green" : "blue"}>
                  {viewingQr.status}
                </Tag>
              </p>
              <p>
                <strong>Created:</strong>{" "}
                {new Date(viewingQr.createdAt).toLocaleString()}
              </p>
            </div>
            <Space style={{ marginTop: 16 }}>
              <Button onClick={() => handleDownload(viewingQr)}>
                Download
              </Button>
              <Button onClick={() => handlePrint(viewingQr)}>Print</Button>
            </Space>
          </div>
        ) : (
          <Form form={form} layout="vertical" onFinish={onGenerate}>
            <Form.Item
              label="Number of QR Codes"
              name="numberOfQR"
              rules={[{ required: true, message: "Please enter a quantity" }]}
            >
              <Input type="number" min={1} />
            </Form.Item>
            <Form.Item style={{ textAlign: "right" }}>
              <Button
                onClick={() => setIsModalVisible(false)}
                style={{ marginRight: 8 }}
              >
                Cancel
              </Button>
              <Button type="primary" htmlType="submit" loading={loading}>
                Generate
              </Button>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
};

export default QrCodeTable;
