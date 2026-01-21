// import { useEffect, useRef } from "react";
// import QRCodeStyling from "qr-code-styling";
// import companyLogo from "../assets/company_logo.png";

// const TagQRDesign = ({ value = "https://www.xtown.in" }) => {
//   const ref = useRef(null);

//   const qrCode = new QRCodeStyling({
//     width: 150,
//     height: 150,
//     data: value,
//     dotsOptions: {
//       type: "rounded",
//       color: "#1E3A8A",
//       gradient: {
//         type: "linear",
//         rotation: 0,
//         colorStops: [
//           { offset: 0, color: "#1E3A8A" },
//           { offset: 1, color: "#3B82F6" },
//         ],
//       },
//     },
//     cornersSquareOptions: {
//       type: "extra-rounded",
//       color: "#7C3AED",
//       gradient: {
//         type: "linear",
//         rotation: 0,
//         colorStops: [
//           { offset: 0, color: "#7C3AED" },
//           { offset: 1, color: "#3B82F6" },
//         ],
//       },
//     },
//     backgroundOptions: { color: "transparent" },
//     imageOptions: {
//       crossOrigin: "anonymous",
//       margin: 8,
//       imageSize: 0.25,
//     },
//     qrOptions: { border: 0 },
//   });

//   useEffect(() => {
//     if (ref.current) {
//       ref.current.innerHTML = "";
//       qrCode.append(ref.current);
//       const canvas = ref.current.querySelector("canvas");
//       if (canvas) {
//         canvas.style.border = "none";
//       }
//     }
//   }, [value]);

//   return (
//     <div
//       className="flex flex-col items-center justify-center w-80 h-100 bg-gradient-to-br from-[#F5F3FF] to-[#E0E7FF] p-4"
//       style={{ border: "none" }}
//     >
//       <div
//         className="relative flex items-center justify-center"
//         style={{ border: "none" }}
//       >
//         {/* Card Container */}
//         <div
//           className="absolute w-[280px] h-[280px] bg-white rounded-2xl shadow-xl transition-all duration-300 hover:shadow-2xl"
//           style={{ border: "none" }}
//         >
//           {/* Top Label */}
//           <div
//             className="absolute top-1.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] text-white px-2 rounded-full text-lg font-semibold tracking-tight shadow-md transition-all duration-300 hover:scale-105 z-9999"
//             style={{ border: "none" }}
//           >
//             TagQQ
//           </div>

//           {/* QR Code */}
//           <div
//             className="absolute w-full h-full flex items-center justify-center -top-5"
//             style={{ border: "none" }}
//           >
//             <div
//               ref={ref}
//               style={{
//                 padding: "1rem",
//                 background: "white",
//                 border: "none",
//                 borderRadius: "0.5rem",
//                 boxShadow: "inset 0 2px 4px rgba(0,0,0,0.06)",
//               }}
//             />
//           </div>

//           {/* Circular SVG Text */}
//           <svg
//             viewBox="0 0 350 350"
//             className="absolute w-full h-full rotate-[125deg]"
//             style={{ border: "none" }}
//           >
//             <defs>
//               <linearGradient
//                 id="textGradient"
//                 x1="0%"
//                 y1="0%"
//                 x2="100%"
//                 y2="0%"
//               >
//                 <stop offset="0%" style={{ stopColor: "#1E3A8A" }} />
//                 <stop offset="100%" style={{ stopColor: "#7C3AED" }} />
//               </linearGradient>
//             </defs>
//             <path
//               id="circlePath"
//               d="M175,175 m-150,0 a 150,150 0 1,1 300,0 a 150,150 0 1,1 -300,0"
//               fill="none"
//             />
//             <text
//               fill="url(#textGradient)"
//               fontSize="28"
//               fontWeight="600"
//               fontFamily="'Inter', sans-serif"
//               letterSpacing="1"
//             >
//               <textPath href="#circlePath">
//                 THE POWER OF EVERY TAG · EMERGENCY SCAN ID
//               </textPath>
//             </text>
//           </svg>

