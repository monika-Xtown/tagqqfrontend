// import { useState, useEffect } from "react";
// import {
//   Button,
//   Card,
//   Col,
//   Dropdown,
//   Form,
//   Input,
//   message,
//   Modal,
//   Pagination,
//   Popover,
//   Row,
//   Select,
//   Tag,
// } from "antd";

// import {
//   PlusOutlined,
//   FilterOutlined,
//   MoreOutlined,
//   EditOutlined,
//   DeleteOutlined,
//   RedoOutlined,
//   ExclamationCircleOutlined,
// } from "@ant-design/icons";

// import { bloodGroupService } from "../../services/bloodservice";

// const { Option } = Select;

// export default function BloodGroup() {
//   const [form] = Form.useForm();
//   const [messageApi, contextHolder] = message.useMessage();

//   const [groups, setGroups] = useState([]);
//   const [totalCount, setTotalCount] = useState(0);

//   const [page, setPage] = useState(1);
//   const [pageSize, setPageSize] = useState(20);
//   const [filters, setFilters] = useState({ name: "", is_active: null });

//   const [modalOpen, setModalOpen] = useState(false);
//   const [editingGroup, setEditingGroup] = useState(null);
//   const [filterForm] = Form.useForm();
//   const [popoverOpen, setPopoverOpen] = useState(false);

//   // TEMP STATE for form values (so typing doesn't instantly filter)
//   const [tempFilters, setTempFilters] = useState({
//     name: "",
//     is_active: null,
//   });
//   const selectProps = {
//     showSearch: true,
//     optionFilterProp: "children",
//     allowClear: true,
//   };

//   useEffect(() => {
//     reload();
//   }, [page, pageSize, filters]);

//   // =====================================
//   // LOAD DATA
//   // =====================================
//   const reload = async () => {
//     try {
//       const params = {
//         page,
//         limit: pageSize,
//         order: "DESC",
//         ...(filters.name && { name: filters.name }),
//         ...(filters.is_active !== null && { is_active: filters.is_active }),
//       };

//       const res = await bloodGroupService.getAllBloodGroups(params);

//       setGroups(res.data.records || []);
//       setTotalCount(res.data.total || 0);
//     } catch (error) {
//       messageApi.error("Data Not Found: " + error.message);
//     }
//   };

//   // =====================================
//   // ADD
//   // =====================================
//   const openAdd = () => {
//     setEditingGroup(null);
//     form.resetFields();
//     setModalOpen(true);
//   };

//   // =====================================
//   // EDIT
//   // =====================================
//   const openEdit = (record) => {
//     setEditingGroup(record);
//     form.setFieldsValue({ name: record.name });
//     setModalOpen(true);
//   };

//   // =====================================
//   // DELETE CONFIRM
//   // =====================================
//   const doDelete = (id) => {
//     Modal.confirm({
//       title: "Are you sure?",
//       icon: <ExclamationCircleOutlined />,
//       content: "Do you really want to delete this blood group?",
//       okText: "Delete",
//       okType: "danger",
//       cancelText: "Cancel",
//       centered: true,
//       onOk: async () => {
//         try {
//           await bloodGroupService.deleteBloodGroup(id);
//           messageApi.success("Blood group deleted successfully");
//           reload();
//         } catch (error) {
//           messageApi.error(
//             "Delete failed: " + (error.response?.data?.message || error.message)
//           );
//         }
//       },
//     });
//   };

//   // =====================================
//   // RESTORE CONFIRM
//   // =====================================
//   const doRestore = (id) => {
//     Modal.confirm({
//       title: "Restore Blood Group?",
//       icon: <ExclamationCircleOutlined />,
//       content: "Do you want to restore this group?",
//       okText: "Restore",
//       cancelText: "Cancel",
//       centered: true,
//       onOk: async () => {
//         try {
//           await bloodGroupService.restoreBloodGroup(id);
//           messageApi.success("Blood group restored successfully");
//           reload();
//         } catch (error) {
//           messageApi.error(
//             "Restore failed: " +
//               (error.response?.data?.message || error.message)
//           );
//         }
//       },
//     });
//   };

//   // =====================================
//   // SUBMIT FORM
//   // =====================================
//   const handleFinish = async ({ name }) => {
//     try {
//       if (editingGroup) {
//         await bloodGroupService.updateBloodGroup(editingGroup.id, { name });
//         messageApi.success("Updated successfully");
//       } else {
//         await bloodGroupService.createBloodGroup({ name });
//         messageApi.success("Created successfully");
//       }

