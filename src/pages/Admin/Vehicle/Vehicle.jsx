// import { useState, useEffect } from "react";
// import {
//   Card,
//   Modal,
//   Button,
//   Form,
//   Input,
//   Table,
//   message,
//   Select,
// } from "antd";
// import {
//   AppstoreOutlined,
//   TableOutlined,
//   SearchOutlined,
// } from "@ant-design/icons";
// import { VechicleService } from "../../../services/EndUserService";

// import dayjs from "dayjs";

// const { Option } = Select;

// const Vehicle = () => {
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [vehicleList, setVehicleList] = useState([]);
//   const [form] = Form.useForm();
//   const [viewMode, setViewMode] = useState("table");
//   const [isMobile, setIsMobile] = useState(false);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize, setPageSize] = useState(10);
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [searchText, setSearchText] = useState("");
//   const [filterVehicleType, setFilterVehicleType] = useState("");
//   const [filterVehicleNo, setFilterVehicleNo] = useState("");
//   const [vehicleStats, setVehicleStats] = useState({
//     total: 0,
//     twoWheeler: 0,
//     threeWheeler: 0,
//     fourWheeler: 0,
//     sixWheeler: 0,
//     eightWheeler: 0,
//     others: 0,
//   });

//   // 🔹 Vehicle type mapping
//   const vehicleTypeMap = {
//     "2-wheeler": "2WN",
//     "3-wheeler": "3WN",
//     "4-wheeler": "4WN",
//     "6-wheeler": "6WN",
//     "8-wheeler": "8WN",
//     "others": "LMV",
//   };

//   // 🔹 Filtered vehicle list
//   const filteredVehicleList = vehicleList.filter((vehicle) => {
//     const ownerName = vehicle?.data?.data?.owner_name?.toLowerCase() || "";
//     const vehicleType = vehicle?.data?.data?.vehicle_category || "";
//     const vehicleNo = vehicle?.data?.data?.rc_number?.toLowerCase() || "";

//     const searchMatch =
//       ownerName.includes(searchText.toLowerCase()) ||
//       vehicleNo.includes(searchText.toLowerCase());

//     const typeMatch = filterVehicleType
//       ? vehicleType === vehicleTypeMap[filterVehicleType]
//       : true;

//     const vehicleNoMatch = filterVehicleNo
//       ? vehicleNo.includes(filterVehicleNo.toLowerCase())
//       : true;

//     return searchMatch && typeMatch && vehicleNoMatch;
//   });

//   const showModal = () => setIsModalOpen(true);

//   const handleSubmit = async () => {
//     try {
//       const vechicleNo = form.getFieldValue("vehicleNo").toUpperCase();
//       const payload = { id_number: vechicleNo };
//       const response = await VechicleService.VerifyVechicle(payload);
//       if (response.status === 200 || response.status === 201) {
//         fetchVehicle();
//         setIsModalOpen(false);
//         message.success("RC verified successfully");
//       }
//     } catch (error) {
//       message.error("RC verification failed");
//     }
//   };

//   const fetchVehicle = async (page = 1, limit = 10) => {
//     try {
//       const params = { docs_name: "RC", page, limit };
//       const response = await VechicleService.getVechicle(params);
//       if (response.status === 200 || response.status === 201) {
//         const vehicles = response.data?.data?.data || [];
//         const meta = response.data?.data?.meta || {};
//         setVehicleList(vehicles);
//         setTotalRecords(meta.total || 0);
//         setCurrentPage(meta.currentPage || 1);
//       }
//     } catch (error) {
//       message.error("Failed to fetch vehicle");
//     }
//   };

//   const fetchDashboardStats = async () => {
//     try {
//       const params = {
//         startDate: dayjs().startOf("month").format("YYYY-MM-DD"),
//         endDate: dayjs().endOf("month").format("YYYY-MM-DD"),
//       };
//       const { data } = await VechicleService.getDashboardStats(params);

//       if (data?.success) {
//         const vc = data.vehiclesCount || {};
//         setVehicleStats({
//           total: vc.totalRc ?? 0,
//           twoWheeler: vc.total_count_2WN ?? 0,
//           threeWheeler: vc.total_count_3WN ?? 0,
//           fourWheeler: vc.total_count_4WN ?? 0,
//           sixWheeler: vc.total_count_6WN ?? 0,
//           eightWheeler: vc.total_count_8WN ?? 0,
//           others: vc.total_count_others ?? 0,
//         });
//       }
//     } catch (error) {
//       console.error("Error fetching dashboard stats:", error);
//       message.error("Failed to fetch vehicle statistics");
//     }
//   };

//   useEffect(() => {
//     fetchVehicle(currentPage, pageSize);
//     fetchDashboardStats();
//   }, [currentPage, pageSize]);

//   useEffect(() => {
//     const checkMobile = () => setIsMobile(window.innerWidth < 768);
//     checkMobile();
//     window.addEventListener("resize", checkMobile);
//     return () => window.removeEventListener("resize", checkMobile);
//   }, []);

//   const handleCancel = () => {
//     setIsModalOpen(false);
//     form.resetFields();
//   };

//   const columns = [
//     {
//       title: "S.No",
//       key: "index",
//       render: (text, record, index) => (currentPage - 1) * pageSize + index + 1,
//     },
//     {
//       title: "Name",
//       dataIndex: ["data", "data", "owner_name"],
//       key: "name",
//       render: (text) => text || "",
//     },
//     {
//       title: "Vehicle Type",
//       dataIndex: ["data", "data", "vehicle_category"],
//       key: "vehicleType",
//       render: (text) => text || "",
//     },
//     {
//       title: "Vehicle No",
//       dataIndex: ["data", "data", "rc_number"],
//       key: "vehicleNo",
//       render: (text) => text || "",
//     },
//     {
//       title: "Vehicle Modal",
//       dataIndex: ["data", "data", "maker_model"],
//       key: "rcNo",
//       render: (text) => text || "",
//     },
//   ];

