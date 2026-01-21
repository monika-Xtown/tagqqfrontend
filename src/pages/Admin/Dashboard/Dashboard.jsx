// import { useEffect, useState, useRef } from "react";
// import { Input, Button, Select, Spin } from "antd";
// import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
// import {
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
// } from "recharts";
// import { useNavigate } from "react-router-dom";
// import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import L from "leaflet";
// import CountUp from "react-countup";
// import ambulanceIcon from "../../../assets/ambulance-icon.jpg";
// import { dashboardService } from "../services/dashboard";
// import { Pointservice } from "../services/pointService";
// import Point from "./points";

// const Dashboard = () => {
//   const [searchValue, setSearchValue] = useState("");
//   const [searchResults, setSearchResults] = useState([]);
//   const [searchLoading, setSearchLoading] = useState(false);
//   const [dashboardData, setDashboardData] = useState({});

//   // ✅ Added states for frontend search
//   const [users, setUsers] = useState([]);
//   const [partners, setPartners] = useState([]);
//   const [vehicles, setVehicles] = useState([]);
//   const [ambulances, setAmbulances] = useState([]);

//   const navigate = useNavigate();
//   const { Option } = Select;
//   const isFirstRender = useRef(true);

//   // ✅ Frontend-only search
//   const handleSearch = (value) => {
//     const searchTerm = value.toLowerCase().trim();
//     if (!searchTerm) {
//       setSearchResults([]);
//       return;
//     }

//     setSearchLoading(true);

//     const results = [];

//     users.forEach((user) => {
//       if (user.name?.toLowerCase().includes(searchTerm) || user.phone?.includes(searchTerm)) {
//         results.push({ type: "User", label: `${user.name} (${user.phone})`, id: user.id });
//       }
//     });

//     partners.forEach((partner) => {
//       if (partner.name?.toLowerCase().includes(searchTerm)) {
//         results.push({ type: "Partner", label: partner.name, id: partner.id });
//       }
//     });

//     vehicles.forEach((vehicle) => {
//       if (vehicle.number?.toLowerCase().includes(searchTerm)) {
//         results.push({ type: "Vehicle", label: vehicle.number, id: vehicle.id });
//       }
//     });

//     ambulances.forEach((amb) => {
//       if (amb.name?.toLowerCase().includes(searchTerm)) {
//         results.push({ type: "Ambulance", label: amb.name, id: amb.id });
//       }
//     });

//     setSearchResults(results);
//     setSearchLoading(false);
//   };

//   const chartData = [
//     { month: "November", filles: 12, garcons: 10 },
//     { month: "December", filles: 13, garcons: 7 },
//     { month: "January", filles: 14, garcons: 6 },
//     { month: "February", filles: 9, garcons: 9 },
//     { month: "March", filles: 3, garcons: 3 },
//     { month: "April", filles: 8, garcons: 0 },
//   ];

//   const [counts, setCounts] = useState({
//     totalUsers: 0,
//     totalPartner: 0,
//     totalPublicurl: 0,
//     enduserofPartner: 0,
//     enduserwithoutPartner: 0,
//     qrcreateNotuse: 0,
//     qractiveusers: 0,
//     weeklyEndUsers: 0,
//     monthlyEndUsers: 0,
//     vehicleCount: 0,
//   });
//   const [loadingCounts, setLoadingCounts] = useState(false);

//   useEffect(() => {
//     const fetchCounts = async () => {
//       setLoadingCounts(true);
//       try {
//         const data = await dashboardService.getDashboardData();
//         setCounts((prev) => ({ ...prev, ...data }));

//         // ✅ Populate frontend search states
//         setUsers(data.users || []);
//         setPartners(data.partners || []);
//         setVehicles(data.vehicles || []);
//         setAmbulances(data.ambulances || []);
//       } catch (err) {
//         console.error("Dashboard counts fetch failed ➜", err);
//       } finally {
//         setLoadingCounts(false);
//       }
//     };
//     fetchCounts();

//     return () => {
//       isFirstRender.current = true;
//     };
//   }, []);

//   useEffect(() => {
//     const fetchPoints = async () => {
//       setLoadingCounts(false);
//       try {
//         const response = await Pointservice.getPoints();
//       } catch (error) {
//         console.error("Getting the points of an user failed ➜", error);
//       } finally {
//         setLoadingCounts(false);
//       }
//     };
//     fetchPoints();
//   }, []);

//   const actionButtons = [
//     {
//       text: "Add Vehicle",
//       route: "/vehicle",
//       icon: <PlusOutlined className="text-black" />,
//     },
//     {
//       text: "Generate QR",
//       route: "/qrcodetab?tab=generate",
//       icon: <PlusOutlined className="text-black" />,
//     },
//     {
//       text: "Add Ambulance Contact",
//       route: "/ambulance",
//       icon: <PlusOutlined className="text-black" />,
//     },
//   ];

//   const customIcon = new L.Icon({
//     iconUrl: ambulanceIcon,
//     iconSize: [32, 32],
//     iconAnchor: [16, 32],
//     popupAnchor: [0, -32],
//   });

//   const circleData = [
//     {
//       value: counts.vehicleCount,
//       label: "Total Registered Vehicles",
//       bgColor: "bg-[#cbb7fd]",
//       valueSize: "text-3xl",
//       route: "/vehicle",
//     },
//     {
//       value: counts.totalUsers,
//       label: "Total Users",
//       bgColor: "bg-[#cbb7fd]",
//       valueSize: "text-3xl",
//       route: {
//         path: "/usertab",
//         state: { activeTab: "3" },
//       },
//     },
//     {
//       value: counts.totalPartner,
//       label: "Total Partners",
//       bgColor: "bg-[#f8b9fb]",
//       valueSize: "text-3xl",
//       route: {
//         path: "/usertab",
//         state: { activeTab: "2" },
//       },
//     },
//     {
//       value: counts.enduserofPartner,
//       label: "End‑Users (Partner)",
//       bgColor: "bg-[#f8b9fb]",
//       valueSize: "text-3xl",
//     },
//     {
//       value: counts.enduserwithoutPartner,
//       label: "End‑Users (No Partner)",
//       bgColor: "bg-[#cbb7fd]",
//       valueSize: "text-3xl",
//     },
//     {
//       value: counts.qractiveusers,
//       label: "QR Active Users",
//       bgColor: "bg-[#cbb7fd]",
//       valueSize: "text-3xl",
//     },
//     {
//       value: counts.weeklyEndUsers,
//       label: "Weekly End‑Users",
//       bgColor: "bg-[#f8b9fb]",
//       valueSize: "text-3xl",
//     },
//     {
//       value: counts.monthlyEndUsers,
//       label: "Monthly End‑Users",
//       bgColor: "bg-[#cbb7fd]",
//       valueSize: "text-3xl",
//     },
//   ];

