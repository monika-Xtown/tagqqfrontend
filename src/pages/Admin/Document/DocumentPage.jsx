import { useEffect, useState } from "react";
import {
  Table,
  Tag,
  message,
  Modal,
  Descriptions,
  Tooltip,
  Input,
  Row,
  Col,
  Card,
  Avatar,
  Button,
  Space,
  Divider,
  Empty,
  Spin,
  Pagination,
} from "antd";
import {
  SearchOutlined,
  EyeOutlined,
  UserOutlined,
  FileImageOutlined,
  MailOutlined,
  PhoneOutlined,
  AppstoreOutlined,
  UnorderedListOutlined
} from "@ant-design/icons";
import { documentService } from "../services/documentservice";

export default function DocumentPage() {
  const DEFAULT_PAGE_SIZE = 10;

  const [docs, setDocs] = useState([]);
  const [filteredDocs, setFilteredDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    total: 0,
  });
  const [viewVisible, setViewVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'card'

  // ✅ Fetch & merge documents by user_id
  const fetchDocs = async () => {
    setLoading(true);
    try {
      const params = { page: 1, limit: 10000 };
      const res = await documentService.getdocument(params);

      console.log("📦 Full API Response:", res);

      const list = res?.data?.data?.docs || [];

      // ✅ Group by user_id
      const grouped = list.reduce((acc, item) => {
        const uid = item.user_id;

        if (!acc[uid]) {
          acc[uid] = {
            user_id: uid,
            username: item.user?.username || "-",
            useremail: item.user?.email || "-",
            userphone: item.user?.phone || "-",
            is_active: item.is_active,
            is_deleted: item.is_deleted,
            docs: [],
          };
        }

        acc[uid].docs.push({
          doc_name: item.doc_name,
          doc_type: item.doc_type,
          file_size: item.file_size,
          mime_type: item.mime_type,
          doc_blob: item.doc_blob,
          doc_blob_back: item.doc_blob_back,
        });

        return acc;
      }, {});

      // ✅ Convert object → array
      const formatted = Object.values(grouped);

      setDocs(formatted);
      setFilteredDocs(formatted);
      setPagination({
        current: 1,
        pageSize: DEFAULT_PAGE_SIZE,
        total: formatted.length,
      });

      console.log("✅ Grouped user docs:", formatted);
    } catch (err) {
      console.error("❌ Fetch docs error:", err);
      message.error("Failed to load user documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocs();
  }, []);

  // ✅ Table Pagination Handler
  const handleTableChange = (pager) => {
    setPagination((prev) => ({
      ...prev,
      current: pager.current,
      pageSize: pager.pageSize,
    }));
  };

  // ✅ Prefix Search logic (username/email/phone)
  const handleSearch = (value) => {
    setSearchText(value);
    const filtered = docs.filter((doc) => {
      const username = doc.username?.toLowerCase() || "";
      const email = doc.useremail?.toLowerCase() || "";
      const phone = doc.userphone?.toLowerCase() || "";
      const searchLower = value.toLowerCase();

      // ✅ Only matches that START WITH the search text
      return (
        username.startsWith(searchLower) ||
        email.startsWith(searchLower) ||
        phone.startsWith(searchLower)
      );
    });

    setFilteredDocs(filtered);
    setPagination((prev) => ({
      ...prev,
      current: 1,
      total: filtered.length,
    }));
  };

  const showUserDetails = (record) => {
    setSelectedUser(record);
    setViewVisible(true);
  };

  const handleCloseModal = () => {
    setViewVisible(false);
    setSelectedUser(null);
  };

  // Get user avatar color based on username
  const getAvatarColor = (username) => {
    const colors = ['#f56a00', '#7265e6', '#ffbf00', '#00a2ae', '#87d068'];
    const index = username?.length % colors.length || 0;
    return colors[index];
  };

  // Get current page data for both views
  const getCurrentPageData = () => {
    const startIndex = (pagination.current - 1) * pagination.pageSize;
    const endIndex = startIndex + pagination.pageSize;
    return filteredDocs.slice(startIndex, endIndex);
  };

  // ✅ Table Columns
  const columns = [
    {
      title: "S.No",
      width: 70,
      render: (_, __, i) =>
        (pagination.current - 1) * pagination.pageSize + i + 1,
      key: "sno",
      fixed: "left",
    },
    {
      title: "Username",
      dataIndex: "username",
      width: 120,
      render: (text) => {
        if (!text) return "-";
        return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
      },
    },
    {
      title: "Email Id",
      dataIndex: "useremail",
      width: 200,
      ellipsis: true,
    },
    {
      title: "Phone No",
      dataIndex: "userphone",
      width: 100,
    },
  {
  title: "Total Docs",
  width: 80,
  filters: [
    { text: '1-5 Documents', value: '1-5' },
    { text: '6-10 Documents', value: '6-10' },
    { text: '11+ Documents', value: '11+' },
  ],
  onFilter: (value, record) => {
    const count = record.docs.length;
    if (value === '1-5') return count >= 1 && count <= 5;
    if (value === '6-10') return count >= 6 && count <= 10;
    if (value === '11+') return count >= 11;
    return true;
  },
  render: (_, record) => (
    <Tag color="blue" style={{ margin: 0 }}>
      {record.docs.length}
    </Tag>
  ),
},
{
  title: "Status",
  width: 80,
  filters: [
    { text: 'Active', value: true },
    { text: 'Inactive', value: false },
  ],
  onFilter: (value, record) => record.is_active === value,
  render: (_, record) => (
    <Tag color={record.is_active ? "green" : "red"}>
      {record.is_active ? "Active" : "Inactive"}
    </Tag>
  ),
},
    {
      title: "Action",
      width: 100,
      render: (_, record) => (
        <Tooltip title="View Details">
          <Tag
            color="geekblue"
            className="cursor-pointer"
            onClick={() => showUserDetails(record)}
            style={{ margin: 0, padding: "1px 8px" }}
          >
            <EyeOutlined /> View
          </Tag>
        </Tooltip>
      ),
    },
  ];

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-semibold">User Document Summary</h2>

        {/* View Mode Toggle - Fixed to match your requested style */}
        <Tooltip
          title={
            viewMode === "table"
              ? "Switch to Card View"
              : "Switch to Table View"
          }
        >
          <Button
            icon={
              viewMode === "table" ? (
                <AppstoreOutlined />
              ) : (
                <UnorderedListOutlined />
              )
            }
            onClick={() =>
              setViewMode((vm) => (vm === "table" ? "card" : "table"))
            }
          />
        </Tooltip>
      </div>

      {/* 🔍 Search Input */}
      <Row className="mb-4" gutter={16}>
        <Col span={8}>
          <Input
            placeholder="Search by Username, Email, or Phone (prefix search)"
            value={searchText}
            onChange={(e) => handleSearch(e.target.value)}
            allowClear
            prefix={<SearchOutlined className="text-gray-400" />}
            style={{ width:300 }}
            size="middle"
          />
        </Col>
      </Row>

      {/* 📊 Table View */}
      {viewMode === 'table' && (
        <div className="overflow-auto">
          <Table
            columns={columns}
            dataSource={getCurrentPageData()}
            rowKey="user_id"
            loading={loading}
            scroll={{ x: 800 }}
            pagination={{
              ...pagination,
              showSizeChanger: true,
              pageSizeOptions: ["10", "20", "50", "100"],
              showTotal: (tot, [s, e]) => `${s}-${e} of ${tot} users`,
            }}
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
                      padding: "12px 8px",
                      whiteSpace: "nowrap",
                      textAlign: props.align || "left",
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
                      padding: "8px 8px",
                      verticalAlign: "middle",
                    }}
                  />
                ),
              },
            }}
          />
        </div>
      )}

      {/* 🎴 Card View */}
      {viewMode === 'card' && (
        <div>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <Spin size="large" />
            </div>
          ) : (
            <>
              <Row gutter={[16, 16]}>
                {getCurrentPageData().map((user) => (
                  <Col xs={24} sm={12} lg={8} xl={6} key={user.user_id}>
                    <Card
                      className="hover:shadow-lg transition-all duration-300 border"
                      actions={[
                        <Button
                          type="link"
                          icon={<EyeOutlined />}
                          onClick={() => showUserDetails(user)}
                        >
                          View Documents
                        </Button>
                      ]}
                    >
                      <div className="text-center mb-4">
                        <Avatar
                          size={64}
                          icon={<UserOutlined />}
                          style={{
                            backgroundColor: getAvatarColor(user.username),
                            marginBottom: 12
                          }}
                        />
                        <h3 className="font-semibold text-lg mb-1">
                          {user.username || "Unknown User"}
                        </h3>
                        <Tag color={user.is_active ? "green" : "red"}>
                          {user.is_active ? "Active" : "Inactive"}
                        </Tag>
                      </div>

                      <Space direction="vertical" style={{ width: '100%' }} size="small">
                        <div className="flex items-center text-gray-600">
                          <MailOutlined className="mr-2" />
                          <span className="truncate">{user.useremail || "No email"}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <PhoneOutlined className="mr-2" />
                          <span>{user.userphone || "No phone"}</span>
                        </div>
                        <div className="flex items-center text-gray-600">
                          <FileImageOutlined className="mr-2" />
                          <span>{user.docs.length} document(s)</span>
                        </div>
                      </Space>

                      <Divider style={{ margin: '12px 0' }} />
                      <div className="flex flex-wrap gap-1">
                        {user.docs.slice(0, 3).map((doc, idx) => (
                          <Tag key={idx} color="blue" style={{ fontSize: '11px', margin: 0 }}>
                            {doc.doc_type}
                          </Tag>
                        ))}
                        {user.docs.length > 3 && (
                          <Tag style={{ fontSize: '11px', margin: 0 }}>
                            +{user.docs.length - 3} more
                          </Tag>
                        )}
                      </div>
                    </Card>
                  </Col>
                ))}
              </Row>

              {/* Pagination for Card View */}
              {filteredDocs.length > pagination.pageSize && (
                <div className="flex justify-center mt-6">
                  <Pagination
                    current={pagination.current}
                    pageSize={pagination.pageSize}
                    total={pagination.total}
                    showSizeChanger
                    pageSizeOptions={['10', '20', '50', '100']}
                    onChange={(page, pageSize) => setPagination(prev => ({
                      ...prev,
                      current: page,
                      pageSize
                    }))}
                    showTotal={(total, range) =>
                      `${range[0]}-${range[1]} of ${total} items`
                    }
                  />
                </div>
              )}
            </>
          )}

          {/* Empty State for Card View */}
          {!loading && getCurrentPageData().length === 0 && (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                searchText ? "No users found matching your search" : "No users found"
              }
            />
          )}
        </div>
      )}

      {/* 🪪 Modal — View User Docs */}
      <Modal
        title="Document Details"
        open={viewVisible}
        onCancel={handleCloseModal}
        footer={[]}
        width={1000}
      >
        {selectedUser && (
          <div>
            <Descriptions column={1} bordered size="small" className="mb-4">
              <Descriptions.Item label="Username">
                {selectedUser.username || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {selectedUser.useremail || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Phone">
                {selectedUser.userphone || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={selectedUser.is_active ? "green" : "red"}>
                  {selectedUser.is_active ? "Active" : "Inactive"}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            {/* 🖼 Improved Document Previews Layout */}
            <h3 className="font-semibold text-gray-700 mb-4">Documents</h3>
            {selectedUser.docs && selectedUser.docs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedUser.docs.map((doc, idx) => (
                  <div
                    key={idx}
                    className="border rounded-lg p-4 bg-gray-50"
                  >
                    <h4 className="font-medium text-gray-800 mb-3 text-center">
                      {doc.doc_type || "Unknown Document"}
                    </h4>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                      {/* Front Document */}
                      <div className="text-center">
                        <p className="text-sm text-gray-600 mb-2">Front</p>
                        {doc.doc_blob ? (
                          <img
                            src={`data:image/jpeg;base64,${doc.doc_blob}`}
                            alt={doc.doc_type}
                            style={{
                              width: 200,
                              height: 150,
                              objectFit: "contain",
                              borderRadius: 6,
                              border: "1px solid #ddd",
                              backgroundColor: "white",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 200,
                              height: 150,
                              border: "1px dashed #ddd",
                              borderRadius: 6,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              backgroundColor: "#fafafa"
                            }}
                          >
                            <span className="text-gray-400">No front image</span>
                          </div>
                        )}
                      </div>

                      {/* Back Document */}
                      <div className="text-center">
                        <p className="text-sm text-gray-600 mb-2">Back</p>
                        {doc.doc_blob_back ? (
                          <img
                            src={`data:image/jpeg;base64,${doc.doc_blob_back}`}
                            alt={`${doc.doc_type} - Back`}
                            style={{
                              width: 200,
                              height: 150,
                              objectFit: "contain",
                              borderRadius: 6,
                              border: "1px solid #ddd",
                              backgroundColor: "white",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 200,
                              height: 150,
                              border: "1px dashed #ddd",
                              borderRadius: 6,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              backgroundColor: "#fafafa"
                            }}
                          >
                            <span className="text-gray-400">No back image</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 border rounded-lg bg-gray-50">
                <p className="text-gray-500">No documents found for this user.</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}