//   return (
//     <div className="min-h-screen p-2">
//       {/* Header */}
//       <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//         <h3 className="text-2xl sm:text-2xl font-semibold text-gray-800">
//           Vehicle Information
//         </h3>
//         <div className="flex items-center gap-3">
//           <Button
//             icon={viewMode === "table" ? <AppstoreOutlined /> : <TableOutlined />}
//             onClick={() =>
//               !isMobile &&
//               setViewMode((mode) => (mode === "table" ? "card" : "table"))
//             }
//             disabled={isMobile}
//             className="!text-[#5a43d6] border hover:!border-[#5a43d6] hover:!text-white hover:!bg-[#5a43d6]"
//           />
//         </div>
//       </div>

//       {/* Vehicle Stats Summary Cards */}
//       <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
//         {[
//           { label: "Total Vehicles", value: vehicleStats.total },
//           { label: "2-Wheelers", value: vehicleStats.twoWheeler },
//           { label: "3-Wheelers", value: vehicleStats.threeWheeler },
//           { label: "4-Wheelers", value: vehicleStats.fourWheeler },
//           { label: "6-Wheelers", value: vehicleStats.sixWheeler },
//           { label: "8-Wheelers", value: vehicleStats.eightWheeler },
//           { label: "Others", value: vehicleStats.others },
//         ].map((item, idx) => (
//           <Card
//             key={idx}
//             className="text-center shadow-md hover:shadow-xl transition duration-300 rounded-xl "
//           >
//             <p className="text-base sm:text-md font-medium text-gray-600">
//               {item.label}
//             </p>
//             <p className="text-xl sm:text-2xl font-bold text-[#5a43d6] mb-2">
//               {item.value}
//             </p>
//           </Card>
//         ))}
//       </div>

//       {/* Filters */}
//       <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//         <div className="flex-1">
//           <Input
//             placeholder="Search by Owner, Vehicle No"
//             value={searchText}
//             onChange={(e) => setSearchText(e.target.value)}
//             allowClear
//             style={{ width: 300 }}
//             prefix={<SearchOutlined />}
//           />
//         </div>
//         <div className="flex gap-3 mt-2 sm:mt-0">
//           <Select
//             placeholder="Filter by Vehicle Type"
//             value={filterVehicleType}
//             onChange={(value) => setFilterVehicleType(value)}
//             allowClear
//             style={{ width: 150 }}
//           >
//             <Option value="2-wheeler">2-Wheelers</Option>
//             <Option value="3-wheeler">3-Wheelers</Option>
//             <Option value="4-wheeler">4-Wheelers</Option>
//             <Option value="6-wheeler">6-Wheelers</Option>
//             <Option value="8-wheeler">8-Wheelers</Option>
//             <Option value="others">Others</Option>
//           </Select>
//           {/* <Input
//             placeholder="Filter by Vehicle No"
//             value={filterVehicleNo}
//             onChange={(e) => setFilterVehicleNo(e.target.value)}
//             allowClear
//             style={{ width: 180 }}
//           /> */}
//         </div>
//       </div>

//       {/* Table or Card View */}
//       <div className="mt-8">
//         {viewMode === "card" || isMobile ? (
//           <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//             {filteredVehicleList.map((vehicle, index) => (
//               <Card
//                 key={index}
//                 type="inner"
//                 className="border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 rounded-xl"
//                 style={{ backgroundColor: "var(--content-color)" }}
//               >
//                 <p className="mb-2 text-base">
//                   <strong className="mr-2">Vehicle Modal:</strong>
//                   {vehicle?.data?.data?.maker_model || ""}
//                 </p>
//                 <p className="mb-2 text-base">
//                   <strong className="mr-2">Vehicle No:</strong>
//                   {vehicle?.data?.data?.rc_number || ""}
//                 </p>
//                 <p className="mb-2 text-base">
//                   <strong className="mr-2">Vehicle Type:</strong>
//                   {vehicle?.data?.data?.vehicle_category || ""}
//                 </p>
//                 <p className="text-base">
//                   <strong className="mr-2">Owner Name:</strong>
//                   {vehicle?.data?.data?.owner_name || ""}
//                 </p>
//               </Card>
//             ))}
//           </div>
//         ) : (
//           <div className="overflow-auto mt-4">
//             <Table
//               columns={columns}
//               dataSource={filteredVehicleList.map((vehicle, index) => ({
//                 ...vehicle,
//                 key: index,
//                 serial: index + 1,
//               }))}
//               pagination={{
//                 current: currentPage,
//                 pageSize: pageSize,
//                 total: totalRecords,
//                 showSizeChanger: true,
//                 pageSizeOptions: ["10", "20", "50"],
//                 onChange: (page, size) => {
//                   setCurrentPage(page);
//                   setPageSize(size);
//                 },
//                 showTotal: (total, range) =>
//                   `${range[0]}-${range[1]} of ${total} items`,
//               }}
//             />
//           </div>
//         )}
//       </div>

//       {/* Add Vehicle Modal */}
//       <Modal
//         title="Add Vehicle"
//         open={isModalOpen}
//         onCancel={handleCancel}
//         footer={null}
//         width={isMobile ? "90%" : 320}
//         style={{ top: 20 }}
//       >
//         <Form layout="vertical" form={form} onFinish={handleSubmit}>
//           <Form.Item
//             label="Vehicle No"
//             name="vehicleNo"
//             rules={[{ required: true, message: "Please enter vehicle number" }]}
//           >
//             <Input placeholder="Enter vehicle number" />
//           </Form.Item>
//           <div className="flex justify-end gap-2 mt-4">
//             <Button onClick={handleCancel} danger>
//               Cancel
//             </Button>
//             <Button
//               htmlType="submit"
//               className="transition-all duration-200 !bg-[#5a43d6] hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
//             >
//               Verify
//             </Button>
//           </div>
//         </Form>
//       </Modal>
//     </div>
//   );
// };

