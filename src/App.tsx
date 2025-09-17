import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Loader from './components/Loader';
import { lazy, Suspense } from 'react';
import { ToastContainer } from "react-toastify";
import SignIn from "./pages/onboarding/SignIn";
import EmailComponent from "./components/AuthComponent/EmailPackage";
import AccountSecurity from "./components/AuthComponent/AccountSecurity";
import SignUp from "./pages/onboarding/SignUp";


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
      </Routes>
    </Router>
   
  )
}

export default App
