import type { FC, ReactNode } from "react";
import good from '../assets/Vector.png'
import OnboardButton from "../components/OnboardButton";
import { useNavigate } from "react-router-dom";


type modalType = {
  title: string;
  open: boolean;
};

const AccountSuccessModal: FC<modalType> = ({ title, open}) => {
  const navigate = useNavigate();
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-8">
      <div className="bg-white p-8 rounded-lg w-full max-w-lg overflow-hidden">
        <div className="flex justify-center mb-4">
           <img src={good} alt="mark-good" className="text-center w-12 h-12"/>
        </div>
        <div className="p-6">
          <p className="text-sm font-semibold mb-4 text-[#1D4D4F]">{title}</p>
          <OnboardButton
            text="Continue to payments"
            type="button"
            click={() => {
              navigate("/AccountSecurity");
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default AccountSuccessModal;
