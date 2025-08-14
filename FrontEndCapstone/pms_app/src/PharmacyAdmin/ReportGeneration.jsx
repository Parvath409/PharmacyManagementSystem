import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Button
} from '@mui/material';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import axios from 'axios';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const COLORS = [
  '#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6', '#1abc9c', '#34495e',
  '#d35400', '#27ae60', '#8e44ad', '#16a085', '#7f8c8d', '#c0392b', '#2980b9',
  '#e67e22', '#95a5a6', '#f1c40f', '#e84393', '#00cec9', '#00b894', '#636e72'
];

function ReportGeneration() {
  const [reportData, setReportData] = useState({
    stockData: [],
    categoryData: [],
    feedbackData: [],
    orderStatusData: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const BASE_URL = 'http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/medicines';
  const FEEDBACK_URL = 'http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/feedbacks';
  const ORDER_URL = 'http://localhost:9090/Orders-Micro-Service-PMS/orders';

  // Ref for the chart area
  const chartRef = useRef(null);

  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [medicinesResponse, feedbacksResponse, ordersResponse] = await Promise.all([
        axios.get(`${BASE_URL}/all`),
        axios.get(FEEDBACK_URL),
        axios.get(`${ORDER_URL}/all`)
      ]);
      const medicines = medicinesResponse.data;
      const feedbacks = feedbacksResponse.data;
      const orders = ordersResponse.data;
      const stockData = processStockData(medicines);
      const categoryData = processCategoryData(medicines);
      const feedbackData = processFeedbackData(feedbacks);
      const orderStatusData = processOrderStatusData(orders);

      setReportData({
        stockData,
        categoryData,
        feedbackData,
        orderStatusData,
      });
    } catch (error) {
      console.error('Failed to fetch report data', error);
      setError('Failed to fetch report data.');
    } finally {
      setLoading(false);
    }
  };

  const processStockData = (medicines) => {
    const stockLevels = {};
    medicines.forEach(medicine => {
      const level = medicine.stockStatus || 'Unknown';
      stockLevels[level] = (stockLevels[level] || 0) + 1;
    });
    return Object.entries(stockLevels).map(([name, value]) => ({ name, value }));
  };

  const processCategoryData = (medicines) => {
    const categories = {};
    medicines.forEach(medicine => {
      const category = medicine.medicine.category;
      categories[category] = (categories[category] || 0) + 1;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  };

  const processFeedbackData = (feedbacks) => {
    const ratingCounts = {};
    feedbacks.forEach(fb => {
      const rating = fb.rating;
      ratingCounts[rating] = (ratingCounts[rating] || 0) + 1;
    });
    return [1, 2, 3, 4, 5].map(rating => ({
      rating,
      count: ratingCounts[rating] || 0
    }));
  };

  const allowedOrderStatuses = [
    'Approved',
    'DELIVERED',
    'Processing',
    'Pending',
    'Cancelled',
    'Rejected',
    'Dispatched',
    'Unknown'
  ];
  const processOrderStatusData = (orders) => {
    const statusCount = {};
    orders.forEach(order => {
      const status = String(order.order_status || 'Unknown').toUpperCase();
      statusCount[status] = (statusCount[status] || 0) + 1;
    });
    return allowedOrderStatuses.map(status => ({
      name: status,
      value: statusCount[status.toUpperCase()] || 0
    })).filter(item => item.value > 0);
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  const CARD_HEIGHT = 380;
  const CHART_HEIGHT = 260;
  const PIE_OUTER_RADIUS = 85;

  // Custom legend – no scroll, wraps, columns if needed
  const CustomLegend = ({ data }) => (
    <Box
      sx={{
        ml: 2,
        flex: 1,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-start',
        gap: 1,
        pr: 1,
        minWidth: '150px'
      }}
    >
      {data.map((cat, idx) => (
        <Box key={cat.name} sx={{ display: 'flex', alignItems: 'center', mb: 0.5, minWidth: '130px' }}>
          <Box sx={{
            width: 16,
            height: 16,
            backgroundColor: COLORS[idx % COLORS.length],
            borderRadius: '4px',
            mr: 1.5,
            flexShrink: 0
          }} />
          <Typography sx={{ fontSize: 13, whiteSpace: 'pre-line' }}>{cat.name} ({cat.value})</Typography>
        </Box>
      ))}
    </Box>
  );

  // Export handler
  const handleExportPDF = async () => {
    if (!chartRef.current) return;
    const input = chartRef.current;
    // Make the scroll position at top to avoid any cropping by html2canvas
    input.scrollTop = 0;
    // use scale:2 for sharper PDF
    const canvas = await html2canvas(input, { useCORS: true, scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'pt', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
    const imgWidth = canvas.width * ratio;
    const imgHeight = canvas.height * ratio;
    pdf.addImage(imgData, 'PNG', (pageWidth - imgWidth) / 2, 10, imgWidth, imgHeight);
    pdf.save('pharmacy_reports.pdf');
  };

  return (
    <Box className="p-8 bg-gray-50 min-h-screen">
      {/* Heading row with export to PDF button */}
      <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 5
      }}>
        <Typography variant="h2" className="font-bold text-gray-800 flex items-center gap-3">
          Pharmacy Reports
        </Typography>
        <Button
          variant="contained"
          color="primary"
          onClick={handleExportPDF}
          sx={{ textTransform: 'none', fontWeight: 600, fontSize: 16, px: 3, ml: 2 }}
        >
          Export to PDF
        </Button>
      </Box>

      {loading ? (
        <Box className="flex justify-center items-center h-96">
          <CircularProgress size={60} />
        </Box>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        // The charts area that will be exported
        <Box ref={chartRef}>
          <Grid container spacing={4} alignItems="stretch">
            {/* FIRST ROW: Stock Status, Feedback Rating, Order Status */}
            <Grid item xs={12} md={4}>
              <Card sx={{ height: CARD_HEIGHT, minHeight: CARD_HEIGHT, display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 2, overflow: 'hidden' }}>
                  <Typography variant="h4" sx={{ mb: 2, fontSize: 20 }}>Stock Status Distribution</Typography>
                  <Box sx={{ flex: 1, width: '100%', minHeight: 0 }}>
                    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
                      <BarChart data={reportData.stockData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#e0e0e0' }} fontSize={13} />
                        <YAxis tickLine={false} axisLine={{ stroke: '#e0e0e0' }} fontSize={13} />
                        <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '8px', fontSize: '13px'}} />
                        <Bar dataKey="value" name="Count" radius={[10,10,0,0]}>
                          {reportData.stockData.map((entry, index) => (
                            <Cell key={`stock-cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card sx={{ height: CARD_HEIGHT, minHeight: CARD_HEIGHT, display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 2, overflow: 'hidden' }}>
                  <Typography variant="h4" sx={{ mb: 2, fontSize: 20 }}>Feedback Rating Distribution</Typography>
                  <Box sx={{ flex: 1, width: '100%', minHeight: 0 }}>
                    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
                      <BarChart data={reportData.feedbackData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis dataKey="rating" label={{ value: 'Rating Stars', position: 'insideBottom', offset: -5 }} fontSize={13} />
                        <YAxis allowDecimals={false} label={{ value: 'Number of Feedbacks', angle: -90, position: 'insideLeft', dy: 60 }} fontSize={13} />
                        <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{borderRadius:'8px', fontSize:'13px'}} />
                        <Bar dataKey="count" name="Count" radius={[10,10,0,0]}>
                          {reportData.feedbackData.map((entry, index) => (
                            <Cell key={`fb-cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={4}>
              <Card className="shadow-lg rounded-xl transition-all hover:shadow-2xl" sx={{ height: CARD_HEIGHT, minHeight: CARD_HEIGHT, display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 2, overflow: 'hidden' }}>
                  <Typography variant="h4" sx={{ mb: 2, fontSize: 20 }}>
                    Order Status Distribution
                  </Typography>
                  <Box sx={{ flex: 1, width: '100%', minHeight: 0 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={reportData.orderStatusData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={PIE_OUTER_RADIUS}
                          innerRadius={45}
                          paddingAngle={3}
                          label={({ name, percent }) =>
                            percent > 0.07 ? `${name}: ${(percent * 100).toFixed(0)}%` : ""
                          }
                          labelLine={false}
                        >
                          {reportData.orderStatusData.map((entry, index) => (
                            <Cell key={`order-status-cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={value => [`${value} orders`, 'Count']} />
                        <Legend
                          layout="horizontal"
                          verticalAlign="bottom"
                          align="center"
                          wrapperStyle={{ fontSize: 14, marginTop: 8, paddingBottom: 8 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            {/* SECOND ROW: Medicine Category Distribution (full width) */}
            <Grid item xs={12}>
              <Card sx={{ height: CARD_HEIGHT, minHeight: CARD_HEIGHT, display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 2, overflow: 'hidden' }}>
                  <Typography variant="h4" sx={{ mb: 2, fontSize: 22 }}>Medicine Category Distribution</Typography>
                  <Box sx={{
                    flex: 1, display: 'flex', flexDirection: 'row',
                    alignItems: 'center', justifyContent: 'center', minHeight: 0
                  }}>
                    <Box sx={{ width: { xs: '60%', md: '40%', lg: '30%' }, height: CHART_HEIGHT, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={reportData.categoryData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={PIE_OUTER_RADIUS}
                            innerRadius={45}
                            paddingAngle={2}
                            minAngle={5}
                            labelLine={false}
                            label={false}
                          >
                            {reportData.categoryData.map((entry, index) => (
                              <Cell key={`cat-cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={value => [`${value} items`, 'Quantity']} />
                        </PieChart>
                      </ResponsiveContainer>
                    </Box>
                    <CustomLegend data={reportData.categoryData} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      )}
    </Box>
  );
}

export default ReportGeneration;

















// import React, { useState, useEffect } from 'react';
// import {
//   Box,
//   Typography,
//   Grid,
//   Card,
//   CardContent,
//   CircularProgress,
//   Alert,
//   Snackbar
// } from '@mui/material';
// import {
//   BarChart,
//   Bar,
//   PieChart,
//   Pie,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
//   ResponsiveContainer,
//   Cell
// } from 'recharts';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
// import axios from 'axios';

// const COLORS = ['#3498db', '#2ecc71', '#f39c12', '#e74c3c', '#9b59b6', '#1abc9c', '#34495e', '#d35400', '#27ae60', '#8e44ad'];

// function ReportGeneration() {
//   const [reportData, setReportData] = useState({
//     stockData: [],
//     categoryData: [],
//     feedbackData: [],
//     orderStatusData: []
//   });
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const BASE_URL = 'http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/medicines';
//   const FEEDBACK_URL = 'http://localhost:9090/Pharmachy-Admin-Micro-Service-PMS/feedbacks';
//   const ORDER_URL = 'http://localhost:9090/Orders-Micro-Service-PMS/orders';

//   const fetchReportData = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const [medicinesResponse, feedbacksResponse, ordersResponse] = await Promise.all([
//         axios.get(`${BASE_URL}/all`),
//         axios.get(FEEDBACK_URL),
//         axios.get(`${ORDER_URL}/all`)
//       ]);

//       const medicines = medicinesResponse.data;
//       const feedbacks = feedbacksResponse.data;
//       const orders = ordersResponse.data;

//       const stockData = processStockData(medicines);
//       const categoryData = processCategoryData(medicines);
//       const feedbackData = processFeedbackData(feedbacks);
//       const orderStatusData = processOrderStatusData(orders);

//       setReportData({
//         stockData,
//         categoryData,
//         feedbackData,
//         orderStatusData
//       });
//     } catch (error) {
//       console.error('Failed to fetch report data', error);
//       setError('Failed to fetch report data.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const processStockData = (medicines) => {
//     const stockLevels = {};
//     medicines.forEach(medicine => {
//       const level = medicine.stockStatus || 'Unknown';
//       stockLevels[level] = (stockLevels[level] || 0) + 1;
//     });
//     return Object.entries(stockLevels).map(([name, value]) => ({ name, value }));
//   };

//   const processCategoryData = (medicines) => {
//     const categories = {};
//     medicines.forEach(medicine => {
//       const category = medicine.medicine.category;
//       categories[category] = (categories[category] || 0) + 1;
//     });
//     return Object.entries(categories).map(([name, value]) => ({ name, value }));
//   };

//   const processFeedbackData = (feedbacks) => {
//     return [1, 2, 3, 4, 5].map(rating => ({
//       rating,
//       count: feedbacks.filter(fb => fb.rating === rating).length
//     }));
//   };

//   const processOrderStatusData = (orders) => {
//     const statusCount = {};
//     orders.forEach(order => {
//       const status = order.order_status || 'Unknown';
//       statusCount[status] = (statusCount[status] || 0) + 1;
//     });
//     return Object.entries(statusCount).map(([name, value]) => ({ name, value }));
//   };

//   useEffect(() => {
//     fetchReportData();
//   }, []);

//   return (
//     <LocalizationProvider dateAdapter={AdapterDateFns}>
//       <Box className="p-8 bg-gray-50 min-h-screen">
//         <Typography variant="h2" gutterBottom className="font-bold text-gray-800 flex items-center gap-3" sx={{ mb: 5 }}>
//           Pharmacy Reports
//         </Typography>

//         {loading ? (
//           <Box className="flex justify-center items-center h-96">
//             <CircularProgress size={60} />
//           </Box>
//         ) : error ? (
//           <Alert severity="error">{error}</Alert>
//         ) : (
//           <Grid container spacing={6}>
//             {/* Stock Status Chart */}
//             <Grid item xs={12} md={6}>
//               <Card className="shadow-lg rounded-xl transition-all hover:shadow-2xl" sx={{ height: '650px' }}>
//                 <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 3 }}>
//                   <Typography variant="h4" className="font-semibold text-gray-700 mb-4">Stock Status Distribution</Typography>
//                   <Box sx={{ flexGrow: 1, width: '100%' }}>
//                     <ResponsiveContainer width="100%" height="100%">
//                       <BarChart data={reportData.stockData} margin={{ top: 20, right: 30, left: 30, bottom: 20 }}>
//                         <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
//                         <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#e0e0e0' }} fontSize={14} />
//                         <YAxis tickLine={false} axisLine={{ stroke: '#e0e0e0' }} fontSize={14} />
//                         <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '8px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)', fontSize: '14px' }} />
//                         <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '16px' }} />
//                         <Bar dataKey="value" name="Count" barSize={100} radius={[15, 15, 0, 0]}>
//                           {reportData.stockData.map((entry, index) => (
//                             <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//                           ))}
//                         </Bar>
//                       </BarChart>
//                     </ResponsiveContainer>
//                   </Box>
//                 </CardContent>
//               </Card>
//             </Grid>

//             {/* Category Distribution Chart */}
//             <Grid item xs={12} md={6}>
//               <Card className="shadow-lg rounded-xl transition-all hover:shadow-2xl" sx={{ height: '650px' }}>
//                 <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 3 }}>
//                   <Typography variant="h4" className="font-semibold text-gray-700 mb-4">Medicine Category Distribution</Typography>
//                   <Box sx={{ flexGrow: 1, width: '100%' }}>
//                     <ResponsiveContainer width="100%" height="100%">
//                       <PieChart>
//                         <Pie
//                           data={reportData.categoryData}
//                           dataKey="value"
//                           nameKey="name"
//                           cx="50%"
//                           cy="50%"
//                           outerRadius={220}
//                           innerRadius={90}
//                           paddingAngle={3}
//                           label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
//                         >
//                           {reportData.categoryData.map((entry, index) => (
//                             <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//                           ))}
//                         </Pie>
//                         <Tooltip formatter={(value) => [`${value} items`, 'Quantity']} />
//                         <Legend layout="horizontal" verticalAlign="bottom" align="center" />
//                       </PieChart>
//                     </ResponsiveContainer>
//                   </Box>
//                 </CardContent>
//               </Card>
//             </Grid>

//             {/* Feedback Rating Chart */}
//             <Grid item xs={12} md={6}>
//               <Card className="shadow-lg rounded-xl transition-all hover:shadow-2xl" sx={{ height: '650px' }}>
//                 <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 3 }}>
//                   <Typography variant="h4" className="font-semibold text-gray-700 mb-4">Feedback Rating Distribution</Typography>
//                   <Box sx={{ flexGrow: 1, width: '100%' }}>
//                     <ResponsiveContainer width="100%" height="100%">
//                       <BarChart data={reportData.feedbackData} margin={{ top: 20, right: 30, left: 30, bottom: 20 }}>
//                         <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
//                         <XAxis dataKey="rating" label={{ value: 'Rating Stars', position: 'insideBottom', offset: -5 }} />
//                         <YAxis allowDecimals={false} label={{ value: 'Number of Feedbacks', angle: -90, position: 'insideLeft', dy: 60 }} />
//                         <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '8px' }} />
//                         <Legend wrapperStyle={{ paddingTop: '20px' }} />
//                         <Bar dataKey="count" name="Count" barSize={100} className="rounded-t-lg" radius={[12, 12, 0, 0]}>
//                           {reportData.feedbackData.map((entry, index) => (
//                             <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//                           ))}
//                         </Bar>
//                       </BarChart>
//                     </ResponsiveContainer>
//                   </Box>
//                 </CardContent>
//               </Card>
//             </Grid>

//             {/* Order Status Chart */}
//             <Grid item xs={12} md={6}>
//               <Card className="shadow-lg rounded-xl transition-all hover:shadow-2xl" sx={{ height: '650px' }}>
//                 <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', p: 3 }}>
//                   <Typography variant="h4" className="font-semibold text-gray-700 mb-4">Order Status Distribution</Typography>
//                   <Box sx={{ flexGrow: 1, width: '100%' }}>
//                     <ResponsiveContainer width="100%" height="100%">
//                       <PieChart>
//                         <Pie
//                           data={reportData.orderStatusData}
//                           dataKey="value"
//                           nameKey="name"
//                           cx="50%"
//                           cy="50%"
//                           outerRadius={220}
//                           innerRadius={90}
//                           paddingAngle={3}
//                           label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
//                         >
//                           {reportData.orderStatusData.map((entry, index) => (
//                             <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
//                           ))}
//                         </Pie>
//                         <Tooltip formatter={(value) => [`${value} orders`, 'Count']} />
//                         <Legend layout="horizontal" verticalAlign="bottom" align="center" />
//                       </PieChart>
//                     </ResponsiveContainer>
//                   </Box>
//                 </CardContent>
//               </Card>
//             </Grid>
//           </Grid>
//         )}
//       </Box>
//     </LocalizationProvider>
//   );
// }

// export default ReportGeneration;




