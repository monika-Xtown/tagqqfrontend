// import React, { useState, useEffect } from "react";
// import { Card, Select, Table, Typography, Row, Col, Statistic, Progress, Divider } from "antd";
// import { ArrowUpOutlined, ArrowDownOutlined } from "@ant-design/icons";
// import moment from "moment";
// import "antd/dist/reset.css";

// const { Title, Text } = Typography;
// const { Option } = Select;

// // Enhanced mock data with trends
// const generateMockData = (month) => {
//   const year = moment().year();
//   const daysInMonth = moment(`${year}-${month}`, "YYYY-MM").daysInMonth();

//   let prevValue = Math.floor(Math.random() * 30) + 20;
//   const dailyData = Array.from({ length: daysInMonth }, (_, i) => {
//     const change = Math.floor(Math.random() * 10) - 3; // Random change (-3 to +6)
//     prevValue = Math.max(5, prevValue + change);

//     return {
//       key: i + 1,
//       date: moment(`${year}-${month}-${String(i + 1).padStart(2, "0")}`, "YYYY-MM-DD"),
//       qrOrders: prevValue,
//       trend: change > 0 ? 'up' : change < 0 ? 'down' : 'same'
//     };
//   });

//   const monthlyTotal = dailyData.reduce((sum, item) => sum + item.qrOrders, 0);
//   const prevMonthTotal = Math.floor(monthlyTotal * (0.8 + Math.random() * 0.4)); // 80-120% of current
//   const trendPercentage = ((monthlyTotal - prevMonthTotal) / prevMonthTotal * 100).toFixed(1);

//   return {
//     dailyData,
//     monthlyTotal,
//     prevMonthTotal,
//     trendPercentage,
//     bestDay: dailyData.reduce((max, item) => item.qrOrders > max.qrOrders ? item : max),
//     averageDaily: Math.round(monthlyTotal / daysInMonth)
//   };
// };

// const OrderReport = () => {
//   const [selectedMonth, setSelectedMonth] = useState(moment().month() + 1);
//   const [data, setData] = useState({ dailyData: [], monthlyTotal: 0 });
//   const [loading, setLoading] = useState(false);

//   useEffect(() => {
//     setLoading(true);
//     // Simulate API loading
//     setTimeout(() => {
//       setData(generateMockData(selectedMonth));
//       setLoading(false);
//     }, 800);
//   }, [selectedMonth]);

//   const columns = [
//     {
//       title: "Date",
//       dataIndex: "date",
//       key: "date",
//       render: (date) => date.format("ddd, MMM D"),
//       sorter: (a, b) => a.date - b.date
//     },
//     {
//       title: "QR Orders",
//       dataIndex: "qrOrders",
//       key: "qrOrders",
//       render: (value, record) => (
//         <div className="flex items-center gap-2">
//           <span>{value}</span>
//           {record.trend === 'up' && <ArrowUpOutlined className="text-green-500" />}
//           {record.trend === 'down' && <ArrowDownOutlined className="text-red-500" />}
//         </div>
//       ),
//       sorter: (a, b) => a.qrOrders - b.qrOrders
//     },
//     {
//       title: "Day Performance",
//       key: "performance",
//       render: (_, record) => (
//         <Progress
//           percent={Math.min(100, (record.qrOrders / data.bestDay.qrOrders) * 100)}
//           showInfo={false}
//           strokeColor={record.qrOrders === data.bestDay.qrOrders ? "#52c41a" : "#1890ff"}
//           strokeLinecap="square"
//         />
//       )
//     }
//   ];

//   return (
//     <div className="p-6 bg-gray-50 min-h-screen">
//       {/* Header Section */}
//       <div className="mb-8 text-center">
//         <Title level={2} className="text-gray-800 font-semibold !mb-2">
//           Order Analytics Dashboard
//         </Title>
//         <Text type="secondary" className="text-base">
//           Track and analyze QR code order patterns
//         </Text>
//       </div>

//       {/* Controls Section */}
//       <div className="mb-6 flex justify-end">
//         <Select
//           value={selectedMonth}
//           onChange={setSelectedMonth}
//           className="w-48 rounded-lg"
//           loading={loading}
//           suffixIcon={<span className="mr-2">📅</span>}
//         >
//           {moment.months().map((month, index) => (
//             <Option key={index + 1} value={index + 1}>
//               {month} {moment().year()}
//             </Option>
//           ))}
//         </Select>
//       </div>

