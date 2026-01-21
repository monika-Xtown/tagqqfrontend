import { useEffect, useState } from "react";
import { Card, Col, Row, Table, Typography, Spin, DatePicker } from "antd";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  QrcodeOutlined,
  ShoppingOutlined,
  UsergroupAddOutlined,
  ClockCircleOutlined,
  PieChartOutlined,
  TableOutlined,
} from "@ant-design/icons";
import { PartnerService } from "../Services/PartnerService";
import dayjs from "dayjs";

const { RangePicker } = DatePicker;

const { Title } = Typography;
const COLORS = ["#5a8dee", "#f64e60"];

const AgentDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState([
    dayjs().startOf("month"),
    dayjs(),
  ]);
  const [dashboard, setDashboard] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [total, setTotal] = useState(0);

  const fetchDashboard = async (startDate, endDate) => {
    setLoading(true);
    try {
      const params = {
        assigned_user_limit: pageSize,
        assigned_user_page: currentPage,
        startDate: startDate.format("YYYY-MM-DD"),
        endDate: endDate.format("YYYY-MM-DD"),
      };
      const response = await PartnerService.dashboard(params);
      console.log("Dashboard Data:", response);
      setDashboard(response.data);
      setTotal(response.data.assigned_user_count);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  useEffect(() => {
    if (dateRange && dateRange[0] && dateRange[1]) {
      fetchDashboard(dateRange[0], dateRange[1]);
    }
  }, [dateRange, currentPage, pageSize]);

  const pieData = [
    { name: "QR Sold", value: dashboard.total_of_qr_assigned },
    { name: "QR Balance", value: dashboard.total_of_qr_not_assigned },
  ];

  // const qrColumns = [
  //   { title: "Agent ID", dataIndex: "agent", key: "agent" },
  //   { title: "Name", dataIndex: "name", key: "name" },
  //   { title: "QR Sold", dataIndex: "sold", key: "sold" },
  // ];

  const assignedUsers = Array.isArray(dashboard.assigned_user)
    ? dashboard.assigned_user
    : [];

  // const todayData = assignedUsers.map((item) => ({
  //   key: item.id,
  //   agent: item.id,
  //   name: item.name ?? "N/A",
  //   sold: item.status === "Paid" ? 1 : 0,
  // }));

  const userData = assignedUsers.map((item) => ({
    key: item.id,
    name: item.user.username ?? "N/A",
    phone: item.user.phone ?? "N/A",
  }));

  const userColumns = [
    {
      title: "S.No",
      key: "index",
      render: (_, __, index) => (currentPage - 1) * pageSize + index + 1, // S.No logic
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
    },
  ];

  const cardStyle = {
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  };

  const handleTableChange = (pagination) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="flex justify-between items-center">
        <Title level={2} className="text-gray-800 mb-4">
          Dashboard
        </Title>

        <RangePicker
          value={dateRange}
          onChange={setDateRange}
          allowEmpty={[false, false]}
        />
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spin size="large" />
        </div>
      ) : (
        <>
          {/* STAT CARDS */}
          <Row gutter={[24, 24]} className="mb-6">
            <Col xs={24} sm={8}>
              <Card
                style={cardStyle}
                className="hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center">
                  <QrcodeOutlined className="text-3xl text-blue-500 mr-4" />
                  <div>
                    <p className="text-gray-500">Total QR Ordered</p>
                    <p className="text-2xl font-semibold text-blue-600">
                      {dashboard.total_of_qr_ordered}
                    </p>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card
                style={cardStyle}
                className="hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center">
                  <QrcodeOutlined className="text-3xl text-blue-500 mr-4" />
                  <div>
                    <p className="text-gray-500">Total QR Received</p>
                    <p className="text-2xl font-semibold text-blue-600">
                      {dashboard.total_of_qr_sent}
                    </p>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card
                style={cardStyle}
                className="hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center">
                  <ShoppingOutlined className="text-3xl text-green-500 mr-4" />
                  <div>
                    <p className="text-gray-500">Total QR Pending</p>
                    <p className="text-2xl font-semibold text-green-600">
                      {dashboard.total_of_qr_pending}
                    </p>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card
                style={cardStyle}
                className="hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center">
                  <ClockCircleOutlined className="text-3xl text-red-500 mr-4" />
                  <div>
                    <p className="text-gray-500">Assigned User</p>
                    <p className="text-2xl font-semibold text-red-600">
                      {dashboard.total_of_qr_assigned}
                    </p>
                  </div>
                </div>
              </Card>
            </Col>
            <Col xs={24} sm={8}>
              <Card
                style={cardStyle}
                className="hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center">
                  <ClockCircleOutlined className="text-3xl text-red-500 mr-4" />
                  <div>
                    <p className="text-gray-500">Not Assigned User</p>
                    <p className="text-2xl font-semibold text-red-600">
                      {dashboard.total_of_qr_not_assigned}
                    </p>
                  </div>
                </div>
              </Card>
            </Col>
          </Row>

          {/* CHART & TABLES */}
          <Row gutter={[24, 24]}>
            {/* Pie Chart */}
            <Col xs={24} lg={12}>
              <Card
                title={
                  <>
                    <PieChartOutlined style={{ marginRight: 8 }} />
                    QR Sold vs Balance
                  </>
                }
                style={cardStyle}
                headStyle={{
                  background: "#f5f7fa",
                  fontWeight: 600,
                  borderRadius: "12px 12px 0 0",
                }}
                className="mb-6"
              >
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {pieData.map((entry, idx) => (
                        <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => val} />
                    <Legend verticalAlign="bottom" />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>

            {/* Tables */}
            <Col xs={24} lg={12}>
              {/* <Card
                title={
                  <>
                    <TableOutlined style={{ marginRight: 8 }} />
                    Today's QR History
                  </>
                }
                style={cardStyle}
                headStyle={{
                  background: "#f5f7fa",
                  fontWeight: 600,
                  borderRadius: "12px 12px 0 0",
                }}
                className="!mb-4"
              >
                <Table
                  columns={qrColumns}
                  dataSource={todayData}
                  pagination={false}
                  size="small"
                  //   scroll={{ y: 240 }}
                />
              </Card> */}

              <Card
                title={
                  <>
                    <UsergroupAddOutlined style={{ marginRight: 8 }} />
                    Today's Users Created
                  </>
                }
                style={cardStyle}
                headStyle={{
                  background: "#f5f7fa",
                  fontWeight: 600,
                  borderRadius: "12px 12px 0 0",
                }}
              >
                <Table
                  columns={userColumns}
                  dataSource={userData}
                  pagination={{
                    current: currentPage,
                    pageSize: pageSize,
                    total: total,
                    showSizeChanger: true,
                    pageSizeOptions: ["5", "10", "20", "50", "100"],
                    showTotal: (total, range) =>
                      `${range[0]}-${range[1]} of ${total} users`,
                  }}
                  onChange={handleTableChange}
                  size="small"
                  rowKey="id"
                />
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
};

export default AgentDashboard;
