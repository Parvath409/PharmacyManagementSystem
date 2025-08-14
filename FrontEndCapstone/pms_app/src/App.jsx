import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

//import AdminDashboard from "./AdminDashBoard";
// import PatientsTable from "./Patient/PatientsTable";
// import FeedbackTable from "./Patient/FeedbackTable";
// import DashboardLayout from "./Patient/DashboardLayout";
// import AdminDashboard from "./AdminNew/AdminDashboard";
// import PharmacyAdminDashboard from "./PharmacyAdmin/Main";
// import  AdminDashboard from "./AdminNew/AdminDashboard";
// import PatientDashboard from "./Patient/PatientDashboard";
import PharmacyInchargeDashboard from "./PharmacyIncharge/Main";
import Login from "./Login";
import PatientRegistrationForm from "./Patient/Registrationform";



function App() {
  return (
    // <Router>
    //   <AdminLayout>
    //     <Routes>
    //       <Route path="/admin/roles" element={<RolesPage />} />
    //       <Route path="/admin/employees" element={<EmployeesPage />} />
    //     </Routes>
    //   </AdminLayout>
    // </Router>
    <>
      {/* <PatientDashboard /> */}
       {/* <AdminDashboard /> */}
       {/* <PatientsTable/> */}
       {/* <DashboardLayout>
         <FeedbackTable/>
       </DashboardLayout> */}

       {/* <Router>
      <DashboardLayout>
        <Routes>
          <Route path="/" element={<PatientsTable />} />
          <Route path="/feedbacks" element={<FeedbackTable />} /> */}
          {/* <Route path="/error" element={<Navigate to="/patients" />} /> */}
        {/* </Routes>
       
      </DashboardLayout>
    </Router> */}
       {/* <AdminDashboard/> */}
       {/* <PharmacyAdminDashboard/> */}
       {/* <PharmacyInchargeDashboard/> */}
       <Login />
      {/* <PatientRegistrationForm /> */}
        

    </>
  );
}

export default App;