//       {/* Metrics Grid */}
//       <Row gutter={[24, 24]} className="mb-6">
//         <Col xs={24} sm={12} md={6}>
//           <Card
//             className="rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 h-full"
//             hoverable
//             loading={loading}
//           >
//             <Statistic
//               title="Total Orders"
//               value={data.monthlyTotal}
//               precision={0}
//               valueStyle={{ color: '#3f8600' }}
//             />
//             <div className="flex items-center mt-2 gap-2">
//               {data.trendPercentage >= 0 ? (
//                 <ArrowUpOutlined className="text-green-500" />
//               ) : (
//                 <ArrowDownOutlined className="text-red-500" />
//               )}
//               <span className={data.trendPercentage >= 0 ? "text-green-500" : "text-red-500"}>
//                 {Math.abs(data.trendPercentage)}%
//               </span>
//               <Text type="secondary">vs previous month</Text>
//             </div>
//           </Card>
//         </Col>

//         <Col xs={24} sm={12} md={6}>
//           <Card
//             className="rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 h-full"
//             hoverable
//             loading={loading}
//           >
//             <Statistic
//               title="Average Daily"
//               value={data.averageDaily}
//               precision={0}
//               valueStyle={{ color: '#1890ff' }}
//             />
//             <Progress
//               percent={Math.min(100, (data.averageDaily / data.bestDay.qrOrders) * 100)}
//               showInfo={false}
//               strokeColor="#1890ff"
//               className="mt-2"
//             />
//             <Text type="secondary" className="mt-1 block">Compared to best day</Text>
//           </Card>
//         </Col>

//         <Col xs={24} sm={12} md={6}>
//           <Card
//             className="rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 h-full"
//             hoverable
//             loading={loading}
//           >
//             <Statistic
//               title="Best Day"
//               value={data.bestDay?.qrOrders || 0}
//               precision={0}
//               valueStyle={{ color: '#52c41a' }}
//             />
//             <Text>{data.bestDay?.date?.format("MMMM Do") || ''}</Text>
//           </Card>
//         </Col>

//         <Col xs={24} sm={12} md={6}>
//           <Card
//             className="rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1 h-full"
//             hoverable
//             loading={loading}
//           >
//             <Statistic
//               title="Days Tracked"
//               value={data.dailyData?.length || 0}
//               precision={0}
//               valueStyle={{ color: '#722ed1' }}
//             />
//             <Text type="secondary">in {moment.months()[selectedMonth - 1]}</Text>
//           </Card>
//         </Col>
//       </Row>

//       {/* Data Table */}
//       <Card
//         className="rounded-xl shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1"
//         title={
//           <div className="flex justify-between items-center">
//             <span>Daily Order Breakdown</span>
//             <Text type="secondary">
//               {moment(`${moment().year()}-${selectedMonth}`, "YYYY-MM").format("MMMM YYYY")}
//             </Text>
//           </div>
//         }
//         loading={loading}
//         hoverable
//       >
//         <Table
//           columns={columns}
//           dataSource={data.dailyData}
//           pagination={{ pageSize: 7 }}
//           scroll={{ x: true }}
//           summary={() => (
//             <Table.Summary fixed>
//               <Table.Summary.Row>
//                 <Table.Summary.Cell index={0}>
//                   <strong>Monthly Total</strong>
//                 </Table.Summary.Cell>
//                 <Table.Summary.Cell index={1}>
//                   <strong className="text-green-600">{data.monthlyTotal}</strong>
//                 </Table.Summary.Cell>
//                 <Table.Summary.Cell index={2}>
//                   <Progress
//                     percent={100}
//                     showInfo={false}
//                     strokeColor="#3f8600"
//                     strokeLinecap="square"
//                   />
//                 </Table.Summary.Cell>
//               </Table.Summary.Row>
//             </Table.Summary>
//           )}
//         />
//       </Card>
//     </div>
//   );
// };

// export default OrderReport;
//-------------------------------//-------------------------------------//

// import { useState, useEffect } from "react";
// import {
//   Card,
//   Select,
//   Table,
//   Typography,
//   Row,
//   Col,
//   Statistic,
//   Progress,
//   Spin,
//   Button,
// } from "antd";
// import {
//   ArrowUpOutlined,
//   ArrowDownOutlined,
//   ReloadOutlined,
// } from "@ant-design/icons";
// import moment from "moment";
// import "antd/dist/reset.css";

// const { Title, Text } = Typography;
// const { Option } = Select;