//           {/* Bottom Label */}
//           <div
//             className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center text-sm"
//             style={{ border: "none" }}
//           >
//             <div
//               className="bg-gradient-to-r from-[#1E3A8A] to-[#3B82F6] text-white px-4 py-1 rounded-full text-[10px] font-medium font-['Inter'] shadow-sm transition-all duration-300 hover:scale-105"
//               style={{ border: "none" }}
//             >
//               Powered by
//             </div>
//             <img
//               src={companyLogo}
//               alt="Logo"
//               className="mt-2 mx-auto transition-all duration-300 hover:scale-110"
//               width={36}
//               height={24}
//               style={{ border: "none" }}
//             />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default TagQRDesign;

//-----------------//-------------------//

// import { useEffect, useRef } from "react";
// import QRCodeStyling from "qr-code-styling";
// import tagqqlogo from "../assets/tagqqlogo.png";

// const TagQRDesign = ({ value = "https://www.xtown.in" }) => {
//   const ref = useRef(null);

//   const qrCode = new QRCodeStyling({
//     width: 200,
//     height: 200,
//     data: value,
//     dotsOptions: {
//       type: "rounded",
//       color: "#000000",
//     },
//     cornersSquareOptions: {
//       type: "extra-rounded",
//       color: "#000000",
//     },
//     backgroundOptions: { color: "#ffffff" },
//     imageOptions: {
//       crossOrigin: "anonymous",
//       margin: 8,
//       imageSize: 0.25,
//     },
//     qrOptions: { border: 0 },
//   });

//   useEffect(() => {
//     if (ref.current) {
//       ref.current.innerHTML = "";
//       qrCode.append(ref.current);
//       const canvas = ref.current.querySelector("canvas");
//       if (canvas) {
//         canvas.style.border = "none";
//       }
//     }
//   }, [value]);

//   return (
//     <div className="bg-gray-100 !border-none">
//       <div
//         className="bg-[#0F172A] rounded-2xl p-6 shadow-xl w-[300px] text-center relative text-white !border-none"
//         style={{
//           border: "1px solid #1E3A8A",
//           boxShadow: "0 0 0 4px rgba(30, 58, 138, 0.3)",
//         }}
//       >
//         {/* Logo and Brand Name */}
//         <div className="flex flex-row justify-center items-center mb-2 border-none gap-4">
//           <img
//             src={tagqqlogo}
//             alt="TagQQ Logo"
//             className="w-10 h-10 object-contain mb-1 !border-none"
//           />
//           <h1 className="text-2xl font-bold tracking-wide !border-none">
//             TAGQQ
//           </h1>
//         </div>

//         {/* QR Code */}
//         <div
//           ref={ref}
//           className="bg-white p-2 rounded-xl w-fit mx-auto"
//           style={{
//             border: "none",
//           }}
//         />

//         {/* Scan Message */}
//         <p className="pt-4 text-xl font-semibold tracking-wide !border-none">
//           SCAN TO SAVE LIVES
//         </p>

//         {/* Website URL */}
//         {/* <p className="text-xs mt-1 text-gray-300 !border-none">www.tagqq.com</p> */}
//       </div>
//     </div>
//   );
// };

// export default TagQRDesign;
541

import { useEffect, useRef } from "react";
import QRCodeStyling from "qr-code-styling";
import tagqqlogo from "../../assets/tagqq_logo.png";  
import lensimage from "../../assets/pngwing.png";       

