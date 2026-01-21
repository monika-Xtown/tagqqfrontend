import React, { useState, useEffect } from "react";
import {
  Table,
  Input,
  Button,
  Row,
  Col,
  Card,
  Tag,
  Typography,
  Statistic,
  Select,
  message,
} from "antd";
import {
  UserOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import api from "../../../services/api";

const { Title } = Typography;
const { Option } = Select;

const summaryCardConfigs = [
  {
    key: "totalDeliveryMen",
    title: "Total Captains",
    icon: <UserOutlined className="text-white text-base" />,
    gradient: "from-indigo-500 to-purple-600",
  },
  {
    key: "totalEarning",
    title: "Total Earning",
    icon: <span className="text-white text-base font-bold">₹</span>,
    gradient: "from-teal-500 to-cyan-600",
  },
  {
    key: "verifiedDelivery",
    title: "Verified",
    icon: <CheckCircleOutlined className="text-white text-base" />,
    gradient: "from-green-500 to-emerald-600",
  },
  {
    key: "pendingDelivery",
    title: "Pending",
    icon: <ClockCircleOutlined className="text-white text-base" />,
    gradient: "from-orange-500 to-yellow-500",
  },
  {
    key: "failedDelivery",
    title: "Failed",
    icon: <ClockCircleOutlined className="text-white text-base" />,
    gradient: "from-red-500 to-rose-600",
  },
];

const Earnings = () => {
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);

  const API_URL = "/captain/admin/today";

  // ✅ ONLY THIS FUNCTION IS UPDATED
  const fetchEarnings = async () => {
    try {
      setLoading(true);

      const res = await api.get(API_URL);

      if (res.data?.status !== "success") {
        message.error("Failed to load earnings");
        return;
      }

      const captains = res.data?.data?.captains || [];

      // 🔥 MAP BACKEND → TABLE FORMAT
      // Convert UUID → CAPTAGQQ-1
      const convertCaptainId = (uuid, index) => {
        return `CAPTAGQQ-${index + 1}`;
      };

      const apiData = captains.map((item, index) => ({
        key: index + 1,
        captainid: convertCaptainId(item.captain_id, index), // FIXED
        captainName: item.captain_name,
        totalEarnings: item.total_earnings,
        totalUrls: item.total_urls,
        additionalEarnings: 0,
        refferalAmount: 0,
        amountRequested: item.total_earnings,
        status: item.captain_status ?? "Pending",
      }));

      setTotalRecords(apiData.length);
      setData(apiData);
      setFilteredData(apiData);
    } catch (error) {
      console.error("Error fetching earnings:", error);
      message.error("Unable to fetch captain earnings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, []);

  const handleSearch = (value) => {
    setSearch(value);
    applyFilters(value, statusFilter);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    applyFilters(search, value);
  };

  const applyFilters = (searchValue, status) => {
    let filtered = data;

    if (searchValue.trim()) {
      const searchLower = searchValue.toLowerCase().trim();

      filtered = data.filter((item) => {
        const name = item.captainName?.toLowerCase() || "";
        const id = item.captainid?.toLowerCase() || "";

        // Match FIRST LETTER search
        return name.startsWith(searchLower) || id.startsWith(searchLower);
      });
    }

    if (status !== "All") {
      filtered = filtered.filter((item) => item.status === status);
    }

    setFilteredData(filtered);
    setSelectedRowKeys([]);
  };

  const handleBulkPayNow = async () => {
    if (selectedRowKeys.length === 0) return;
    try {
      message.success("Selected captains marked as paid!");
      setSelectedRowKeys([]);
    } catch {
      message.error("Failed to pay selected captains");
    }
  };

  const cardsData = {
    totalDeliveryMen: data.length,
    totalEarning: `₹${data.reduce(
      (acc, curr) => acc + Number(curr.totalEarnings || 0),
      0
    )}`,
    verifiedDelivery: data.filter((d) => d.status === "Verified").length,
    pendingDelivery: data.filter((d) => d.status === "Pending").length,
    failedDelivery: data.filter((d) => d.status === "Failed").length,
  };

  const columns = [
    {
      title: "Captain_Id",
      dataIndex: "captainid",
      key: "captainid",
    },
    {
      title: "Captain Name",
      dataIndex: "captainName",
      key: "captainName",
      render: (text) => (
        <div>{text ? text.charAt(0).toUpperCase() + text.slice(1) : ""}</div>
      ),
    },
    {
      title: "Total Earnings",
      dataIndex: "totalEarnings",
      key: "totalEarnings",
      render: (amount) => `₹${amount}`,
    },
    {
      title: "Total Urls",
      dataIndex: "totalUrls",
      key: "totalUrls",
      render: (value) => <span>{value}</span>,
    },
    // {
    //   title: "Referral Amount",
    //   dataIndex: "refferalAmount",
    //   key: "refferalAmount",
    //   render: (amount) => `₹${amount}`,
    // },
    {
      title: "Amount Requested",
      dataIndex: "amountRequested",
      key: "amountRequested",
      render: (amount) => `₹${amount}`,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      filters: [
        { text: "Verified", value: "Verified" },
        { text: "Pending", value: "Pending" },
        { text: "Rejected", value: "Rejected" },
      ],
      onFilter: (value, record) => record.status === value,
      render: (status) => {
        const color =
          status === "Verified"
            ? "green"
            : status === "Pending"
            ? "orange"
            : "red";
        return <Tag color={color}>{status}</Tag>;
      },
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: setSelectedRowKeys,
  };

  return (
    <div style={{ padding: "20px", background: "#f5f5f5", minHeight: "100vh" }}>
      <Title level={3} style={{ marginBottom: 20 }}>
        Captain Earnings
      </Title>

      <Row
        gutter={[16, 16]}
        style={{
          marginBottom: 10,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
        }}
      >
        {summaryCardConfigs.map(({ key, title, icon, gradient }) => (
          <div
            key={key}
            style={{
              flex: "1 0 20%",
              maxWidth: "20%",
              padding: "8px",
              boxSizing: "border-box",
            }}
            className="summary-card"
          >
            <Card
              bodyStyle={{ padding: "20px 14px", minHeight: "130px" }}
              className="rounded-lg shadow-sm hover:shadow-md transition-all duration-300 bg-white overflow-hidden"
            >
              <div className="flex items-center h-full">
                <div
                  className={`w-10 h-10 flex items-center justify-center rounded-md bg-gradient-to-br ${gradient} mr-4`}
                >
                  {icon}
                </div>
                <div>
                  <p className="uppercase text-[12px] font-bold text-gray-700 mb-1">
                    {title}
                  </p>
                  <Statistic
                    value={cardsData[key]}
                    valueStyle={{
                      fontSize: "1.2rem",
                      fontWeight: 700,
                      marginTop: "4px",
                    }}
                  />
                </div>
              </div>
            </Card>
          </div>
        ))}
      </Row>

      <Row
        justify="space-between"
        align="middle"
        gutter={[16, 16]}
        style={{ marginTop: 20, marginBottom: 20 }}
      >
        <Col xs={24} sm={12} md={8}>
          <Input
            prefix={<SearchOutlined />}
            placeholder="Search by name or ID"
            className="max-w-md w-full"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            style={{
              width: "300px",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
            }}
          />
        </Col>

        <Col
          xs={24}
          sm={12}
          md={16}
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "flex-end",
            gap: "10px",
          }}
        >
          <Select
            value={statusFilter}
            onChange={handleStatusFilter}
            style={{ width: 160 }}
          >
            <Option value="All">All Status</Option>
            <Option value="Verified">Verified</Option>
            <Option value="Pending">Pending</Option>
            <Option value="Failed">Failed</Option>
          </Select>

          <Button
            type={
              selectedRowKeys.length === filteredData.length &&
              filteredData.length > 0
                ? "default"
                : "primary"
            }
            onClick={() =>
              setSelectedRowKeys(
                selectedRowKeys.length === filteredData.length
                  ? []
                  : filteredData.map((d) => d.key)
              )
            }
            className="!bg-[#5a43d6] !text-white border hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6]"
          >
            {selectedRowKeys.length === filteredData.length &&
            filteredData.length > 0
              ? "Unselect All"
              : "Select All"}
          </Button>
        </Col>
      </Row>

      <Card className="rounded-xl shadow-sm overflow-hidden bg-white">
        <Table
          rowSelection={rowSelection}
          columns={columns}
          dataSource={filteredData}
          loading={loading}
          pagination={{
            current: currentPage,
            pageSize: pageSize,
            total: totalRecords,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50", "100"],
            onChange: (page, size) => {
              setCurrentPage(page);
              setPageSize(size);
            },
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} items`,
          }}
          scroll={{ x: true }}
          footer={() => (
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <Button
                disabled={selectedRowKeys.length === 0}
                onClick={handleBulkPayNow}
                style={{
                  backgroundColor: "#5528a7",
                  borderColor: "#5528a7",
                  color: "#fff",
                  fontWeight: "bold",
                }}
              >
                Pay Now ({selectedRowKeys.length})
              </Button>
            </div>
          )}
        />
      </Card>
    </div>
  );
};

export default Earnings;