// const generateMockData = (month) => {
//   if (Math.random() < 0.1) {
//     throw new Error("Failed to generate mock data");
//   }

//   const year = moment().year();
//   const daysInMonth = moment(`${year}-${month}`, "YYYY-MM").daysInMonth();

//   let prevQr = Math.floor(Math.random() * 30) + 20;
//   let dailyData = [];
//   let totalAmount = 0;

//   for (let i = 1; i <= daysInMonth; i++) {
//     const change = Math.floor(Math.random() * 10) - 3;
//     prevQr = Math.max(5, prevQr + change);
//     const qrOrders = prevQr;

//     // simulate average order value between ₹200–₹500
//     const avgOrderValue = 200 + Math.random() * 300;
//     const amount = Math.round(qrOrders * avgOrderValue);

//     totalAmount += amount;

//     dailyData.push({
//       key: i,
//       date: moment(
//         `${year}-${month}-${String(i).padStart(2, "0")}`,
//         "YYYY-MM-DD"
//       ),
//       qrOrders,
//       amount,
//       trend: change > 0 ? "up" : change < 0 ? "down" : "same",
//     });
//   }

//   // QR‑orders stats
//   const monthlyTotal = dailyData.reduce((sum, d) => sum + d.qrOrders, 0);
//   const prevMonthTotal = Math.floor(monthlyTotal * (0.8 + Math.random() * 0.4));
//   const qrTrendPct = Number(
//     (((monthlyTotal - prevMonthTotal) / prevMonthTotal) * 100).toFixed(1)
//   );

//   // Amount stats
//   const prevMonthAmount = Math.floor(totalAmount * (0.8 + Math.random() * 0.4));
//   const amountTrendPct = Number(
//     (((totalAmount - prevMonthAmount) / prevMonthAmount) * 100).toFixed(1)
//   );

//   return {
//     dailyData,
//     // QR
//     monthlyTotal,
//     prevMonthTotal,
//     qrTrendPct,
//     // Amount
//     totalAmount,
//     prevMonthAmount,
//     amountTrendPct,
//     // extras
//     bestDay: dailyData.reduce(
//       (max, d) => (d.qrOrders > max.qrOrders ? d : max),
//       { qrOrders: 0 }
//     ),
//     averageDaily: Math.round(monthlyTotal / daysInMonth),
//   };
// };

// const OrderReport = () => {
//   const [selectedMonth, setSelectedMonth] = useState(moment().month() + 1);
//   const [data, setData] = useState({
//     dailyData: [],
//     monthlyTotal: 0,
//     prevMonthTotal: 0,
//     qrTrendPct: 0,
//     totalAmount: 0,
//     prevMonthAmount: 0,
//     amountTrendPct: 0,
//     bestDay: { qrOrders: 1 },
//     averageDaily: 0,
//   });
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);

//   const loadData = async () => {
//     try {
//       setLoading(true);
//       setError(null);
//       const mockData = await new Promise((resolve) =>
//         setTimeout(() => resolve(generateMockData(selectedMonth)), 800)
//       );
//       setData(mockData);
//     } catch (err) {
//       setError(err);
//       console.error("Data loading error:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadData();
//   }, [selectedMonth]);

//   const handleRetry = () => {
//     loadData();
//   };
//   const handleMonthChange = (month) => {
//     setSelectedMonth(month);
//   };

//   const columns = [
//     {
//       title: "Date",
//       dataIndex: "date",
//       key: "date",
//       render: (date) => date?.format("ddd, MMM D") || "N/A",
//       sorter: (a, b) => a.date - b.date,
//     },
//     {
//       title: "QR Orders",
//       dataIndex: "qrOrders",
//       key: "qrOrders",
//       render: (value, record) => (
//         <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
//           {value}
//           {record.trend === "up" && (
//             <ArrowUpOutlined style={{ color: "#52c41a" }} />
//           )}
//           {record.trend === "down" && (
//             <ArrowDownOutlined style={{ color: "#f5222d" }} />
//           )}
//         </div>
//       ),
//       sorter: (a, b) => a.qrOrders - b.qrOrders,
//     },
//     {
//       title: "Amount (₹)",
//       dataIndex: "amount",
//       key: "amount",
//       render: (amt) => `₹${amt.toLocaleString()}`,
//       sorter: (a, b) => a.amount - b.amount,
//     },
//     {
//       title: "Day Performance",
//       key: "performance",
//       render: (_, record) => (
//         <Progress
//           percent={Math.min(
//             100,
//             (record.qrOrders / (data.bestDay.qrOrders || 1)) * 100
//           )}
//           showInfo={false}
//           strokeColor={
//             record.qrOrders === data.bestDay.qrOrders ? "#52c41a" : "#1890ff"
//           }
//           strokeLinecap="square"
//         />
//       ),
//     },
//   ];

