import React, { useState } from 'react'
import logo from '../../assets/logo.png'
import OnboardInput from '../OnboardInput'
import OnboardButton from '../OnboardButton'
import { useNavigate } from 'react-router-dom'
import { FaEye, FaEyeSlash } from 'react-icons/fa'
import OnboardSignup from '../../layout/OnboardSignup'

const AccountSecurity = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfPassword, setShowConfPassword] = useState(false);
    const [form, setForm] = useState({
        password: "",
        confirmPassword: "",
    });
    
    return (
        <OnboardSignup>
            <div className='w-full max-w-lg  px-4 sm:px-6 md:px-8 py-6 bg-white rounded-lg'>
                <div className='text-start mb-6'>
                    <img src={logo} alt="Agritech logo" className='w-12 h-12 mb-4'/>
                    <h3 className='text-2xl font-bold mb-2 font-Montserrat text-black'>Welcome again</h3>
                    <p className='text-black text-sm '>Let's Secure Your Account and Set Up Your Farm.</p>
                </div>
                <div>
                    <h4 className='text-black font-semibold mb-6'>Step 1/2: Account Security</h4>
                    <div className='w-full space-y-6'>
                        <div className="relative grid pass-grid rounded-md mt-4">
                            <OnboardInput
                                label="Password"
                                name="password"
                                placeholder="-------------"
                                value={form.password}
                                showBor={true}
                                type={showPassword ? "text" : "password"}
                                change={(e) => setForm({ ...form, password: e.target.value })}
                            />
                            <div
                                className="absolute right-2 bottom-4 text-black"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {!showPassword ? <FaEye /> : <FaEyeSlash />}
                            </div>
                        </div>

                        <div className="relative grid pass-grid border border-inputBorder rounded-md mt-4">
                            <OnboardInput
                                label="Confirm password"
                                name="confirmPassword"
                                placeholder="-------------"
                                showBor={true}
                                type={showConfPassword ? "text" : "password"}
                                value={form.confirmPassword}
                                change={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                            />
                            <div
                            className="absolute right-2 bottom-4 text-black"
                                onClick={() => setShowConfPassword(!showConfPassword)}
                            >
                                {!showConfPassword ? <FaEye /> : <FaEyeSlash />}
                            </div>
                        </div>

                        <OnboardButton
                            text="Next"
                            type="button"
                            click={() => {
                                navigate("/Signup");
                            }}
                        />
                    </div>
                </div>
            </div>
        </OnboardSignup>
    )
}

export default AccountSecurity