const TagQRDesign = ({ value = "https://www.xtown.in" }) => {
  const ref = useRef(null);

  useEffect(() => {
    const qrCode = new QRCodeStyling({
      width: 180,
      height: 180,
      data: value,
      dotsOptions: {
        type: "square",
        color: "#000000",
      },
      cornersSquareOptions: {
        type: "square",
        color: "#000000",
      },
      backgroundOptions: {
        color: "#ffffff",
      },
      qrOptions: {
        border: 0,
      },
    });

    if (ref.current) {
      ref.current.innerHTML = "";
      qrCode.append(ref.current);
    }
  }, [value]);

  return (
    <div
      style={{
        width: 320,
        background: "#2D3FC9", // matches footer
        borderRadius: 22,
        padding: 14,
        textAlign: "center",
        fontFamily: "Georgia, serif",
      }}
    >
      {/* Inner white card */}
      <div
        style={{
          background: "#fff",
          borderRadius: 16,
          padding: 16,
          boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
        }}
      >
        {/* QR area with decorative corners */}
        <div style={{ position: "relative", display: "inline-block", marginBottom: 12 }}>
          <div ref={ref} />
          {/* corners */}
          <div style={{
            position: "absolute", top: -7, left: -7, width: 24, height: 24,
            borderTop: "4px solid #2563eb", borderLeft: "4px solid #2563eb", borderRadius: "7px 0 0 0"
          }} />
          <div style={{
            position: "absolute", top: -7, right: -7, width: 24, height: 24,
            borderTop: "4px solid #2563eb", borderRight: "4px solid #2563eb", borderRadius: "0 7px 0 0"
          }} />
          <div style={{
            position: "absolute", bottom: -7, left: -7, width: 24, height: 24,
            borderBottom: "4px solid #2563eb", borderLeft: "4px solid #2563eb", borderRadius: "0 0 0 7px"
          }} />
          <div style={{
            position: "absolute", bottom: -7, right: -7, width: 24, height: 24,
            borderBottom: "4px solid #2563eb", borderRight: "4px solid #2563eb", borderRadius: "0 0 7px 0"
          }} />
        </div>

        {/* Call and Message as button-like text */}
        <div style={{
          display: "flex",
          justifyContent: "center",
          gap: "16px",
          marginBottom: "10px",
        }}>
          <span style={{
            background: "#2D3FC9",
            color: "#fff",
            borderRadius: 8,
            fontWeight: 500,
            fontSize: 15,
            padding: "6px 30px",
            display: "inline-block",
            boxShadow: "0 2px 6px #e0e7ef44"
          }}>
            📞 Call
          </span>
          <span style={{
            background: "#2D3FC9",
            color: "#fff",
            borderRadius: 8,
            fontWeight: 500,
            fontSize: 15,
            padding: "6px 22px",
            display: "inline-block",
            boxShadow: "0 2px 6px #e0e7ef44"
          }}>
            💬 Message
          </span>
        </div>

        {/* Logo and Scan row (fixed alignment like before) */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "30px",
          marginTop: "6px",
          marginBottom:"10px"
        }}>
          {/* TagQQ logo left */}
          <img
            src={tagqqlogo}
            alt="Tagqq Logo"
            style={{ width: 70, height: "auto", objectFit: "contain" }}
          />

          {/* Lens + text stacked right */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <img
              src={lensimage}
              alt="Lens"
              style={{ width: 38, height: "auto", objectFit: "contain", marginBottom: 3 }}
            />
            <span style={{ fontSize: "8px",fontWeight:"bold", color: "#444", lineHeight: 1.2 }}>
              Scan Using Camera<br/> | QR Scan
            </span>
          </div>
        </div>
      </div>

      {/* Footer OUTSIDE the white card */}
      <div style={{
        background: "#2D3FC9",
        color: "#fff",
        fontWeight: "bold",
        borderRadius: "0 0 14px 14px",
        fontSize: "18px",
        padding: "10px 0 6px 0",
        marginTop: 10,
        letterSpacing: 0.2,
        fontFamily: "Georgia, serif",
      }}>
        Emergency Contacts<br />Owner
      </div>
    </div>
  );
};

export default TagQRDesign;