//   return (
//     <div className="p-3">
//       <h1 className="text-3xl font-semibold mb-5">Admin Dashboard</h1>
//       <div className="relative w-full max-w-md mb-8">
//         <Input
//           placeholder="Search vehicle no, User name, Mobile no"
//           value={searchValue}
//           onChange={(e) => {
//             setSearchValue(e.target.value);
//             handleSearch(e.target.value);
//           }}
//           style={{
//             width: "350px",
//             border: "1px solid #e5e7eb",
//             borderRadius: "50px",
//             boxShadow: "0 1px 2px rgba(0, 0, 0, 0.33)",
//           }}
//           prefix={<SearchOutlined className="text-gray-500" />}
//         />

//         {searchValue && searchResults.length > 0 && (
//           <div
//             className="absolute bg-white shadow-lg border rounded-md mt-2 w-full z-50"
//             style={{ maxHeight: 250, overflowY: "auto" }}
//           >
//             {searchResults.map((result, idx) => (
//               <div
//                 key={idx}
//                 className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
//                 onClick={() => {
//                   setSearchValue("");
//                   setSearchResults([]);
//                   if (result.type === "Vehicle") navigate(`/vehicle/${result.id}`);
//                   if (result.type === "User") navigate(`/user/${result.id}`);
//                   if (result.type === "Ambulance") navigate(`/ambulance/${result.id}`);
//                 }}
//               >
//                 <span className="font-semibold">{result.label}</span>
//                 <span className="text-gray-500 text-sm ml-2">({result.type})</span>
//               </div>
//             ))}
//           </div>
//         )}

//         {searchLoading && (
//           <div className="absolute top-3 right-4">
//             <Spin size="small" />
//           </div>
//         )}
//       </div>

//       <div className="flex flex-col lg:flex-row justify-evenly space-y-8 lg:space-y-0 lg:space-x-6">
//         <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 xs:grid-cols-2 gap-8 min-h-[200px]">
//           {loadingCounts ? (
//             <div className="col-span-full flex justify-center items-center">
//               <Spin size="large" />
//             </div>
//           ) : (
//             circleData.map((stat, idx) => (
//               <div
//                 key={idx}
//                 onClick={() =>
//                   typeof stat.route === "string"
//                     ? navigate(stat.route)
//                     : navigate(stat.route?.path, { state: stat.route?.state })
//                 }
//                 className={`
//                   flex flex-col items-center justify-center
//                   w-full sm:w-[160px] h-[160px] rounded-full p-4
//                   hover:shadow-lg transition-all duration-300
//                   ${stat.bgColor} ${stat.route ? "cursor-pointer" : "cursor-default"
//                   }
//                   hover:scale-105 transform transition-transform
//                   active:scale-95
//                 `}
//               >
//                 <h2
//                   className={`${stat.valueSize} text-center font-semibold mb-2`}
//                 >
//                   {isFirstRender.current && stat.value > 0 ? (
//                     <CountUp
//                       start={0}
//                       end={stat.value}
//                       duration={2.5}
//                       separator=","
//                       useEasing={true}
//                     // onEnd={() =>
//                     //   console.log(
//                     //     `Animation ended for ${stat.label}: ${stat.value}`
//                     //   )
//                     // }
//                     />
//                   ) : (
//                     stat.value
//                   )}
//                 </h2>
//                 <p className="text-gray-600 text-sm font-semibold text-center px-2 leading-tight">
//                   {stat.label}
//                 </p>
//               </div>
//             ))
//           )}
//         </div>

//         {/* Quick Action Buttons */}
//         <div className="flex flex-col gap-4 p-6 rounded-xl w-full max-w-xs mt-9">
//           <h3 className="text-lg text-left font-semibold mb-4">Quick Action</h3>
//           <div className="space-y-6 flex flex-col gap-4 w-full">
//             {actionButtons.map((btn, idx) => (
//               <Button
//                 key={idx}
//                 type="default"
//                 icon={btn.icon}
//                 onClick={() => navigate(btn.route)}
//                 block
//                 className="flex items-center h-12 w-full sm:w-[200px] transition-all duration-200 ease-in-out hover:!bg-[#e9d7fd] hover:!text-[#5a43d6] hover:!border-[#cbb7fd] !text-[#4b0082] border"
//                 style={{
//                   width: "250px",
//                   backgroundColor: "#f3eaff",
//                   display: "flex",
//                   justifyContent: "flex-start",
//                   gap: "10px",
//                   color: "#4b0082",
//                   padding: "20px 16px",
//                   borderRadius: "10px",
//                   border: "2px solid #cbb7fd",
//                   textAlign: "left",
//                   fontSize: "15px",
//                   fontWeight: 600,
//                 }}
//               >
//                 {btn.text}
//               </Button>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* Chart + Map */}
//       <div className="grid grid-cols-12 gap-6 mt-8">
//         <div className="col-span-12 lg:col-span-8 p-4 rounded-xl">
//           <Point />
//         </div>

//         {/* Map / Placeholder */}
//         <div className="col-span-12 lg:col-span-4 p-6 rounded-xl shadow-sm">
//           <h3 className="text-lg font-semibold mb-6">
//             Near By Ambulance Location
//           </h3>
//           <div className="rounded-xl h-[400px] overflow-hidden bg-gray-100 flex items-center justify-center">
//             <div className="flex flex-col items-center">
//               <Spin size="large" />
//               <p className="mt-4 text-gray-600">Under Development</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Dashboard;
// src/pages/Admin/Dashboard/Dashboard.jsx
// import { useEffect, useState, useRef } from "react";
// import { Input, Button, Spin } from "antd";
// import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
// import { useNavigate } from "react-router-dom";
// import CountUp from "react-countup";

// import { dashboardService } from "../services/dashboard";
// import Point from "./points";

// const Dashboard = () => {
//   const [searchValue, setSearchValue] = useState("");
//   const [searchResults, setSearchResults] = useState([]);
//   const [searchLoading, setSearchLoading] = useState(false);

//   // Local data for frontend search
//   const [users, setUsers] = useState([]);
//   const [partners, setPartners] = useState([]);
//   const [vehicles, setVehicles] = useState([]);
//   const [ambulances, setAmbulances] = useState([]);
//   const [endUsers, setEndUsers] = useState([]);

//   const navigate = useNavigate();
//   const isFirstRender = useRef(true);

//   /* --------------------------------------------------------------
//      SEARCH – Local + Backend (with EXACT MATCH priority)
//   -------------------------------------------------------------- */
//   const handleSearch = async (value, trigger = "input") => {
//     setSearchValue(value);
//     if (!value.trim()) {
//       setSearchResults([]);
//       return;
//     }