// export default Vehicle;
// import { useState, useEffect } from "react";
// import {
//   Card,
//   Modal,
//   Button,
//   Form,
//   Input,
//   Table,
//   message,
//   Select,
// } from "antd";
// import {
//   AppstoreOutlined,
//   TableOutlined,
//   SearchOutlined,
// } from "@ant-design/icons";
// import { VechicleService } from "../../../services/EndUserService";

// const { Option } = Select;

// const Vehicle = () => {
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [vehicleList, setVehicleList] = useState([]);
//   const [allVehicles, setAllVehicles] = useState([]);
//   const [form] = Form.useForm();
//   const [viewMode, setViewMode] = useState("table");
//   const [isMobile, setIsMobile] = useState(false);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize, setPageSize] = useState(10);
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [searchText, setSearchText] = useState("");
//   const [filterVehicleType, setFilterVehicleType] = useState("");

//   const vehicleTypeMap = {
//     "2-wheeler": "2WN",
//     "3-wheeler": "3WN",
//     "4-wheeler": "4WN",
//     "6-wheeler": "6WN",
//     "8-wheeler": "8WN",
//     others: "LMV",
//   };

//   // Filtered list for table view
//   const filteredVehicleList = vehicleList.filter((vehicle) => {
//     const ownerName = vehicle?.data?.data?.owner_name?.toLowerCase() || "";
//     const vehicleType = vehicle?.data?.data?.vehicle_category || "";
//     const vehicleNo = vehicle?.data?.data?.rc_number?.toLowerCase() || "";

//     const searchMatch =
//       ownerName.includes(searchText.toLowerCase()) ||
//       vehicleNo.includes(searchText.toLowerCase());

//     const typeMatch = filterVehicleType
//       ? vehicleType === vehicleTypeMap[filterVehicleType]
//       : true;

//     return searchMatch && typeMatch;
//   });

//   // Compute overall totals from allVehicles
//   const vehicleStats = {
//     total: allVehicles.length,
//     twoWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "2WN").length,
//     threeWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "3WN").length,
//     fourWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "4WN").length,
//     sixWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "6WN").length,
//     eightWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "8WN").length,
//     others: allVehicles.filter(v => v?.data?.data?.vehicle_category === "LMV").length,
//   };

//   const fetchVehicle = async (page = 1, limit = 10) => {
//     try {
//       const params = { docs_name: "RC", page, limit };
//       const response = await VechicleService.getVechicle(params);
//       if (response.status === 200 || response.status === 201) {
//         const vehicles = response.data?.data?.data || [];
//         const meta = response.data?.data?.meta || {};
//         setVehicleList(vehicles);
//         setTotalRecords(meta.total || vehicles.length);
//         setCurrentPage(meta.currentPage || 1);
//       }
//     } catch (error) {
//       message.error("Failed to fetch vehicle");
//     }
//   };

//   // Fetch all vehicles for totals
//   const fetchAllVehicles = async () => {
//     try {
//       const response = await VechicleService.getVechicle({ docs_name: "RC", page: 1, limit: 100000 });
//       const vehicles = response.data?.data?.data || [];
//       setAllVehicles(vehicles);
//     } catch (error) {
//       message.error("Failed to fetch all vehicles");
//     }
//   };

//   useEffect(() => {
//     fetchVehicle(currentPage, pageSize);
//     fetchAllVehicles();
//   }, [currentPage, pageSize]);

//   useEffect(() => {
//     const checkMobile = () => setIsMobile(window.innerWidth < 768);
//     checkMobile();
//     window.addEventListener("resize", checkMobile);
//     return () => window.removeEventListener("resize", checkMobile);
//   }, []);

//   const showModal = () => setIsModalOpen(true);
//   const handleCancel = () => {
//     setIsModalOpen(false);
//     form.resetFields();
//   };

//   const handleSubmit = async () => {
//     try {
//       const vechicleNo = form.getFieldValue("vehicleNo").toUpperCase();
//       const payload = { id_number: vechicleNo };
//       const response = await VechicleService.VerifyVechicle(payload);
//       if (response.status === 200 || response.status === 201) {
//         fetchVehicle(currentPage, pageSize);
//         fetchAllVehicles();
//         setIsModalOpen(false);
//         message.success("RC verified successfully");
//       }
//     } catch (error) {
//       message.error("RC verification failed");
//     }
//   };

//   const columns = [
//     { title: "S.No", key: "index", render: (text, record, index) => (currentPage - 1) * pageSize + index + 1 },
//     { title: "Name", dataIndex: ["data", "data", "owner_name"], key: "name", render: text => text || "" },
//     { title: "Vehicle Type", dataIndex: ["data", "data", "vehicle_category"], key: "vehicleType", render: text => text || "" },
//     { title: "Vehicle No", dataIndex: ["data", "data", "rc_number"], key: "vehicleNo", render: text => text || "" },
//     { title: "Vehicle Modal", dataIndex: ["data", "data", "maker_model"], key: "rcNo", render: text => text || "" },
//   ];

//   return (
//     <div className="min-h-screen p-2">
//       <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//         <h3 className="text-2xl sm:text-2xl font-semibold text-gray-800">Vehicle Information</h3>
//         <div className="flex items-center gap-3">
//           <Button
//             icon={viewMode === "table" ? <AppstoreOutlined /> : <TableOutlined />}
//             onClick={() => !isMobile && setViewMode(viewMode === "table" ? "card" : "table")}
//             disabled={isMobile}
//             className="!text-[#5a43d6] border hover:!border-[#5a43d6] hover:!text-white hover:!bg-[#5a43d6]"
//           />
//           {/* <Button className="!bg-green-500 hover:!bg-green-600 !text-white" onClick={showModal}>
//             Add Vehicle
//           </Button> */}
//         </div>
//       </div>

