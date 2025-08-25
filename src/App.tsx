import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Loader from './components/Loader';
import { lazy, Suspense } from 'react';
import { ToastContainer } from "react-toastify";
import SignIn from "./pages/onboarding/SignIn";
import EmailComponent from "./components/AuthComponent/EmailPackage";
import AccountSecurity from "./components/AuthComponent/AccountSecurity";
import FarmInformation from "./components/AuthComponent/FarmInformation";


function App() {

  return (
    <Router>
      <div>
        <ToastContainer />
      </div>
      <Routes>
        <Route path="/" element={<EmailComponent />} />
        <Route path="/AccountSecurity" element={<AccountSecurity />} />
        <Route path="/FarmInformation" element={<FarmInformation />} />
      </Routes>
    </Router>
   
  )
}

export default App
