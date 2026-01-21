import { useState, useEffect } from "react";
import {
  Button,
  Modal,
  Form,
  Input,
  Select,
  Table,
  Row,
  Col,
  Popover,
  Popconfirm,
  Space,
  Upload,
  message,
  Dropdown,
} from "antd";
import {
  PlusOutlined,
  FilterOutlined,
  EditOutlined,
  DeleteOutlined,
  UploadOutlined,
  SearchOutlined,
  RedoOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons";
import { bloodService, bloodGroupService } from "../services/bloodservice";
import * as XLSX from "xlsx";

const { Option } = Select;
const { Dragger } = Upload;

export default function BloodDonor() {
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm();
  const [donors, setDonors] = useState([]);
  const [filteredDonors, setFilteredDonors] = useState([]);
  const [totalCount, setTotal] = useState(0);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [bloodGroups, setGroups] = useState([]);

  // ---- FILTER STATE (the source of truth) ----
  const [filters, setFilters] = useState({
    country_id: null,
    state_id: null,
    district_id: null,
    blood_group_id: null,
    is_deleted: null,
  });

  const [page, setPage] = useState(1);
  const [pageSize, setPageSz] = useState(10);
  const [modalOpen, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const [filterVisible, setFilterVisible] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [fetchTrigger, setFetchTrigger] = useState(0);
  const selectProps = {
    showSearch: true,
    optionFilterProp: "children",
    filterSort: (a, b) =>
      a.children.toLowerCase().localeCompare(b.children.toLowerCase()),
    allowClear: true,
  };

  /* --------------------------------------------------------------
     INITIAL LOAD – Countries, States, Districts, Blood-Groups
  -------------------------------------------------------------- */
  useEffect(() => {
    (async () => {
      try {
        const [countryRes, stateRes, districtRes] = await Promise.all([
          bloodService.getAllCountries(),
          bloodService.getAllStates(),
          bloodService.getdistrict({ page: 1, limit: 1000, is_master: true }),
        ]);

        const countryData = countryRes.data.records || [];
        const stateData = stateRes.data.records || [];
        const districtData = districtRes.data.records || [];

        const filteredCountry = countryData.filter((c) => c.id === 76);
        const allowedStates = ["1136", "1125", "1124", "1149"];
        const filteredStates = stateData.filter((s) =>
          allowedStates.includes(String(s.id))
        );

        setCountries(filteredCountry);
        setStates(filteredStates);
        setDistricts(districtData);
      } catch {
        message.error("Failed to load location data");
      }
    })();
  }, []);

  useEffect(() => {
    bloodGroupService
      .getAllBloodGroups({ page: 1, limit: 1000, is_active: true })
      .then((res) => setGroups(res.data.records || []))
      .catch(() => message.error("Failed to load blood groups"));
  }, []);

  const fetchDonors = async () => {
    try {
      const params = {
        page,
        limit: pageSize,
        ...(filters.district_id && { district: filters.district_id }),
        ...(filters.blood_group_id && { blood_group: filters.blood_group_id }),
        ...(filters.is_deleted !== null && { is_deleted: filters.is_deleted }),
        ...(filters.is_active !== null && { is_active: filters.is_active }),
        include_deleted: true,
      };

      const { data } = await bloodService.getAllblooddonor(params);
      setDonors(data.records || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error(err);
      messageApi.error("Failed to load donors");
    }
  };

  useEffect(() => {
    fetchDonors();
  }, [page, pageSize, filters]);

  /* --------------------------------------------------------------
     CLIENT-SIDE SEARCH
  -------------------------------------------------------------- */
  useEffect(() => {
    const normalize = (s) =>
      s
        ?.toString()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "") || "";
    const q = normalize(searchText);
    if (!q) {
      setFilteredDonors(donors);
      return;
    }
    setFilteredDonors(
      donors.filter((d) => {
        const name = normalize(d.name);
        const phone = normalize(d.mobile_no);
        const blood = normalize(d.blood_group?.name);
        const district = normalize(d.district?.name);
        const status = normalize(d.is_deleted ? "deleted" : "active");
        return (
          name.includes(q) ||
          phone.includes(q) ||
          blood.includes(q) ||
          district.includes(q) ||
          status.includes(q)
        );
      })
    );
  }, [searchText, donors]);
  useEffect(() => {
    fetchDonors();
  }, [page, pageSize, filters, fetchTrigger]);

  const applyFilters = (values) => {
    let is_deleted = null;
    let is_active = null;
    if (values.is_deleted === "deleted") {
      is_deleted = true;
    } else if (values.is_deleted === "inactive") {
      is_deleted = false;
      is_active = false;
    } else if (values.is_deleted === "active") {
      is_deleted = false;
      is_active = true;
    }

    setFilters({
      country_id: values.country_id ?? null,
      state_id: values.state_id ?? null,
      district_id: values.district_id ?? null,
      blood_group_id: values.blood_group_id ?? null,
      is_deleted,
      is_active,
    });
    setPage(1);
    setFilterVisible(false);

    setFetchTrigger((prev) => prev + 1); // Ensure fresh fetch
  };

  const resetFilters = () => {
    filterForm.resetFields();
    setFilters({
      country_id: null,
      state_id: null,
      district_id: null,
      blood_group_id: null,
      is_deleted: null,
      is_active: null,
    });
    setPage(1);
    setFilterVisible(false);

    // This forces re-fetch even if filters look same
    setFetchTrigger((prev) => prev + 1);
  };
  /* --------------------------------------------------------------
     PINCODE → AUTO-FILL COUNTRY / STATE / DISTRICT
  -------------------------------------------------------------- */
  const handlePincodeBlur = async (e) => {
    const pin = e.target.value?.trim();
    if (!pin || pin.length !== 6 || !/^\d{6}$/.test(pin)) {
      message.warning("Please enter a valid 6-digit pincode");
      return;
    }

    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
      if (!res.ok) throw new Error("Network error");
      const data = await res.json();

      if (data[0]?.Status !== "Success") {
        message.warning("Invalid or unknown pincode");
        return;
      }

      const po = data[0].PostOffice?.[0];
      if (!po) {
        message.warning("No post office data found");
        return;
      }

      const districtName = po.District || "";
      const stateName = po.State || "";
      const countryName = po.Country || "";

      const matchedCountry = countries.find(
        (c) => c.name?.toLowerCase() === countryName.toLowerCase()
      );

      const matchedState = states.find(
        (s) => s.name?.toLowerCase() === stateName.toLowerCase()
      );

      let matchedDistrict = null;
      let stateDistricts = [];

      if (matchedState) {
        const districtRes = await bloodService.getdistrict({
          page: 1,
          limit: 1000,
          is_master: true,
          state_id: matchedState.id,
        });
        stateDistricts = districtRes.data.records || [];
        setDistricts(stateDistricts);
        matchedDistrict = stateDistricts.find(
          (d) => d.name?.toLowerCase() === districtName.toLowerCase()
        );
      }

      filterForm.setFieldsValue({
        country_id: matchedCountry?.id ?? null,
        state_id: matchedState?.id ?? null,
        district_id: matchedDistrict?.id ?? null,
      });

      setFilters((prev) => ({
        ...prev,
        country_id: matchedCountry?.id ?? null,
        state_id: matchedState?.id ?? null,
        district_id: matchedDistrict?.id ?? null,
      }));

      message.success(
        `Auto-filled: ${districtName}, ${stateName}, ${countryName}`
      );
    } catch (err) {
      console.error(err);
      message.error("Error fetching pincode details");
    }
  };

  /* --------------------------------------------------------------
     ADD / EDIT / DELETE / RESTORE (unchanged)
  -------------------------------------------------------------- */
  const onAdd = () => {
    setEditing(null);
    form.resetFields();
    setModal(true);
  };

  const onEdit = async (record) => {
    setEditing(record);
    try {
      if (record.country_id) {
        const stateRes = await bloodService.getAllStates({
          country_id: record.country_id,
        });
        setStates(stateRes.data.records || []);
      }
      if (record.state_id) {
        const districtRes = await bloodService.getdistrict({
          page: 1,
          limit: 1000,
          is_master: true,
          state_id: record.state_id,
        });
        setDistricts(districtRes.data.records || []);
      }
      form.setFieldsValue({
        name: record.name,
        mobile_no: record.mobile_no,
        country_id: record.country_id,
        state_id: record.state_id,
        district_id: record.district?.id,
        blood_group_id: record.blood_group?.id,
        is_available: record.is_available,
      });
      setModal(true);
    } catch {
      message.error("Failed to load location data for editing");
    }
  };

  const onDelete = async (id) => {
    try {
      const res = await bloodService.deleteblooddonor(id);
      if (res?.data?.status === "success") {
        messageApi.success(res?.data?.message || "Donor deleted");
        await fetchDonors();
        return;
      }
    } catch (err) {
      const apiMsg = err?.response?.data?.message;
      if (
        apiMsg?.includes("already deleted") ||
        apiMsg?.includes("not found")
      ) {
        messageApi.warning(apiMsg || "Donor already deleted or not found");
        await fetchDonors();
      } else {
        messageApi.error(apiMsg || "Failed to delete donor");
      }
    }
  };

  const onRestore = async (id) => {
    try {
      setRestoring(true);
      await bloodService.restoreBloodDonor(id);
      messageApi.success("Donor restored");
      setSearchText("");
      setFilters({
        country_id: null,
        state_id: null,
        district_id: null,
        blood_group_id: null,
        is_deleted: null,
      });
      setPage(1);
      fetchDonors();
    } catch (err) {
      messageApi.error(
        err?.response?.data?.message || "Failed to restore donor"
      );
    } finally {
      setRestoring(false);
    }
  };

  const handleFinish = async (values) => {
    const payload = { ...values, report_incorrect_details: "" };
    try {
      if (editing) {
        await bloodService.updateblooddonor(editing.id, payload);
        messageApi.success("Donor updated");
      } else {
        await bloodService.createblooddonor(payload);
        messageApi.success("Donor added");
      }
      setModal(false);
      form.resetFields();
      fetchDonors();
    } catch {
      messageApi.error("Operation failed");
    }
  };

  const handleBulkUpload = async () => {
    if (!fileList.length || !fileList[0].originFileObj) {
      messageApi.error("Please select a file before uploading");
      return;
    }
    const file = fileList[0].originFileObj;
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

      const missingNames = jsonData.filter((row, i) => !row.name?.trim());
      if (missingNames.length > 0) {
        messageApi.error(
          `${missingNames.length} rows are missing donor names.`
        );
        return;
      }

      const formData = new FormData();
      formData.append("file", file);
      setUploading(true);
      await bloodService.bulkUploadBloodDonor(formData);
      messageApi.success("Bulk upload successful");
      setBulkOpen(false);
      setFileList([]);
      fetchDonors();
    } catch (err) {
      console.error(err);
      messageApi.error(err?.response?.data?.message || "Bulk upload failed");
    } finally {
      setUploading(false);
    }
  };

  /* --------------------------------------------------------------
     TABLE COLUMNS
  -------------------------------------------------------------- */
  const columns = [
    {
      title: "S.No",
      key: "sno",
      width: 60,
      render: (_t, _r, i) => (page - 1) * pageSize + i + 1,
    },
    {
      title: "Name",
      dataIndex: "name",
      render: (n) => (n ? n.charAt(0).toUpperCase() + n.slice(1) : "—"),
    },
    {
      title: "Phone",
      dataIndex: "mobile_no",
      render: (text) => {
        const raw = text ?? "";
        const hasLetters = /[A-Za-z]/.test(raw);
        let digits = String(raw).replace(/\D/g, "").replace(/^0+/, "");
        const display =
          digits.length >= 10
            ? digits.slice(-10)
            : digits.length > 0
            ? digits
            : "—";
        if (hasLetters) {
          return (
            <span title={`Original: ${raw}`}>
              <span style={{ color: display === "—" ? "#999" : undefined }}>
                {display}
              </span>
              <span
                style={{ color: "#f5222f", marginLeft: 6, fontWeight: 600 }}
              >
                (Invalid)
              </span>
            </span>
          );
        }
        return <span>{display}</span>;
      },
    },
    { title: "Blood Group", dataIndex: ["blood_group", "name"] },
    { title: "District", dataIndex: ["district", "name"] },
    {
      title: "Availability",
      dataIndex: "is_available",
      filters: [
        { text: "Available", value: true },
        { text: "Not Available", value: false },
      ],
      onFilter: (value, record) => record.is_available === value,
      render: (available) => (
        <span style={{ color: available ? "green" : "red", fontWeight: 600 }}>
          {available ? "Available" : "Not Available"}
        </span>
      ),
    },

    {
      title: "Status",
      dataIndex: "status",
      filters: [
        { text: "Active", value: "active" },
        { text: "Inactive", value: "inactive" },
        { text: "Deleted", value: "deleted" },
      ],
      onFilter: (value, record) => {
        if (value === "active") return record.is_active && !record.is_deleted;
        if (value === "inactive")
          return !record.is_active && !record.is_deleted;
        if (value === "deleted") return record.is_deleted;
        return true;
      },
      render: (_, record) => {
        const statusLabel = !record.is_active
          ? "Inactive"
          : record.is_deleted
          ? "Deleted"
          : "Active";
        const color = !record.is_active
          ? "orange"
          : record.is_deleted
          ? "red"
          : "green";
        return <span style={{ color, fontWeight: 600 }}>{statusLabel}</span>;
      },
    },

    {
      title: "Action",
      key: "action",
      align: "center",
      render: (_, record) => {
        const menuItems = [
          {
            key: "restore",
            label: (
              <Popover
                trigger="click"
                placement="left"
                content={
                  <div style={{ textAlign: "center" }}>
                    <p>Do you want to restore this?</p>
                    <Space>
                      <Button
                        size="small"
                        type="primary"
                        onClick={() => onRestore(record.id)}
                      >
                        Yes
                      </Button>
                      <Button size="sm all">No</Button>
                    </Space>
                  </div>
                }
              >
                <span>
                  <RollbackOutlined />
                  <span style={{ color: "blue", marginLeft: 6 }}>
                    Restore
                  </span>{" "}
                </span>
              </Popover>
            ),
          },
          !record.is_deleted
            ? {
                key: "delete",
                label: (
                  <Popover
                    trigger="click"
                    placement="left"
                    content={
                      <div style={{ textAlign: "center" }}>
                        <p>Do you want to delete this?</p>
                        <Space>
                          <Button
                            size="small"
                            type="primary"
                            danger
                            onClick={() => onDelete(record.id)}
                          >
                            Yes
                          </Button>
                          <Button size="small">No</Button>
                        </Space>
                      </div>
                    }
                  >
                    <span>
                      <DeleteOutlined /> {/* icon normal */}
                      <span style={{ color: "red", marginLeft: 6 }}>
                        Delete
                      </span>{" "}
                      {/* only text red */}
                    </span>
                  </Popover>
                ),
              }
            : {
                key: "restore",
                label: "Restore",
                icon: <RollbackOutlined />,
                onClick: () => onRestore(record.id),
              },
        ].filter(Boolean);

        return (
          <Dropdown
            menu={{ items: menuItems }}
            trigger={["click"]}
            placement="bottomRight"
          >
            <MoreOutlined
              style={{ cursor: "pointer", fontSize: 18 }}
              onClick={(e) => e.stopPropagation()}
            />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <>
      {contextHolder}
      <div className="p-4">
        <div className="flex justify-between mb-2">
          <h1 className="text-2xl font-semibold">Blood Donors</h1>
          <Space>
            <Popover
              content={
                <Form
                  form={filterForm}
                  layout="vertical"
                  initialValues={filters}
                  onFinish={applyFilters}
                >
                  {/* ---------- PINCODE ---------- */}
                  <Form.Item name="pincode" label="Pincode">
                    <Input
                      placeholder="Enter 6-digit Pincode"
                      onBlur={handlePincodeBlur}
                    />
                  </Form.Item>

                  {/* ---------- COUNTRY ---------- */}
                  <Form.Item name="country_id" label="Country">
                    <Select
                      {...selectProps}
                      placeholder="Select country"
                      onChange={(val) => {
                        filterForm.setFieldsValue({
                          state_id: null,
                          district_id: null,
                        });
                        if (val) {
                          bloodService
                            .getAllStates({ country_id: val })
                            .then((res) => setStates(res.data.records || []))
                            .catch(() =>
                              message.error("Failed to load states")
                            );
                        } else {
                          setStates([]);
                        }
                        setDistricts([]);
                      }}
                    >
                      {countries.map((c) => (
                        <Option key={c.id} value={c.id}>
                          {c.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Form.Item name="state_id" label="State">
                    <Select
                      {...selectProps}
                      placeholder="Choose State"
                      onChange={async (val) => {
                        // ← made async + await
                        filterForm.setFieldsValue({ district_id: null });
                        if (val) {
                          try {
                            const res = await bloodService.getdistrict({
                              page: 1,
                              limit: 1000,
                              is_master: true,
                              state_id: val,
                            });
                            setDistricts(res.data.records || []); // ← load districts for selected state
                          } catch {
                            message.error("Failed to load districts");
                            setDistricts([]);
                          }
                        } else {
                          setDistricts([]);
                        }
                      }}
                    >
                      {states.map((s) => (
                        <Option key={s.id} value={s.id}>
                          {s.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                  {/* ---------- DISTRICT ---------- */}
                  <Form.Item name="district_id" label="District">
                    <Select {...selectProps} placeholder="Select district">
                      {districts.map((d) => (
                        <Option key={d.id} value={d.id}>
                          {d.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>

                  {/* ---------- BLOOD GROUP ---------- */}
                  <Form.Item name="blood_group_id" label="Blood Group">
                    <Select {...selectProps} placeholder="Select blood group">
                      {bloodGroups.map((bg) => (
                        <Option key={bg.id} value={bg.id}>
                          {bg.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Form.Item name="is_deleted" label="Status">
                    <Select {...selectProps} placeholder="Select status">
                      <Option value="active">Active</Option>
                      <Option value="inactive">Inactive</Option>
                      <Option value="deleted">Deleted</Option>
                    </Select>
                  </Form.Item>

                  <Form.Item>
                    <Space
                      style={{
                        width: "100%",
                        justifyContent: "space-between", // ← fixed typo
                        padding: "0 8px",
                      }}
                    >
                      <Button onClick={resetFilters} danger>
                        Reset
                      </Button>

                      <Button
                        type="primary"
                        htmlType="submit"
                        className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
                      >
                        Apply
                      </Button>
                    </Space>
                  </Form.Item>
                </Form>
              }
              title="Filter Donors"
              trigger="click"
              open={filterVisible}
              onOpenChange={setFilterVisible}
            >
              <Button icon={<FilterOutlined />} />
            </Popover>

            <Button
              icon={<UploadOutlined />}
              onClick={() => setBulkOpen(true)}
              className="!bg-[#f257f9] !text-white border"
            >
              Bulk Upload
            </Button>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={onAdd}
              className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Add Donor
            </Button>

            <Popconfirm
              title="Restore all deleted donors?"
              okText="Yes"
              cancelText="No"
              okButtonProps={{
                className: "!bg-[#5a43d6] !text-white",
                loading: restoring,
              }}
              cancelButtonProps={{ danger: true }}
              onConfirm={async () => {
                try {
                  setRestoring(true);
                  const resp = await bloodService.getAllblooddonor({
                    page: 1,
                    limit: 1000,
                    is_deleted: true,
                    include_deleted: true,
                  });
                  const deleted = resp?.data?.records || [];
                  if (!deleted.length) {
                    messageApi.info("No deleted donors found");
                    return;
                  }
                  await Promise.all(
                    deleted.map((d) => bloodService.restoreBloodDonor(d.id))
                  );
                  messageApi.success("All deleted donors restored");
                  setSearchText("");
                  setFilters({
                    country_id: null,
                    state_id: null,
                    district_id: null,
                    blood_group_id: null,
                    is_deleted: null,
                  });
                  setPage(1);
                  fetchDonors();
                } catch (err) {
                  messageApi.error(
                    err?.response?.data?.message || "Failed to restore"
                  );
                } finally {
                  setRestoring(false);
                }
              }}
            >
              <Button icon={<RollbackOutlined />} type="default">
                Restore All
              </Button>
            </Popconfirm>
          </Space>
        </div>

        {/* SEARCH BOX */}
        <div className="mb-4 flex flex-wrap gap-3 justify-start items-center">
          <Input
            placeholder="Search by Name, Phone, District"
            prefix={<SearchOutlined />}
            className="max-w-md w-full"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            style={{
              width: "300px",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
            }}
          />
        </div>

        {/* TABLE */}
        <Table
          columns={columns}
          dataSource={filteredDonors}
          rowKey="id"
          bordered
          pagination={{
            current: page,
            pageSize,
            total: totalCount,
            showTotal: (tot, [s, e]) => `Showing ${s}-${e} of ${tot} donors`,
            showSizeChanger: true,
            onChange: (p, ps) => {
              setPage(p);
              setPageSz(ps);
            },
          }}
        />

        {/* ADD / EDIT MODAL */}
        <Modal
          title={editing ? "Edit Donor" : "Add Donor"}
          open={modalOpen}
          onCancel={() => {
            setModal(false);
            form.resetFields();
          }}
          onOk={() => form.submit()}
          okText="Submit"
          width={900}
          cancelButtonProps={{ danger: true }}
          okButtonProps={{ className: "!bg-[#5a43d6] !text-white" }}
        >
          <Form form={form} layout="vertical" onFinish={handleFinish}>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="name"
                  label="Name"
                  rules={[{ required: true }]}
                >
                  <Input />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="mobile_no"
                  label="Phone"
                  rules={[{ required: true }]}
                >
                  <Input />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="country_id"
                  label="Country"
                  rules={[{ required: true }]}
                >
                  <Select
                    {...selectProps}
                    placeholder="Choose Country"
                    onChange={(val) => {
                      form.setFieldsValue({
                        state_id: null,
                        district_id: null,
                      });
                    }}
                  >
                    {countries.map((c) => (
                      <Option key={c.id} value={c.id}>
                        {c.name}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item
                  name="state_id"
                  label="State"
                  rules={[{ required: true }]}
                >
                  <Select
                    {...selectProps}
                    placeholder="Choose State"
                    onChange={async (val) => {
                      form.setFieldsValue({ district_id: null });
                      if (val) {
                        try {
                          const res = await bloodService.getdistrict({
                            page: 1,
                            limit: 1000,
                            is_master: true,
                            state_id: val,
                          });
                          setDistricts(res.data.records || []);
                        } catch {
                          message.error("Failed to load districts");
                          setDistricts([]);
                        }
                      } else {
                        setDistricts([]);
                      }
                    }}
                  >
                    {states.map((s) => (
                      <Option key={s.id} value={s.id}>
                        {s.name}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="district_id"
                  label="District"
                  rules={[{ required: true }]}
                >
                  <Select {...selectProps} placeholder="Choose District">
                    {districts.map((d) => (
                      <Option key={d.id} value={d.id}>
                        {d.name}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="blood_group_id"
                  label="Blood Group"
                  rules={[{ required: true }]}
                >
                  <Select {...selectProps} placeholder="Choose Blood Group">
                    {bloodGroups.map((bg) => (
                      <Option key={bg.id} value={bg.id}>
                        {bg.name}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Modal>

        {/* BULK UPLOAD MODAL */}
        <Modal
          title="Bulk Upload Blood Donors"
          open={bulkOpen}
          onCancel={() => {
            setBulkOpen(false);
            setFileList([]);
          }}
          onOk={handleBulkUpload}
          okText={uploading ? "Uploading..." : "Upload"}
          okButtonProps={{ className: "!bg-[#5a43d6] !text-white" }}
          cancelButtonProps={{ danger: true }}
        >
          <Dragger
            fileList={fileList}
            onChange={(info) => setFileList(info.fileList)}
            beforeUpload={() => false}
            accept=".csv, .xlsx"
          >
            <p className="ant-upload-drag-icon">
              <UploadOutlined />
            </p>
            <p className="ant-upload-text">
              Click or drag file to this area to upload
            </p>
            <p className="ant-upload-hint">Supports CSV or Excel files</p>
          </Dragger>
        </Modal>
      </div>
    </>
  );
}