//     setSearchLoading(true);
//     const term = value.toLowerCase().trim();

//     try {
//       // ---------- LOCAL RESULTS ----------
//       const localResults = [
//         // Users
//         ...users
//           .filter(u => u.name?.toLowerCase().includes(term) || u.phone?.includes(term))
//           .map(u => ({
//             type: "User",
//             label: `${u.name} (${u.phone})`,
//             id: u.id,
//             exact: u.name?.toLowerCase() === term || u.phone === term,
//           })),

//         // Partners
//         ...partners
//           .filter(p => p.name?.toLowerCase().includes(term))
//           .map(p => ({
//             type: "Partner",
//             label: p.name,
//             id: p.id,
//             exact: p.name?.toLowerCase() === term,
//           })),

//         // Vehicles
//         ...vehicles
//           .filter(v => v.number?.toLowerCase().includes(term))
//           .map(v => ({
//             type: "Vehicle",
//             label: v.number,
//             id: v.id,
//             exact: v.number?.toLowerCase() === term,
//           })),

//         // Ambulances
//         ...ambulances
//           .filter(a => a.name?.toLowerCase().includes(term))
//           .map(a => ({
//             type: "Ambulance",
//             label: a.name,
//             id: a.id,
//             exact: a.name?.toLowerCase() === term,
//           })),

//         // End Users
//         ...endUsers
//           .filter(e => e.username?.toLowerCase().includes(term) || e.phone?.includes(term))
//           .map(e => ({
//             type: "EndUser",
//             label: `${e.username} (${e.phone})`,
//             id: e.id,
//             exact: e.username?.toLowerCase() === term || e.phone === term,
//           })),
//       ];

//       // ---------- BACKEND RESULTS ----------
//       const backend = await dashboardService.searchDashboard(term);
//       const data = backend?.data || {};

//       const backendResults = [
//         ...(data.users || []).map(u => ({
//           type: "User",
//           label: `${u.username} (${u.phone})`,
//           id: u.id,
//           exact: u.username?.toLowerCase() === term || u.phone === term,
//         })),
//         ...(data.partners || []).map(p => ({
//           type: "Partner",
//           label: p.name,
//           id: p.id,
//           exact: p.name?.toLowerCase() === term,
//         })),
//         ...(data.vehicles || []).map(v => ({
//           type: "Vehicle",
//           label: v.number,
//           id: v.id,
//           exact: v.number?.toLowerCase() === term,
//         })),
//         ...(data.urls || []).map(url => ({
//           type: "URL",
//           label: url.link || url.name,
//           id: url.id,
//           exact: false,
//         })),
//         ...(data.endusers || []).map(e => ({
//           type: "EndUser",
//           label: `${e.username} (${e.phone})`,
//           id: e.id,
//           exact: e.username?.toLowerCase() === term || e.phone === term,
//         })),
//       ];

//       // Combine & Sort: Exact match first
//       const combined = [...localResults, ...backendResults];
//       const sortedResults = combined.sort((a, b) => {
//         if (a.exact && !b.exact) return -1;
//         if (!a.exact && b.exact) return 1;
//         return 0;
//       });

//       setSearchResults(sortedResults);

//       // Auto-navigate on "enter" if exact match exists
//       if (trigger === "enter") {
//         const exactMatch = sortedResults.find(r => r.exact);
//         if (exactMatch) {
//           navigateToResult(exactMatch);
//         } else if (sortedResults.length === 1) {
//           navigateToResult(sortedResults[0]);
//         }
//       }
//     } catch (e) {
//       console.error("Search error →", e);
//       setSearchResults([]);
//     } finally {
//       setSearchLoading(false);
//     }
//   };

//   /* --------------------------------------------------------------
//      NAVIGATION
//   -------------------------------------------------------------- */
//   const navigateToResult = result => {
//     setSearchValue("");
//     setSearchResults([]);

//     switch (result.type) {
//       case "User":
//         navigate(`/user/${result.id}`);
//         break;
//       case "EndUser":
//         navigate(`/enduser/${result.id}`);
//         break;
//       case "Vehicle":
//         navigate(`/vehicle/${result.id}`);
//         break;
//       case "Partner":
//         navigate(`/partner/${result.id}`);
//         break;
//       case "Ambulance":
//         navigate(`/ambulance/${result.id}`);
//         break;
//       case "URL":
//         window.open(result.label, "_blank");
//         break;
//       default:
//         console.warn("Unknown type", result.type);
//     }
//   };

//   /* --------------------------------------------------------------
//      FETCH DASHBOARD DATA
//   -------------------------------------------------------------- */
//   const [counts, setCounts] = useState({
//     totalUsers: 0,
//     totalPartner: 0,
//     totalPublicurl: 0,
//     enduserofPartner: 0,
//     enduserwithoutPartner: 0,
//     qrcreateNotuse: 0,
//     qractiveusers: 0,
//     weeklyEndUsers: 0,
//     monthlyEndUsers: 0,
//     vehicleCount: 0,
//   });
//   const [loadingCounts, setLoadingCounts] = useState(false);

//   useEffect(() => {
//     const fetch = async () => {
//       setLoadingCounts(true);
//       try {
//         const data = await dashboardService.getDashboardData();
//         setCounts(prev => ({ ...prev, ...data }));

//         setUsers(data.users || []);
//         setPartners(data.partners || []);
//         setVehicles(data.vehicles || []);
//         setAmbulances(data.ambulances || []);
//         setEndUsers(data.endusers || []);
//       } catch (e) {
//         console.error("Dashboard fetch error →", e);
//       } finally {
//         setLoadingCounts(false);
//       }
//     };
//     fetch();
//     return () => {
//       isFirstRender.current = true;
//     };
//   }, []);

//   /* --------------------------------------------------------------
//      UI DATA
//   -------------------------------------------------------------- */
//   const actionButtons = [
//     { text: "Add Vehicle", route: "/vehicle", icon: <PlusOutlined className="text-black" /> },
//     { text: "Generate QR", route: "/qrcodetab?tab=generate", icon: <PlusOutlined className="text-black" /> },
//     { text: "Add Ambulance Contact", route: "/ambulance", icon: <PlusOutlined className="text-black" /> },
//   ];

