// import { useEffect, useState } from "react";
// import { Card, Row, Col, Typography, Spin, Divider, message } from "antd";
// import { Pointservice } from "../services/pointService";

// const { Title, Text } = Typography;

// const Point = () => {
//   const [loading, setLoading] = useState(true);
//   const [pointsData, setPointsData] = useState({
//     today: { totalPoints: null, bestPerformer: null },
//     lastWeek: { totalPoints: null, bestPerformer: null },
//     lastMonth: { totalPoints: null, bestPerformer: null },
//   });
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     const fetchPoints = async () => {
//       setLoading(true);
//       setError(null);
//       try {
//         const response = await Pointservice.getPoints();
//         // console.log("POINTS DATA ===>", response.data?.data);
//         // Map response, replacing totalPoints: 0 with null
//         const mappedData = {
//           today: {
//             totalPoints:
//               response.data?.data?.today?.totalPoints === 0
//                 ? null
//                 : response.data?.data?.today?.totalPoints,
//             bestPerformer: response.data?.data?.today?.bestPerformer || null,
//           },
//           lastWeek: {
//             totalPoints:
//               response.data?.data?.lastWeek?.totalPoints === 0
//                 ? null
//                 : response.data?.data?.lastWeek?.totalPoints,
//             bestPerformer: response.data?.data?.lastWeek?.bestPerformer || null,
//           },
//           lastMonth: {
//             totalPoints:
//               response.data?.data?.lastMonth?.totalPoints === 0
//                 ? null
//                 : response.data?.data?.lastMonth?.totalPoints,
//             bestPerformer:
//               response.data?.data?.lastMonth?.bestPerformer || null,
//           },
//         };
//         setPointsData(mappedData);
//       } catch (error) {
//         console.error("Failed to fetch point data ➜", error);
//         setError("Failed to load points data. Please try again later.");
//         message.error("Failed to load points data.");
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchPoints();
//   }, []);

//   const renderTotalPoints = (label, value) => {
//     return value !== undefined && value !== null ? (
//       <Text className="text-lg font-semibold text-blue-600">
//         Total Points: {value}
//       </Text>
//     ) : (
//       <Text type="secondary" className="text-lg">
//         Total Points: —
//       </Text>
//     );
//   };

//   const renderPerformerDetails = (label, performer) => {
//     if (!performer || !performer.referrer) {
//       return (
//         <Text type="secondary" className="text-base">
//           No best performer for {label}
//         </Text>
//       );
//     }

//     const {
//       referral_id = "N/A",
//       total_points = null,
//       referrer: {
//         name = "Unknown",
//         email = "N/A",
//         phone = "N/A",
//         type = "N/A",
//       } = {},
//     } = performer;

//     return (
//       <div className="space-y-2">
//         {/* <div>
//           <Text strong className="text-sm">Referral ID:</Text>{" "}
//           <Text className="text-sm">{referral_id}</Text>
//         </div> */}
//         <div>
//           <Text strong className="text-sm">
//             Name:
//           </Text>{" "}
//           <Text className="text-sm">{name}</Text>
//         </div>
//         <div>
//           <Text strong className="text-sm">
//             Email:
//           </Text>{" "}
//           <Text className="text-sm">{email}</Text>
//         </div>
//         <div>
//           <Text strong className="text-sm">
//             Phone:
//           </Text>{" "}
//           <Text className="text-sm">{phone}</Text>
//         </div>
//         <div>
//           <Text strong className="text-sm">
//             Type:
//           </Text>{" "}
//           <Text className="text-sm">{type}</Text>
//         </div>
//         <div>
//           <Text strong className="text-sm">
//             Total Points:
//           </Text>{" "}
//           <Text className="text-sm">{total_points ?? "—"}</Text>
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="!bg-gray-100 ">
//       <Title level={3} className="text-2xl font-bold text-gray-800 mb-6">
//         Points Analytics
//       </Title>

//       {loading ? (
//         <div className="flex justify-center items-center mt-20">
//           <Spin size="large" />
//         </div>
//       ) : error ? (
//         <Text type="danger" className="text-lg">
//           {error}
//         </Text>
//       ) : (
//         <Row gutter={[24, 24]}>
//           {/* Today */}
//           <Col xs={24} md={8}>
//             <Card
//               title={
//                 <span className="text-lg font-semibold text-white">
//                   Today's Points
//                 </span>
//               }
//               className="shadow-lg rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:shadow-xl transition-shadow duration-300"
//               headStyle={{
//                 background: "linear-gradient(to right, #3b82f6, #2563eb)",
//                 color: "white",
//                 borderRadius: "12px 12px 0 0",
//               }}
//               bodyStyle={{ background: "white", borderRadius: "0 0 12px 12px" }}
//             >
//               {renderTotalPoints("Today", pointsData.today?.totalPoints)}
//               <Divider className="my-4" />
//               {renderPerformerDetails("Today", pointsData.today?.bestPerformer)}
//             </Card>
//           </Col>

//           {/* Last Week */}
//           <Col xs={24} md={8}>
//             <Card
//               title={
//                 <span className="text-lg font-semibold text-white">
//                   Last Week's Points
//                 </span>
//               }
//               className="shadow-lg rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 hover:shadow-xl transition-shadow duration-300"
//               headStyle={{
//                 background: "linear-gradient(to right, #14b8a6, #0d9488)",
//                 color: "white",
//                 borderRadius: "12px 12px 0 0",
//               }}
//               bodyStyle={{ background: "white", borderRadius: "0 0 12px 12px" }}
//             >
//               {renderTotalPoints("Last Week", pointsData.lastWeek?.totalPoints)}
//               <Divider className="my-4" />
//               {renderPerformerDetails(
//                 "Last Week",
//                 pointsData.lastWeek?.bestPerformer
//               )}
//             </Card>
//           </Col>

//           {/* Last Month */}
//           <Col xs={24} md={8}>
//             <Card
//               title={
//                 <span className="text-lg font-semibold text-white">
//                   Last Month's Points
//                 </span>
//               }
//               className="shadow-lg rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 hover:shadow-xl transition-shadow duration-300"
//               headStyle={{
//                 background: "linear-gradient(to right, #8b5cf6, #7c3aed)",
//                 color: "white",
//                 borderRadius: "12px 12px 0 0",
//               }}
//               bodyStyle={{ background: "white", borderRadius: "0 0 12px 12px" }}
//             >
//               {renderTotalPoints(
//                 "Last Month",
//                 pointsData.lastMonth?.totalPoints
//               )}
//               <Divider className="my-4" />
//               {renderPerformerDetails(
//                 "Last Month",
//                 pointsData.lastMonth?.bestPerformer
//               )}
//             </Card>
//           </Col>
//         </Row>
//       )}
//     </div>
//   );
// };

// export default Point;

//----------------------//---------------------------//

import { useEffect, useState } from "react";
import { Spin, message } from "antd";
import { Pointservice } from "../services/pointService";

const Point = () => {
  const [loading, setLoading] = useState(true);
  const [pointsData, setPointsData] = useState({
    today: { totalPoints: null, bestPerformer: null },
    lastWeek: { totalPoints: null, bestPerformer: null },
    lastMonth: { totalPoints: null, bestPerformer: null },
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPoints = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await Pointservice.getPoints();
        const mappedData = {
          today: {
            totalPoints:
              response.data?.data?.today?.totalPoints === 0
                ? null
                : response.data?.data?.today?.totalPoints,
            bestPerformer: response.data?.data?.today?.bestPerformer || null,
          },
          lastWeek: {
            totalPoints:
              response.data?.data?.lastWeek?.totalPoints === 0
                ? null
                : response.data?.data?.lastWeek?.totalPoints,
            bestPerformer: response.data?.data?.lastWeek?.bestPerformer || null,
          },
          lastMonth: {
            totalPoints:
              response.data?.data?.lastMonth?.totalPoints === 0
                ? null
                : response.data?.data?.lastMonth?.totalPoints,
            bestPerformer:
              response.data?.data?.lastMonth?.bestPerformer || null,
          },
        };
        setPointsData(mappedData);
      } catch (error) {
        console.error("Failed to fetch point data ➜", error);
        setError("Failed to load points data. Please try again later.");
        message.error("Failed to load points data.");
      } finally {
        setLoading(false);
      }
    };
    fetchPoints();
  }, []);

  const renderTotalPoints = (label, value) => (
    <div className="text-lg font-semibold">
      {value !== undefined && value !== null ? (
        <span className="text-blue-600">Total Points: {value}</span>
      ) : (
        <span className="text-gray-500">Total Points: —</span>
      )}
    </div>
  );

  const renderPerformerDetails = (label, performer) => {
    if (!performer || !performer.referrer) {
      return (
        <div className="text-gray-500 text-base">
          No best performer for {label}
        </div>
      );
    }

    const {
      referral_id = "N/A",
      total_points = null,
      referrer: {
        name = "Unknown",
        email = "N/A",
        phone = "N/A",
        type = "N/A",
      } = {},
    } = performer;

    return (
      <div className="space-y-2 text-sm">
        {/* <div>
          <span className="font-semibold text-gray-700">Name: </span>
          <span>{name}</span>
        </div> */}
        <div>
          <span className="font-semibold text-gray-700">Name: </span>
          <span>
            {name
              ? name.charAt(0).toUpperCase() + name.slice(1)
              : "-"}
          </span>
        </div>
        <div>
          <span className="font-semibold text-gray-700">Email: </span>
          <span>{email}</span>
        </div>
        <div>
          <span className="font-semibold text-gray-700">Phone: </span>
          <span>{phone}</span>
        </div>
        {/* <div>
          <span className="font-semibold text-gray-700">Type: </span>
          <span>{type}</span>
        </div> */}
        <div>
          <span className="font-semibold text-gray-700">Type: </span>
          <span>
            {type ? type.charAt(0).toUpperCase() + type.slice(1) : "-"}
          </span>
        </div>

        <div>
          <span className="font-semibold text-gray-700">Total Points: </span>
          <span>{total_points ?? "—"}</span>
        </div>
      </div>
    );
  };

  return (
    <div className=" bg-gray-100 p-2 sm:p-3 lg:p-6">
      <h3 className="text-2xl font-semibold text-gray-800 mb-6 sm:mb-8">
        Points Analytics
      </h3>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <Spin size="large" />
        </div>
      ) : error ? (
        <div className="text-red-500 text-lg text-center">{error}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Today */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-4">
              <h2 className="text-lg font-semibold text-white">
                Today's Points
              </h2>
            </div>
            <div className="p-4">
              {renderTotalPoints("Today", pointsData.today?.totalPoints)}
              <hr className="my-4 border-gray-200" />
              {renderPerformerDetails("Today", pointsData.today?.bestPerformer)}
            </div>
          </div>

          {/* Last Week */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300">
            <div className="bg-gradient-to-r from-teal-500 to-teal-600 p-4">
              <h2 className="text-lg font-semibold text-white">
                Last Week's Points
              </h2>
            </div>
            <div className="p-4">
              {renderTotalPoints("Last Week", pointsData.lastWeek?.totalPoints)}
              <hr className="my-4 border-gray-200" />
              {renderPerformerDetails(
                "Last Week",
                pointsData.lastWeek?.bestPerformer
              )}
            </div>
          </div>

          {/* Last Month */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300">
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-4">
              <h2 className="text-lg font-semibold text-white">
                Last Month's Points
              </h2>
            </div>
            <div className="p-4">
              {renderTotalPoints(
                "Last Month",
                pointsData.lastMonth?.totalPoints
              )}
              <hr className="my-4 border-gray-200" />
              {renderPerformerDetails(
                "Last Month",
                pointsData.lastMonth?.bestPerformer
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Point;
