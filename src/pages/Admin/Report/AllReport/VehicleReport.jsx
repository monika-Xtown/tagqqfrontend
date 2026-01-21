import { useState, useEffect, useCallback } from "react";
import { Card, Input, DatePicker, Spin, message } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import dayjs from "dayjs";
import { VehicleService } from "../../services/VehicleService";

const { RangePicker } = DatePicker;

const BAR_COLORS = ["#6366F1", "#3B82F6", "#10B981", "#F59E0B", "#EF4444"];
const TYPE_COLORS = [
  "#10B981",
  "#F59E0B",
  "#3B82F6",
  "#8B5CF6",
  "#EF4444",
  "#06B6D4",
];

const VEHICLE_TYPES = [
  { type: "2W", key: "total_count_2WN" },
  { type: "3W", key: "total_count_3WN" },
  { type: "4W", key: "total_count_4WN" },
  { type: "6W", key: "total_count_6WN" },
  { type: "8W", key: "total_count_8WN" },
  { type: "Others", key: "total_count_others" },
];

const Shell = ({ children, className = "" }) => (
  <Card
    className={`bg-white shadow rounded-2xl ${className}`}
    style={{ padding: "1rem" }}
  >
    {children}
  </Card>
);


export default function VehicleReport() {
  const [searchText, setSearchText] = useState("");
  const [dateRange, setDateRange] = useState([
    dayjs().startOf("month"),
    dayjs().endOf("month"),
  ]);
  const [loading, setLoading] = useState(false);
  const [districts, setDistricts] = useState([]);
  const [types, setTypes] = useState([]);
  const [totalRc, setTotalRc] = useState(0);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = {
      startDate: dateRange[0].format("YYYY-MM-DD"),
      endDate: dateRange[1].format("YYYY-MM-DD"),
    };
    try {
      const { data } = await VehicleService.getDashboardStats(params);
      // console.log("resdate", data);

      if (!data?.success) throw new Error("API error");

      setDistricts(
        (data.districtRc || []).map((d) => ({
          district: d.district || "UNKNOWN",
          count: d.totalRc ?? 0,
        }))
      );

      const vc = data.vehiclesCount || {};
      setTypes(
        VEHICLE_TYPES.map(({ type, key }) => ({
          type,
          count: vc[key] ?? 0,
        }))
      );
      setTotalRc(vc.totalRc ?? 0);
    } catch (err) {
      console.error(err);
      message.error("Failed to fetch dashboard stats");
    } finally {
      setLoading(false);
    }
  }, [dateRange]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredDistricts = searchText
    ? districts.filter((d) =>
      d.district.toLowerCase().includes(searchText.toLowerCase())
    )
    : districts;

 const districtCardsData =
  filteredDistricts.length > 0
    ? filteredDistricts
    : VEHICLE_TYPES.map(({ type }) => ({
        district: type,
        count: types.find(t => t.type === type)?.count ?? 0,
      }));


  return (
    <div className="p-2 !sm:p-5 bg-gray-100 min-h-screen">
      {/* Filters */}
      <div className="flex flex-col  md:flex-row gap-4 justify-between mb-6">
        <div>
          <Input
            prefix={<SearchOutlined />}
            placeholder="Search District"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="rounded-lg md:max-w-xs"
            style={{
              width: "300px",
              border: "1px solid #e5e7eb",
              borderRadius: "10px",
           
            }}
          />
        </div>
        <div>
          <RangePicker
            format="YYYY-MM-DD"
            value={dateRange}
            onChange={setDateRange}
            allowClear={false}
            className="rounded-lg"
          />
        </div>
      </div>

      {/* Main content wrapper with consistent vertical spacing */}
      <div className="space-y-6">
        <div className="flex flex-col gap-6">
          <Card className="text-center w-60 shadow-md hover:shadow-lg transition-transform duration-300 transform hover:-translate-y-1 rounded-xl">
            <p className="text-base font-semibold text-gray-500 mb-1">
              Total Registered Vehicles
            </p>
            <p className="text-3xl font-bold text-blue-600">{totalRc}</p>
          </Card>
          <Shell>
            <h3 className="text-lg font-semibold mb-4">Vehicle Count by District</h3>
            <div className="h-[380px]">
              {loading ? (
                <div className="flex justify-center items-center h-full">
                  <Spin size="large" />
                </div>
              ) : filteredDistricts.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={filteredDistricts}
                    barCategoryGap={20}
                    margin={{ top: 10, right: 20, bottom: 50, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="district"
                      interval={0}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      tick={{ fontSize: 10 }}
                    />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" barSize={18}>
                      {filteredDistricts.map((_, i) => (
                        <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                      ))}
                    </Bar>

                  </BarChart>
                </ResponsiveContainer>
              ) : (
                // Fallback using vehicle types if districtRc is empty
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={VEHICLE_TYPES.map(({ type, key }) => ({
                      district: type,
                      count: types.find(t => t.type === type)?.count ?? 0,
                    }))}
                    barCategoryGap={20}
                    margin={{ top: 10, right: 20, bottom: 50, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="district"
                      interval={0}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      tick={{ fontSize: 10 }}
                    />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" barSize={18}>
                      {VEHICLE_TYPES.map((_, i) => (
                        <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Shell>


        </div>

        {/* Section 3: Pie + District Cards */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Pie Chart & Legend */}
          <Shell className="lg:w-1/3">
            <h3 className="text-lg font-semibold mb-3">
              Vehicle Type Distribution
            </h3>
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={types}
                    nameKey="type"
                    dataKey="count"
                    outerRadius="80%"
                    labelLine={false}
                    label={({ count }) => count}
                  >
                    {types.map((_, i) => (
                      <Cell
                        key={i}
                        fill={TYPE_COLORS[i % TYPE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v, n) => [`${v} Vehicles`, n]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
              {types.map((t, i) => (
                <div key={t.type} className="flex items-center gap-2 text-sm">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ background: TYPE_COLORS[i % TYPE_COLORS.length] }}
                  />
                  {t.type}: <b>{t.count}</b>
                </div>
              ))}
            </div>
          </Shell>

          {/* District Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {districtCardsData.map((d) => (
              <div
                key={d.district}
                className="bg-gray-50 rounded-xl p-4 text-center shadow"
              >
                <p className="text-sm text-gray-500">{d.district}</p>
                <p className="text-xl font-semibold text-blue-700">{d.count}</p>
              </div>
            ))}
          </div>


        </div>
      </div>

      {/* Optional Spinner fallback */}
      {loading && (
        <div className="flex justify-center items-center min-h-[300px]">
          <Spin size="large" />
        </div>
      )}
    </div>
  );
}


