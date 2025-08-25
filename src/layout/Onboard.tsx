import type { ReactNode } from "react";
import bgImg from "../assets/bgImage.png";
import { FaCheck } from "react-icons/fa";

const Onboard = ({ children }: { children: ReactNode }) => {
  return (
    <div className="w-screen min-h-screen bg-white flex">
      {/* Left Side with background image - 50% width */}
      <div
        className="hidden md:flex w-1/2 items-center justify-center bg-cover bg-center relative"
        style={{ backgroundImage: `url(${bgImg})` }}
      >
        {/* Green overlay content positioned at bottom */}
        <div
          className="absolute bottom-0 left-0 right-0 p-16 text-white rounded-t-4xl"
          style={{
            background: "linear-gradient(to top, #1d4d4f 0%, #1a4547 85%, transparent 100%)",
          }}
        >
          <h1 className="text-lg font-bold mb-4 font-Montserrat">
            Smart Livestock Management
          </h1>
          <ul className="space-y-2 sm:space-y-3">
            <li className="flex items-start">
              <FaCheck className="mr-2 text-[#7BAF50] mt-2 flex-shrink-0" />
              <span className="text-[18px]">Keep detailed digital records for each animal: unique IDs, breed, and age.</span>
            </li>
            <li className="flex items-start">
              <FaCheck className="mr-2 text-[#7BAF50] mt-2 flex-shrink-0" />
              <span className="text-[18px]">Easily log sicknesses, treatments, and vaccination schedules to keep your herd healthy and prevent outbreaks.</span>
            </li>
            <li className="flex items-start">
              <FaCheck className="mr-2 text-[#7BAF50] mt-2 flex-shrink-0" />
              <span className="text-[18px]">Access comprehensive reports on herd performance, allowing you to make informed choices for improved profitability.</span>
            </li>
          </ul>
          <p className="text-right mt-6 font-Montserrat">Next</p>
        </div>
      </div>

      {/* Right Side (Children Content) - 50% width */}
      <div className="w-full md:w-1/2 flex items-center p-6 bg-white">
        <div className="w-full max-w-md p-8">{children}</div>
      </div>
    </div>
  );
};

export default Onboard;