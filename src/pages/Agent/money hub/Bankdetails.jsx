

import React, { useState, useEffect } from "react";
import {
  Form,
  Input,
  Button,
  Table,
  Row,
  Col,
  Card,
  message,
  Dropdown,
  Modal,
  Space,
  Select,
} from "antd";
import {
  EllipsisOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable"; // Import default export

import { z } from "zod";
import bankService from "../Services/bankservice";

const bankSchema = z.object({
  accountHolderName: z.string().min(1, "Account holder name is required"),
  accountNumber: z.string().min(8, "Account number must be at least 8 digits"),
  ifscCode: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Invalid IFSC code"),
  bankName: z.string().min(1, "Bank name is required"),
  branchName: z.string().optional(),
});

const Bank = () => {
  const [form] = Form.useForm();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10, // ✅ change 5 → 10
    total: 0,
  });

  const [isModalOpen, setIsModalOpen] = useState(false);

  // 🔍 Filter states
  const [searchText, setSearchText] = useState("");
  const [filterBankName, setFilterBankName] = useState("");

  // 🔹 Fetch all bank records
  const fetchBankDetails = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const res = await bankService.getBankDetails(page, pageSize);
      const bankArray = res?.data?.data || [];
      const totalRecords = res?.data?.total || bankArray.length;

      const tableData = bankArray.map((item, index) => ({
        key: item.id,
        captainid: `CAPTAGQQ-${(index + 1).toString().padStart("0")}`,
        accountHolderName: item.bank_details?.data?.accountHolderName || "—",
        accountNumber: item.bank_details?.data?.accountNumber || "—",
        ifscCode: item.bank_details?.data?.ifscCode || "—",
        bankName: item.bank_details?.data?.bankName || "—",
        branchName: item.bank_details?.data?.branchName || "—",
      }));

      setData(tableData);
      setPagination({
        current: page,
        pageSize,
        total: totalRecords,
      });
    } catch (err) {
      console.error("❌ Fetch error:", err);
      message.error(
        err.response?.data?.message || "Failed to fetch bank details"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBankDetails(pagination.current, pagination.pageSize);
  }, []);

  const openModal = () => {
    form.resetFields();
    setEditingRecord(null);
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    form.setFieldsValue(record);
    setEditingRecord(record);
    setIsModalOpen(true);
  };

  const handleDelete = async (record) => {
    try {
      setLoading(true);
      await bankService.deleteBankDetails(record.id);
      message.success("Record deleted successfully!");
      fetchBankDetails(pagination.current, pagination.pageSize);
    } catch (err) {
      console.error("❌ Delete error:", err);
      message.error("Failed to delete record");
    } finally {
      setLoading(false);
    }
  };
  const handleExportPDF = () => {
    try {
      if (!filteredData.length) {
        message.warning("No data available to export");
        return;
      }

      const doc = new jsPDF();

      const headers = [
        [
          "Captain ID",
          "Account Holder",
          "Account Number",
          "IFSC",
          "Bank",
          "Branch",
        ],
      ];

      const rows = filteredData.map((item) => [
        item.captainid,
        item.accountHolderName,
        item.accountNumber,
        item.ifscCode,
        item.bankName,
        item.branchName || "—",
      ]);

      doc.text("Bank Details Report", 14, 15);

      autoTable(doc, {
        // <-- use imported function
        head: headers,
        body: rows,
        startY: 20,
      });

      doc.save("BankDetails.pdf");
    } catch (err) {
      console.error("❌ PDF Export Error:", err);
      message.error("Failed to export PDF");
    }
  };

  // ✅ Table Columns
  const columns = [
    { title: "Captain_Id", dataIndex: "captainid" },
    { title: "Account Holder Name", dataIndex: "accountHolderName" },
    { title: "Account Number", dataIndex: "accountNumber" },
    { title: "IFSC Code", dataIndex: "ifscCode" },
    { title: "Bank Name", dataIndex: "bankName" },
    { title: "Branch Name", dataIndex: "branchName" },
  ];

  // ✅ Filtering Logic
  const filteredData = data.filter((item) => {
    const searchMatch =
      item.accountHolderName.toLowerCase().includes(searchText.toLowerCase()) ||
      item.bankName.toLowerCase().includes(searchText.toLowerCase()) ||
      item.ifscCode.toLowerCase().includes(searchText.toLowerCase());
    const bankFilterMatch = filterBankName
      ? item.bankName === filterBankName
      : true;
    return searchMatch && bankFilterMatch;
  });

  const uniqueBanks = [...new Set(data.map((item) => item.bankName))];

  // ✅ Add / Update Form Submit
  const onFinish = async (values) => {
    try {
      setLoading(true);
      const parsed = bankSchema.parse(values);
      const payload = { docs_name: "BankDetails", data: parsed };

      if (editingRecord) {
        await bankService.updateBankDetails(editingRecord.id, payload);
        message.success("Bank details updated successfully!");
      } else {
        const duplicate = data.some(
          (item) => item.accountNumber === parsed.accountNumber
        );
        if (duplicate) {
          message.error("This account number already exists!");
          return;
        }
        await bankService.addBankDetails(payload);
        message.success("Bank details added successfully!");
      }

      form.resetFields();
      setEditingRecord(null);
      setIsModalOpen(false);
      fetchBankDetails(pagination.current, pagination.pageSize);
    } catch (err) {
      console.error("❌ Submit error:", err);
      message.error(
        err.response?.data?.message ||
          err.message ||
          "Failed to save bank details"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "30px", background: "#f5f5f5", minHeight: "100vh" }}>
      <Card title="Bank Records">
        {/* 🔍 Search & Filter Row BELOW the title */}
        <Row
          justify="space-between"
          align="middle"
          gutter={[16, 16]}
          className="mb-4"
        >
          {/* 🔹 Left side: Search input */}
          <Col xs={24} sm={16} md={16} lg={18}>
            <Input
              placeholder="Search by name / bank / IFSC"
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              allowClear
              style={{
                width: "300px",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
              }}
            />
          </Col>

          {/* 🔹 Right side: Filter + Export PDF */}
          <Col xs={24} sm={8} md={8} lg={6}>
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
                gap: "20px",
                width: "100%",
              }}
            >
              <Select
                allowClear
                placeholder="Filter by Bank Name"
                value={filterBankName}
                onChange={(val) => setFilterBankName(val)}
                style={{
                  width: "180px",
                  border: "1px solid #e5e7eb",
                  borderRadius: "10px",
                  // boxShadow: "0 1px 2px rgba(0,0,0,0.33)",
                }}
                options={uniqueBanks.map((bank) => ({
                  label: bank,
                  value: bank,
                }))}
              />

              <Button
                type="primary"
                onClick={handleExportPDF}
                icon={<DownloadOutlined />}
                className="!bg-[#5a43d6] !text-white border hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6]"
              >
                Export PDF
              </Button>
            </div>
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={filteredData}
          loading={loading}
          pagination={{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "30", "50", "100"], // ✅ already perfect
          }}
          onChange={(pag) => fetchBankDetails(pag.current, pag.pageSize)}
          scroll={{ x: true }}
        />
      </Card>

      <Modal
        title={editingRecord ? "Edit Bank Details" : "Add Bank Details"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Row gutter={16}>
            <Col xs={24}>
              <Form.Item
                label="Captain ID"
                name="captainid"
                rules={[{ required: true }]}
              >
                <Input placeholder="Enter Captain ID" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item
                label="Account Holder Name"
                name="accountHolderName"
                rules={[{ required: true }]}
              >
                <Input placeholder="Enter account holder name" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item
                label="Account Number"
                name="accountNumber"
                rules={[{ required: true }]}
              >
                <Input placeholder="Enter account number" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item
                label="IFSC Code"
                name="ifscCode"
                rules={[{ required: true }]}
              >
                <Input placeholder="Enter IFSC code" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item
                label="Bank Name"
                name="bankName"
                rules={[{ required: true }]}
              >
                <Input placeholder="Enter bank name" />
              </Form.Item>
            </Col>
            <Col xs={24}>
              <Form.Item label="Branch Name" name="branchName">
                <Input placeholder="Enter branch name (optional)" />
              </Form.Item>
            </Col>
          </Row>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading}>
              {editingRecord ? "Update" : "Add"}
            </Button>
            <Button
              onClick={() => {
                setIsModalOpen(false);
                form.resetFields();
              }}
            >
              Cancel
            </Button>
          </Space>
        </Form>
      </Modal>
    </div>
  );
};

export default Bank;
