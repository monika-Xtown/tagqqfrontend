// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../services/api";
// import CryptoJS from "crypto-js";

// const ENCRYPTION_SECRET = "12345678901234567890123456789012";

// function decryptOtp(encryptedOtp) {
//   try {
//     const [ivHex, encryptedHex] = encryptedOtp.split(":");
//     const iv = CryptoJS.enc.Hex.parse(ivHex);
//     const encrypted = CryptoJS.enc.Hex.parse(encryptedHex);

//     const decrypted = CryptoJS.AES.decrypt(
//       { ciphertext: encrypted },
//       CryptoJS.enc.Utf8.parse(ENCRYPTION_SECRET),
//       {
//         iv: iv,
//         mode: CryptoJS.mode.CBC,
//         padding: CryptoJS.pad.Pkcs7,
//       }
//     );

//     return decrypted.toString(CryptoJS.enc.Utf8);
//   } catch (error) {
//     console.error("Decryption error", error);
//     return null;
//   }
// }

// export default function EmergencyAlert() {
//   const navigate = useNavigate();

//   const [name, setName] = useState("");
//   const [mobile, setMobile] = useState("+91");
//   const [otp, setOtp] = useState("");
//   const [city, setCity] = useState("");
//   const [error, setError] = useState("");
//   const [encryptedOtp, setEncryptedOtp] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [otpEnabled, setOtpEnabled] = useState(false);

//   const [userId, setId] = useState(null);

//   useEffect(() => {
//     const storedId = sessionStorage.getItem("id");
//     if (storedId) {
//       setId(storedId);
//     }
//   }, []);

//   const handleMobileChange = (e) => {
//     let value = e.target.value;
//     if (!value.startsWith("+91")) {
//       value = "+91" + value.replace(/\D/g, "").slice(-10);
//     }
//     setMobile(value);
//   };

