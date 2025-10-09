import { Activity, UserPlus, BellOff, ChevronRight } from "lucide-react";
import PageLayout from "../layout/PageLayout";
import badgepic from "../assets/Badge.png"
import cowoutline from '../assets/cowcross.png';
import cow from '../assets/justcow.png';
import invoiceoutline from '../assets/invoiceoutline.png'
import asanaoutline from '../assets/basil_asana-outline.png'


export default function dashboard() {
  return (
    <PageLayout>
        <div className="dashboard-container">
            <div className="p-6 bg-[#f9fefb] min-h-screen">
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Welcome, Aisha Bello!
                    </h1>
                    <p className="text-gray-600">
                        Complete your farm setup and enjoy smarter farm management.
                    </p>
                    </div>
                    <div className="bg-white border rounded-lg px-4 py-2 text-sm text-gray-700 shadow-sm">
                    <p>Today's date</p>
                    <p className="font-semibold">Jun. 15, 2025</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Section */}
                    <div className="lg:col-span-2 space-y-6">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {/* Total livestock */}
                        <div className="bg-white shadow rounded-xl overflow-hidden">
                            <div className="p-4">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium text-gray-500">
                                        Total livestock
                                    </p>
                                    <Activity className="w-5 h-5 text-gray-400" />
                                </div>
                                <h2 className="text-2xl font-bold mt-2 text-black">0</h2>
                                <p className="text-sm text-gray-500 flex items-center mt-2 gap-1">

                                <img src={badgepic} alt="" className="w-8 h-4" /> Add animals to view
                                </p>
                            </div>
                            
                            <div 
                                className="bg-[#F1F1F1] px-4 py-3 mt-2 rounded-b-xl"
                                onClick={()=> {
                                    console.log('preformance report route')
                                }}
                            >
                                <div className="flex justify-between items-center">
                                <p className="text-sm text-black font-semibold hover:underline cursor-pointer">
                                    View performance report
                                </p>
                                <ChevronRight className="text-black" />
                                </div>
                            </div>
                        </div>

                        {/* Track health */}
                        <div className="bg-white shadow rounded-xl overflow-hidden">
                            <div className="p-4">
                                <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-gray-500">
                                    Track health
                                </p>
                                <Activity className="w-5 h-5 text-gray-400" />
                                </div>
                                <h2 className="text-2xl font-bold mt-2 text-black">0</h2>
                                <p className="text-sm text-gray-500 flex items-center mt-2 gap-1">
                                <img src={badgepic} alt="" className="w-8 h-4" /> No upcoming treatment
                                </p>
                            </div>
                            
                            <div 
                                className="bg-[#F1F1F1] px-4 py-3 mt-2 rounded-b-xl"
                                onClick={()=> {
                                    console.log('preformance report route')
                                }}
                            >
                                <div className="flex justify-between items-center">
                                <p className="text-sm text-black font-semibold hover:underline cursor-pointer">
                                    View health report
                                </p>
                                <ChevronRight className="text-black" />
                                </div>
                            </div>
                        </div>

                        {/* Total sales */}
                        <div className="bg-white shadow rounded-xl overflow-hidden">
                            <div className="p-4">
                                <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-gray-500">
                                    Total sales
                                </p>
                                <Activity className="w-5 h-5 text-gray-400" />
                                </div>
                                <h2 className="text-2xl font-bold mt-2 text-black">0</h2>
                                <p className="text-sm text-gray-500 flex items-center mt-2 gap-1">
                                <img src={badgepic} alt="" className="w-8 h-4" /> No record sales
                                </p>
                            </div>
                            
                            <div 
                                className="bg-[#F1F1F1] px-4 py-3 mt-2 rounded-b-xl"
                                onClick={()=> {
                                    console.log('preformance report route')
                                }}
                            >
                                <div className="flex justify-between items-center">
                                <p className="text-sm text-black font-semibold hover:underline cursor-pointer">
                                    View finances
                                </p>
                                <ChevronRight className="text-black" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Your Livestock */}
                    <div className="bg-white shadow rounded-xl p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-semibold text-gray-800">Your Livestock</h2>
                            <p className="text-sm text-[#1D4D4F] font-semibold hover:underline">
                                Add livestock  <ChevronRight className="text-black" />
                            </p>
                        </div>
                        <div className="flex flex-col items-center justify-center text-center text-gray-500 py-10">
                            <img    
                                src={cowoutline} 
                                className="text-4xl"
                            />
                            <p className="mt-2 text-sm">
                                Once you have added some animals we will be able to show you a
                                summary of them here.
                            </p>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-white shadow rounded-xl p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-semibold text-gray-800">Recent activity</h2>
                            <div className="flex flex-row">
                                <span className="text-sm text-gray-600 font-semibold">
                                    View farm activities <ChevronRight className="text-black" />
                                </span>
                            </div>
                        </div>
                        <div className="flex flex-col items-center justify-center text-center text-gray-500 py-10">
                            <img    
                                src={invoiceoutline} 
                                className="text-4xl"
                            />
                            <p className="mt-2 text-sm">No recent activity to display.</p>
                        </div>
                    </div>
                </div>

                    {/* Right Section */}
                    <div className="space-y-6">
                        {/* Upcoming Event */}
                        <div className="bg-white shadow rounded-xl overflow-hidden">
                            <div className="p-6">
                                <h2 className="font-semibold text-gray-800 mb-4">Upcoming event</h2>
                                <div className="flex flex-col items-center justify-center text-center text-gray-500 py-10">
                                    <BellOff className="w-10 h-10 text-gray-400 mb-2" />
                                    <p className="text-sm">No upcoming tasks or alerts yet</p>
                                </div>
                            </div>
                        <div 
                            className="bg-[#F1F1F1] px-4 py-3 mt-2 rounded-b-xl"
                            onClick={()=> {
                                console.log('preformance report route')
                            }}
                        >
                            <div className="flex justify-between items-center">
                                <p className="text-sm text-black font-semibold hover:underline cursor-pointer">
                                    View finances
                                </p>
                                <ChevronRight className="text-black" />
                            </div>
                        </div>
                    </div>

                    {/* Quick Access */}
                    <div className="bg-white shadow rounded-xl p-6">
                        <h2 className="font-semibold text-gray-800 mb-6">Quick access</h2>
                        <ul className="space-y-3">
                            <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                            <div className="flex items-center gap-4">
                                {/* Icon in rounded background */}
                                <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
                                 <img src={cow} className="w-5 h-5 text-white" />
                                </div>
                                {/* Text content */}
                                <div>
                                    <h3 className="font-semibold text-black text-sm">Add new livestock</h3>
                                    <p className="text-gray-500 text-xs mt-1">Manually or scan livestock ID</p>
                                </div>
                            </div>
                            <ChevronRight className="text-gray-400" size={16} />
                            </li>

                            {/* Item 2 */}
                            <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                            <div className="flex items-center gap-4">
                                {/* Icon in rounded background */}
                                <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
                                <UserPlus className="w-5 h-5 text-black" />
                                </div>
                                {/* Text content */}
                                <div>
                                <h3 className="font-semibold text-black text-sm">Assign farm role</h3>
                                <p className="text-gray-500 text-xs mt-1">Farm Keepers/co-workers</p>
                                </div>
                            </div>
                            <ChevronRight className="text-gray-400" size={16} />
                            </li>

                            {/* Item 3 */}
                            <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                            <div className="flex items-center gap-4">
                                {/* Icon in rounded background */}
                                <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
                                 <img src={asanaoutline} className="w-5 h-5 text-white" />
                                </div>
                                {/* Text content */}
                                <div>
                                    <h3 className="font-semibold text-black text-sm">Explore</h3>
                                    <p className="text-gray-500 text-xs mt-1">Rural development insights</p>
                                </div>
                            </div>
                            <span className="text-green-600 font-semibold text-lg">→</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
        </div>
    </PageLayout>
  );
}