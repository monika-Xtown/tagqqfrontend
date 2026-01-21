import { useEffect, useState, useMemo } from "react";
import { Input, message, Table, Tag, Button } from "antd";
import { SearchOutlined, DownloadOutlined } from "@ant-design/icons";
import { captainwithdrawservice } from "../../../services/captainwithdraw";
import moment from "moment";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const CaptainWithdraw = () => {
  const [Search, setSearch] = useState("");
  const [messageApi, contextHolder] = message.useMessage();
  const [withdrawdata, setWithDrawData] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  /* --------------------------------------------------------------
     1. FETCH DATA (server-side pagination)
     -------------------------------------------------------------- */
  const fetchWithdraw = async (page = 1, limit = 10, search = "") => {
    setLoading(true);
    try {
      const response = await captainwithdrawservice.getwithdraw({
        page,
        limit,
        Search: search.trim() || undefined,
      });
      const responseData = response?.data?.data || {};
      const dataArray = Array.isArray(responseData.data)
        ? responseData.data
        : [];
      const total = responseData.total || 0;

      setWithDrawData(dataArray);
      setPagination({ current: page, pageSize: limit, total });
    } catch (error) {
      message.error("Failed to fetch withdraw details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdraw(pagination.current, pagination.pageSize, Search);
  }, [Search, pagination.current, pagination.pageSize]);

  /* --------------------------------------------------------------
     2. CLIENT-SIDE FILTER: Name (prefix) + Phone/Points/Amount (contains)
     -------------------------------------------------------------- */
  const filteredData = useMemo(() => {
    if (!Search.trim()) return withdrawdata;

    const term = Search.trim();
    const lowerTerm = term.toLowerCase();
    const isSingleLetter = term.length === 1;

    return withdrawdata.filter((item) => {
      const name = (item.captain?.name || "").toLowerCase();
      const phone = (item.captain?.phone || "").toLowerCase();
      const points = String(item.sum_points || "").toLowerCase();
      const amount = String(item.amount || "").toLowerCase();

      // NAME: prefix for single letter, contains otherwise
      const nameMatch = isSingleLetter
        ? name.startsWith(lowerTerm)
        : name.includes(lowerTerm);

      // PHONE, POINTS, AMOUNT: contains
      const numberMatch =
        phone.includes(lowerTerm) ||
        points.includes(lowerTerm) ||
        amount.includes(lowerTerm);

      return nameMatch || numberMatch;
    });
  }, [withdrawdata, Search]);

  /* --------------------------------------------------------------
     3. EXPORT PDF (uses filtered data)
     -------------------------------------------------------------- */
  const handleExportPDF = () => {
    if (!filteredData.length) {
      message.warning("No data to export");
      return;
    }

    setExporting(true);
    try {
      const doc = new jsPDF("l", "pt", "a4"); // landscape, points, A4

      // Title
      doc.setFontSize(18);
      doc.text("Captain Withdraw Summary", 40, 40);

      // Define columns and table data (same as table)
      const tableColumns = [
        "S.No",
        "Captain Name",
        "Captain ID",
        "Phone No",
        "Withdrawal Date",
        "QR Per Points",
        "Total Points",
        "Total Amount",
        "Total Earnings",
        "Payment Status",
      ];

      const tableData = filteredData.map((item, index) => [
        index + 1,
        item.captain?.name || "-",
        `CAPTAGQQ-${index + 1}`,
        item.captain?.phone || "-",
        item.created_at ? moment(item.created_at).format("YYYY-MM-DD") : "-",
        item.point || "-",
        item.sum_points || "-",
        item.amount || "-",
        item.total_earnings ? `₹${item.total_earnings}` : "-",
        item.payment_status
          ? item.payment_status.charAt(0).toUpperCase() +
            item.payment_status.slice(1).toLowerCase()
          : "-",
      ]);

      // Generate the table
      autoTable(doc, {
        head: [tableColumns],
        body: tableData,
        startY: 60,
        styles: {
          fontSize: 9,
          cellPadding: 5,
          overflow: "linebreak",
        },
        headStyles: {
          fillColor: [90, 67, 214], // purple header
          textColor: 255,
          fontStyle: "bold",
          halign: "center",
        },
        bodyStyles: {
          halign: "center",
        },
        alternateRowStyles: { fillColor: [245, 245, 245] },
        margin: { left: 40, right: 40 },
        theme: "grid",
      });

      // Save file
      const timestamp = new Date()
        .toISOString()
        .slice(0, 19)
        .replace(/[-T:]/g, "");
      doc.save(`Captain_Withdraw_${timestamp}.pdf`);

      message.success("PDF exported successfully");
    } catch (error) {
      console.error("PDF Export Error:", error);
      message.error("Failed to export PDF");
    } finally {
      setExporting(false);
    }
  };

  /* --------------------------------------------------------------
     4. COLUMNS
     -------------------------------------------------------------- */
  const columns = [
    {
      title: "S.No",
      key: "sno",
      width: 70,
      render: (_, __, index) =>
        (pagination.current - 1) * pagination.pageSize + index + 1,
      fixed: "left",
    },
    {
      title: "Captain Name",
      dataIndex: ["captain", "name"],
      key: "captain_name",
    },
    {
      title: "Captain_Id",
      key: "captain_id_custom",
      render: (_, __, index) =>
        `CAPTAGQQ-${
          index + 1 + (pagination.current - 1) * pagination.pageSize
        }`,
    },
    {
      title: "Phone No",
      dataIndex: ["captain", "phone"],
      key: "phone",
    },
    {
      title: "Withdrawal Date",
      dataIndex: "created_at",
      key: "withdrawal_date",
      render: (text) => (text ? moment(text).format("YYYY-MM-DD") : "-"),
    },
    {
      title: "Qr Per Points",
      dataIndex: "point",
      key: "qr_per_points",
    },
    {
      title: "Total Points",
      dataIndex: "sum_points",
      key: "sum_points",
    },
    {
      title: "Total Amount",
      dataIndex: "amount",
      key: "withdrawal_amount",
    },
    {
      title: "Total Earnings",
      dataIndex: "total_earnings",
      key: "total_earnings",
    },
    {
      title: "Payment Status",
      dataIndex: "payment_status",
      key: "payment_status",
      width: 150, // Add this line
      filters: [
        { text: "Pending", value: "pending" },
        { text: "Processing", value: "processing" },
        { text: "Failed", value: "failed" },
        { text: "Completed", value: "completed" },
      ],
      onFilter: (value, record) => record.payment_status === value,
      render: (status) => {
        let color = "";
        switch (status) {
          case "pending":
            color = "orange";
            break;
          case "processing":
            color = "blue";
            break;
          case "failed":
            color = "red";
            break;
          case "completed":
            color = "green";
            break;
          default:
            color = "gray";
        }
        const formatted =
          status?.charAt(0).toUpperCase() + status?.slice(1).toLowerCase();
        return <Tag color={color}>{formatted}</Tag>;
      },
    },
  ];

  return (
    <>
      {contextHolder}
      <div className="!bg-gray-100 p-2">
        <div className="flex justify-between items-center mb-4">
          <Input
            placeholder="Search by name or phone number..."
            prefix={<SearchOutlined />}
            value={Search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPagination((prev) => ({ ...prev, current: 1 }));
            }}
            allowClear
            className="max-w-md w-full"
            style={{
              width: "300px",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
            }}
          />
          <Button
            type="primary"
            icon={<DownloadOutlined style={{ color: "white" }} />}
            onClick={handleExportPDF}
            loading={exporting}
            className="!bg-[#5a43d6] !border-[#5a43d6] !text-white hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6]"
          >
            Export PDF
          </Button>
        </div>

        <Table
          className="overflow-auto"
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            total: filteredData.length,
            showSizeChanger: true, // ✅ enables the dropdown
            pageSizeOptions: ["10", "20", "30", "50", "100"], // ✅ allowed options
            showTotal: (total, range) =>
              `Showing ${range[0]}–${range[1]} of ${total} (Filtered)`,
            onChange: (page, pageSize) => {
              setPagination((prev) => ({ ...prev, current: page, pageSize }));
            },
          }}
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
                    padding: "12px 12px",
                  }}
                />
              ),
            },
          }}
        />
      </div>
    </>
  );
};

export default CaptainWithdraw;
