import { Typography, Card } from "antd";

const { Title, Text } = Typography;

const addCardPulseKeyframes = () => {
  const style = document.createElement("style");
  style.innerHTML = `
    @keyframes card-red-pulse {
      0% {
        box-shadow: 0 0 0 0 rgba(255, 0, 0, 0.4);
      }
      70% {
        box-shadow: 0 0 0 6px rgba(255, 0, 0, 0);
      }
      100% {
        box-shadow: 0 0 0 0 rgba(255, 0, 0, 0);
      }
    }
  `;
  document.head.appendChild(style);
};

addCardPulseKeyframes();

const PreferredTimeSelector = () => {
  return (
    <div
      style={{
        marginBottom: "0.5rem",
        padding: "0.75rem",
        borderRadius: "8px",
        width: "fit-content",
      }}
    >
      <Title
        level={5}
        style={{ marginBottom: "0.5rem", fontSize: "14px", color: "#b91c1c" }}
      >
        Preferred Time to Change
      </Title>

      <Card
        bordered={false}
        style={{
          borderRadius: "8px",
          backgroundColor: "#fff5f5",
          animation: "card-red-pulse 1.5s infinite",
          transition: "all 0.3s ease-in-out",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
          minWidth: "180px",
        }}
      >
        <Text strong style={{ fontSize: "13px", color: "#b30000" }}>
          Afternoon
        </Text>
        <br />
        <Text type="secondary" style={{ fontSize: "12px", color: "#800000" }}>
          12:00 PM - 2:00 PM
        </Text>
      </Card>
    </div>
  );
};

export default PreferredTimeSelector;