//   if (error) {
//     return (
//       <div className="flex flex-col items-center justify-center h-screen gap-6 p-6">
//         <Title level={2} style={{ color: "#f5222d", marginBottom: 8 }}>
//           Failed to Load Order Data
//         </Title>
//         <Text type="secondary">We encountered an error while loading.</Text>
//         <Card
//           style={{ background: "#fff1f0", maxWidth: 400 }}
//           bodyStyle={{ padding: 12 }}
//         >
//           <Text style={{ color: "#cf1322", fontWeight: 500 }}>
//             Error details:
//           </Text>
//           <pre style={{ margin: "8px 0", color: "#cf1322" }}>
//             {error.message}
//           </pre>
//         </Card>
//         <Button
//           type="primary"
//           icon={<ReloadOutlined />}
//           size="large"
//           onClick={handleRetry}
//         >
//           Reload Data
//         </Button>
//       </div>
//     );
//   }

//   if (loading) {
//     return (
//       <div
//         className="flex justify-center items-center h-screen"
//         style={{ textAlign: "center" }}
//       >
//         <Spin size="large" tip="Loading order data..." />
//       </div>
//     );
//   }

//   return (
//     <div style={{ padding: 24, background: "#f0f2f5", minHeight: "100vh" }}>
//       {/* Header */}
//       <div style={{ textAlign: "center", marginBottom: 24 }}>
//         <Title level={2} style={{ marginBottom: 4 }}>
//           Order Analytics Dashboard
//         </Title>
//         <Text type="secondary">Track and analyze QR‑code order patterns</Text>
//       </div>

//       {/* Controls */}
//       <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
//         <Button icon={<ReloadOutlined />} onClick={handleRetry}>
//           Refresh
//         </Button>
//         <Select
//           value={selectedMonth}
//           onChange={handleMonthChange}
//           style={{ width: 180 }}
//           loading={loading}
//           suffixIcon={<span style={{ marginRight: 4 }}>📅</span>}
//         >
//           {moment.months().map((m, i) => (
//             <Option key={i + 1} value={i + 1}>
//               {m} {moment().year()}
//             </Option>
//           ))}
//         </Select>
//       </Row>

//       {/* Metrics */}
//       <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
//         {/* QR Orders */}
//         <Col xs={24} sm={12} md={6}>
//           <Card hoverable>
//             <Statistic
//               title="QR Orders"
//               value={data.monthlyTotal}
//               valueStyle={{ color: "#3f8600" }}
//             />
//             <div
//               style={{ display: "flex", alignItems: "center", marginTop: 8 }}
//             >
//               {data.qrTrendPct >= 0 ? (
//                 <ArrowUpOutlined style={{ color: "#52c41a" }} />
//               ) : (
//                 <ArrowDownOutlined style={{ color: "#f5222d" }} />
//               )}
//               <span
//                 style={{
//                   marginLeft: 4,
//                   color: data.qrTrendPct >= 0 ? "#52c41a" : "#f5222d",
//                 }}
//               >
//                 {Math.abs(data.qrTrendPct)}%
//               </span>
//               <Text type="secondary" style={{ marginLeft: 8 }}>
//                 vs prev. month
//               </Text>
//             </div>
//           </Card>
//         </Col>

//         {/* Total Amount */}
//         <Col xs={24} sm={12} md={6}>
//           <Card hoverable>
//             <Statistic
//               title="Total Amount"
//               value={data.totalAmount}
//               prefix="₹"
//               valueStyle={{ color: "#fa8c16" }}
//             />
//             <div
//               style={{ display: "flex", alignItems: "center", marginTop: 8 }}
//             >
//               {data.amountTrendPct >= 0 ? (
//                 <ArrowUpOutlined style={{ color: "#52c41a" }} />
//               ) : (
//                 <ArrowDownOutlined style={{ color: "#f5222d" }} />
//               )}
//               <span
//                 style={{
//                   marginLeft: 4,
//                   color: data.amountTrendPct >= 0 ? "#52c41a" : "#f5222d",
//                 }}
//               >
//                 {Math.abs(data.amountTrendPct)}%
//               </span>
//               <Text type="secondary" style={{ marginLeft: 8 }}>
//                 vs prev. month
//               </Text>
//             </div>
//           </Card>
//         </Col>