//   const handleSendOtp = async () => {
//     setError("");
//     if (!mobile.match(/^\+91\d{10}$/)) {
//       setError("Please enter a valid +91 mobile number");
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await api.post("/thirdpartyapi/otp/send", {
//         to: mobile,
//         message: "Your OTP will be sent securely",
//       });

//       if (response?.data?.success && response.data.encryptedOtp) {
//         setEncryptedOtp(response.data.encryptedOtp);
//         setOtpEnabled(true);
//         alert("✅ OTP sent successfully!");
//       } else {
//         throw new Error(response?.data?.message || "SMS API failed");
//       }
//     } catch (err) {
//       console.error("OTP send error:", err);
//       setError("❌ Failed to send OTP. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     setError("");
//     try {
//       console.log("encrypted:", otp);
//       const realOtp = decryptOtp(encryptedOtp);
//       console.log("real otp:", realOtp);
//       if (!realOtp || realOtp !== otp) {
//         throw new Error("OTP mismatch");
//       }

//       sessionStorage.setItem(
//         "emergencyVerified",
//         JSON.stringify({
//           name,
//           mobile,
//           city,
//           expiresAt: Date.now() + 5 * 60 * 1000,
//         })
//       );
//       navigate(`/public-url/${userId}`, { replace: true });
//     } catch (err) {
//       console.error(err);
//       setError("OTP verification failed.");
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50">
//       <form
//         onSubmit={handleSubmit}
//         className="bg-white p-8 rounded-2xl shadow-lg space-y-4 w-full max-w-sm"
//       >
//         <h2 className="text-2xl font-bold text-center">Verify to Continue</h2>
//         {error && <p className="text-sm text-red-600">{error}</p>}

//         <div>
//           <label className="block text-sm font-medium">Name</label>
//           <input
//             value={name}
//             onChange={(e) => setName(e.target.value)}
//             required
//             className="mt-1 w-full border rounded-lg p-2"
//           />
//         </div>

//         <div>
//           <label className="block text-sm font-medium">Mobile (+91…)</label>
//           <input
//             type="tel"
//             value={mobile}
//             onChange={handleMobileChange}
//             required
//             className="mt-1 w-full border rounded-lg p-2"
//           />
//         </div>

//         <div className="flex items-center space-x-2">
//           <button
//             type="button"
//             onClick={handleSendOtp}
//             className="bg-indigo-600 text-white px-4 py-2 rounded"
//             disabled={loading}
//           >
//             {loading ? "Sending..." : "Send OTP"}
//           </button>
//         </div>

//         <div>
//           <label className="block text-sm font-medium">OTP</label>
//           <input
//             value={otp}
//             onChange={(e) => setOtp(e.target.value)}
//             required
//             disabled={!otpEnabled}
//             className={`mt-1 w-full border rounded-lg p-2 ${
//               !otpEnabled ? "bg-gray-200 cursor-not-allowed" : ""
//             }`}
//           />
//         </div>

//         <div>
//           <label className="block text-sm font-medium">City</label>
//           <input
//             value={city}
//             onChange={(e) => setCity(e.target.value)}
//             required
//             className="mt-1 w-full border rounded-lg p-2"
//           />
//         </div>

//         <button
//           type="submit"
//           className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold"
//         >
//           Verify & Continue
//         </button>
//       </form>
//     </div>
//   );
// }
//--------------------------------//---------------------------------//



// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import api from "../services/api";
// import CryptoJS from "crypto-js";

// const ENCRYPTION_SECRET = "12345678901234567890123456789012";

// function decryptOtp(encryptedOtp) {
//   try {
//     const [ivHex, encryptedHex] = encryptedOtp.split(":");
//     const iv = CryptoJS.enc.Hex.parse(ivHex);
//     const encrypted = CryptoJS.enc.Hex.parse(encryptedHex);

//     const decrypted = CryptoJS.AES.decrypt(
//       { ciphertext: encrypted },
//       CryptoJS.enc.Utf8.parse(ENCRYPTION_SECRET),
//       {
//         iv: iv,
//         mode: CryptoJS.mode.CBC,
//         padding: CryptoJS.pad.Pkcs7,
//       }
//     );
//     return decrypted.toString(CryptoJS.enc.Utf8);
//   } catch (err) {
//     console.error("Decryption error:", err);
//     return null;
//   }
// }

// export default function EmergencyAlert() {
//   const navigate = useNavigate();
//   const [name, setName] = useState("");
//   const [mobile, setMobile] = useState("+91");
//   const [otp, setOtp] = useState("");
//   const [city, setCity] = useState("");
//   const [error, setError] = useState("");
//   const [encryptedOtp, setEncryptedOtp] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [otpEnabled, setOtpEnabled] = useState(false);
//   const [userId, setId] = useState(null);

//   useEffect(() => {
//     const storedId = sessionStorage.getItem("id");
//     if (storedId) setId(storedId);
//   }, []);

//   const handleMobileChange = (e) => {
//     let val = e.target.value;
//     if (!val.startsWith("+91")) {
//       val = "+91" + val.replace(/\D/g, "").slice(-10);
//     }
//     setMobile(val);
//   };

//   const handleSendOtp = async () => {
//     setError("");
//     if (!mobile.match(/^\+91\d{10}$/)) {
//       setError("Please enter a valid +91 mobile number");
//       return;
//     }
//     setLoading(true);
//     try {
//       const res = await api.post("/thirdpartyapi/otp/send", {
//         to: mobile,
//         message: "Your OTP will be sent securely",
//       });
//       if (res.data?.success && res.data.encryptedOtp) {
//         setEncryptedOtp(res.data.encryptedOtp);
//         setOtpEnabled(true);
//         alert("✅ OTP sent successfully!");
//       } else {
//         throw new Error(res.data?.message || "SMS API failed");
//       }
//     } catch (err) {
//       console.error("OTP send error:", err);
//       setError("❌ Failed to send OTP. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     setError("");
//     const realOtp = decryptOtp(encryptedOtp);
//     if (!realOtp || realOtp !== otp) {
//       setError("OTP verification failed.");
//       return;
//     }
//     sessionStorage.setItem(
//       "emergencyVerified",
//       JSON.stringify({ name, mobile, city, expiresAt: Date.now() + 5 * 60 * 1000 })
//     );
//     navigate(`/public-url/${userId}`, { replace: true });
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50">
//       <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-lg space-y-4 w-full max-w-sm">
//         <h2 className="text-2xl font-bold text-center">Verify to Continue</h2>
//         {error && <p className="text-sm text-red-600">{error}</p>}
//         <div>
//           <label className="block text-sm font-medium">Name</label>
//           <input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 w-full border rounded-lg p-2" />
//         </div>
//         <div>
//           <label className="block text-sm font-medium">Mobile (+91…)</label>
//           <input type="tel" value={mobile} onChange={handleMobileChange} required className="mt-1 w-full border rounded-lg p-2" />
//         </div>
//         <div className="flex items-center space-x-2">
//           <button type="button" onClick={handleSendOtp} className="bg-indigo-600 text-white px-4 py-2 rounded" disabled={loading}>
//             {loading ? "Sending..." : "Send OTP"}
//           </button>
//         </div>
//         <div>
//           <label className="block text-sm font-medium">OTP</label>
//           <input value={otp} onChange={(e) => setOtp(e.target.value)} required disabled={!otpEnabled}
//             className={`mt-1 w-full border rounded-lg p-2 ${!otpEnabled ? "bg-gray-200 cursor-not-allowed" : ""}`} />
//         </div>
//         <div>
//           <label className="block text-sm font-medium">City</label>
//           <input value={city} onChange={(e) => setCity(e.target.value)} required className="mt-1 w-full border rounded-lg p-2" />
//         </div>
//         <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold">
//           Verify & Continue
//         </button>
//       </form>
//     </div>
//   );
// }



// import { useState, useEffect } from "react";
// import { useNavigate, useParams } from "react-router-dom"; // ADD useParams HERE
// import api from "../services/api";
// import CryptoJS from "crypto-js";
// import './formButton.css'

// const ENCRYPTION_SECRET = "12345678901234567890123456789012";

// function decryptOtp(encryptedOtp) {
//   try {
//     const [ivHex, encryptedHex] = encryptedOtp.split(":");
//     const iv = CryptoJS.enc.Hex.parse(ivHex);
//     const encrypted = CryptoJS.enc.Hex.parse(encryptedHex);

//     const decrypted = CryptoJS.AES.decrypt(
//       { ciphertext: encrypted },
//       CryptoJS.enc.Utf8.parse(ENCRYPTION_SECRET),
//       {
//         iv: iv,
//         mode: CryptoJS.mode.CBC,
//         padding: CryptoJS.pad.Pkcs7,
//       }
//     );

//     return decrypted.toString(CryptoJS.enc.Utf8);
//   } catch (error) {
//     console.error("Decryption error", error);
//     return null;
//   }
// }

// export default function EmergencyAlert() {
//   const navigate = useNavigate();
//   const { id } = useParams(); // ADD THIS LINE to get id from route

//   const [name, setName] = useState("");
//   const [mobile, setMobile] = useState("+91");
//   const [otp, setOtp] = useState("");
//   const [city, setCity] = useState("");
//   const [error, setError] = useState("");
//   const [encryptedOtp, setEncryptedOtp] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [otpEnabled, setOtpEnabled] = useState(false);

//   const [userId, setId] = useState(null);

//   useEffect(() => {
//     // Set userId from route params OR sessionStorage
//     const routeId = id || sessionStorage.getItem("id");
//     if (routeId) {
//       setId(routeId);
//       sessionStorage.setItem("id", routeId);
//     }
//   }, [id]);

//   const handleMobileChange = (e) => {
//     let value = e.target.value;
//     if (!value.startsWith("+91")) {
//       value = "+91" + value.replace(/\D/g, "").slice(-10);
//     }
//     setMobile(value);
//   };

//   const handleSendOtp = async () => {
//     setError("");
//     if (!mobile.match(/^\+91\d{10}$/)) {
//       setError("Please enter a valid +91 mobile number");
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await api.post("/thirdpartyapi/otp/send", {
//         to: mobile,
//         message: "Your OTP will be sent securely",
//       });

//       if (response?.data?.success && response.data.encryptedOtp) {
//         setEncryptedOtp(response.data.encryptedOtp);
//         setOtpEnabled(true);
//         alert("✅ OTP sent successfully!");
//       } else {
//         throw new Error(response?.data?.message || "SMS API failed");
//       }
//     } catch (err) {
//       console.error("OTP send error:", err);
//       setError("❌ Failed to send OTP. Please try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     setError("");
//     try {
//       console.log("encrypted:", otp);
//       const realOtp = decryptOtp(encryptedOtp);
//       console.log("real otp:", realOtp);
//       if (!realOtp || realOtp !== otp) {
//         throw new Error("OTP mismatch");
//       }

//       sessionStorage.setItem(
//         "emergencyVerified",
//         JSON.stringify({
//           name,
//           mobile,
//           city,
//           expiresAt: Date.now() + 5 * 60 * 1000,
//         })
//       );
//       // Use id from useParams OR userId state
//       const navigationId = id || userId;
//       navigate(`/public-url/${navigationId}`, { replace: true });
//     } catch (err) {
//       console.error(err);
//       setError("OTP verification failed.");
//     }
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50">
//       <form onSubmit={handleSubmit}>
//         <div className="card">
//           <h2 className="text-2xl font-bold text-center">Verify to Continue</h2>
//           {error && <p className="text-sm text-red-600">{error}</p>}

//           <div>
//             <label className="block text-sm font-medium">Name</label>
//             <input
//               value={name}
//               onChange={(e) => setName(e.target.value)}
//               className="mt-1 w-full border rounded-lg p-2 name"
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium">Mobile (+91…)</label>
//             <input
//               type="tel"
//               value={mobile}
//               onChange={handleMobileChange}
//               className="mt-1 w-full border rounded-lg p-2 mobile"
//             />
//           </div>

//           <div className="flex items-center space-x-2">
//             <button
//               type="button"
//               onClick={handleSendOtp}
//               className="send"
//               disabled={loading}
//             >
//               {loading ? "Sending..." : "Send OTP"}
//             </button>
//           </div>

//           <div>
//             <label className="block text-sm font-medium">OTP</label>
//             <input
//               value={otp}
//               onChange={(e) => setOtp(e.target.value)}
//               disabled={!otpEnabled}
//               className={`mt-1 w-full border rounded-lg p-2 otp ${
//                 !otpEnabled ? "bg-gray-200 cursor-not-allowed" : "" 
//               }`}
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium">City</label>
//             <input
//               value={city}
//               onChange={(e) => setCity(e.target.value)}
//               className="mt-1 w-full border rounded-lg p-2 city"
//             />
//           </div>

//           <button
//             type="submit"
//             className="verify"
//           >
//             Verify & Continue
//           </button>

//           <button type="button"
//             className="skip"
//             onClick={() => {
//               // Use the route ID from useParams OR userId from state
//               const routeId = id || userId;
              
//               console.log("Route ID from useParams:", id);
//               console.log("UserId from state:", userId);
//               console.log("Using routeId:", routeId);
//               console.log("Current URL:", window.location.href);
              
//               if (routeId) {
//                 sessionStorage.setItem("skipped", "true");
//                 sessionStorage.setItem("id", routeId);
                
//                 const targetPath = `/public-url/${routeId}`;
//                 console.log("Navigating to:", targetPath);
                
//                 navigate(targetPath, { replace: true });
//               } else {
//                 console.error("No route ID found");
//                 setError("Unable to find route ID. Please refresh and try again.");
//               }
//             }}
//           >
//             Skip
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import api from "../services/api";
import CryptoJS from "crypto-js";
import "./formButton.css";

const ENCRYPTION_SECRET = "12345678901234567890123456789012";

function decryptOtp(encryptedOtp) {
  try {
    const [ivHex, encryptedHex] = encryptedOtp.split(":");
    const iv = CryptoJS.enc.Hex.parse(ivHex);
    const encrypted = CryptoJS.enc.Hex.parse(encryptedHex);

    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext: encrypted },
      CryptoJS.enc.Utf8.parse(ENCRYPTION_SECRET),
      {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }
    );

    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch (error) {
    console.error("Decryption error", error);
    return null;
  }
}

export default function EmergencyAlert() {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("+91");
  const [otp, setOtp] = useState("");
  const [city, setCity] = useState("");
  const [error, setError] = useState("");
  const [encryptedOtp, setEncryptedOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [otpEnabled, setOtpEnabled] = useState(false);
  const [userId, setUserId] = useState(null);
  const [showForm, setShowForm] = useState(true);
  const [victimPhone, setVictimPhone] = useState("");

  // On mount: read ID and query params
  useEffect(() => {
    const routeId = id || sessionStorage.getItem("id");
    if (routeId) {
      setUserId(routeId);
      sessionStorage.setItem("id", routeId);
    }

    const searchParams = new URLSearchParams(location.search);

    // Store QR token
    const qrToken = searchParams.get("token");
    if (qrToken) {
      sessionStorage.setItem("qrToken", qrToken);
    }

    // Store JWT if present
    const jwt = searchParams.get("jwt");
    if (jwt) {
      sessionStorage.setItem("jwtToken", jwt);
    }

    // If skipping verification
    const tq1 = searchParams.get("tq1");
    if (routeId && tq1 === "1") {
      const phoneFromQR =
        searchParams.get("phone") ||
        sessionStorage.getItem("victimPhone") ||
        "";
      if (phoneFromQR) {
        setVictimPhone(phoneFromQR);
        sessionStorage.setItem("victimPhone", phoneFromQR);
      }
      setShowForm(false);
      navigate(`/public-url/${routeId}`, { replace: true });
    }
  }, [id, location.search, navigate]);

  const handleMobileChange = (e) => {
    let value = e.target.value;
    if (!value.startsWith("+91")) {
      value = "+91" + value.replace(/\D/g, "").slice(-10);
    }
    setMobile(value);
  };

  // Send OTP → map victimPhone
  const handleSendOtp = async () => {
    setError("");
    if (!mobile.match(/^\+91\d{10}$/)) {
      setError("Please enter a valid +91 mobile number");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/thirdpartyapi/otp/send", {
        to: mobile,
        message: "Your OTP will be sent securely",
      });

      if (response?.data?.success && response.data.encryptedOtp) {
        setEncryptedOtp(response.data.encryptedOtp);
        setOtpEnabled(true);
        setVictimPhone(mobile); // ✅ map OTP number to victimPhone
        sessionStorage.setItem("victimPhone", mobile);
        alert("✅ OTP sent successfully!");
      } else {
        throw new Error(response?.data?.message || "SMS API failed");
      }
    } catch (err) {
      console.error("OTP send error:", err);
      setError("❌ Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP and continue
  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    try {
      const realOtp = decryptOtp(encryptedOtp);
      if (!realOtp || realOtp !== otp) throw new Error("OTP mismatch");

      // Store verification info
      sessionStorage.setItem(
        "emergencyVerified",
        JSON.stringify({
          name,
          city,
          mobile: victimPhone, // ✅ always victimPhone
          expiresAt: Date.now() + 5 * 60 * 1000,
        })
      );

      const navigationId = id || userId;
      navigate(`/public-url/${navigationId}`, { replace: true });
    } catch (err) {
      console.error(err);
      setError("OTP verification failed.");
    }
  };

  if (!showForm) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <form onSubmit={handleSubmit}>
        <div className="card">
          <h2 className="text-2xl font-bold text-center mb-4">
            Verify to Continue
          </h2>
          {error && <p className="text-sm text-red-600 mb-2">{error}</p>}

          <div className="mb-2">
            <label className="block text-sm font-medium">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border rounded-lg p-2 name"
            />
          </div>

          <div className="mb-2">
            <label className="block text-sm font-medium">Mobile (+91…)</label>
            <input
              type="tel"
              value={mobile}
              onChange={handleMobileChange}
              className="mt-1 w-full border rounded-lg p-2 mobile"
            />
          </div>

          <div className="flex items-center space-x-2 mb-2">
            <button
              type="button"
              onClick={handleSendOtp}
              className="send px-4 py-2 bg-blue-500 text-white rounded-lg"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </div>

          <div className="mb-2">
            <label className="block text-sm font-medium">OTP</label>
            <input
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              disabled={!otpEnabled}
              className={`mt-1 w-full border rounded-lg p-2 otp ${
                !otpEnabled ? "bg-gray-200 cursor-not-allowed" : ""
              }`}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium">City</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="mt-1 w-full border rounded-lg p-2 city"
            />
          </div>

          <div className="flex justify-between">
            <button
              type="submit"
              className="verify px-4 py-2 bg-green-500 text-white rounded-lg"
            >
              Verify & Continue
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