//       {/* Stats Cards */}
//       <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
//         {[
//           { label: "Total Vehicles", value: vehicleStats.total },
//           { label: "2-Wheelers", value: vehicleStats.twoWheeler },
//           { label: "3-Wheelers", value: vehicleStats.threeWheeler },
//           { label: "4-Wheelers", value: vehicleStats.fourWheeler },
//           { label: "6-Wheelers", value: vehicleStats.sixWheeler },
//           { label: "8-Wheelers", value: vehicleStats.eightWheeler },
//           { label: "Others", value: vehicleStats.others },
//         ].map((item, idx) => (
//           <Card key={idx} className="text-center shadow-md hover:shadow-xl transition duration-300 rounded-xl">
//             <p className="text-base sm:text-md font-medium text-gray-600">{item.label}</p>
//             <p className="text-xl sm:text-2xl font-bold text-[#5a43d6] mb-2">{item.value}</p>
//           </Card>
//         ))}
//       </div>

//       {/* Filters */}
//       <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//         <Input
//           placeholder="Search by Owner, Vehicle No"
//           value={searchText}
//           onChange={e => setSearchText(e.target.value)}
//           allowClear
//           style={{ width: 300 }}
//           prefix={<SearchOutlined />}
//         />
//         <Select
//           placeholder="Filter by Vehicle Type"
//           value={filterVehicleType}
//           onChange={value => setFilterVehicleType(value)}
//           allowClear
//           style={{ width: 150 }}
//         >
//           <Option value="2-wheeler">2-Wheelers</Option>
//           <Option value="3-wheeler">3-Wheelers</Option>
//           <Option value="4-wheeler">4-Wheelers</Option>
//           <Option value="6-wheeler">6-Wheelers</Option>
//           <Option value="8-wheeler">8-Wheelers</Option>
//           <Option value="others">Others</Option>
//         </Select>
//       </div>

//       {/* Table / Card View */}
//       <div className="mt-8">
//         {viewMode === "card" || isMobile ? (
//           <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//             {filteredVehicleList.map((vehicle, index) => (
//               <Card key={index} type="inner" className="border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 rounded-xl">
//                 <p><strong>Vehicle Modal:</strong> {vehicle?.data?.data?.maker_model || ""}</p>
//                 <p><strong>Vehicle No:</strong> {vehicle?.data?.data?.rc_number || ""}</p>
//                 <p><strong>Vehicle Type:</strong> {vehicle?.data?.data?.vehicle_category || ""}</p>
//                 <p><strong>Owner Name:</strong> {vehicle?.data?.data?.owner_name || ""}</p>
//               </Card>
//             ))}
//           </div>
//         ) : (
//           <Table
//             columns={columns}
//             dataSource={filteredVehicleList.map((v, i) => ({ ...v, key: i }))}
//             pagination={{
//               current: currentPage,
//               pageSize: pageSize,
//               total: totalRecords,
//               showSizeChanger: true,
//               pageSizeOptions: ["10", "20", "50"],
//               onChange: (page, size) => {
//                 setCurrentPage(page);
//                 setPageSize(size);
//               },
//               showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
//             }}
//           />
//         )}
//       </div>

//       {/* Add Vehicle Modal */}
//       <Modal title="Add Vehicle" open={isModalOpen} onCancel={handleCancel} footer={null} width={isMobile ? "90%" : 320} style={{ top: 20 }}>
//         <Form layout="vertical" form={form} onFinish={handleSubmit}>
//           <Form.Item label="Vehicle No" name="vehicleNo" rules={[{ required: true, message: "Please enter vehicle number" }]}>
//             <Input placeholder="Enter vehicle number" />
//           </Form.Item>
//           <div className="flex justify-end gap-2 mt-4">
//             <Button onClick={handleCancel} danger>Cancel</Button>
//             <Button htmlType="submit" className="transition-all duration-200 !bg-[#5a43d6] hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border">Verify</Button>
//           </div>
//         </Form>
//       </Modal>
//     </div>
//   );
// };

// export default Vehicle;
// import { useState, useEffect } from "react";
// import {
//   Card,
//   Modal,
//   Button,
//   Form,
//   Input,
//   Table,
//   message,
//   Select,
// } from "antd";
// import {
//   AppstoreOutlined,
//   TableOutlined,
//   SearchOutlined,
// } from "@ant-design/icons";
// import { VechicleService } from "../../../services/EndUserService";

// const { Option } = Select;

// const Vehicle = () => {
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const [vehicleList, setVehicleList] = useState([]);
//   const [allVehicles, setAllVehicles] = useState([]);
//   const [form] = Form.useForm();
//   const [viewMode, setViewMode] = useState("table");
//   const [isMobile, setIsMobile] = useState(false);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [pageSize, setPageSize] = useState(10);
//   const [totalRecords, setTotalRecords] = useState(0);
//   const [searchText, setSearchText] = useState("");
//   const [filterVehicleType, setFilterVehicleType] = useState("");

//   const vehicleTypeMap = {
//     "2-wheeler": "2WN",
//     "3-wheeler": "3WN",
//     "4-wheeler": "4WN",
//     "6-wheeler": "6WN",
//     "8-wheeler": "8WN",
//     others: "LMV",
//   };

//   // ✅ Updated filter logic: matches only if starts with the search term
//   const filteredVehicleList = vehicleList.filter((vehicle) => {
//     const ownerName = vehicle?.data?.data?.owner_name?.toLowerCase() || "";
//     const vehicleType = vehicle?.data?.data?.vehicle_category || "";
//     const vehicleNo = vehicle?.data?.data?.rc_number?.toLowerCase() || "";
//     const makerModel = vehicle?.data?.data?.maker_model?.toLowerCase() || "";