//   const circleData = [
//     { value: counts.vehicleCount, label: "Total Registered Vehicles", bgColor: "bg-[#cbb7fd]", route: "/vehicle" },
//     { value: counts.totalUsers, label: "Total Users", bgColor: "bg-[#cbb7fd]", route: { path: "/usertab", state: { activeTab: "3" } } },
//     { value: counts.totalPartner, label: "Total Partners", bgColor: "bg-[#f8b9fb]", route: { path: "/usertab", state: { activeTab: "2" } } },
//     { value: counts.enduserofPartner, label: "End-Users (Partner)", bgColor: "bg-[#f8b9fb]" },
//     { value: counts.enduserwithoutPartner, label: "End-Users (No Partner)", bgColor: "bg-[#cbb7fd]" },
//     { value: counts.qractiveusers, label: "QR Active Users", bgColor: "bg-[#cbb7fd]" },
//     { value: counts.weeklyEndUsers, label: "Weekly End-Users", bgColor: "bg-[#f8b9fb]" },
//     { value: counts.monthlyEndUsers, label: "Monthly End-Users", bgColor: "bg-[#cbb7fd]" },
//   ];

//   return (
//     <div className="p-3">
//       <h1 className="text-3xl font-semibold mb-5">Admin Dashboard</h1>

//       {/* ---- SEARCH BOX ---- */}
//       <div className="relative w-full max-w-xs mb-5">
//         <Input
//           placeholder="Search vehicle no, User name, Mobile no"
//           value={searchValue}
//           onChange={e => handleSearch(e.target.value)}
//           onPressEnter={() => {
//             const exactMatch = searchResults.find(r => r.exact);
//             if (exactMatch) {
//               navigateToResult(exactMatch);
//             } else if (searchResults.length === 1) {
//               navigateToResult(searchResults[0]);
//             }
//           }}
//           style={{
//             width: "350px",
//             border: "1px solid #e5e7eb",
//             borderRadius: "50px",
//             boxShadow: "0 1px 2px rgba(0,0,0,0.33)",
//           }}
//           prefix={<SearchOutlined className="text-gray-500" />}
//         />

//         {searchValue && (
//           <div
//             className="absolute bg-white shadow-lg border rounded-md mt-2 w-full z-50"
//             style={{ maxHeight: 250, overflowY: "auto" }}
//           >
//             {searchLoading ? (
//               <div className="flex justify-center py-4"><Spin size="small" /></div>
//             ) : searchResults.length > 0 ? (
//               searchResults.map((r, i) => (
//                 <div
//                   key={i}
//                   className="px-4 py-2 hover:bg-gray-100 cursor-pointer transition-colors duration-200"
//                   onClick={() => navigateToResult(r)}
//                 >
//                   <span className="font-semibold">
//                     {r.label}
//                     {r.exact && (
//                       <span className="ml-2 text-green-600 text-xs font-bold">(Exact Match)</span>
//                     )}
//                   </span>
//                   <span className="text-gray-500 text-sm ml-2">({r.type})</span>
//                 </div>
//               ))
//             ) : (
//               <div className="flex items-center justify-center py-6 text-gray-400 italic">
//                 <SearchOutlined className="mr-2 text-gray-300" />
//                 No results found
//               </div>
//             )}
//           </div>
//         )}
//       </div>

//       {/* ---- COUNTS + QUICK ACTIONS ---- */}
//       <div className="flex flex-col lg:flex-row justify-evenly space-y-8 lg:space-y-0 lg:space-x-6">
//         <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 xs:grid-cols-2 gap-8 min-h-[200px]">
//           {loadingCounts ? (
//             <div className="col-span-full flex justify-center items-center"><Spin size="large" /></div>
//           ) : (
//             circleData.map((s, i) => (
//               <div
//                 key={i}
//                 onClick={() =>
//                   typeof s.route === "string"
//                     ? navigate(s.route)
//                     : navigate(s.route?.path, { state: s.route?.state })
//                 }
//                 className={`
//                   flex flex-col items-center justify-center w-full sm:w-[160px] h-[160px] rounded-full p-4
//                   hover:shadow-lg transition-all duration-300 ${s.bgColor}
//                   ${s.route ? "cursor-pointer" : "cursor-default"} hover:scale-105 active:scale-95
//                 `}
//               >
//                 <h2 className={`${s.valueSize || "text-3xl"} text-center font-semibold mb-2`}>
//                   {isFirstRender.current && s.value > 0 ? (
//                     <CountUp start={0} end={s.value} duration={2.5} separator="," />
//                   ) : (
//                     s.value
//                   )}
//                 </h2>
//                 <p className="text-gray-600 text-sm font-semibold text-center px-2 leading-tight">{s.label}</p>
//               </div>
//             ))
//           )}
//         </div>

//         <div className="flex flex-col gap-4 p-6 rounded-xl w-full max-w-xs mt-9">
//           <h3 className="text-lg text-left font-semibold mb-4">Quick Action</h3>
//           <div className="space-y-6 flex flex-col gap-4 w-full">
//             {actionButtons.map((b, i) => (
//               <Button
//                 key={i}
//                 type="default"
//                 icon={b.icon}
//                 onClick={() => navigate(b.route)}
//                 block
//                 className="flex items-center h-12 w-full sm:w-[200px] transition-all duration-200 ease-in-out hover:!bg-[#e9d7fd] hover:!text-[#5a43d6] hover:!border-[#cbb7fd] !text-[#4b0082] border"
//                 style={{
//                   width: "250px",
//                   backgroundColor: "#f3eaff",
//                   display: "flex",
//                   justifyContent: "flex-start",
//                   gap: "10px",
//                   color: "#4b0082",
//                   padding: "20px 16px",
//                   borderRadius: "10px",
//                   border: "2px solid #cbb7fd",
//                   textAlign: "left",
//                   fontSize: "15px",
//                   fontWeight: 600,
//                 }}
//               >
//                 {b.text}
//               </Button>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* ---- POINT CHART + MAP PLACEHOLDER ---- */}
//       <div className="grid grid-cols-12 gap-6 mt-8">
//         <div className="col-span-12 lg:col-span-8 p-4 rounded-xl"><Point /></div>

//         <div className="col-span-12 lg:col-span-4 p-6 rounded-xl shadow-sm">
//           <h3 className="text-lg font-semibold mb-6">Near By Ambulance Location</h3>
//           <div className="rounded-xl h-[400px] overflow-hidden bg-gray-100 flex items-center justify-center">
//             <div className="flex flex-col items-center">
//               <Spin size="large" />
//               <p className="mt-4 text-gray-600">Under Development</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Dashboard;

import { useEffect, useState, useRef } from "react";
import {
  Input,
  Button,
  Spin,
  Modal,
  Form,
  Select,
  message,
  Row,
  Col,
} from "antd";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import CountUp from "react-countup";
import { dashboardService } from "../services/dashboard";
import { VechicleService } from "../../../services/EndUserService";
import Point from "./points";
import { PartnerService } from "../../Agent/Services/PartnerService";
import { partnerServices } from "../services/Usermanagement";

