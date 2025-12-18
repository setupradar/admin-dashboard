import { useState, type FC } from "react";
import OnboardButton from "../components/OnboardButton";
import lefttopimage from "../assets/leftdesign.png";
import righttopimage from "../assets/rightdesign.png";
import ButtonLoader from "../components/ButtonLoader";
import { useNavigate } from "react-router-dom";

type SuccessPopupProps = {
  open: boolean;
  title: string;
  farmTag?: string;
  message?: string;
  onClose: () => void;
  onViewList?: () => void;
  onAddAnother?: () => void;
  onSkip?: () => void;
};

const SuccessModal: FC<SuccessPopupProps> = ({
  open,
  title,
  farmTag,
  onClose,
  onViewList,
  onAddAnother,
  onSkip,
}) => {
  if (!open) return null;
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-8">
      <div className="relative bg-white p-8 rounded-lg w-full max-w-lg overflow-hidden text-center">
        {/* Decorative top images */}
        <img
          src={lefttopimage}
          alt="Left decoration"
          className="absolute top-0 left-0 w-35 h-auto"
        />
        <img
          src={righttopimage}
          alt="Right decoration"
          className="absolute top-0 right-0 w-35 h-auto"
        />

        {/* Check icon */}
        <div className="mb-4 mt-6">
          <div className="mx-auto w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              className="text-green-600"
            >
              <path
                d="M5 13l4 4L19 7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Title + Subtitle */}
        <h3 className="text-lg font-semibold text-[#1D4D4F]">{title}</h3>
        <p className="text-gray-600 mt-2">
          {farmTag
            ? `${farmTag}`
            : "Your animal has been added to your herd!"}
        </p>

        {/* Action Buttons */}
        {/* <div className="flex justify-center gap-4 mt-6">
          <button
            onClick={() => {
              onViewList?.();
              onClose();
            }}
            className="px-6 py-2 rounded-md border border-[#1D4D4F] text-[#1D4D4F]"
          >
            View Livestock List
          </button>

          <OnboardButton
            text="Add Another Livestock"
            click={() => {
              onAddAnother?.();
              onClose();
            }}
            className="px-6 py-2 rounded-md bg-[#1d4d4f] text-white"
          />
        </div> */}

        <div className="flex justify-end gap-4 mt-4">
          <OnboardButton
            click={() => navigate("/tasks")}
            className="flex-1 border border-[#1D4D4F] bg-transparent text-[#000]"
            type="button"
            text="View Task List"
          />
          <OnboardButton
            text={submitting ? <ButtonLoader /> : "Create Another task"}
            type="button"
             click={() => {
              onAddAnother?.();
              onClose();
            }}
            disable={submitting}
            className="flex-1 text-white bg-[#1D4D4F]"
          />
        </div>

        {/* Skip Link */}
        <p
          onClick={() => {
            onSkip?.();
            onClose();
          }}
          className="mt-4 text-sm text-[#1d4d4f] underline cursor-pointer"
        >
          Skip to dashboard
        </p>
      </div>
    </div>
  );
};

export default SuccessModal;