import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Loader from './components/Loader';
import { lazy, Suspense } from 'react';
import { ToastContainer } from "react-toastify";
import SignIn from "./pages/onboarding/SignIn";
import EmailComponent from "./components/AuthComponent/EmailPackage";
import AccountSecurity from "./components/AuthComponent/AccountSecurity";
import SignUp from "./pages/onboarding/SignUp";
import Dashboard from "./pages/Dashboard";
import { LivestockIcon } from "./components/Sidebar";
import Livestock from "./pages/Livestock";
import AddLivestock from "./components/LivestockComponent/AddLivestock";
import LivestockDetails from "./components/LivestockComponent/LivestockDetails";
import TaskManagement from "./pages/Tasks";


function App() {

  return (
    <Router>
      <div>
        <ToastContainer />
      </div>
      <Routes>
        <Route path="/" element={<EmailComponent />} />
        <Route path="/AccountSecurity" element={<AccountSecurity />} />
        <Route path="/Signup" element={<SignUp />} />
        <Route path="/SignIn" element={<SignIn />} />

        {/* USERS PAGE */}
        <Route path="/dashboard" element={<Dashboard/>} />
        <Route path="/livestock" element={<Livestock data={[]} />} />
        <Route path="/livestock/addlivestock" element={<AddLivestock />} />
        <Route path="/livestock/livestockdetails/:id/profile" element={<LivestockDetails />} />
        <Route path="/tasks" element={<TaskManagement />} />
      </Routes>
    </Router>
   
  )
}

export default App