//       setModalOpen(false);
//       form.resetFields();
//       reload();
//     } catch (error) {
//       messageApi.error(
//         "Save failed: " + (error.response?.data?.message || error.message)
//       );
//     }
//   };

//   // =====================================
//   // DROPDOWN MENU (100% WORKING)
//   // =====================================
//   const renderCardActions = (record) => {
//     const menuItems = [
//       {
//         key: "edit",
//         label: "Edit",
//         icon: <EditOutlined />,
//       },
//       record.is_active
//         ? {
//             key: "delete",
//             label: "Delete",
//             icon: <DeleteOutlined style={{ color: "red" }} />,
//           }
//         : {
//             key: "restore",
//             label: "Restore",
//             icon: <RedoOutlined />,
//           },
//     ];

//     const handleMenuClick = ({ key }) => {
//       if (key === "edit") openEdit(record);
//       if (key === "delete") doDelete(record.id);
//       if (key === "restore") doRestore(record.id);
//     };

//     return (
//       <Dropdown
//         menu={{ items: menuItems, onClick: handleMenuClick }}
//         trigger={["click"]}
//         placement="bottomRight"
//       >
//         <Button type="text" icon={<MoreOutlined />} />
//       </Dropdown>
//     );
//   };

//   return (
//     <>
//       {contextHolder}

//       <div className="p-4 !bg-gray-100 min-h-screen">
//         <div className="flex justify-between mb-6">
//           <h1 className="text-2xl font-bold text-gray-800">Blood Groups</h1>

//           <div className="flex gap-2">
//             {/* Filter Popover */}
//             {/* <Popover
//               title="Filter Groups"
//               trigger="click"
//               placement="bottomLeft"
//               content={
//                 <div className="w-64 p-2">
//                   <Form layout="vertical">
//                     <Form.Item label="Name">
//                       <Input
//                         placeholder="Search by name"
//                         allowClear
//                         onChange={(e) =>
//                           setFilters((f) => ({
//                             ...f,
//                             name: e.target.value,
//                           }))
//                         }
//                       />
//                     </Form.Item>

//                     <Form.Item label="Status">
//                       <Select
//                         {...selectProps}
//                         placeholder="Select status"
//                         onChange={(val) =>
//                           setFilters((f) => ({
//                             ...f,
//                             is_active: val,
//                           }))
//                         }
//                       >
//                         <Option value={true}>Active</Option>
//                         <Option value={false}>Inactive</Option>
//                       </Select>
//                     </Form.Item>
//                   </Form>
//                 </div>
//               }
//             >
//               <Button
//                 icon={<FilterOutlined />}
//                 className="
//       transition-all duration-200 ease-in-out
//       !bg-[#5a43d6]
//       hover:!bg-gray-50
//       hover:!text-[#5a43d6]
//       hover:!border-[#5a43d6]
//       !text-white
//       border
//       !border-[#5a43d6]
//       rounded-md
//       px-4
//       py-5
//       shadow-sm
//     "
//               >
//                 Filter
//               </Button>
//             </Popover> */}
//             <Popover
//               title="Filter Groups"
//               trigger="click"
//               placement="bottomLeft"
//               open={popoverOpen}
//               onOpenChange={(o) => setPopoverOpen(o)}
//               content={
//                 <div className="w-64 p-2">
//                   {/* FILTER FORM */}
//                   <Form layout="vertical" form={filterForm}>
//                     <Form.Item name="name" label="Name">
//                       <Input
//                         placeholder="Search by name"
//                         allowClear
//                         onChange={(e) =>
//                           setTempFilters((f) => ({
//                             ...f,
//                             name: e.target.value,
//                           }))
//                         }
//                       />
//                     </Form.Item>

//                     <Form.Item name="is_active" label="Status">
//                       <Select
//                         {...selectProps}
//                         placeholder="Select status"
//                         onChange={(val) =>
//                           setTempFilters((f) => ({
//                             ...f,
//                             is_active: val,
//                           }))
//                         }
//                       >
//                         <Option value={true}>Active</Option>
//                         <Option value={false}>Inactive</Option>
//                       </Select>
//                     </Form.Item>
//                   </Form>

