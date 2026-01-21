
import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  DatePicker,
  Space,
  message,
  Popconfirm,
  Tag,
  Dropdown,
  Menu,
  Select,
} from "antd";
import {
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  UndoOutlined,
  MoreOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import moment from "moment";
import { setTargetService } from "../../services/Targetusers";
import PreferredTimeSelector from "./TimeSelector";

const { RangePicker } = DatePicker;

const PartnerTargets = () => {
  const [searchText, setSearchText] = useState("");
  const [filteredTargets, setFilteredTargets] = useState([]);
  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({
    visible: false,
    mode: "create",
    record: null,
  });
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });

  const fetchTargets = async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const res = await setTargetService.getAllTarget({ page, limit });
      if (res.data.status === "success") {
        const rawData = res.data.data.data;

        const mappedTargets = rawData.map((item) => ({
          id: item.id,
          is_active: !item.deletedAt,
          creator: item.creator,
          updater: item.updater,
          data: {
            target: item.target,
            point_per_sale: item.point_per_sale,
            point_per_rupee: item.point_per_rupee,
            bonus_percent: item.bonus_percent,
            start_date: item.start_date,
            end_date: item.end_date,
          },
        }));

        setTargets(mappedTargets);
        setPagination({
          current: res.data.data.meta.page,
          pageSize: res.data.data.meta.limit,
          total: res.data.data.meta.total,
        });
      }
    } catch (err) {
      console.error("❌ Failed to fetch targets", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTargets();
  }, []);

  const handleEdit = (record) => {
    setModal({ visible: true, mode: "edit", record });
    form.setFieldsValue({
      target: record.data.target,
      point_per_sale: record.data.point_per_sale,
      point_per_rupee: record.data.point_per_rupee,
      bonus_percent: record.data.bonus_percent,
      range: [moment(record.data.start_date), moment(record.data.end_date)],
    });
  };

  const handleDelete = async (id) => {
    try {
      await setTargetService.deleteTarget(id);
      messageApi.success("Target deleted successfully");
      fetchTargets(pagination.current, pagination.pageSize);
    } catch (error) {
      console.error("Delete failed", error);
    }
  };

  const handleRestore = async (id) => {
    try {
      await setTargetService.restoreTarget(id);
      messageApi.success("Target restored successfully");
      fetchTargets(pagination.current, pagination.pageSize);
    } catch (error) {
      console.error("Restore failed", error);
    }
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();
      const [start, end] = values.range;

      const payload = {
        ...values,
        bonus_percent: Number(values.bonus_percent),
        target: Number(values.target),
        point_per_sale: Number(values.point_per_sale),
        point_per_rupee: Number(values.point_per_rupee),
        start_date: start.format("YYYY-MM-DD"),
        end_date: end.format("YYYY-MM-DD"),
      };

      if (modal.mode === "create") {
        await setTargetService.createTarget(payload);
        messageApi.success("Target created successfully");
      } else {
        await setTargetService.updateTarget(modal.record.id, payload);
        messageApi.success("Target updated successfully");
      }

      setModal({ visible: false, mode: "create", record: null });
      fetchTargets(pagination.current, pagination.pageSize);
    } catch (error) {
      console.error("Create/Update failed", error);
    }
  };

  const columns = [
    {
      title: "Captain_Id",
      key: "captain_id",
      width: 120,
      render: (_, record, i) => {
        return `CAPTAGQQ-${i + 1 + (pagination.current - 1) * pagination.pageSize}`;
      },
      fixed: "left",
    },
    {
      title: "Captain Name",
      key: "captain_name",
      render: (_, record) => {
        const name = record?.creator?.admin_username;
        return name
          ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()
          : "-";
      },
    }
    ,
    {
      title: "Target",
      dataIndex: ["data", "target"],
      key: "target",
    },
    {
      title: "Point/Sale",
      dataIndex: ["data", "point_per_sale"],
      key: "point_per_sale",
    },
    {
      title: "Point/Rupee",
      dataIndex: ["data", "point_per_rupee"],
      key: "point_per_rupee",
    },
    {
      title: "Bonus %",
      dataIndex: ["data", "bonus_percent"],
      key: "bonus_percent",
    },
    {
      title: "Date Range",
      key: "date_range",
      render: (_, record) => {
        const start = dayjs(record?.data?.start_date).format("DD-MM-YYYY");
        const end = dayjs(record?.data?.end_date).format("DD-MM-YYYY");
        return `${start} to ${end}`;
      },
    },
    {
      title: "Created By",
      key: "created_by_username",
      render: (_, record) => {
        const name = record?.creator?.admin_username;
        return name
          ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()
          : "-";
      },
    },
    {
      title: "Updated By",
      key: "updated_by_username",
      render: (_, record) => {
        const name = record?.updater?.admin_username;
        return name
          ? name.charAt(0).toUpperCase() + name.slice(1).toLowerCase()
          : "-";
      },
    },

    // {
    //   title: "Status",
    //   dataIndex: "is_active",
    //   key: "is_active",
    //   render: (is_active) => (
    //     <Tag color={is_active ? "green" : "red"}>
    //       {is_active ? "Active" : "Inactive"}
    //     </Tag>
    //   ),
    // },
        {
      title: "Status",
      width: 100,
      filters: [
        { text: "Active", value: true },
        { text: "Inactive", value: false },
      ],
      onFilter: (value, record) => record.is_active === value,
      render: (_, record) => (
        <Tag color={record.is_active ? "green" : "red"}>
          {record.is_active ? "Active" : "Inactive"}
        </Tag>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 80,
      render: (_, record) => {
        return (
          <Dropdown
            overlay={
              <Menu>
                <Menu.Item
                  key="edit"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(record)}
                >
                  Edit
                </Menu.Item>
                {record.is_active ? (
                  <Menu.Item key="delete" icon={<DeleteOutlined />}>
                    <Popconfirm
                      title="Are you sure you want to delete this target?"
                      onConfirm={() => handleDelete(record.id)}
                      okText="Yes"
                      cancelText="No"
                    >
                      <span style={{ color: "red", cursor: "pointer" }}>
                        Delete
                      </span>
                    </Popconfirm>
                  </Menu.Item>
                ) : (
                  <Menu.Item key="restore" icon={<UndoOutlined />}>
                    <Popconfirm
                      title="Are you sure you want to restore this target?"
                      onConfirm={() => handleRestore(record.id)}
                      okText="Yes"
                      cancelText="No"
                    >
                      <span style={{ color: "blue", cursor: "pointer" }}>
                        Restore
                      </span>
                    </Popconfirm>
                  </Menu.Item>
                )}
              </Menu>
            }
            trigger={["click"]}
          >
            <Button type="text" icon={<MoreOutlined />} />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <>
      {contextHolder}

      <div className="flex flex-wrap items-center justify-between mb-5 gap-3">
        <h1 className="text-2xl font-semibold">Captain Target</h1>

        <div className="flex flex-wrap items-center gap-3">
          {/* <RangePicker
            style={{ minWidth: 250 }}
            onChange={(dates) => {
              if (dates) {
                const [start, end] = dates;

                const filtered = targets.filter((target) => {
                  const targetStart = dayjs(target.data.start_date);
                  const targetEnd = dayjs(target.data.end_date);

                  // ✅ Check if the target range overlaps with selected range
                  return (
                    targetStart.isSameOrBefore(end, "day") &&
                    targetEnd.isSameOrAfter(start, "day")
                  );
                });

                setFilteredTargets(filtered);
              } else {
                setFilteredTargets(targets);
              }
            }}
            allowClear
          /> */}


          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setModal({ visible: true, mode: "create", record: null });
              form.resetFields();
            }}
            className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
          >
            Add Target
          </Button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-3 justify-start items-center">
        <Input
          placeholder="Search Target by name,bonus,point"
          prefix={<SearchOutlined />}
          className="max-w-md w-full"
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            const text = e.target.value.toLowerCase();
            const filtered = targets.filter((target) => {
              return (
                target.data.target.toString().includes(text) ||
                target.data.point_per_sale.toString().includes(text) ||
                target.data.point_per_rupee.toString().includes(text) ||
                target.data.bonus_percent.toString().includes(text) ||
                (target.creator?.admin_username || "")
                  .toLowerCase()
                  .includes(text) ||
                (target.updater?.admin_username || "")
                  .toLowerCase()
                  .includes(text)
              );
            });
            setFilteredTargets(filtered);
          }}
          allowClear
          style={{
            width: "300px",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
          
          }}
        />
      </div>

      <div className="mb-3">
        <PreferredTimeSelector />
      </div>

      {/* ✅ Updated Table Pagination Section */}
      <Table
        className="overflow-auto"
        columns={columns}
        dataSource={searchText ? filteredTargets : targets}
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          showQuickJumper: false,
          showTotal: (total, range) =>
            `Showing ${range[0]}–${range[1]} of ${total} records`,
          pageSizeOptions: ["10", "20", "50","100"],
          onChange: (page, pageSize) => fetchTargets(page, pageSize),
        }}
        rowKey="id"
      />

      <Modal
        title={modal.mode === "create" ? "Create Target" : "Edit Target"}
        open={modal.visible}
        onOk={handleModalOk}
        okButtonProps={{
          className:
            "transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border",
        }}
        cancelButtonProps={{ danger: true }}
        onCancel={() =>
          setModal({ visible: false, mode: "create", record: null })
        }
        okText={modal.mode === "create" ? "Create" : "Update"}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="target" label="Target" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item
            name="point_per_sale"
            label="Point Per Sale"
            rules={[{ required: true }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            name="point_per_rupee"
            label="Point Per Rupee"
            rules={[{ required: true }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            name="bonus_percent"
            label="Bonus %"
            rules={[{ required: true }]}
          >
            <Input type="number" />
          </Form.Item>

          <Form.Item
            name="range"
            label="Target Duration"
            rules={[{ required: true, message: "Please select date range" }]}
          >
            <RangePicker style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default PartnerTargets;