//     const lowerSearch = searchText.toLowerCase().trim();

//     const searchMatch =
//       !lowerSearch ||
//       ownerName.startsWith(lowerSearch) ||
//       vehicleNo.startsWith(lowerSearch) ||
//       makerModel.startsWith(lowerSearch);

//     const typeMatch = filterVehicleType
//       ? vehicleType === vehicleTypeMap[filterVehicleType]
//       : true;

//     return searchMatch && typeMatch;
//   });

//   const vehicleStats = {
//     total: allVehicles.length,
//     twoWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "2WN").length,
//     threeWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "3WN").length,
//     fourWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "4WN").length,
//     sixWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "6WN").length,
//     eightWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "8WN").length,
//     others: allVehicles.filter(v => v?.data?.data?.vehicle_category === "LMV").length,
//   };

//   const fetchVehicle = async (page = 1, limit = 10) => {
//     try {
//       const params = { docs_name: "RC", page, limit };
//       const response = await VechicleService.getVechicle(params);
//       if (response.status === 200 || response.status === 201) {
//         const vehicles = response.data?.data?.data || [];
//         const meta = response.data?.data?.meta || {};
//         setVehicleList(vehicles);
//         setTotalRecords(meta.total || vehicles.length);
//         setCurrentPage(meta.currentPage || 1);
//       }
//     } catch (error) {
//       message.error("Failed to fetch vehicle");
//     }
//   };

//   const fetchAllVehicles = async () => {
//     try {
//       const response = await VechicleService.getVechicle({ docs_name: "RC", page: 1, limit: 100000 });
//       const vehicles = response.data?.data?.data || [];
//       setAllVehicles(vehicles);
//     } catch (error) {
//       message.error("Failed to fetch all vehicles");
//     }
//   };

//   useEffect(() => {
//     fetchVehicle(currentPage, pageSize);
//     fetchAllVehicles();
//   }, [currentPage, pageSize]);

//   useEffect(() => {
//     const checkMobile = () => setIsMobile(window.innerWidth < 768);
//     checkMobile();
//     window.addEventListener("resize", checkMobile);
//     return () => window.removeEventListener("resize", checkMobile);
//   }, []);

//   const showModal = () => setIsModalOpen(true);
//   const handleCancel = () => {
//     setIsModalOpen(false);
//     form.resetFields();
//   };

// const handleSubmit = async () => {
//   try {
//     const vechicleNo = form.getFieldValue("vehicleNo")?.trim().toUpperCase();
//     const ownerNameInput = form.getFieldValue("ownerName")?.trim().toUpperCase();

//     if (!vechicleNo || !ownerNameInput) {
//       message.error("Vehicle No and Owner Name are required");
//       return;
//     }

//     const storedUser = localStorage.getItem("user");
//     let userId = null;

//     if (storedUser) {
//       const parsedUser = JSON.parse(storedUser);
//       userId = parsedUser?.id || parsedUser?._id || parsedUser?.user_id;
//     } else {
//       userId = localStorage.getItem("user_id");
//     }

//     if (!userId) {
//       message.error("User not found. Please login again.");
//       return;
//     }

//     const payload = {
//       id_number: vechicleNo,
//       owner_name: ownerNameInput,
//       user_id: userId,
//     };

//     console.log("🚀 Payload being sent to API:", payload);

//     const response = await VechicleService.VerifyVechicle(payload);

//     // ✅ Full API response log
//     console.log("✅ API raw response:", response);
//     console.log("📦 Response data:", response?.data);
//     console.log("🔢 Response status:", response?.status);
//     console.log("🧾 Response headers:", response?.headers);

//     if (response.status === 200 || response.status === 201) {
//       fetchVehicle(currentPage, pageSize);
//       fetchAllVehicles();
//       setIsModalOpen(false);
//       form.resetFields();
//       setSearchText("");
//       setFilterVehicleType("");
//       message.success("RC verified and vehicle registered successfully");
//     }
//   } catch (error) {
//     console.error("❌ RC verification failed:", error);
//     console.error("🔍 Error details:", error.response?.data || error.message);
//     const msg = error.response?.data?.message || "RC verification failed";
//     message.error(msg);
//   }
// };

//   const columns = [
//     {
//       title: "S.No",
//       key: "index",
//       render: (text, record, index) =>
//         (currentPage - 1) * pageSize + index + 1,
//     },
//     {
//       title: "Name",
//       dataIndex: ["data", "data", "owner_name"],
//       key: "name",
//       render: (text) =>
//         text
//           ? text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
//           : "",
//     },
//     {
//       title: "Vehicle Type",
//       dataIndex: ["data", "data", "vehicle_category"],
//       key: "vehicleType",
//       render: (text) => text || "",
//     },
//     {
//       title: "Vehicle No",
//       dataIndex: ["data", "data", "rc_number"],
//       key: "vehicleNo",
//       render: (text) => text || "",
//     },
//     {
//       title: "Vehicle Model",
//       dataIndex: ["data", "data", "maker_model"],
//       key: "rcNo",
//       render: (text) => text || "",
//     },
//   ];

//   return (
//     <div className="min-h-screen p-2">
//       <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//         <h3 className="text-2xl sm:text-2xl font-semibold text-gray-800">
//           Vehicle Information
//         </h3>
//         <div className="flex items-center gap-3">
//           <Button
//             icon={
//               viewMode === "table" ? <AppstoreOutlined /> : <TableOutlined />
//             }
//             onClick={() =>
//               !isMobile &&
//               setViewMode(viewMode === "table" ? "card" : "table")
//             }
//             disabled={isMobile}
//             className="!text-[#5a43d6] border hover:!border-[#5a43d6] hover:!text-white hover:!bg-[#5a43d6]"
//           />
//           <Button
//             className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
//             onClick={showModal}
//           >
//             Add Vehicle
//           </Button>
//         </div>
//       </div>

