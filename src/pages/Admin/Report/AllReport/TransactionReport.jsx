import React, { useState, useEffect } from "react";
import { Card, Row, Col, Input, DatePicker, Table, Tag, Statistic } from "antd";
import { SearchOutlined } from "@ant-design/icons";

const { RangePicker } = DatePicker;

// Dummy transaction data
const dummyData = [
  {
    key: "1",
    razorpayId: "txn_01ABCDE12345",
    username: "Guhan",
    amount: 500,
    status: "Success",
    date: "2025-06-30",
  },
  {
    key: "2",
    razorpayId: "txn_02FGHIJ67890",
    username: "Ram",
    amount: 1200,
    status: "Failed",
    date: "2025-07-01",
  },
  {
    key: "3",
    razorpayId: "txn_03KLMNO11223",
    username: "Abi",
    amount: 750,
    status: "Pending",
    date: "2025-07-02",
  },
  {
    key: "4",
    razorpayId: "txn_04PQRST33445",
    username: "Vijay",
    amount: 300,
    status: "Success",
    date: "2025-07-03",
  },
];

const TransactionReport = () => {
  const [data, setData] = useState(dummyData);
  const [searchText, setSearchText] = useState("");
  const [dateRange, setDateRange] = useState([]);

  useEffect(() => {
    let filtered = dummyData;

    if (searchText) {
      const lower = searchText.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.username.toLowerCase().includes(lower) ||
          item.razorpayId.toLowerCase().includes(lower)
      );
    }

    if (dateRange && dateRange.length === 2) {
      const [start, end] = dateRange;
      filtered = filtered.filter((item) => {
        const date = new Date(item.date);
        return (
          date >= start.startOf("day").toDate() &&
          date <= end.endOf("day").toDate()
        );
      });
    }

    setData(filtered);
  }, [searchText, dateRange]);

  // Compute total amount of filtered data
  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0);

  const columns = [
    { title: "Razorpay ID", dataIndex: "razorpayId", key: "razorpayId" },
    { title: "Username", dataIndex: "username", key: "username" },
    {
      title: "Amount (INR)",
      dataIndex: "amount",
      key: "amount",
      render: (amt) => <span>₹{amt}</span>,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => {
        let color = "blue";
        if (status === "Success") color = "green";
        else if (status === "Failed") color = "red";
        else if (status === "Pending") color = "orange";
        return <Tag color={color}>{status}</Tag>;
      },
    },
    { title: "Date", dataIndex: "date", key: "date" },
  ];

  return (
    <div
      title="Razorpay Transaction Report"
      className="!bg-gray-100"
      style={{ borderRadius: 8, padding: "12px" }}
    >
      {/* Filters row: aligned to end */}
      <Row
        gutter={[16, 16]}
        justify="end"
        align="middle"
        style={{ marginBottom: 16 }}
      >
        <Col xs={24} sm={12} md={8} lg={6}>
          <Input
            placeholder="Search by ID or Username"
            prefix={<SearchOutlined />}
            allowClear
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
              // boxShadow: "0 1px 2px rgba(0, 0, 0, 0.33)",
            }}
          />
        </Col>

        <Col xs={24} sm={12} md={8} lg={6}>
          <RangePicker
            style={{ width: "100%" }}
            onChange={(dates) => setDateRange(dates)}
          />
        </Col>
      </Row>

      <Table
        columns={columns}
        dataSource={data}
        pagination={{ pageSize: 5 }}
        bordered
        rowKey="key"
      />
    </div>
  );
};

export default TransactionReport;