//                   {/* BUTTONS */}
//                   <div className="flex justify-end gap-2 mt-3">
//                     <Button
//                       onClick={() => {
//                         filterForm.resetFields();
//                         setTempFilters({ name: "", is_active: null });
//                         setFilters({ name: "", is_active: null });
//                         setPage(1);
//                         setPopoverOpen(false);
//                       }}
//                     >
//                       Reset
//                     </Button>

//                     <Button
//                       type="primary"
//                       onClick={() => {
//                         setFilters(tempFilters);
//                         setPage(1);
//                         setPopoverOpen(false);
//                       }}
//                       className="!bg-[#5a43d6]"
//                     >
//                       Apply
//                     </Button>
//                   </div>
//                 </div>
//               }
//             >
//               <Button
//                 icon={<FilterOutlined />}
//                 className="
//       transition-all duration-200 ease-in-out
//       !bg-[#5a43d6]
//       hover:!bg-gray-50
//       hover:!text-[#5a43d6]
//       hover:!border-[#5a43d6]
//       !text-white
//       border
//       !border-[#5a43d6]
//       rounded-md
//       px-4
//       py-5
//       shadow-sm
//     "
//               >
//                 Filter
//               </Button>
//             </Popover>

//             <Button
//               type="primary"
//               icon={<PlusOutlined />}
//               onClick={openAdd}
//               className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
//             >
//               Add Group
//             </Button>
//           </div>
//         </div>

//         {/* Cards */}
//         <Row gutter={[16, 16]}>
//           {groups.length > 0 ? (
//             groups.map((g) => (
//               <Col key={g.id} xs={24} sm={12} md={8} lg={6}>
//                 <Card
//                   className="shadow-md rounded-lg hover:shadow-lg transition-shadow"
//                   bodyStyle={{ padding: 16 }}
//                   title={
//                     <div className="flex justify-between items-center">
//                       <span className="font-semibold text-lg text-gray-800">
//                         {g.name}
//                       </span>
//                       {renderCardActions(g)}
//                     </div>
//                   }
//                 >
//                   <Tag color={g.is_active ? "green" : "red"} className="mt-2">
//                     {g.is_active ? "Active" : "Inactive"}
//                   </Tag>
//                 </Card>
//               </Col>
//             ))
//           ) : (
//             <Col span={24}>
//               <div className="text-center py-10 text-gray-500">
//                 No blood groups found.
//               </div>
//             </Col>
//           )}
//         </Row>

//         {/* Pagination */}
//         <div className="mt-6 flex justify-end">
//           <Pagination
//             current={page}
//             pageSize={pageSize}
//             total={totalCount}
//             showSizeChanger
//             pageSizeOptions={["10", "20", "50", "100"]}
//             onChange={(p, ps) => {
//               setPage(p);
//               setPageSize(ps);
//             }}
//             showTotal={(total, range) =>
//               `Showing ${range[0]}-${range[1]} of ${total} groups`
//             }
//           />
//         </div>

//         {/* Add/Edit Modal */}
//         <Modal
//           title={editingGroup ? "Edit Blood Group" : "Add Blood Group"}
//           open={modalOpen}
//           onCancel={() => {
//             setModalOpen(false);
//             form.resetFields();
//           }}
//           onOk={() => form.submit()}
//           okText="Submit"
//           cancelText="Cancel"
//         >
//           <Form form={form} layout="vertical" onFinish={handleFinish}>
//             <Form.Item
//               name="name"
//               label="Blood Group Name"
//               rules={[
//                 { required: true, message: "Please enter a blood group" },
//               ]}
//             >
//               <Input placeholder="e.g. A+, O-, AB+" />
//             </Form.Item>
//           </Form>
//         </Modal>
//       </div>
//     </>
//   );
// }
import { useState, useEffect } from "react";
import {
  Button,
  Card,
  Col,
  Dropdown,
  Form,
  Input,
  message,
  Modal,
  Pagination,
  Popover,
  Row,
  Select,
  Tag,
} from "antd";