//       {/* Stats Cards */}
//       <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
//         {[
//           { label: "Total Vehicles", value: vehicleStats.total },
//           { label: "2-Wheelers", value: vehicleStats.twoWheeler },
//           { label: "3-Wheelers", value: vehicleStats.threeWheeler },
//           { label: "4-Wheelers", value: vehicleStats.fourWheeler },
//           { label: "6-Wheelers", value: vehicleStats.sixWheeler },
//           { label: "8-Wheelers", value: vehicleStats.eightWheeler },
//           { label: "Others", value: vehicleStats.others },
//         ].map((item, idx) => (
//           <Card
//             key={idx}
//             className="text-center shadow-md hover:shadow-xl transition duration-300 rounded-xl"
//           >
//             <p className="text-base sm:text-md font-medium text-gray-600">
//               {item.label}
//             </p>
//             <p className="text-xl sm:text-2xl font-bold text-[#5a43d6] mb-2">
//               {item.value}
//             </p>
//           </Card>
//         ))}
//       </div>

//       {/* Filters */}
//       <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//         <Input
//           placeholder="Search by Owner, Vehicle No, or Model"
//           value={searchText}
//           onChange={(e) => setSearchText(e.target.value)}
//           allowClear
//           style={{ width: 300 }}
//           prefix={<SearchOutlined />}
//         />
//         <Select
//           placeholder="Filter by Vehicle Type"
//           value={filterVehicleType}
//           onChange={(value) => setFilterVehicleType(value)}
//           allowClear
//           style={{ width: 150 }}
//         >
//           <Option value="2-wheeler">2-Wheelers</Option>
//           <Option value="3-wheeler">3-Wheelers</Option>
//           <Option value="4-wheeler">4-Wheelers</Option>
//           <Option value="6-wheeler">6-Wheelers</Option>
//           <Option value="8-wheeler">8-Wheelers</Option>
//           <Option value="others">Others</Option>
//         </Select>
//       </div>

//       {/* Table / Card View */}
//       <div className="mt-8">
//         {viewMode === "card" || isMobile ? (
//           <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
//             {filteredVehicleList.map((vehicle, index) => (
//               <Card
//                 key={index}
//                 type="inner"
//                 className="border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 rounded-xl"
//               >
//                 <p>
//                   <strong>Vehicle Model:</strong>{" "}
//                   {vehicle?.data?.data?.maker_model || ""}
//                 </p>
//                 <p>
//                   <strong>Vehicle No:</strong>{" "}
//                   {vehicle?.data?.data?.rc_number || ""}
//                 </p>
//                 <p>
//                   <strong>Vehicle Type:</strong>{" "}
//                   {vehicle?.data?.data?.vehicle_category || ""}
//                 </p>
//                 <p>
//                   <strong>Owner Name:</strong>{" "}
//                   {vehicle?.data?.data?.owner_name || ""}
//                 </p>
//               </Card>
//             ))}
//           </div>
//         ) : (
//           <Table
//             columns={columns}
//             dataSource={filteredVehicleList.map((v, i) => ({ ...v, key: i }))}
//             pagination={{
//               current: currentPage,
//               pageSize: pageSize,
//               total: totalRecords,
//               showSizeChanger: true,
//               pageSizeOptions: ["10", "20", "50"],
//               onChange: (page, size) => {
//                 setCurrentPage(page);
//                 setPageSize(size);
//               },
//               showTotal: (total, range) =>
//                 `${range[0]}-${range[1]} of ${total} items`,
//             }}
//           />
//         )}
//       </div>

//       <Modal
//         title="Add Vehicle"
//         open={isModalOpen}
//         onCancel={handleCancel}
//         footer={null}
//         width={isMobile ? "90%" : 320}
//         style={{ top: 20 }}
//       >
//         <Form layout="vertical" form={form} onFinish={handleSubmit}>
//           <Form.Item
//             label="Vehicle No"
//             name="vehicleNo"
//             rules={[{ required: true, message: "Please enter vehicle number" }]}
//           >
//             <Input
//               placeholder="Enter vehicle number"
//               onChange={(e) =>
//                 form.setFieldsValue({ vehicleNo: e.target.value.toUpperCase() })
//               }
//             />
//           </Form.Item>

//           <Form.Item
//             label="Owner Name"
//             name="ownerName"
//             rules={[{ required: true, message: "Please enter owner name" }]}
//           >
//             <Input
//               placeholder="Enter Owner Name"
//               onChange={(e) =>
//                 form.setFieldsValue({ ownerName: e.target.value.toUpperCase() })
//               }
//             />
//           </Form.Item>

//           <div className="flex justify-end gap-2 mt-4">
//             <Button onClick={handleCancel} danger>
//               Cancel
//             </Button>
//             <Button
//               htmlType="submit"
//               className="transition-all duration-200 !bg-[#5a43d6] hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
//             >
//               Verify
//             </Button>
//           </div>
//         </Form>
//       </Modal>
//     </div>
//   );
// };