//         {/* Average Daily */}
//         <Col xs={24} sm={12} md={6}>
//           <Card hoverable>
//             <Statistic
//               title="Average Daily"
//               value={data.averageDaily}
//               valueStyle={{ color: "#1890ff" }}
//             />
//             <Progress
//               percent={Math.min(
//                 100,
//                 (data.averageDaily / (data.bestDay.qrOrders || 1)) * 100
//               )}
//               showInfo={false}
//               style={{ marginTop: 8 }}
//             />
//             <Text type="secondary" style={{ display: "block", marginTop: 4 }}>
//               Compared to best day
//             </Text>
//           </Card>
//         </Col>

//         {/* Best Day */}
//         <Col xs={24} sm={12} md={6}>
//           <Card hoverable>
//             <Statistic
//               title="Best Day"
//               value={data.bestDay.qrOrders}
//               valueStyle={{ color: "#52c41a" }}
//             />
//             <Text>{data.bestDay.date?.format("MMMM Do") ?? "N/A"}</Text>
//           </Card>
//         </Col>
//       </Row>

//       {/* Daily Breakdown Table */}
//       <Card
//         hoverable
//         title={
//           <div style={{ display: "flex", justifyContent: "space-between" }}>
//             <span>Daily Order Breakdown</span>
//             <Text type="secondary">
//               {moment(`${moment().year()}-${selectedMonth}`, "YYYY-MM").format(
//                 "MMMM YYYY"
//               )}
//             </Text>
//           </div>
//         }
//       >
//         <Table
//           columns={columns}
//           dataSource={data.dailyData}
//           pagination={{ pageSize: 7 }}
//           summary={() => (
//             <Table.Summary.Row>
//               <Table.Summary.Cell index={0}>
//                 <strong>Monthly Total</strong>
//               </Table.Summary.Cell>
//               <Table.Summary.Cell index={1}>
//                 <strong style={{ color: "#3f8600" }}>
//                   {data.monthlyTotal}
//                 </strong>
//               </Table.Summary.Cell>
//               <Table.Summary.Cell index={2}>
//                 <strong style={{ color: "#fa8c16" }}>
//                   ₹{data.totalAmount.toLocaleString()}
//                 </strong>
//               </Table.Summary.Cell>
//               <Table.Summary.Cell index={3}>
//                 <Progress
//                   percent={100}
//                   showInfo={false}
//                   strokeColor="#3f8600"
//                   strokeLinecap="square"
//                 />
//               </Table.Summary.Cell>
//             </Table.Summary.Row>
//           )}
//         />
//       </Card>
//     </div>
//   );
// };

// export default OrderReport;

//--------------------------//-------------------------//



import React, { useEffect, useState } from "react";
import { Row, Col, Card, Statistic, Progress, Spin, Tabs, Table, Button, Tag, Typography } from "antd";
import { ReloadOutlined, ArrowUpOutlined, ArrowDownOutlined, MoreOutlined } from "@ant-design/icons";
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import moment from "moment";
import "antd/dist/reset.css";

const { Text, Title } = Typography;
const { TabPane } = Tabs;

// Mock data generators
const generateSummary = () => ({
  totalOrders: 756,
  totalSales: 1476,
  totalOutstanding: 376,
  totalCooperates: 210,
  ordersTrend: 4.07,
  salesTrend: 4.07,
  outstandingTrend: -1.64,
  cooperatesTrend: 4.07,
});

const generateTimeSeries = () => {
  const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  return days.map((d, i) => ({
    day: d,
    receivedOrders: 500 + Math.random()*300,
    receivedPayment: 200 + Math.random()*200,
  }));
};

const generatePie = () => ({
  active: 76,
  completed: 24,
});

const generateDonut = () => [
  { name: 'Ongoing', value: 73 },
  { name: 'Return', value: 10 },
  { name: 'Dispatched', value: 8 },
  { name: 'Delivered', value: 9 },
];

