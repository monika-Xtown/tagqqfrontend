import { useState, useEffect, useCallback } from "react";
import {
  Table,
  Tag,
  Steps,
  Modal,
  Spin,
  message,
  Descriptions,
  Tooltip,
  Button,
  Row,
  Col,
  Card,
  Pagination,
  Grid,
} from "antd";
import {
  EyeOutlined,
  TableOutlined,
  AppstoreOutlined,
} from "@ant-design/icons";
import { orderTrackingService } from "../../services/ordertracking";

const { useBreakpoint } = Grid;

// ---------- constants ----------
const STEP_LABELS = ["Processing", "Packing", "Fulfilment"];
const STEP_COLOURS = ["orange", "blue", "green"];
const PAGE_SIZE = 10;

const STATUS_META = {
  processing: { color: "orange", text: "Processing" },
  packing:    { color: "blue",   text: "Packing" },
  fulfilment: { color: "green",  text: "Delivered" },
};

// ---------- helpers ----------
const extractArray = (apiData) =>
  Array.isArray(apiData)
    ? apiData
    : Array.isArray(apiData?.orders)
    ? apiData.orders
    : Array.isArray(apiData?.data)
    ? apiData.data
    : [];

const extractMeta = (apiData) => apiData?.meta || apiData?.data?.meta || {};