// export default Vehicle;
import { useState, useEffect } from "react";
import {
  Card,
  Modal,
  Button,
  Form,
  Input,
  Table,
  message,
  Select,
} from "antd";
import {
  AppstoreOutlined,
  TableOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { VechicleService } from "../../../services/EndUserService";

const { Option } = Select;

const Vehicle = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [vehicleList, setVehicleList] = useState([]);
  const [allVehicles, setAllVehicles] = useState([]);
  const [form] = Form.useForm();
  const [viewMode, setViewMode] = useState("table");
  const [isMobile, setIsMobile] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [searchText, setSearchText] = useState("");
  const [filterVehicleType, setFilterVehicleType] = useState("");
  const [loading, setLoading] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const vehicleTypeMap = {
    "2-wheeler": "2WN",
    "3-wheeler": "3WN",
    "4-wheeler": "4WN",
    "6-wheeler": "6WN",
    "8-wheeler": "8WN",
    others: "LMV",
  };

  // Filter logic
  const filteredVehicleList = vehicleList.filter((vehicle) => {
    const ownerName = vehicle?.data?.data?.owner_name?.toLowerCase() || "";
    const vehicleType = vehicle?.data?.data?.vehicle_category || "";
    const vehicleNo = vehicle?.data?.data?.rc_number?.toLowerCase() || "";
    const makerModel = vehicle?.data?.data?.maker_model?.toLowerCase() || "";
    const lowerSearch = searchText.toLowerCase().trim();

    const searchMatch =
      !lowerSearch ||
      ownerName.startsWith(lowerSearch) ||
      vehicleNo.startsWith(lowerSearch) ||
      makerModel.startsWith(lowerSearch);

    const typeMatch = filterVehicleType
      ? vehicleType === vehicleTypeMap[filterVehicleType]
      : true;

    return searchMatch && typeMatch;
  });

  const vehicleStats = {
    total: allVehicles.length,
    twoWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "2WN").length,
    threeWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "3WN").length,
    fourWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "4WN").length,
    sixWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "6WN").length,
    eightWheeler: allVehicles.filter(v => v?.data?.data?.vehicle_category === "8WN").length,
    others: allVehicles.filter(v => v?.data?.data?.vehicle_category === "LMV").length,
  };

 
 

