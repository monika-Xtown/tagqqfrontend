import { useState } from "react";
import { Table, Input, Button, Space, Form, Modal, Select } from "antd";
import {
  SearchOutlined,
  UserAddOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";

// const generateSampleData = () => {
//   const data = [];
//   const roles = ["Admin", "User"];
//   const statuses = ["Active", "Inactive"];

//   for (let i = 0; i < 30; i++) {
//     data.push({
//       id: i + 1,
//       name: `User ${i + 1}`,
//       email: `user${i + 1}@example.com`,
//       phone: `+91 ${Math.floor(Math.random() * 900 + 100)} ${Math.floor(
//         Math.random() * 900 + 100
//       )} ${Math.floor(Math.random() * 9000 + 1000)}`,
//       role: roles[Math.floor(Math.random() * roles.length)],
//       status: statuses[Math.floor(Math.random() * statuses.length)],
//     });
//   }
//   return data;
// };

const WorkShopUsers = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [modalForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  //   const [userData, setUserData] = useState(generateSampleData());
  const [userData, setUserData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const handleModalSubmit = async () => {
    try {
      const values = await modalForm.validateFields();
      setLoading(true);

      const newUser = {
        id: userData.length + 1,
        ...values,
        createdAt: new Date().toISOString(),
      };

      setUserData((prevData) => [...prevData, newUser]);
      message.success("User added successfully");
      modalForm.resetFields();
      setIsModalVisible(false);
    } catch (error) {
      message.error("Failed to add user: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = () => {
    setIsModalVisible(true);
  };

  const handleModalCancel = () => {
    modalForm.resetFields();
    setIsModalVisible(false);
  };
  const handleEdit = (record) => {
    console.log("Edit user:", record);
  };

  const handleDelete = (record) => {
    console.log("Delete user:", record);
  };

  const onFinish = (values) => {
    setLoading(true);
    console.log("Search values:", values);
    setLoading(false);
  };

  const handleTableChange = (pagination, filters, sorter) => {
    setCurrentPage(pagination.current);
    setPageSize(pagination.pageSize);
  };

  const columns = [
    {
      title: "S.No",
      key: "sno",
      width: 70,
      render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
      fixed: "left",
    },
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Phone",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Role",
      dataIndex: "role",
      key: "role",
      filters: [
        { text: "Admin", value: "Admin" },
        { text: "User", value: "User" },
      ],
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
    },
    {
      title: "Actions",
      key: "actions",
      width: 100,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            className="text-blue-600"
          />
          <Button
            type="link"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record)}
            className="text-red-600"
          />
        </Space>
      ),
    },
  ];

  return (
    <div className="flex flex-col h-screen p-4 ">
      <h1 className="text-3xl font-semibold text-[#3b947f] mb-5">Users</h1>
      <div className="flex justify-between items-center mb-5">
        <Input
          placeholder="Search Users"
          className="w-full max-w-lg"
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: "50px",
            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.33)",
          }}
          prefix={<SearchOutlined className="text-gray-500" />}
        />
        <Button
          type="primary"
          icon={<UserAddOutlined />}
          className="bg-[#3b947f]"
          onClick={handleAddUser}
        >
          Add User
        </Button>
      </div>

      <Modal
        title="Add New User"
        open={isModalVisible}
        onCancel={handleModalCancel}
        footer={[
          <Button key="cancel" onClick={handleModalCancel}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={loading}
            onClick={handleModalSubmit}
            className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
          >
            Add User
          </Button>,
        ]}
        width={600}
      >
        <Form form={modalForm} layout="vertical" className="mt-4">
          <Form.Item
            name="name"
            label="Name"
            rules={[{ required: true, message: "Please enter name" }]}
          >
            <Input placeholder="Enter name" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Please enter valid email" },
            ]}
          >
            <Input placeholder="Enter email" />
          </Form.Item>

          <Form.Item
            name="phone"
            label="Phone"
            rules={[{ required: true, message: "Please enter phone number" }]}
          >
            <Input maxLength={10} placeholder="Enter phone number" />
          </Form.Item>

          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: "Please select role" }]}
          >
            <Select placeholder="Select role">
              <Select.Option value="Admin">Admin</Select.Option>
              <Select.Option value="User">User</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="status" label="Status" initialValue="Active">
            <Select>
              <Select.Option value="Active">Active</Select.Option>
              <Select.Option value="Inactive">Inactive</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Table
        columns={columns}
        dataSource={userData}
        loading={loading}
        pagination={{
          current: currentPage,
          pageSize: pageSize,
          total: userData.length,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: (total) => `Total ${total} items`,
          onChange: (page, size) => {
            setCurrentPage(page);
            setPageSize(size);
          },
          position: ["bottomCenter"],
          pageSizeOptions: ["10", "20", "50", "100"],
        }}
        onChange={handleTableChange}
        scroll={{ x: true }}
        rowKey="id"
      />
    </div>
  );
};

export default WorkShopUsers;