const generateOrders = () => {
  const icons = ['🛍️','👗','📦','🧥','👕'];
  return Array.from({ length: 5 }).map((_,i) => ({
    key: i,
    corporate: icons[i],
    name: 'Stainless clothes',
    orderNumber: '#212234',
    time: ['Just now','2 min ago','5 min ago','10 min ago','15 min ago'][i],
    amount: '₹21,000',
    inStock: i===1? '2 items low in stock': 'All',
  }));
};

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState({});
  const [timeSeries, setTimeSeries] = useState([]);
  const [pie, setPie] = useState({});
  const [donut, setDonut] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setSummary(generateSummary());
      setTimeSeries(generateTimeSeries());
      setPie(generatePie());
      setDonut(generateDonut());
      setOrders(generateOrders());
      setLoading(false);
    }, 1000);
  }, []);

  const summaryCards = [
    { title: 'Total Orders', value: summary.totalOrders, prefix: null, trend: summary.ordersTrend },
    { title: 'Total Sales', value: `₹${summary.totalSales}`, prefix: null, trend: summary.salesTrend },
    { title: 'Total Outstanding', value: `₹${summary.totalOutstanding}`, prefix: null, trend: summary.outstandingTrend },
    { title: 'Total Cooperates', value: summary.totalCooperates, prefix: null, trend: summary.cooperatesTrend },
  ];

  const columns = [
    // { title: 'Corporates', dataIndex: 'corporate', key: 'corporate', render: icon => <span style={{fontSize:24}}>{icon}</span> },
    { title: 'Order Number', dataIndex: 'orderNumber', key: 'orderNumber' },
    { title: 'Time', dataIndex: 'time', key: 'time' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount' },
    { title: 'In Stocks', dataIndex: 'inStock', key: 'inStock', render: text => <Text type={text.includes('low') ? 'danger' : 'success'}>{text}</Text> },
    { title: 'Action', key: 'action', render: () => <Button type="primary" size="small">Accept</Button> },
    { title: '', key: 'more', render: () => <MoreOutlined /> },
  ];

  if (loading) return <div style={{height:'100vh',display:'flex',justifyContent:'center',alignItems:'center'}}><Spin size="large" /></div>;

  return (
    <div style={{ padding: 24, background: '#f0f2f5', minHeight: '100vh' }}>
      {/* Summary */}
      <Row gutter={[16,16]} style={{ marginBottom: 24 }}>
        {summaryCards.map((c,i) => (
          <Col key={i} xs={24} sm={12} md={6}>
            <Card>
              <Statistic
                title={c.title}
                value={c.value}
                precision={0}
                suffix={
                  <span style={{ marginLeft: 8, color: c.trend >=0 ? '#3f8600':'#cf1322' }}>
                    {c.trend >=0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />} {Math.abs(c.trend)}%
                  </span>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* Charts */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {/* Area + Line */}
        <Col xs={24} lg={16}>
          <Card title="Order/Revenue" style={{ height: '100%' }}>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={timeSeries} margin={{ top: 20, right: 50, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1890ff" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#1890ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip formatter={(value,name) => name.includes('Payment') ? [`₹${value.toLocaleString()}`, name] : [value, name]} />
                <Area yAxisId="left" type="monotone" dataKey="receivedOrders" stroke="#1890ff" fillOpacity={1} fill="url(#colorOrders)" />
                <Line yAxisId="right" type="monotone" dataKey="receivedPayment" stroke="#002766" strokeWidth={2} dot={{ r:4 }} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        {/* Doughnuts */}
        <Col xs={24} lg={8}>
          <Row gutter={[16,16]}>
            <Col span={24}>
              <Card>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={[{ name:'Active', value: pie.active },{ name:'Completed', value: pie.completed }]}
                      innerRadius={60}
                      outerRadius={80}
                      dataKey="value"
                      startAngle={90}
                      endAngle={-270}
                    >
                      <Cell fill="#1890ff" />
                      <Cell fill="#e6f7ff" />
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col span={24}>
              <Card>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={donut}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={80}
                      label={({ percent }) => `${(percent*100).toFixed(0)}%`}
                    >
                      {donut.map((entry, idx) => <Cell key={idx} fill={["#1890ff","#ffccc7","#bae637","#73d13d"][idx]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>

      {/* Tables */}
      <Card>
        <Tabs defaultActiveKey="1">
          <TabPane tab="Recent Orders" key="1">
            <Table columns={columns} dataSource={orders} pagination={false} />
          </TabPane>
          <TabPane tab="Recent Payments" key="2">
            {/* You can render a similar table for payments */}
            <div style={{ textAlign: 'center', padding: 50 }}><Text type="secondary">No payments yet.</Text></div>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
}
