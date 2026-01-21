import { useState, useEffect, useMemo } from "react";
import { Card, Row, Col, Spin, message, DatePicker, Select } from "antd";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const { RangePicker } = DatePicker;
const COLORS = ["#5a43d6", "#ff7875"];

const RAW_COMPANY_DATA = [
  ["com", "ComTech", 320, 80, "2025-06-16"],
  ["com", "ComIndustries", 210, 65, "2025-03-05"],
  ["del", "DelFast", 140, 60, "2025-04-27"],
  ["del", "DelCargo", 180, 20, "2025-02-14"],
  ["amb", "AmbSolutions", 450, 50, "2025-05-01"],
  ["amb", "AmbLogix", 300, 75, "2024-12-11"],
  ["wor", "WorXpress", 170, 30, "2025-01-19"],
  ["wor", "WorGlobal", 220, 80, "2025-06-02"],
];

const calcStats = (rows) => {
  const resived = rows.reduce((t, r) => t + r.resived_qr, 0);
  const pending = rows.reduce((t, r) => t + r.pending_qr, 0);
  return {
    resived,
    pending,
    total_Qr: resived + pending,
  };
};

const groupByPeriod = (rows, periodKey) => {
  const out = { Daily: 0, Weekly: 0, Monthly: 0, Yearly: 0 };
  rows.forEach((r) => {
    const dt = new Date(r.createdAt);
    switch (periodKey) {
      case "Daily":
        out.Daily += r.resived_qr + r.pending_qr;
        break;
      case "Weekly":
        out.Weekly += r.resived_qr + r.pending_qr;
        break;
      case "Monthly":
        out.Monthly += r.resived_qr + r.pending_qr;
        break;
      case "Yearly":
        out.Yearly += r.resived_qr + r.pending_qr;
        break;
      default:
        break;
    }
  });
  return Object.entries(out).map(([period, count]) => ({ period, count }));
};

export default function AgentReport() {
  const [loading, setLoading] = useState(false);
  const [paymentFilter, setPayment] = useState("all");
  const [dateRange, setDateRange] = useState(null);

  const filteredRows = useMemo(() => {
    let rows = RAW_COMPANY_DATA.map(
      ([type, name, resived_qr, pending_qr, createdAt]) => ({
        type,
        name,
        resived_qr,
        pending_qr,
        createdAt: new Date(createdAt), // parse to Date object
      })
    );

    if (dateRange?.[0] && dateRange?.[1]) {
      const [start, end] = dateRange;
      rows = rows.filter((r) => {
        const d = r.createdAt;
        return (
          d >= start.startOf("day").toDate() && d <= end.endOf("day").toDate()
        );
      });
    }

    if (paymentFilter !== "all") {
      rows = rows.map((r) => ({
        ...r,
        resived_qr: paymentFilter === "resived" ? r.resived_qr : 0,
        pending_qr: paymentFilter === "pending" ? r.pending_qr : 0,
      }));
    }

    return rows;
  }, [dateRange, paymentFilter]);

  const { resived, pending, total_Qr } = useMemo(
    () => calcStats(filteredRows),
    [filteredRows]
  );

  const pieData = useMemo(
    () => [
      { name: "Resived", value: resived },
      { name: "Pending", value: pending },
    ],
    [resived, pending]
  );

  const barData = useMemo(
    () => groupByPeriod(filteredRows, "Monthly"),
    [filteredRows]
  );

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(timer);
  }, [filteredRows]);

  return (
    <div className="min-h-screen bg-gray-100 p-2">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">Report</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        {/* <Select
          placeholder="Partner Type"
          allowClear
          value={partnerType}
          onChange={(v) => {
            setPartnerType(v);
            setCompany(undefined);
          }}
          options={[
            { label: "Company", value: "com" },
            { label: "Delivery", value: "del" },
            { label: "Ambulance", value: "amb" },
            { label: "WorkShop", value: "workshop" },
          ]}
        />

        <Select
          placeholder="Company"
          allowClear
          disabled={!partnerType}
          value={company}
          onChange={setCompany}
          options={companyOptions}
        /> */}

        <Select
          placeholder="Payment Status"
          value={paymentFilter}
          onChange={setPayment}
          options={[
            { label: "All", value: "all" },
            { label: "Resived", value: "resived" },
            { label: "Pending", value: "pending" },
          ]}
        />

        <RangePicker
          allowEmpty={[true, true]}
          onChange={setDateRange}
          className="w-full"
        />
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spin size="large" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <StatCard
              title="No_of_qr Ordered"
              value={total_Qr}
              color="blue"
            />
            <StatCard title="No_of_qr Resived" value={resived} color="green" />
            <StatCard title="Pending Qr" value={pending} color="purple" />
          </div>

          <Row gutter={[16, 16]}>
            <Col xs={24} lg={12}>
              <Card
                title="Resived vs Pending"
                className="shadow-lg"
                headStyle={{
                  background: "#f8fafc",
                  fontSize: "1.25rem",
                  fontWeight: "600",
                }}
              >
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label
                    >
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card
                title="No_of_qr Order Per Month"
                className="shadow-lg"
                headStyle={{
                  background: "#f8fafc",
                  fontSize: "1.25rem",
                  fontWeight: "600",
                }}
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="period" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" name="Ordered" barSize={40}>
                      {barData.map((_, i) => (
                        <Cell key={i} fill="#5a43d6" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </div>
  );
}

/* ------------------------ tiny stat‑card helper -------------------- */
function StatCard({ title, value, color }) {
  const COLOR_MAP = {
    blue: ["#dbeafe", "#2563eb"],
    green: ["#d1fae5", "#059669"],
    purple: ["#ede9fe", "#7c3aed"],
  };
  const [bg, text] = COLOR_MAP[color] ?? COLOR_MAP.blue;
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow">
      <div className="flex items-center">
        <div className={`p-4 rounded-full mr-4`} style={{ background: bg }}>
          <svg
            className="w-6 h-6"
            fill="none"
            stroke={text}
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            {/* simple users icon */}
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M17 20h5v-2a2 2 0 00-2-2h-3M12 11a5 5 0 100-10 5 5 0 000 10zM6 22v-2a4 4 0 014-4h0"
            />
          </svg>
        </div>
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
        </div>
      </div>
    </Card>
  );
}
