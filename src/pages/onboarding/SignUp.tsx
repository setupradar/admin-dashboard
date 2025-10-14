import { useState } from 'react'
import Onboard from '../../layout/OnboardSignup'
import logo from '../../assets/logo.png'
import OnboardInput from '../../components/OnboardInput'
import OnboardButton from '../../components/OnboardButton'
import { useNavigate } from 'react-router-dom'
// import { FaEye, FaEyeSlash } from 'react-icons/fa'

const SignUp = () => {
    const navigate = useNavigate();
    // const [showPassword, setShowPassword] = useState(false);
    // const [showConfPassword, setShowConfPassword] = useState(false);
    const [form, setForm] = useState({
        farmName: "",
        farmAddress: "",
        country: "",
        state: "",
        town: "",
        zipCode: "",
        primaryFarmType: "",
    });
    
    return (
        <Onboard>
            <div className='w-full max-w-lg  px-4 sm:px-0 md:py-6 bg-white rounded-lg'>
                <div className='text-start mb-6'>
                    <img src={logo} alt="Agritech logo" className='w-12 h-12 mb-4'/>
                    <h3 className='text-2xl font-bold mb-2 font-Montserrat text-black'>Tell Us About Your Farm</h3>
                    <p className='text-black text-sm '>Sttep 2 of 2</p>
                </div>
                <div>
                    <h4 className='text-black font-semibold mb-6'>Step 2/2: Farm Information</h4>

                    <div className='w-full space-y-4'>
                        <OnboardInput
                            label="Farm Name"
                            name="farmName"
                            type='farmName'
                            placeholder="Enter your farm name"
                            value={form.farmName}
                            change={(e) => setForm({ ...form, farmName: e.target.value })}
                        />
                            
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <OnboardInput
                                label="Country"
                                name="country"
                                placeholder="Select your country"
                                type="country"
                                value={form.country}
                                change={(e) => setForm({ ...form, country: e.target.value })}
                                />
                            </div>
                            <div className="flex-1">
                                <OnboardInput
                                label="State"
                                name="state"
                                placeholder="Select your state"
                                type="state"
                                value={form.state}
                                change={(e) => setForm({ ...form, state: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="flex gap-4">
                            <div className="flex-1">
                                <OnboardInput
                                    label="Town"
                                    name="town"
                                    placeholder="Select your town"
                                    type='town'
                                    value={form.town}
                                    change={(e) => setForm({ ...form, town: e.target.value })}
                                />
                            </div>
                            <div className="flex-1">
                                <OnboardInput
                                    label="Zip Code"
                                    name="zipCode"
                                    placeholder="Eenter your zip code"
                                    type='zipCode'
                                    value={form.zipCode}
                                    change={(e) => setForm({ ...form,zipCode: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className='space-y-2'>
                            <OnboardInput
                                label="Primary Farm Type"
                                name="primaryFarmType"
                                type='primaryFarmType'
                                placeholder="select your primary farm type"
                                value={form.primaryFarmType}
                                change={(e) => setForm({ ...form, primaryFarmType:e.target.value })}
                            />
                            <p className="-mt-3 text-[#1D4D4F] font-Montserrat italic">Select as many as applies to your farm</p>
                        </div>
                        <OnboardButton
                            text="Next"
                            type="button"
                            click={() => {
                                navigate("/SignIn");
                            }}
                        />
                    </div>
                </div>
            </div>
        </Onboard>
    )
}

export default SignUp