const FormItemWithValidation = ({ children, ...props }) => (
  <Form.Item {...props}>{children}</Form.Item>
);

const VehicleModal = ({ open, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const isMobile = window.innerWidth < 640;
  const [messageApi, contextHolder] = message.useMessage();

  // AntD will call this **only when validation passes**
  const handleSubmit = async (values) => {
    console.log("🚀 handleSubmit called with values:", values);

    try {
      setSaving(true);

      const vehicleNo = (values.vehicleNo || "").trim().toUpperCase();
      const ownerName = (values.ownerName || "").trim().toUpperCase();

      // ---- get user id -------------------------------------------------
      let userId = null;
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const parsed = JSON.parse(stored);
          userId = parsed?.id || parsed?._id || parsed?.user_id;
        }
      } catch (e) {
        console.error("Error parsing user from localStorage:", e);
      }
      if (!userId) userId = localStorage.getItem("user_id");

      if (!userId) {
        messageApi.error("User not found. Please login again.");
        setSaving(false);
        return;
      }

      const payload = {
        id_number: vehicleNo,
        owner_name: ownerName,
        user_id: userId,
      };
      console.log("📦 Final Payload:", payload);

      const resp = await VechicleService.VerifyVechicle(payload);
      console.log("✅ API Response:", resp);

      // ✅ Check API response
      if (resp?.data?.status === "success") {
        const alreadyExists = resp?.data?.data?.alreadyExists;
        const owner = resp?.data?.data?.data?.owner_name || "";

        if (alreadyExists) {
          messageApi.warning(`Vehicle already exists under ${owner}`);
        } else {
          messageApi.success(`RC verified successfully `);
        }

        form.resetFields();
        onSuccess?.();
      } else {
        messageApi.error(resp?.data?.message || "Verification failed");
      }
    } catch (err) {
      console.error("❌ Error in handleSubmit:", err);
      const msg =
        err.response?.data?.message || err.message || "RC verification failed";
      messageApi.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const fetchVehicle = async (page = 1, limit = 10) => {
    try {
      const params = { docs_name: "RC", page, limit };
      const response = await VechicleService.getVechicle(params);
      console.log("📡 Vehicle list response:", response);

      if (response.status === 200 || response.status === 201) {
        const vehicles = response.data?.data?.data || [];
        const meta = response.data?.data?.meta || {};

        setVehicleList(vehicles);
        setTotalRecords(meta.total || vehicles.length);
        setCurrentPage(meta.currentPage || 1);

        // ✅ Extract and store user_id in localStorage
        if (vehicles.length > 0) {
          const firstUserId = vehicles[0]?.user?.id;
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

  return (
    <>
      {contextHolder}
      <Modal
        title="Add Vehicle"
        open={open}
        onCancel={onCancel}
        footer={null}
        width={isMobile ? "90%" : 320}
        style={{ top: 20 }}
      >
        {/* ---- FORM -------------------------------------------------- */}
        <Form layout="vertical" form={form} onFinish={handleSubmit}>
          {/* Vehicle No */}
          {/* Vehicle No */}
          <Form.Item
            label="Vehicle No"
            name="vehicleNo"
            rules={[{ required: true, message: "Please enter vehicle number" }]}
          >
            <Input
              placeholder="Enter vehicle number"
              onChange={(e) => {
                const upper = e.target.value.toUpperCase();
                form.setFieldsValue({ vehicleNo: upper });
              }}
              value={form.getFieldValue("vehicleNo")}
            />
          </Form.Item>

          {/* Owner Name */}
          <Form.Item
            label="Owner Name"
            name="ownerName"
            rules={[{ required: true, message: "Please enter owner name" }]}
          >
            <Input
              placeholder="Enter Owner Name"
              onChange={(e) => {
                const upper = e.target.value.toUpperCase();
                form.setFieldsValue({ ownerName: upper });
              }}
              value={form.getFieldValue("ownerName")}
            />
          </Form.Item>

          {/* ---- BUTTONS ------------------------------------------------ */}
          <div className="flex justify-end gap-2 mt-4">
            <Button onClick={onCancel} danger>
              Cancel
            </Button>

            {/* THIS BUTTON IS ALWAYS CLICKABLE */}
            <Button
              htmlType="submit"
              loading={saving}
              disabled={saving}
              className="transition-all duration-200 !bg-[#5a43d6] hover:!bg-white hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Verify
            </Button>
          </div>
        </Form>
      </Modal>
    </>
  );
};

const AmbulanceModal = ({ open, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [saving, setSaving] = useState(false);
  const isMobile = window.innerWidth < 768;

  const handleOk = async (values) => {
    try {
      setSaving(true);
      await dashboardService.createAmbulance(values);
      message.success("Ambulance added successfully");
      form.resetFields();
      onSuccess();
    } catch {
      message.error("Failed to add ambulance");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Add Ambulance"
      open={open}
      onCancel={onCancel}
      footer={null}
      width={isMobile ? "90%" : 900}
      style={{ top: 20 }}
    >
      <Form layout="vertical" form={form} onFinish={handleOk}>
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <FormItemWithValidation
              label="Ambulance Type"
              name="ambulanceType"
              rules={[
                { required: true, message: "Please select Ambulance Type" },
              ]}
            >
              <Select placeholder="Select Ambulance Type">
                <Select.Option value="BLS">
                  Basic Life Support (BLS)
                </Select.Option>
                <Select.Option value="ALS">
                  Advanced Life Support (ALS)
                </Select.Option>
                <Select.Option value="ICU">ICU Ambulance</Select.Option>
              </Select>
            </FormItemWithValidation>
          </Col>
          <Col xs={24} sm={12}>
            <FormItemWithValidation
              label="Ambulance No"
              name="ambulanceNo"
              rules={[
                { required: true, message: "Please enter Ambulance number" },
              ]}
            >
              <Input placeholder="Enter Ambulance number" />
            </FormItemWithValidation>
          </Col>
          <Col xs={24} sm={12}>
            <FormItemWithValidation
              label="RC No"
              name="rcNo"
              rules={[{ required: true, message: "Please enter RC number" }]}
            >
              <Input placeholder="Enter RC number" />
            </FormItemWithValidation>
          </Col>
          <Col xs={24} sm={12}>
            <FormItemWithValidation
              label="Vehicle Model"
              name="vehicleModel"
              rules={[
                { required: true, message: "Please enter vehicle model" },
              ]}
            >
              <Input placeholder="Enter vehicle model" />
            </FormItemWithValidation>
          </Col>
          <Col xs={24} sm={12}>
            <FormItemWithValidation
              label="Driver Name"
              name="driverName"
              rules={[{ required: true, message: "Please enter driver name" }]}
            >
              <Input placeholder="Enter driver name" />
            </FormItemWithValidation>
          </Col>
          <Col xs={24} sm={12}>
            <FormItemWithValidation
              label="Driver Mobile Number"
              name="driverMobile"
              rules={[
                { required: true, message: "Please enter mobile number" },
              ]}
            >
              <Input placeholder="Enter driver mobile number" />
            </FormItemWithValidation>
          </Col>
          <Col xs={24} sm={12}>
            <FormItemWithValidation
              label="Aadhar Number"
              name="Aadharnumber"
              rules={[
                { required: true, message: "Please enter Aadhar Number" },
                { pattern: /^[0-9]{12}$/, message: "12‑digit Aadhar required" },
              ]}
            >
              <Input
                placeholder="Enter Aadhar Number"
                type="text"
                maxLength={12}
                onKeyPress={(e) => {
                  if (!/[0-9]/.test(e.key)) e.preventDefault();
                }}
              />
            </FormItemWithValidation>
          </Col>
        </Row>

        <div className="flex justify-end gap-2 mt-4">
          <Button onClick={onCancel} danger>
            Cancel
          </Button>
          <Button
            htmlType="submit"
            loading={saving}
            className="transition-all duration-200 ease-in-out !bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
          >
            Submit
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

const QRModal = ({ open, onCancel, onSuccess }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [partners, setPartners] = useState([]);
  const [agents, setAgents] = useState([]);
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const isMobile = window.innerWidth < 700;
  const [messageApi, contextHolder] = message.useMessage();

  // static partner types (no fetch on partnerType change)
  const partnerTypeOptions = ["showroom", "workshop", "ambulance", "delivery"];

  useEffect(() => {
    if (open) {
      loadPartners();
      setAgents([]);
      fetchOrderData(1, 10);
    }
  }, [open]);

  const loadPartners = async () => {
    try {
      const params = { is_master: true };
      const { data } = await partnerServices.listPartners(params);
      setPartners(data?.data?.data || []);
    } catch (err) {
      console.error("Error loading partners:", err);
      message.error("Failed to load partners");
    }
  };
  const fetchPartnersByType = async (type) => {
    try {
      const params = {
        partner_type: type,
        is_master: true,
      };
      const { data } = await partnerServices.listPartners(params);
      setPartners(data?.data?.data || []);
    } catch (err) {
      console.error("Error fetching partners:", err);
      message.error("Failed to fetch partners");
    }
  };

  const fetchOrderData = async (page = 1, pageSize = 10) => {
    setLoading(true);
    try {
      const response = await PartnerService.getOrderQrnot({
        page,
        pageSize,
        view: true,
      });
      const ordersData = response?.data?.data?.data || [];
      const metaData = response?.data?.data?.meta || {};
      const actualPageSize =
        metaData.total && metaData.totalPages
          ? Math.ceil(metaData.total / metaData.totalPages)
          : pageSize;

      setOrders(ordersData);
      setPagination({
        current: metaData.currentPage || page,
        pageSize: actualPageSize,
        total: metaData.total || 0,
      });
    } catch (error) {
      console.error("❌ Error fetching orders:", error);
      message.error("Failed to load QR orders");
    } finally {
      setLoading(false);
    }
  };

  const fetchAgentsByPartner = async (partnerId) => {
    if (!partnerId) {
      setAgents([]);
      return;
    }
    try {
      const params = { partner_id: partnerId, is_master: true };
      const { data } = await partnerServices.listAgent(params);
      // adapt to response shape — fallback to sensible paths
      setAgents(data?.data?.data?.userAgents || data?.data?.data || []);
    } catch (err) {
      console.error("Error fetching agents:", err);
      message.error("Failed to fetch agents");
    }
  };

  const handleGenerate = async (values) => {
    setLoading(true);
    try {
      const payload = {
        partner_type: values.partnerType,
        partner_id: values.partnerId,
        agent_id: values.agentId,
        no_of_qr_ordered: Number(values.no_of_qr_ordered || 1),
      };

      const resp = await PartnerService.CreateorderQr(payload);

      // handle PDF blob response
      if (
        resp?.data &&
        resp?.headers &&
        resp.headers["content-type"]?.includes("application/pdf")
      ) {
        const blob = new Blob([resp.data], { type: "application/pdf" });
        const url = window.URL.createObjectURL(blob);
        window.open(url, "_blank");
        messageApi.success("QR PDF opened in a new tab");
      } else {
        const data = resp?.data;
        if (data?.downloadUrl) {
          window.open(data.downloadUrl, "_blank");
          messageApi.success("QR generated — opening download link");
        } else if (data?.data?.id || data?.id) {
          const id = data?.data?.id || data?.id;
          messageApi.success(`QR order created (ID: ${id})`);
        } else if (data?.message) {
          messageApi.success(data.message);
        } else {
          messageApi.success("QR generated successfully");
        }
      }

      form.resetFields();
      onSuccess?.();
      fetchOrderData(1, pagination.pageSize);
    } catch (err) {
      console.error("Failed to generate QR:", err);
      const msg =
        err?.response?.data?.message || err?.message || "Failed to generate QR";
      messageApi.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Generate QR Codes"
      open={open} // use the `open` prop passed from parent
      footer={null}
      onCancel={() => {
        form.resetFields();
        onCancel?.();
      }}
      width={700}
      maskClosable={false}
    >
      {contextHolder}
      <Form
        form={form}
        layout="vertical"
        onFinish={handleGenerate}
        validateTrigger={["onChange", "onBlur"]}
      >
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="partnerType"
              label="Partner Type"
              rules={[
                { required: true, message: "Please select partner type" },
              ]}
              hasFeedback
            >
              <Select
                placeholder="Select type"
                onChange={fetchPartnersByType}
                allowClear
              >
                {partnerTypeOptions.map((t) => (
                  <Select.Option key={t} value={t}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={12}>
            <Form.Item
              name="partnerId"
              label="Partner"
              rules={[{ required: true, message: "Please select partner" }]}
              hasFeedback
            >
              <Select
                placeholder="Select partner"
                onChange={fetchAgentsByPartner}
                allowClear
              >
                {partners.map((p) => (
                  <Select.Option key={p.id} value={p.id}>
                    {p.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={12}>
            <Form.Item
              name="agentId"
              label="Agent"
              rules={[{ required: true, message: "Please select agent" }]}
              hasFeedback
            >
              <Select placeholder="Select agent" allowClear>
                {agents.map((a) => (
                  <Select.Option key={a.id} value={a.id}>
                    {a.useragent_name || a.name || a.username}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          </Col>

          <Col xs={24} sm={12}>
            <Form.Item
              name="no_of_qr_ordered"
              label="Number of QR Codes"
              rules={[{ required: true, message: "Please enter quantity" }]}
              hasFeedback
            >
              <Input type="number" min="1" placeholder="Enter quantity" />
            </Form.Item>
          </Col>
        </Row>

        <div className="flex justify-end gap-3 mt-4">
          <Button
            onClick={() => {
              form.resetFields();
              onCancel?.();
            }}
            danger
          >
            Cancel
          </Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            Generate
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

const Dashboard = () => {
  const [searchValue, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [partners, setPartners] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [endUsers, setEndUsers] = useState([]);
  const navigate = useNavigate();
  const isFirstRender = useRef(true);

  // Modals
  const [vehicleModal, setVehicleModal] = useState(false);
  const [ambulanceModal, setAmbulanceModal] = useState(false);
  const [qrModal, setQRModal] = useState(false);

  const [counts, setCounts] = useState({
    totalUsers: 0,
    totalPartner: 0,
    totalPublicurl: 0,
    enduserofPartner: 0,
    enduserwithoutPartner: 0,
    qrcreateNotuse: 0,
    qractiveusers: 0,
    weeklyEndUsers: 0,
    monthlyEndUsers: 0,
    vehicleCount: 0,
  });
  const [loadingCounts, setLoadingCounts] = useState(false);

  // ────── FETCH DASHBOARD DATA ──────
  const fetchDashboardData = async () => {
    setLoadingCounts(true);
    try {
      const data = await dashboardService.getDashboardData();
      setCounts((prev) => ({ ...prev, ...data }));
      setUsers(data.users || []);
      setPartners(data.partners || []);
      setVehicles(data.vehicles || []);
      setAmbulances(data.ambulances || []);
      setEndUsers(data.endusers || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingCounts(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    return () => {
      isFirstRender.current = true;
    };
  }, []);

  const refreshDashboard = () => fetchDashboardData();

  // ────── SEARCH ──────
  const handleSearch = async (value, trigger = "input") => {
    setSearchValue(value);
    if (!value.trim()) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    const term = value.toLowerCase().trim();

    try {
      // local cache search
      const localResults = [
        ...users
          .filter(
            (u) =>
              u.name?.toLowerCase().includes(term) || u.phone?.includes(term)
          )
          .map((u) => ({
            type: "User",
            label: `${u.name} (${u.phone})`,
            id: u.id,
            exact: u.name?.toLowerCase() === term || u.phone === term,
          })),
        ...partners
          .filter((p) => p.name?.toLowerCase().includes(term))
          .map((p) => ({
            type: "Partner",
            label: p.name,
            id: p.id,
            exact: p.name?.toLowerCase() === term,
          })),
        ...vehicles
          .filter((v) => v.number?.toLowerCase().includes(term))
          .map((v) => ({
            type: "Vehicle",
            label: v.number,
            id: v.id,
            exact: v.number?.toLowerCase() === term,
          })),
        ...ambulances
          .filter((a) => a.name?.toLowerCase().includes(term))
          .map((a) => ({
            type: "Ambulance",
            label: a.name,
            id: a.id,
            exact: a.name?.toLowerCase() === term,
          })),
        ...endUsers
          .filter(
            (e) =>
              e.username?.toLowerCase().includes(term) ||
              e.phone?.includes(term)
          )
          .map((e) => ({
            type: "EndUser",
            label: `${e.username} (${e.phone})`,
            id: e.id,
            exact: e.username?.toLowerCase() === term || e.phone === term,
          })),
      ];

      // backend search
      const backend = await dashboardService.searchDashboard(term);
      const data = backend?.data || {};
      const backendResults = [
        ...(data.users || []).map((u) => ({
          type: "User",
          label: `${u.username} (${u.phone})`,
          id: u.id,
          exact: u.username?.toLowerCase() === term || u.phone === term,
        })),
        ...(data.partners || []).map((p) => ({
          type: "Partner",
          label: p.name,
          id: p.id,
          exact: p.name?.toLowerCase() === term,
        })),
        ...(data.vehicles || []).map((v) => ({
          type: "Vehicle",
          label: v.number,
          id: v.id,
          exact: v.number?.toLowerCase() === term,
        })),
        ...(data.urls || []).map((url) => ({
          type: "URL",
          label: url.link || url.name,
          id: url.id,
          exact: false,
        })),
        ...(data.endusers || []).map((e) => ({
          type: "EndUser",
          label: `${e.username} (${e.phone})`,
          id: e.id,
          exact: e.username?.toLowerCase() === term || e.phone === term,
        })),
      ];

      const combined = [...localResults, ...backendResults];
      const sorted = combined.sort((a, b) =>
        a.exact && !b.exact ? -1 : !a.exact && b.exact ? 1 : 0
      );

      setSearchResults(sorted);

      if (trigger === "enter") {
        const exact = sorted.find((r) => r.exact);
        if (exact) navigateToResult(exact);
        else if (sorted.length === 1) navigateToResult(sorted[0]);
      }
    } catch (e) {
      console.error(e);
      setSearchResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  const navigateToResult = (result) => {
    setSearchValue("");
    setSearchResults([]);
    switch (result.type) {
      case "User":
        navigate(`/user/${result.id}`);
        break;
      case "EndUser":
        navigate(`/enduser/${result.id}`);
        break;
      case "Vehicle":
        navigate(`/vehicle/${result.id}`);
        break;
      case "Partner":
        navigate(`/partner/${result.id}`);
        break;
      case "Ambulance":
        navigate(`/ambulance/${result.id}`);
        break;
      case "URL":
        window.open(result.label, "_blank");
        break;
      default:
        console.warn("Unknown type", result.type);
    }
  };

  const quickActions = [
    {
      text: "Add Vehicle",
      icon: <PlusOutlined className="text-black" />,
      onClick: () => setVehicleModal(true),
    },
    {
      text: "Generate QR",
      icon: <PlusOutlined className="text-black" />,
      onClick: () => setQRModal(true),
    },
    {
      text: "Add Ambulance Contact",
      icon: <PlusOutlined className="text-black" />,
      onClick: () => setAmbulanceModal(true),
    },
  ];

  const circleData = [
    {
      value: counts.vehicleCount,
      label: "Total Registered Vehicles",
      bgColor: "bg-[#cbb7fd]",
      route: "/vehicle",
    },
    {
      value: counts.totalUsers,
      label: "Total Users",
      bgColor: "bg-[#cbb7fd]",
      route: { path: "/usertab", state: { activeTab: "3" } },
    },
    {
      value: counts.totalPartner,
      label: "Total Partners",
      bgColor: "bg-[#f8b9fb]",
      route: { path: "/usertab", state: { activeTab: "2" } },
    },
    {
      value: counts.enduserofPartner,
      label: "End-Users (Partner)",
      bgColor: "bg-[#f8b9fb]",
    },
    {
      value: counts.enduserwithoutPartner,
      label: "End-Users (No Partner)",
      bgColor: "bg-[#cbb7fd]",
    },
    {
      value: counts.qractiveusers,
      label: "QR Active Users",
      bgColor: "bg-[#cbb7fd]",
    },
    {
      value: counts.weeklyEndUsers,
      label: "Weekly End-Users",
      bgColor: "bg-[#f8b9fb]",
    },
    {
      value: counts.monthlyEndUsers,
      label: "Monthly End-Users",
      bgColor: "bg-[#cbb7fd]",
    },
  ];

  return (
    <div className="p-3">
      <h1 className="text-3xl font-semibold mb-5">Admin Dashboard</h1>

      {/* SEARCH */}
      <div className="relative w-full max-w-xs mb-5">
        <Input
          placeholder="Search User name, Mobile no"
          value={searchValue}
          onChange={(e) => handleSearch(e.target.value)}
          onPressEnter={() => {
            const exact = searchResults.find((r) => r.exact);
            if (exact) navigateToResult(exact);
            else if (searchResults.length === 1)
              navigateToResult(searchResults[0]);
          }}
          style={{
            width: "350px",
            border: "1px solid #e5e7eb",
            borderRadius: "10px",
            // boxShadow: "0 1px 2px rgba(0,0,0,0.33)",
          }}
          prefix={<SearchOutlined className="text-gray-500" />}
        />
        {searchValue && (
          <div
            className="absolute bg-white shadow-lg border rounded-md mt-2 w-full z-50"
            style={{ maxHeight: 250, overflowY: "auto" }}
          >
            {searchLoading ? (
              <div className="flex justify-center py-4">
                <Spin size="small" />
              </div>
            ) : searchResults.length > 0 ? (
              searchResults.map((r, i) => (
                <div
                  key={i}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer transition-colors"
                  onClick={() => navigateToResult(r)}
                >
                  <span className="font-semibold">
                    {r.label}
                    {r.exact && (
                      <span className="ml-2 text-green-600 text-xs font-bold">
                        (Exact Match)
                      </span>
                    )}
                  </span>
                  <span className="text-gray-500 text-sm ml-2">({r.type})</span>
                </div>
              ))
            ) : (
              <div className="flex items-center justify-center py-6 text-gray-400 italic">
                <SearchOutlined className="mr-2 text-gray-300" />
                No results found
              </div>
            )}
          </div>
        )}
      </div>

      {/* COUNTS + QUICK ACTIONS */}
      <div className="flex flex-col lg:flex-row justify-evenly space-y-8 lg:space-y-0 lg:space-x-6">
        {/* COUNTS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 xs:grid-cols-2 gap-8 min-h-[200px]">
          {loadingCounts ? (
            <div className="col-span-full flex justify-center items-center">
              <Spin size="large" />
            </div>
          ) : (
            circleData.map((s, i) => (
              <div
                key={i}
                onClick={() => {
                  if (typeof s.route === "string") navigate(s.route);
                  else if (s.route?.path)
                    navigate(s.route.path, { state: s.route.state });
                }}
                className={`
                  flex flex-col items-center justify-center w-full sm:w-[160px] h-[160px] rounded-full p-4
                  hover:shadow-lg transition-all duration-300 ${s.bgColor}
                  ${
                    s.route ? "cursor-pointer" : "cursor-default"
                  } hover:scale-105 active:scale-95
                `}
              >
                <h2 className="text-3xl text-center font-semibold mb-2">
                  {isFirstRender.current && s.value > 0 ? (
                    <CountUp
                      start={0}
                      end={s.value}
                      duration={2.5}
                      separator=","
                    />
                  ) : (
                    s.value
                  )}
                </h2>
                <p className="text-gray-600 text-sm font-semibold text-center px-2 leading-tight">
                  {s.label}
                </p>
              </div>
            ))
          )}
        </div>

        {/* QUICK ACTIONS */}
        <div className="flex flex-col gap-4 p-6 rounded-xl w-full max-w-xs mt-9">
          <h3 className="text-lg text-left font-semibold mb-4">Quick Action</h3>
          <div className="space-y-6 flex flex-col gap-4 w-full">
            {quickActions.map((b, i) => (
              <Button
                key={i}
                type="default"
                icon={b.icon}
                onClick={b.onClick}
                block
                className="flex items-center h-12 w-full sm:w-[200px] transition-all duration-200 ease-in-out hover:!bg-[#e9d7fd] hover:!text-[#5a43d6] hover:!border-[#cbb7fd] !text-[#4b0082] border"
                style={{
                  width: "250px",
                  backgroundColor: "#f3eaff",
                  display: "flex",
                  justifyContent: "flex-start",
                  gap: "10px",
                  color: "#4b0082",
                  padding: "20px 16px",
                  borderRadius: "10px",
                  border: "2px solid #cbb7fd",
                  textAlign: "left",
                  fontSize: "15px",
                  fontWeight: 600,
                }}
              >
                {b.text}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* POINT CHART + MAP PLACEHOLDER */}
      <div className="grid grid-cols-12 gap-6 mt-8">
        <div className="col-span-12 lg:col-span-8 p-4 rounded-xl">
          <Point />
        </div>
        <div className="col-span-12 lg:col-span-4 p-6 rounded-xl shadow-sm">
          <h3 className="text-lg font-semibold mb-6">
            Near By Ambulance Location
          </h3>
          <div className="rounded-xl h-[400px] overflow-hidden bg-gray-100 flex items-center justify-center">
            <div className="flex flex-col items-center">
              <Spin size="large" />
              <p className="mt-4 text-gray-600">Under Development</p>
            </div>
          </div>
        </div>
      </div>

      {/* MODALS */}
      <VehicleModal
        open={vehicleModal}
        onCancel={() => setVehicleModal(false)}
        onSuccess={() => {
          setVehicleModal(false);
          refreshDashboard();
        }}
      />
      {/* <AmbulanceModal
        open={ambulanceModal}
        onCancel={() => setAmbulanceModal(false)}
        onSuccess={() => {
          setAmbulanceModal(false);
          refreshDashboard();
        }}
      /> */}
      <QRModal
        open={qrModal}
        onCancel={() => setQRModal(false)}
        onSuccess={() => {
          setQRModal(false);
          refreshDashboard();
        }}
      />
    </div>
  );
};

export default Dashboard;
