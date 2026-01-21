import { useEffect, useState } from "react";
import { Popover, Spin, Typography, List, message, Divider } from "antd";
import { CloseOutlined } from "@ant-design/icons";
import { PartnerService } from "../pages/Agent/Services/PartnerService";

const NotificationPopover = ({ visible, setVisible, navigate }) => {
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const load = async () => {
    setLoading(true);
    try {
      const resp = await PartnerService.getOrderQrnot(
        1,
        50,
        "",
        "",
        false,
        true
      );
      setNotifications(resp.data.data.data || []);
      await PartnerService.getOrderQrnot(1, 1, "", "", true, true);
    } catch (err) {
      console.error(err);
      message.error("Cannot load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (visible) load();
  }, [visible]);

  const handleNotificationClick = async (item) => {
    try {
      await PartnerService.updateOrder(item.id, { view: true });
      message.success("Notification marked as viewed.");
      setVisible(false);
      navigate("/partnerordertracking", {
        state: {
          // activeTab: "2",
          openOrderModal: true,
          itemId: item.id,
        },
      });
    } catch (err) {
      console.error("Failed to update notification view status:", err);
      message.error("Failed to update notification status.");
    }
  };

  const content = (
    <div style={{ width: 300, maxHeight: 400 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "8px 12px",
        }}
      >
        <Typography.Title level={5} style={{ margin: 0 }}>
          Notifications
        </Typography.Title>
        <CloseOutlined
          style={{ fontSize: 14, cursor: "pointer" }}
          onClick={() => setVisible(false)}
        />
      </div>
      <Divider style={{ margin: 0 }} />
      {loading ? (
        <div style={{ textAlign: "center", padding: 20 }}>
          <Spin />
        </div>
      ) : notifications.length ? (
        <List
          size="small"
          dataSource={notifications}
          style={{ overflowY: "auto", maxHeight: 320 }}
          renderItem={(item) => (
            <List.Item
              style={{ cursor: "pointer", padding: "8px 12px" }}
              onClick={() => handleNotificationClick(item)}
            >
              <List.Item.Meta
                title={item.partner?.name || "-"}
                description={
                  <>
                    <Typography.Text code>{item.order_code}</Typography.Text>
                    {"  "}Qty: {item.no_of_qr_ordered} ·{" "}
                    {new Date(item.createdAt).toLocaleTimeString()}
                  </>
                }
              />
            </List.Item>
          )}
        />
      ) : (
        <Typography.Text
          type="secondary"
          style={{ padding: 12, display: "block" }}
        >
          You have no new notifications.
        </Typography.Text>
      )}
    </div>
  );

  return (
    <Popover
      content={content}
      trigger="click"
      open={visible}
      onOpenChange={setVisible}
      placement="bottomRight"
      ClassName="notification-popover"
    >
      <span />
    </Popover>
  );
};

export default NotificationPopover;
