import React from "react";
import QRCode from "react-qr-code";

const StyledQRCode = ({ value, size = 240 }) => {
  const outer = size + 40;
  const radius = outer / 2;
  const circlePath = `
    M ${radius},${radius}
    m 0,-${radius}
    a ${radius},${radius} 0 1,1 0,${outer}
    a ${radius},${radius} 0 1,1 0,-${outer}
  `.trim();

  return (
    <div
      style={{
        position: "relative",
        width: outer,
        height: outer,
        background: "#f5f5dc", 
        borderRadius: 16,
        padding: 0,
        boxSizing: "content-box",
      }}
    >
      {/* Circular arc text */}
      <svg
        width={outer}
        height={outer}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <defs>
          <path id="arcPath" d={circlePath} />
        </defs>
        <text
          fill="#4c8cdf"
          fontSize="14"
          fontWeight="bold"
          textAnchor="middle"
        >
          <textPath xlinkHref="#arcPath" startOffset="0%">
            EMERGENCY SCAN ID • THE POWER OF EVERY AGENCY •
          </textPath>
        </text>
      </svg>

      {/* The QR code */}
      <div
        style={{
          width: size,
          height: size,
          position: "absolute",
          top: 20,
          left: 20,
        }}
      >
        <QRCode
          value={value}
          size={size}
          level="H"
          bgColor="#ffffff"
          fgColor="#4c8cdf"
          style={{ borderRadius: 8 }}
        />
      </div>

      {/* Bottom text */}
      <div
        style={{
          position: "absolute",
          bottom: 8,
          width: "100%",
          textAlign: "center",
          fontSize: 10,
          color: "#4c8cdf",
          fontWeight: 500,
        }}
      >
        Powered by <strong>Xtown</strong>
      </div>
    </div>
  );
};

export default StyledQRCode;