// ---------- component ----------
const Ordertracking = () => {
  const screens = useBreakpoint();
  const isMobile = !screens.md; // md-breakpoint ~768 px

  const [orders,   setOrders]   = useState([]);
  const [page,     setPage]     = useState(1);
  const [total,    setTotal]    = useState(0);
  const [loading,  setLoading]  = useState(false);
  const [selected, setSelected] = useState(null);
  const [viewMode, setViewMode] = useState("card"); // 'table' | 'card'

  // --- fetch list ---
  const fetchOrders = useCallback(async (pageNo = 1, limit = PAGE_SIZE) => {
    setLoading(true);
    try {
      const { data }  = await orderTrackingService.getOrderTrackings({
        page: pageNo,
        limit,
      });
      const payload    = data?.data ?? data;
      const raw        = extractArray(payload);
      const mapped     = raw.map((item) => ({
        id:          item.id,
        order_id:    item.payment_id,
        status:      item.status?.toLowerCase(),
        created_at:  item.createdAt,
        updated_at:  item.updatedAt,
        count_of_qr: item.count_of_qr,
        delivery:    item.delivery,
        user:        item.user,
      }));
      const meta      = extractMeta(payload);

      setOrders(mapped);
      setTotal(meta.total ?? mapped.length);
      setPage(pageNo);
    } catch (err) {
      message.error(err.response?.data?.message || "Unable to fetch orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // --- status chip ---
  const statusTag = (status) => {
    const meta = STATUS_META[status] || { color: "default", text: status };
    return <Tag color={meta.color}>{meta.text}</Tag>;
  };

  // --- modal ---
  const showModal = async ({ id }) => {
    try {
      setLoading(true);
      const { data } = await orderTrackingService.getOrderTrackingById(id);
      const payload  = data?.data ?? data;
      const rec      = Array.isArray(payload) ? payload[0] : payload;

      setSelected({
        ...rec,
        order_id:   rec.payment_id,
        created_at: rec.createdAt,
      });
    } catch (err) {
      message.error(err.response?.data?.message || "Unable to load tracking details");
    } finally {
      setLoading(false);
    }
  };

  // --- stepper ---
  const TrackingSteps = ({ status }) => {
    const currentIndex = STEP_LABELS.findIndex(
      (s) => s.toLowerCase() === status
    );

    const renderIcon = (idx, isFinished) => {
      const base = {
        display:        "flex",
        alignItems:     "center",
        justifyContent: "center",
        width:          22,
        height:         22,
        borderRadius:   "50%",
        backgroundColor: STEP_COLOURS[idx],
        color:          "#fff",
        fontSize:       12,
      };
      return isFinished ? (
        <span style={base}>✓</span>
      ) : (
        <span style={base}>{idx + 1}</span>
      );
    };

    return (
      <Steps size="small" current={currentIndex === -1 ? 0 : currentIndex}>
        {STEP_LABELS.map((label, idx) => (
          <Steps.Step
            key={label}
            title={label}
            icon={renderIcon(idx, idx <= currentIndex)}
          />
        ))}
      </Steps>
    );
  };

  // --- table columns ---
  const columns = [
    { title: "S.No",  render: (_, __, i) => (page - 1) * PAGE_SIZE + i + 1, width: 70 },
    { title: "Name",  render: (_, r) => r.user?.username ?? "—" },
    { title: "Email", render: (_, r) => r.user?.email ?? "—" },
    {
      title: "Address",
      width: 400,
      render: (_, r) => {
        const d = r.delivery || {};
        return [d.address1, d.address2, d.district, d.state, d.pincode, d.country]
          .filter(Boolean)
          .join(", ");
      },
    },
    { title: "QR Qty",  render: (_, r) => r.count_of_qr ?? "—" },
    { title: "Status", dataIndex: "status", render: statusTag },
    {
      title: "Created",
      dataIndex: "created_at",
      render: (d) => (d ? new Date(d).toLocaleDateString() : "—"),
    },
    {
      title: "Track",
      render: (_, record) => (
        <Tooltip title="View tracking">
          <EyeOutlined
            style={{ cursor: "pointer", color: "#1890ff" }}
            onClick={() => showModal(record)}
          />
        </Tooltip>
      ),
    },
  ];

  // --- card item ---
  const CardItem = ({ rec }) => (
    <div className="flex gap-30 ">
    <Card
      title={rec.user?.username ?? "—"}
      size="large"
      className="!w-[500px] !h-[300px] "
      extra={
        <Tooltip title="View tracking">
          <EyeOutlined
            onClick={() => showModal(rec)}
            style={{ cursor: "pointer", color: "#1890ff" }}
          />
        </Tooltip>
      }
    >
      <p className="text-sm mb-1"><strong>Name:</strong>   {rec.user?.username}</p>
      <p className="text-sm mb-1"><strong>Email:</strong>  {rec.user?.email ?? "—"}</p>
      <p className="text-sm mb-1"><strong>Address:</strong>{" "}
        {[rec.delivery?.address1, rec.delivery?.address2, rec.delivery?.district,
          rec.delivery?.state, rec.delivery?.pincode,  rec.delivery?.country]
          .filter(Boolean).join(", ")}
      </p>
      <p className="text-sm mb-1"><strong>QR Qty:</strong> {rec.count_of_qr}</p>
      <p className="text-sm mb-1"><strong>Status:</strong> {statusTag(rec.status)}</p>
      <TrackingSteps status={rec.status} />
    </Card>
    </div>
  );

  // ---------- render ----------
  return (
    <div className="min-h-screen p-4">
      {/* header with single toggle button */}
      <div className="mb-4 p-3 flex items-center justify-between">
        <h1 className="font-semibold text-2xl">Order Tracking</h1>

        <Button
          icon={viewMode === "table" ? <AppstoreOutlined /> : <TableOutlined />}
          onClick={() =>
            !isMobile &&
            setViewMode((prev) => (prev === "table" ? "card" : "table"))
          }
          disabled={isMobile}
          className="!text-[#9daeae] !transition-colors"
        />
      </div>

      {viewMode === "table" ? (
        <Table
          rowKey="id"
          columns={columns}
          dataSource={orders}
          loading={loading}
          pagination={{
            current: page,
            total,
            pageSize: PAGE_SIZE,
            showTotal: (t) => `Total ${t} orders`,
          }}
          onChange={(pager) => fetchOrders(pager.current, PAGE_SIZE)}
        />
      ) : (
        <>
          <Spin spinning={loading}>
            <Row gutter={[16, 16]}>
              {orders.map((rec) => (
                <Col key={rec.id} xs={24} sm={12} md={8} lg={6}>
                  <CardItem rec={rec} />
                </Col>
              ))}
            </Row>
          </Spin>

          <div className="flex justify-end mt-6">
            <Pagination
              current={page}
              total={total}
              pageSize={PAGE_SIZE}
              showTotal={(t) => `Total ${t} orders`}
              onChange={(p) => fetchOrders(p, PAGE_SIZE)}
            />
          </div>
        </>
      )}

      {/* details modal */}
      <Modal
        title="Order Details"
        open={!!selected}
        onCancel={() => setSelected(null)}
        footer={null}
        width={700}
        destroyOnHidden
      >
        {selected ? (
          <>
            <Descriptions bordered column={1} size="middle" labelStyle={{ fontWeight: 600 }}>
              <Descriptions.Item label="Name">      {selected.user?.username}</Descriptions.Item>
              <Descriptions.Item label="Phone No">  {selected.user?.phone}</Descriptions.Item>
              <Descriptions.Item label="Email">     {selected.user?.email}</Descriptions.Item>
              <Descriptions.Item label="QR Count">  {selected.count_of_qr}</Descriptions.Item>
              <Descriptions.Item label="Status">    {statusTag(selected.status)}</Descriptions.Item>
              <Descriptions.Item label="Created">   {new Date(selected.created_at).toLocaleString()}</Descriptions.Item>
              <Descriptions.Item label="Updated">   {new Date(selected.updated_at).toLocaleString()}</Descriptions.Item>
            </Descriptions>

            <div className="mt-6">
              <TrackingSteps status={selected.status} />
            </div>
          </>
        ) : (
          <Spin />
        )}
      </Modal>
    </div>
  );
};

export default Ordertracking;