const formatOwnerName = (name) => {
  if (!name) return "";

  let parts = name.trim().split(/\s+/);
  let initials = [];
  let nameParts = [];

  parts.forEach((part) => {
    const cleaned = part.replace(/\./g, "").toUpperCase(); // remove all dots
    if (/^[A-Z]+$/.test(cleaned) && cleaned.length <= 4) { // treat as initials
      initials.push(cleaned);
    } else {
      nameParts.push(
        part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()
      );
    }
  });

  if (initials.length > 0) {
    const formattedInitials = initials
      .map((i) => i.split("").map((c) => `${c} .`).join(""))
      .join(""); // Adds space before dot
    return `${formattedInitials} ${nameParts.join(" ")}`.trim();
  }

  return nameParts.join(" ");
};




  const fetchVehicle = async (page = 1, limit = 10) => {
    try {
      const params = { docs_name: "RC", page, limit };
      const response = await VechicleService.getVechicle(params);
      console.log("📡 Vehicle list response:", response);

      if (response.status === 200 || response.status === 201) {
        const vehicles = response.data?.data?.data || [];
        const meta = response.data?.data?.meta || {};

        // ✅ Remove duplicate vehicle numbers
        const uniqueVehicles = Array.from(
          new Map(
            vehicles.map((v) => [v?.data?.data?.rc_number, v])
          ).values()
        );

        setVehicleList(uniqueVehicles);
        setTotalRecords(meta.total || uniqueVehicles.length);
        setCurrentPage(meta.currentPage || 1);

        // ✅ Extract and store user_id in localStorage
        if (uniqueVehicles.length > 0) {
          const firstUserId = uniqueVehicles[0]?.user?.id;
          if (firstUserId) {
            localStorage.setItem("user_id", firstUserId);
            console.log("💾 User ID stored in localStorage:", firstUserId);
          } else {
            console.warn("⚠️ No user_id found in vehicle data.");
          }
        }
      }
    } catch (error) {
      console.error("❌ Failed to fetch vehicle:", error);
      message.error("Failed to fetch vehicle");
    }
  };

  const fetchAllVehicles = async () => {
    try {
      const response = await VechicleService.getVechicle({
        docs_name: "RC",
        page: 1,
        limit: 100000,
      });
      console.log("📡 All vehicle response:", response);
      const vehicles = response.data?.data?.data || [];
      setAllVehicles(vehicles);
    } catch (error) {
      console.error("❌ Failed to fetch all vehicles:", error);
    }
  };

  useEffect(() => {
    fetchVehicle(currentPage, pageSize);
    fetchAllVehicles();
  }, [currentPage, pageSize]);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const showModal = () => setIsModalOpen(true);

  const handleCancel = () => {
    setIsModalOpen(false);
    form.resetFields();
  };

  // Form Submit - THIS IS THE KEY FIX
  const handleSubmit = async (values) => {
    console.log("✅ handleSubmit triggered with values:", values);
    setLoading(true);

    try {
      const vechicleNo = values.vehicleNo?.trim().toUpperCase();
      const ownerNameInput = values.ownerName?.trim().toUpperCase();

      if (!vechicleNo || !ownerNameInput) {
        messageApi.error("Vehicle No and Owner Name are required");
        setLoading(false);
        return;
      }

      // 🔹 Get user_id from localStorage
      let userId = null;
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          userId = parsedUser?.id || parsedUser?._id || parsedUser?.user_id;
        } catch (err) {
          console.error("Error parsing user:", err);
        }
      } else {
        userId = localStorage.getItem("user_id");
      }

      if (!userId) {
        messageApi.error("User not found. Please login again.");
        setLoading(false);
        return;
      }

      // 🔹 Prepare payload
      const payload = {
        id_number: vechicleNo,
        owner_name: ownerNameInput,
        user_id: userId,
      };

      console.log("🚀 Payload being sent to API:", payload);

      // 🔹 API Call
      const response = await VechicleService.VerifyVechicle(payload);
      console.log("✅ API Response:", response);

      const respData = response?.data;

      // 🔹 Handle success response
      if (respData?.status === "success") {
        const alreadyExists = respData?.data?.alreadyExists;
        const owner = respData?.data?.data?.data?.owner_name || ownerNameInput;

        if (alreadyExists) {
          messageApi.warning(`Vehicle already exists for owner: ${owner}`);
        } else {
          messageApi.success(`RC verified successfully for owner: ${owner}`);
        }

        // Refresh data after success
        await fetchVehicle(currentPage, pageSize);
        await fetchAllVehicles();

        setIsModalOpen(false);
        form.resetFields();
        setSearchText("");
        setFilterVehicleType("");
      } else {
        const msg = respData?.message || "Verification failed. Try again.";
        messageApi.error(msg);
      }
    } catch (error) {
      console.error("❌ RC verification failed:", error);
      const msg = error.response?.data?.message || error.message || "RC verification failed";
      messageApi.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      title: "S.No",
      key: "index",
      render: (text, record, index) =>
        (currentPage - 1) * pageSize + index + 1,
    },
    {
      title: "Name",
      dataIndex: ["data", "data", "owner_name"],
      key: "name",
      render: (text) => formatOwnerName(text),
    },

    {
      title: "Vehicle Type",
      dataIndex: ["data", "data", "vehicle_category"],
      key: "vehicleType",
      render: (text) => text || "",
    },
    {
      title: "Vehicle No",
      dataIndex: ["data", "data", "rc_number"],
      key: "vehicleNo",
      render: (text) => text || "",
    },
    {
      title: "Vehicle Model",
      dataIndex: ["data", "data", "maker_model"],
      key: "rcNo",
      render: (text) => text || "",
    },
  ];

  return (
    <>
      {contextHolder}
      <div className="min-h-screen p-2">
        <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h3 className="text-2xl sm:text-2xl font-semibold text-gray-800">
            Vehicle Information
          </h3>
          <div className="flex items-center gap-3">
            <Button
              icon={
                viewMode === "table" ? <AppstoreOutlined /> : <TableOutlined />
              }
              onClick={() =>
                !isMobile &&
                setViewMode(viewMode === "table" ? "card" : "table")
              }
              disabled={isMobile}
              className="!text-[#5a43d6] border hover:!border-[#5a43d6] hover:!text-white hover:!bg-[#5a43d6]"
            />
            <Button
              className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
              onClick={showModal}
            >
              Add Vehicle
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
          {[
            { label: "Total Vehicles", value: vehicleStats.total },
            { label: "2-Wheelers", value: vehicleStats.twoWheeler },
            { label: "3-Wheelers", value: vehicleStats.threeWheeler },
            { label: "4-Wheelers", value: vehicleStats.fourWheeler },
            { label: "6-Wheelers", value: vehicleStats.sixWheeler },
            { label: "8-Wheelers", value: vehicleStats.eightWheeler },
            { label: "Others", value: vehicleStats.others },
          ].map((item, idx) => (
            <Card
              key={idx}
              className="text-center shadow-md hover:shadow-xl transition duration-300 rounded-xl"
            >
              <p className="text-base sm:text-md font-medium text-gray-600">
                {item.label}
              </p>
              <p className="text-xl sm:text-2xl font-bold text-[#5a43d6] mb-2">
                {item.value}
              </p>
            </Card>
          ))}
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <Input
            placeholder="Search by Owner, Vehicle No, or Model"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            style={{ width: 300 }}
            prefix={<SearchOutlined />}
          />
          <Select
            placeholder="Filter by Vehicle Type"
            value={filterVehicleType}
            onChange={(value) => setFilterVehicleType(value)}
            allowClear
            style={{ width: 150 }}
          >
            <Option value="2-wheeler">2-Wheelers</Option>
            <Option value="3-wheeler">3-Wheelers</Option>
            <Option value="4-wheeler">4-Wheelers</Option>
            <Option value="6-wheeler">6-Wheelers</Option>
            <Option value="8-wheeler">8-Wheelers</Option>
            <Option value="others">Others</Option>
          </Select>
        </div>

        {/* Table / Card View */}
        <div className="mt-8">
          {viewMode === "card" || isMobile ? (
            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredVehicleList.map((vehicle, index) => (
                <Card
                  key={index}
                  type="inner"
                  className="border border-gray-200 shadow-md hover:shadow-xl transition-all duration-300 rounded-xl"
                >
                  <p><strong>Vehicle Model:</strong> {vehicle?.data?.data?.maker_model || ""}</p>
                  <p><strong>Vehicle No:</strong> {vehicle?.data?.data?.rc_number || ""}</p>
                  <p><strong>Vehicle Type:</strong> {vehicle?.data?.data?.vehicle_category || ""}</p>
                  <p><strong>Owner Name:</strong> {vehicle?.data?.data?.owner_name || ""}</p>
                </Card>
              ))}
            </div>
          ) : (
            <Table
              columns={columns}
              dataSource={filteredVehicleList.map((v, i) => ({ ...v, key: i }))}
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
            />
          )}
        </div>

        {/* Modal */}
        <Modal
          title="Add Vehicle"
          open={isModalOpen}
          onCancel={handleCancel}
          footer={null}
          width={isMobile ? "90%" : 320}
          style={{ top: 20 }}
        >
          <Form
            layout="vertical"
            form={form}
            onFinish={handleSubmit}
            onFinishFailed={(err) => console.log("❌ Form validation failed:", err)}
          >
            <Form.Item
              label="Vehicle No"
              name="vehicleNo"
              rules={[{ required: true, message: "Please enter vehicle number" }]}
            >
              <Input
                placeholder="Enter vehicle number"
                style={{ textTransform: 'uppercase' }}
              />
            </Form.Item>
            <Form.Item
              label="Owner Name"
              name="ownerName"
              rules={[{ required: true, message: "Please enter owner name" }]}
            >
              <Input
                placeholder="Enter Owner Name"
                style={{ textTransform: 'uppercase' }}
              />
            </Form.Item>
            <div className="flex justify-end gap-2 mt-4">
              <Button onClick={handleCancel} danger>
                Cancel
              </Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                className="transition-all duration-200 !bg-[#5a43d6] hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
              >
                Verify
              </Button>
            </div>
          </Form>
        </Modal>
      </div>
    </>
  );
};

export default Vehicle;