import {
  PlusOutlined,
  FilterOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  RedoOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";

import { bloodGroupService } from "../../services/bloodservice";

const { Option } = Select;

export default function BloodGroup() {
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm(); // For filter modal
  const [messageApi, contextHolder] = message.useMessage();

  const [groups, setGroups] = useState([]);
  const [totalCount, setTotalCount] = useState(0);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filters, setFilters] = useState({ name: "", is_active: null });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [popoverOpen, setPopoverOpen] = useState(false);

  // Temporary filter values (so typing doesn't trigger instant search)
  const [tempFilters, setTempFilters] = useState({
    name: "",
    is_active: null,
  });

  const selectProps = {
    showSearch: true,
    optionFilterProp: "children",
    allowClear: true,
  };

  useEffect(() => {
    reload();
  }, [page, pageSize, filters]);

  // Sync tempFilters when filters change (e.g. after apply or reset)
  useEffect(() => {
    setTempFilters({
      name: filters.name,
      is_active: filters.is_active,
    });
    filterForm.setFieldsValue({
      name: filters.name,
      is_active: filters.is_active,
    });
  }, [filters, filterForm]);

  // =====================================
  // LOAD DATA
  // =====================================
  const reload = async () => {
    try {
      const params = {
        page,
        limit: pageSize,
        order: "DESC",
        ...(filters.name && { name: filters.name }),
        ...(filters.is_active !== null && { is_active: filters.is_active }),
      };

      const res = await bloodGroupService.getAllBloodGroups(params);

      setGroups(res.data.records || []);
      setTotalCount(res.data.total || 0);
    } catch (error) {
      messageApi.error("Data Not Found: " + error.message);
    }
  };

  // =====================================
  // ADD
  // =====================================
  const openAdd = () => {
    setEditingGroup(null);
    form.resetFields();
    setModalOpen(true);
  };

  // =====================================
  // EDIT
  // =====================================
  const openEdit = (record) => {
    setEditingGroup(record);
    form.setFieldsValue({ name: record.name });
    setModalOpen(true);
  };

  // =====================================
  // DELETE CONFIRM
  // =====================================
  const doDelete = (id) => {
    Modal.confirm({
      title: "Are you sure?",
      icon: <ExclamationCircleOutlined />,
      content: "Do you really want to delete this blood group?",
      okText: "Delete",
      okType: "danger",
      cancelText: "Cancel",
      centered: true,
      onOk: async () => {
        try {
          await bloodGroupService.deleteBloodGroup(id);
          messageApi.success("Blood group deleted successfully");
          reload();
        } catch (error) {
          messageApi.error(
            "Delete failed: " + (error.response?.data?.message || error.message)
          );
        }
      },
    });
  };

  // =====================================
  // RESTORE CONFIRM
  // =====================================
  const doRestore = (id) => {
    Modal.confirm({
      title: "Restore Blood Group?",
      icon: <ExclamationCircleOutlined />,
      content: "Do you want to restore this group?",
      okText: "Restore",
      cancelText: "Cancel",
      centered: true,
      onOk: async () => {
        try {
          await bloodGroupService.restoreBloodGroup(id);
          messageApi.success("Blood group restored successfully");
          reload();
        } catch (error) {
          messageApi.error(
            "Restore failed: " +
              (error.response?.data?.message || error.message)
          );
        }
      },
    });
  };

  // =====================================
  // SUBMIT FORM
  // =====================================
  const handleFinish = async ({ name }) => {
    try {
      if (editingGroup) {
        await bloodGroupService.updateBloodGroup(editingGroup.id, { name });
        messageApi.success("Updated successfully");
      } else {
        await bloodGroupService.createBloodGroup({ name });
        messageApi.success("Created successfully");
      }

      setModalOpen(false);
      form.resetFields();
      reload();
    } catch (error) {
      messageApi.error(
        "Save failed: " + (error.response?.data?.message || error.message)
      );
    }
  };

  // =====================================
  // DROPDOWN MENU
  // =====================================
  const renderCardActions = (record) => {
    const menuItems = [
      {
        key: "edit",
        label: "Edit",
        icon: <EditOutlined />,
      },
      record.is_active
        ? {
            key: "delete",
            label: "Delete",
            icon: <DeleteOutlined style={{ color: "red" }} />,
          }
        : {
            key: "restore",
            label: "Restore",
            icon: <RedoOutlined />,
          },
    ];

    const handleMenuClick = ({ key }) => {
      if (key === "edit") openEdit(record);
      if (key === "delete") doDelete(record.id);
      if (key === "restore") doRestore(record.id);
    };

    return (
      <Dropdown
        menu={{ items: menuItems, onClick: handleMenuClick }}
        trigger={["click"]}
        placement="bottomRight"
      >
        <Button type="text" icon={<MoreOutlined />} />
      </Dropdown>
    );
  };

  return (
    <>
      {contextHolder}

      <div className="p-4 !bg-gray-100 min-h-screen">
        <div className="flex justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Blood Groups</h1>

          <div className="flex gap-2">
            {/* Filter Popover - NOW FULLY WORKING including is_active: false */}
            <Popover
              title="Filter Groups"
              trigger="click"
              placement="bottomLeft"
              open={popoverOpen}
              onOpenChange={(open) => {
                if (open) {
                  // Sync form with current filters when opening
                  filterForm.setFieldsValue({
                    name: filters.name,
                    is_active: filters.is_active,
                  });
                  setTempFilters({
                    name: filters.name,
                    is_active: filters.is_active,
                  });
                }
                setPopoverOpen(open);
              }}
              content={
                <div className="w-64 p-2">
                  <Form layout="vertical" form={filterForm}>
                    <Form.Item name="name" label="Name">
                      <Input
                        placeholder="Search by name"
                        allowClear
                        onChange={(e) =>
                          setTempFilters((prev) => ({
                            ...prev,
                            name: e.target.value || "",
                          }))
                        }
                      />
                    </Form.Item>

                    <Form.Item name="is_active" label="Status">
                      <Select
                        {...selectProps}
                        placeholder="Select status"
                        onChange={(value) =>
                          setTempFilters((prev) => ({
                            ...prev,
                            is_active: value,
                          }))
                        }
                      >
                        <Option value={true}>Active</Option>
                        <Option value={false}>Inactive</Option>
                      </Select>
                    </Form.Item>
                  </Form>

                  <div className="flex justify-end gap-2 mt-3">
                    <Button
                    
                      onClick={() => {
                        filterForm.resetFields();
                        setTempFilters({ name: "", is_active: null });
                        setFilters({ name: "", is_active: null });
                        setPage(1);
                        setPopoverOpen(false);
                      }}
                    >
                      Reset
                    </Button>

                    <Button
                      type="primary"
                      className="!bg-[#5a43d6] !text-white"
                      onClick={() => {
                        const values = filterForm.getFieldsValue();
                        setFilters({
                          name: values.name || "",
                          is_active: values.is_active,
                        });
                        setPage(1);
                        setPopoverOpen(false);
                      }}
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              }
            >
              <Button
                icon={<FilterOutlined />}
                className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border !border-[#5a43d6] rounded-md px-4 py-5 shadow-sm"
              >
                Filter
              </Button>
            </Popover>

            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openAdd}
              className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Add Group
            </Button>
          </div>
        </div>

        {/* Cards */}
        <Row gutter={[16, 16]}>
          {groups.length > 0 ? (
            groups.map((g) => (
              <Col key={g.id} xs={24} sm={12} md={8} lg={6}>
                <Card
                  className="shadow-md rounded-lg hover:shadow-lg transition-shadow"
                  bodyStyle={{ padding: 16 }}
                  title={
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-lg text-gray-800">
                        {g.name}
                      </span>
                      {renderCardActions(g)}
                    </div>
                  }
                >
                  <Tag color={g.is_active ? "green" : "red"} className="mt-2">
                    {g.is_active ? "Active" : "Inactive"}
                  </Tag>
                </Card>
              </Col>
            ))
          ) : (
            <Col span={24}>
              <div className="text-center py-10 text-gray-500">
                No blood groups found.
              </div>
            </Col>
          )}
        </Row>

        {/* Pagination */}
        <div className="mt-6 flex justify-end">
          <Pagination
            current={page}
            pageSize={pageSize}
            total={totalCount}
            showSizeChanger
            pageSizeOptions={["10", "20", "50", "100"]}
            onChange={(p, ps) => {
              setPage(p);
              setPageSize(ps);
            }}
            showTotal={(total, range) =>
              `Showing ${range[0]}-${range[1]} of ${total} groups`
            }
          />
        </div>

        {/* Add/Edit Modal */}
        <Modal
          title={editingGroup ? "Edit Blood Group" : "Add Blood Group"}
          open={modalOpen}
          onCancel={() => {
            setModalOpen(false);
            form.resetFields();
          }}
          onOk={() => form.submit()}
          okText="Submit"
          cancelText="Cancel"
        >
          <Form form={form} layout="vertical" onFinish={handleFinish}>
            <Form.Item
              name="name"
              label="Blood Group Name"
              rules={[
                { required: true, message: "Please enter a blood group" },
              ]}
            >
              <Input placeholder="e.g. A+, O-, AB+" />
            </Form.Item>
          </Form>
        </Modal>
      </div>
    </>
  );
}
