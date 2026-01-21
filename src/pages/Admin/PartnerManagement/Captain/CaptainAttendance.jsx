import { useEffect, useState, useRef, useMemo, useCallback } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Select,
  Input,
  message,
  Typography,
  Tag,
  DatePicker,
  Avatar,
  Grid,
  Spin,
} from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  LoginOutlined,
  LogoutOutlined,
  DownloadOutlined,
  MoreOutlined,
  MinusOutlined,
} from "@ant-design/icons";
import { CaptainAttendanceService } from "../../services/Captainattendance";
import { CaptainServices } from "../../services/captainservice";
import dayjs from "dayjs";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const { Text } = Typography;
const { RangePicker } = DatePicker;
const { useBreakpoint } = Grid;

function CaptainAttendance() {
  const [attendanceList, setAttendanceList] = useState([]);
  const [captainHistory, setCaptainHistory] = useState({});
  const [captains, setCaptains] = useState([]);
  const [selectedCaptain, setSelectedCaptain] = useState(null);
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState({});
  const [form] = Form.useForm();
  const [messageApi, contextHolder] = message.useMessage();
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [totalRecords, setTotalRecords] = useState(0);
  const [dateRange, setDateRange] = useState([]);
  const [preview, setPreview] = useState({
    visible: false,
    src: "",
    title: "",
  });
  const [historyPagination, setHistoryPagination] = useState({});
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);

  const tableRef = useRef(null);
  const screens = useBreakpoint();
  const searchTimeoutRef = useRef(null);
  const captainsMapRef = useRef(new Map()); 
  // ✅ Memoized helper functions
  const getImageSrc = useCallback((img) => {
    if (!img) return null;
    if (img.startsWith("data:")) return img;
    return `data:image/jpeg;base64,${img}`;
  }, []);

  // ✅ Optimized getCaptainNo with caching
  const getCaptainNo = useCallback((captainId) => {
    if (!captainId) return "N/A";

    if (captainId.startsWith("CAPTA")) {
      return captainId;
    }

    if (captainId.length === 6 && /^[0-9a-fA-F]+$/.test(captainId)) {
      return captainId.toUpperCase();
    }

    // ✅ Use cached map for faster lookups
    const captain = captainsMapRef.current.get(captainId);
    if (captain && captain.emp_id) {
      return captain.emp_id;
    }

    return captainId?.slice(0, 6) || "N/A";
  }, []);

  const handleSelfiePreview = useCallback(
    (img, record) => {
      setPreview({
        visible: true,
        src: getImageSrc(img),
        title: `Selfie - ${
          record?.captain?.name || getCaptainNo(record?.captain_id)
        }`,
      });
    },
    [getImageSrc, getCaptainNo]
  );

  // ✅ Debounced search with 300ms delay (faster response)
  const handleSearchChange = useCallback((e) => {
    const value = e.target.value;
    setSearchInput(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    searchTimeoutRef.current = setTimeout(() => {
      setSearch(value);
      setCurrentPage(1);
    }, 300);
  }, []);

  // Fetch all captains with caching
  const fetchCaptains = useCallback(async () => {
    try {
      const response = await CaptainServices.getCaptains({ limit: 1000 });
      const resp = response?.data || {};
      const users =
        resp?.data?.data?.users ??
        resp?.data?.data ??
        resp?.data ??
        resp?.users ??
        [];
      const userArray = Array.isArray(users) ? users : [];

      setCaptains(userArray);

      // ✅ Build cache map for fast lookups
      const map = new Map();
      userArray.forEach((captain) => {
        map.set(captain.id, captain);
      });
      captainsMapRef.current = map;
    } catch (err) {
      console.error("Error fetching captains:", err);
      message.error("Failed to fetch captains");
    }
  }, []);

  // ✅ Optimized fetch with reduced limit
  const fetchAttendance = useCallback(
    async (captainName = "", startDate = null, endDate = null) => {
      setLoading(true);
      try {
        // ✅ Reduced from 1000 to 500 for faster initial load
        const response = await CaptainAttendanceService.getAllattendance({
          page: 1,
          limit: 500,
          captainName,
          startDate,
          endDate,
        });

        const resp = response?.data || {};
        const dataArr =
          resp.data ??
          (Array.isArray(resp) ? resp : null) ??
          resp?.data?.data ??
          resp?.data ??
          [];
        let items = Array.isArray(dataArr) ? dataArr : [];

        // ✅ Optimized deduplication with single pass
        const map = new Map();
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const existing = map.get(item.captain_id);
          if (
            !existing ||
            new Date(item.created_at) > new Date(existing.created_at)
          ) {
            map.set(item.captain_id, item);
          }
        }
        const uniqueItems = Array.from(map.values());

        setTotalRecords(uniqueItems.length);
        setAttendanceList(uniqueItems);
        setCaptainHistory({});
      } catch (err) {
        console.error("Error fetching attendance:", err);
        message.error("Failed to fetch attendance");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ✅ Optimized history fetch
  const fetchCaptainHistory = useCallback(
    async (captainId, captainName = "", page = 1, limit = 10) => {
      setHistoryLoading((prev) => ({ ...prev, [captainId]: true }));

      try {
        const startDate =
          dateRange && dateRange[0]
            ? dayjs(dateRange[0]).startOf("day").format("YYYY-MM-DD")
            : null;
        const endDate =
          dateRange && dateRange[1]
            ? dayjs(dateRange[1]).endOf("day").format("YYYY-MM-DD")
            : null;

        const response = await CaptainAttendanceService.getAllattendance({
          page: page,
          limit: 100,
          captainName: captainName || undefined,
          startDate,
          endDate,
        });

        const resp = response?.data || {};
        const dataArr = resp.data ?? resp?.data?.data ?? resp?.data ?? [];
        let allItems = Array.isArray(dataArr) ? dataArr : [];

        // ✅ Optimized filter and sort
        const captainItems = allItems
          .filter((item) => item.captain_id === captainId)
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        setCaptainHistory((prev) => ({
          ...prev,
          [captainId]: captainItems,
        }));

        setHistoryPagination((prev) => ({
          ...prev,
          [captainId]: {
            current: page,
            pageSize: limit,
            total: captainItems.length,
            showSizeChanger: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total}`,
          },
        }));
      } catch (err) {
        console.error(`Error fetching history for captain ${captainId}:`, err);
        message.error("Failed to fetch attendance history");
      } finally {
        setHistoryLoading((prev) => ({ ...prev, [captainId]: false }));
      }
    },
    [dateRange]
  );

  const handleHistoryPaginationChange = useCallback(
    (captainId, captainName, page, pageSize) => {
      fetchCaptainHistory(captainId, captainName, page, pageSize);
    },
    [fetchCaptainHistory]
  );

  useEffect(() => {
    fetchCaptains();
  }, [fetchCaptains]);

  useEffect(() => {
    const startDate =
      dateRange && dateRange[0]
        ? dayjs(dateRange[0]).startOf("day").format("YYYY-MM-DD")
        : null;
    const endDate =
      dateRange && dateRange[1]
        ? dayjs(dateRange[1]).endOf("day").format("YYYY-MM-DD")
        : null;

    fetchAttendance(search, startDate, endDate);
  }, [search, dateRange, fetchAttendance]);

  // ✅ Optimized filtering with early exit
  const filteredData = useMemo(() => {
    if (!attendanceList.length) return [];

    return attendanceList.filter((item) => {
      if (selectedCaptain && item.captain_id !== selectedCaptain) return false;
      if (!search) return true;

      const captainName = item?.captain?.name?.toLowerCase() || "";
      return captainName.includes(search.toLowerCase().trim());
    });
  }, [attendanceList, selectedCaptain, search]);

  // ✅ Paginated data to reduce DOM nodes
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return filteredData.slice(start, end);
  }, [filteredData, currentPage, pageSize]);

  const exportCaptainHistoryPDF = useCallback(
    (captainId, captainName) => {
      const history = captainHistory[captainId] || [];

      if (!history.length) {
        message.warning(`No attendance history found for ${captainName}`);
        return;
      }

      const doc = new jsPDF();

      doc.setFontSize(18);
      doc.text(`Attendance History - ${captainName}`, 14, 15);
      doc.setFontSize(12);
      doc.text(`Captain ID: ${getCaptainNo(captainId)}`, 14, 25);
      doc.text(
        `Date Range: ${
          dateRange && dateRange[0] ? dateRange[0].format("YYYY-MM-DD") : "All"
        } to ${
          dateRange && dateRange[1] ? dateRange[1].format("YYYY-MM-DD") : "All"
        }`,
        14,
        32
      );
      doc.text(`Generated: ${dayjs().format("YYYY-MM-DD HH:mm")}`, 14, 39);
      doc.text(`Total Records: ${history.length}`, 14, 46);

      const tableData = history.map((item, index) => [
        index + 1,
        item.type === "checkin" ? "Check-In" : "Check-Out",
        item.created_at ? new Date(item.created_at).toLocaleString() : "-",
        item.location
          ? `${item.location.latitude}, ${item.location.longitude}`
          : "-",
        item.is_active ? "Active" : "Inactive",
      ]);

      autoTable(doc, {
        startY: 55,
        head: [["S.No", "Type", "Date & Time", "Location", "Status"]],
        body: tableData,
        theme: "grid",
        headStyles: { fillColor: [90, 67, 214] },
        bodyStyles: { fontSize: 10 },
        styles: { halign: "center" },
      });

      doc.save(
        `Attendance_History_${captainName}_${dayjs().format("YYYY-MM-DD")}.pdf`
      );
      message.success(`PDF downloaded for ${captainName}`);
    },
    [captainHistory, getCaptainNo, dateRange]
  );

  // ✅ Simplified columns without complex renders
  const columns = useMemo(
    () => [
      {
        title: "S.No",
        key: "serial",
        render: (_, __, index) => (currentPage - 1) * pageSize + index + 1,
        width: 70,
        align: "center",
      },
      {
        title: "Captain ID",
        key: "captain_no",
        render: (_, record) => getCaptainNo(record?.captain_id),
        width: 120,
      },
      {
        title: "Selfie",
        dataIndex: ["captain", "selfi_image"],
        key: "selfie",
        width: 70,
        align: "center",
        render: (img, record) =>
          img ? (
            <Avatar
              size="default"
              src={getImageSrc(img)}
              style={{ cursor: "pointer" }}
              onClick={() => handleSelfiePreview(img, record)}
            />
          ) : (
            <Text type="secondary" style={{ fontSize: "12px" }}>
              No Image
            </Text>
          ),
      },
      {
        title: "Captain Name",
        dataIndex: ["captain", "name"],
        key: "captain_name",
        width: 130,
        render: (text) => {
          if (!text) return <Text type="secondary">-</Text>;
          return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
        },
      },
      {
        title: "Email",
        dataIndex: ["captain", "email"],
        key: "email",
        width: 200,
        render: (email) => email || <Text type="secondary">-</Text>,
        ellipsis: true,
      },
      {
        title: "Last Activity",
        dataIndex: "type",
        key: "type",
        width: 120,
        align: "center",
        render: (type) => (
          <Tag
            color={type === "checkin" ? "green" : "red"}
            icon={type === "checkin" ? <LoginOutlined /> : <LogoutOutlined />}
          >
            {type === "checkin" ? "Check-In" : "Check-Out"}
          </Tag>
        ),
      },
      {
        title: "Last Date & Time",
        dataIndex: "created_at",
        key: "created_at",
        width: 180,
        render: (value) =>
          value ? (
            <Text>
              {new Date(value).toLocaleString("en-IN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })}
            </Text>
          ) : (
            <Text type="secondary">-</Text>
          ),
      },
    ],
    [currentPage, pageSize, getCaptainNo, getImageSrc, handleSelfiePreview]
  );

  const historyColumns = useMemo(
    () => [
      {
        title: "S.No",
        key: "serial",
        render: (_, __, index) => index + 1,
        width: "30px",
      },
      {
        title: "Type",
        dataIndex: "type",
        key: "type",
        render: (text) => (
          <Tag color={text === "checkin" ? "green" : "red"}>
            {text === "checkin" ? "Check-In" : "Check-Out"}
          </Tag>
        ),
      },
      {
        title: "Date & Time",
        dataIndex: "created_at",
        key: "created_at",
        render: (value) => (value ? new Date(value).toLocaleString() : "-"),
      },
      {
        title: "Location",
        dataIndex: "location",
        key: "location",
        render: (location) =>
          location ? `${location.latitude}, ${location.longitude}` : "-",
      },
      {
        title: "Status",
        dataIndex: "is_active",
        key: "is_active",
        render: (active) => (
          <Tag color={active ? "green" : "red"}>
            {active ? "Active" : "Inactive"}
          </Tag>
        ),
      },
    ],
    []
  );

  const expandedRowRender = useCallback(
    (record) => {
      const captainId = record.captain_id;
      const history = captainHistory[captainId] || [];
      const isLoading = historyLoading[captainId];
      const pagination = historyPagination[captainId] || {};

      return (
        <div style={{ margin: 0, padding: 0 }}>
          <div
            style={{
              marginBottom: 8,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text strong>Attendance History for {record.captain?.name}</Text>
            <Button
              type="link"
              onClick={() =>
                exportCaptainHistoryPDF(captainId, record.captain?.name)
              }
              icon={<DownloadOutlined />}
            >
              Export PDF
            </Button>
          </div>
          <Table
            columns={historyColumns}
            dataSource={history}
            rowKey="id"
            pagination={{
              ...pagination,
              onChange: (page, pageSize) =>
                handleHistoryPaginationChange(
                  captainId,
                  record.captain?.name,
                  page,
                  pageSize
                ),
              onShowSizeChange: (current, size) =>
                handleHistoryPaginationChange(
                  captainId,
                  record.captain?.name,
                  current,
                  size
                ),
            }}
            loading={isLoading}
            size="middle"
            scroll={{ x: 800 }}
          />
        </div>
      );
    },
    [
      captainHistory,
      historyLoading,
      historyPagination,
      historyColumns,
      exportCaptainHistoryPDF,
      handleHistoryPaginationChange,
    ]
  );

  const exportToPDF = useCallback(async () => {
    try {
      if (!filteredData.length) {
        message.warning("No data available to export!");
        return;
      }

      const doc = new jsPDF();

      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0);
      doc.text("Captain Attendance Report", 14, 15);

      doc.setFontSize(10);
      doc.text(`Date: ${dayjs().format("D/M/YYYY")}`, 14, 22);
      doc.text(`Total Records: ${filteredData.length}`, 14, 28);

      const headers = [
        "S.No",
        "Cap ID",
        "Image",
        "Name",
        "Email",
        "Activity",
        "Date & Time",
      ];
      const colWidths = [15, 25, 20, 25, 45, 25, 35];
      const rowHeight = 15;
      const startY = 35;
      let currentY = startY + rowHeight;

      doc.setFont(undefined, "bold");
      doc.setTextColor(0, 0, 0);

      let xPos = 14;
      headers.forEach((header, index) => {
        doc.setDrawColor(200, 200, 200);
        doc.setFillColor(230, 230, 230);

        doc.rect(xPos, startY, colWidths[index], rowHeight, "FD");
        doc.text(header, xPos + 2, startY + rowHeight / 2 + 1, {
          align: "left",
          baseline: "middle",
        });
        xPos += colWidths[index];
      });

      doc.setFont(undefined, "normal");
      doc.setFontSize(9);
      doc.setTextColor(0, 0, 0);

      filteredData.forEach((item, index) => {
        if (currentY > 270) {
          doc.addPage();
          currentY = 20;

          let xPos = 14;
          headers.forEach((header, idx) => {
            doc.setDrawColor(200, 200, 200);
            doc.setFillColor(230, 230, 230);
            doc.rect(xPos, currentY, colWidths[idx], rowHeight, "FD");
            doc.text(header, xPos + 2, currentY + rowHeight / 2 + 1, {
              align: "left",
              baseline: "middle",
            });
            xPos += colWidths[idx];
          });

          currentY += rowHeight;
          doc.setFont(undefined, "normal");
          doc.setFontSize(9);
        }

        const rowData = [
          (index + 1).toString(),
          getCaptainNo(item.captain_id),
          "",
          item?.captain?.name
            ? item.captain.name.charAt(0).toUpperCase() +
              item.captain.name.slice(1).toLowerCase()
            : "N/A",
          item?.captain?.email || "N/A",
          item?.type === "checkin" ? "Check-In" : "Check-Out",
          item?.created_at
            ? dayjs(item.created_at).format("DD/MM/YYYY HH:mm")
            : "N/A",
        ];

        doc.setDrawColor(200, 200, 200);
        doc.setLineWidth(0.1);
        xPos = 14;
        colWidths.forEach((width) => {
          doc.rect(xPos, currentY, width, rowHeight);
          xPos += width;
        });

        xPos = 14;
        rowData.forEach((cell, colIndex) => {
          if (colIndex === 2) {
            const hasSelfie = item?.captain?.selfi_image;
            if (hasSelfie) {
              try {
                const imgSize = 12;
                const imgX = xPos + (colWidths[colIndex] - imgSize) / 2;
                const imgY = currentY + (rowHeight - imgSize) / 2;

                doc.addImage(
                  getImageSrc(hasSelfie),
                  "JPEG",
                  imgX,
                  imgY,
                  imgSize,
                  imgSize
                );
              } catch (err) {
                doc.setTextColor(150, 150, 150);
                doc.text(
                  "N/A",
                  xPos + colWidths[colIndex] / 2,
                  currentY + rowHeight / 2 + 1,
                  { align: "center", baseline: "middle" }
                );
                doc.setTextColor(0, 0, 0);
              }
            } else {
              doc.setTextColor(150, 150, 150);
              doc.text(
                "N/A",
                xPos + colWidths[colIndex] / 2,
                currentY + rowHeight / 2 + 1,
                { align: "center", baseline: "middle" }
              );
              doc.setTextColor(0, 0, 0);
            }
          } else {
            const textX = xPos + 2;
            let displayText = cell;
            const maxWidth = colWidths[colIndex] - 4;

            if (colIndex === 4 && doc.getTextWidth(cell) > maxWidth) {
              displayText = cell.substring(0, 20) + "...";
            }

            doc.text(displayText, textX, currentY + rowHeight / 2 + 1, {
              align: "left",
              baseline: "middle",
              maxWidth: maxWidth,
            });
          }
          xPos += colWidths[colIndex];
        });

        currentY += rowHeight;
      });

      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
          `Page ${i} of ${pageCount} • Generated on ${dayjs().format(
            "YYYY-MM-DD HH:mm"
          )}`,
          doc.internal.pageSize.width / 2,
          doc.internal.pageSize.height - 10,
          { align: "center" }
        );
      }

      doc.save(`Captain_Attendance_${dayjs().format("YYYY-MM-DD_HH-mm")}.pdf`);
      message.success("PDF report downloaded successfully!");
    } catch (err) {
      console.error("PDF export error:", err);
      message.error("Failed to export PDF. Please try again.");
    }
  }, [filteredData, getCaptainNo, getImageSrc]);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  return (
    <>
      {contextHolder}
      <div className="p-2">
        <h3 className="text-2xl font-semibold mb-4">Captain Attendance</h3>

        <div className="flex justify-between mb-4 gap-4">
          <Input
            placeholder="Search captain name"
            prefix={<SearchOutlined />}
            allowClear
            value={searchInput}
            onChange={handleSearchChange}
            style={{
              border: "1px solid #e5e7eb",
              width: 300,
              borderRadius: 10,
            }}
          />

          <div className="flex gap-4">
            <RangePicker
              style={{ width: 300 }}
              onChange={(dates) => {
                setDateRange(dates || []);
                setCurrentPage(1);
              }}
              format="YYYY-MM-DD"
              allowClear
            />

            <Button
              type="default"
              icon={<DownloadOutlined />}
              onClick={exportToPDF}
              className="!bg-[#5a43d6] hover:!bg-gray-50 hover:!text-[#5a43d6] hover:!border-[#5a43d6] !text-white border"
            >
              Export PDF
            </Button>
          </div>
        </div>

        <div ref={tableRef}>
          <Table
            loading={loading}
            columns={columns}
            dataSource={paginatedData}
            rowKey="id"
            expandable={{
              expandedRowRender,
              expandedRowKeys: expandedRowKeys,
              onExpand: (expanded, record) => {
                if (expanded) {
                  setExpandedRowKeys((prev) => [...prev, record.id]);
                  if (!captainHistory[record.captain_id]) {
                    fetchCaptainHistory(
                      record.captain_id,
                      record.captain?.name,
                      1,
                      10
                    );
                  }
                } else {
                  setExpandedRowKeys((prev) =>
                    prev.filter((key) => key !== record.id)
                  );
                }
              },
              expandIcon: ({ expanded, onExpand, record }) =>
                expanded ? (
                  <MinusOutlined
                    style={{ fontSize: "10px", cursor: "pointer" }}
                    onClick={(e) => onExpand(record, e)}
                  />
                ) : (
                  <PlusOutlined
                    style={{ fontSize: "10px", cursor: "pointer" }}
                    onClick={(e) => onExpand(record, e)}
                  />
                ),
              columnWidth: 30,
            }}
            pagination={{
              pageSize,
              current: currentPage,
              total: filteredData.length,
              onChange: (page, size) => {
                setCurrentPage(page);
                setPageSize(size);
                setExpandedRowKeys([]);
              },
              showTotal: (total, range) =>
                `Showing ${range[0]}–${range[1]} of ${total} records`,
              showSizeChanger: true,
            }}
            scroll={{ x: 1000 }}
            size="middle"
          />
        </div>

        <Modal
          open={preview.visible}
          footer={null}
          onCancel={() => setPreview({ visible: false, src: "", title: "" })}
          title={preview.title}
          width={400}
        >
          <div style={{ textAlign: "center" }}>
            <img
              alt={preview.title}
              style={{
                width: "100%",
                maxHeight: "400px",
                objectFit: "contain",
                borderRadius: "10px",
              }}
              src={preview.src}
            />
          </div>
        </Modal>
      </div>
    </>
  );
}

export default CaptainAttendance;
