import { useState, useRef } from "react";
import OnboardButton from "../components/OnboardButton";

interface FeedbackPopupProps {
  show: boolean;
  onClose: () => void;
  name: string;
}

const FeedbackPopup = ({ show, onClose, name }: FeedbackPopupProps) => {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef<HTMLDivElement | null>(null);

  if (!show) return null;

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    let newRating = Math.ceil((x / width) * 5);
    if (newRating < 1) newRating = 1;
    if (newRating > 5) newRating = 5;
    setRating(newRating);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    handleMouseMove(e);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onMouseMove={handleMouseMove}
    >
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-lg p-6">
        <h2 className="text-lg font-semibold mb-1">Rate {name}</h2>
        <p className="text-sm text-gray-500 mb-6">
          Your feedback helps us ensure quality veterinary services for your farm.
        </p>

        {/* ⭐ Drag Star Rating */}
        <div className="mb-6">
          <div
            ref={sliderRef}
            className="relative h-6 bg-green-50 rounded-full flex items-center cursor-pointer select-none"
            onMouseDown={handleMouseDown}
          >
            {/* Track fill */}
            <div
              className="absolute left-0 top-0 h-full bg-yellow-300 rounded-full transition-all duration-200"
              style={{ width: `${(rating / 5) * 100}%` }}
            ></div>

            {/* Star Icon */}
            <div
              className="absolute top-1/2 transform -translate-y-1/2 text-yellow-500 text-3xl"
              style={{
                left: `calc(${(rating / 5) * 100}% - 14px)`,
                transition: isDragging ? "none" : "left 0.2s ease",
              }}
            >
              ★
            </div>

            {/* Drag text */}
            <p className="absolute right-3 text-xs text-gray-400">
              Drag star to rate your experience
            </p>
          </div>

          {rating > 0 && (
            <p className="text-sm mt-2 text-gray-600 text-center">
              {rating} {rating === 1 ? "Star" : "Stars"}
            </p>
          )}
        </div>

        {/* 📝 Comment box */}
        <div className="mb-5">
          <label className="block text-sm font-semibold mb-1">Your comments</label>
          <textarea
            className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:ring-1 focus:ring-[#7BAF50] placeholder:text-gray-400"
            placeholder="E.g. She was very responsive and provided clear instructions for treating the sick calf."
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          ></textarea>
        </div>

        {/* 🔘 Buttons - Exact halves */}
        <div className="grid grid-cols-2 gap-3">
          <OnboardButton
            text="Cancel"
            className="bg-white border border-gray-300 text-gray-600 hover:bg-gray-100"
            click={onClose}
          />
          <OnboardButton
            text="Send feedback"
            className="!bg-[#1B4D3E] text-white hover:opacity-90"
            click={() => {
              console.log({ rating, comment });
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default FeedbackPopup;



// import { useState, useRef } from "react";
// import OnboardButton from "../components/OnboardButton";


// interface FeedbackPopupProps {
//   show: boolean;
//   onClose: () => void;
//   name: string;
// }

// const FeedbackPopup = ({ show, onClose, name }: FeedbackPopupProps ) => {
//   const [rating, setRating] = useState(0);
//   const [comment, setComment] = useState("");
//   const [isDragging, setIsDragging] = useState(false);
//   const sliderRef = useRef<HTMLDivElement | null>(null);

//   if (!show) return null;

//   const handleMouseMove = (e: React.MouseEvent) => {
//     if (!isDragging || !sliderRef.current) return;
//     const rect = sliderRef.current.getBoundingClientRect();
//     const x = e.clientX - rect.left;
//     const width = rect.width;
//     let newRating = Math.ceil((x / width) * 5);
//     if (newRating < 1) newRating = 1;
//     if (newRating > 5) newRating = 5;
//     setRating(newRating);
//   };

//   const handleMouseDown = (e: React.MouseEvent) => {
//     setIsDragging(true);
//     handleMouseMove(e);
//   };

//   const handleMouseUp = () => {
//     setIsDragging(false);
//   };

//   return (
//     <div
//       className="fixed inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm z-50"
//       onMouseUp={handleMouseUp}
//       onMouseLeave={handleMouseUp}
//       onMouseMove={handleMouseMove}
//     >
//       <div className="bg-white rounded-2xl shadow-lg w-full max-w-lg p-6">
//         <h2 className="text-lg font-semibold mb-1">Rate {name}</h2>
//         <p className="text-sm text-gray-500 mb-6">
//           Your feedback helps us ensure quality veterinary services for your farm.
//         </p>

//         {/* ⭐ Drag Star Rating */}
//         <div className="mb-6">
//           <div
//             ref={sliderRef}
//             className="relative h-6 bg-green-50 rounded-full flex items-center cursor-pointer select-none"
//             onMouseDown={handleMouseDown}
//           >
//             {/* Track fill */}
//             <div
//               className="absolute left-0 top-0 h-full bg-yellow-300 rounded-full transition-all duration-200"
//               style={{ width: `${(rating / 5) * 100}%` }}
//             ></div>

//             {/* Star Icon */}
//             <div
//               className="absolute top-1/2 transform -translate-y-1/2 text-yellow-500 text-3xl"
//               style={{
//                 left: `calc(${(rating / 5) * 100}% - 14px)`,
//                 transition: isDragging ? "none" : "left 0.2s ease",
//               }}
//             >
//               ★
//             </div>

//             {/* Drag text */}
//             <p className="absolute right-3 text-xs text-gray-400">
//               Drag star to rate your experience
//             </p>
//           </div>

//           {rating > 0 && (
//             <p className="text-sm mt-2 text-gray-600 text-center">
//               {rating} {rating === 1 ? "Star" : "Stars"}
//             </p>
//           )}
//         </div>

//         {/* 📝 Comment box */}
//         <div className="mb-5">
//           <label className="block text-sm font-semibold mb-1">Your comments</label>
//           <textarea
//             className="w-full rounded-lg border border-gray-300 p-3 text-sm outline-none focus:ring-1 focus:ring-[#7BAF50] placeholder:text-gray-400"
//             placeholder="E.g. She was very responsive and provided clear instructions for treating the sick calf."
//             rows={4}
//             value={comment}
//             onChange={(e) => setComment(e.target.value)}
//           ></textarea>
//         </div>

//         {/* 🔘 Buttons */}
//         <div className="flex gap-3">
//           <OnboardButton
//             text="Cancel"
//             className="w-1/2 bg-white border border-gray-300 text-gray-600 hover:bg-gray-100"
//             click={onClose}
//           />
//           <OnboardButton
//             text="Send feedback"
//             className="w-1/2 !bg-[#1B4D3E] text-white hover:opacity-90"
//             click={() => {
//               console.log({ rating, comment });
//               onClose();
//             }}
//           />
//         </div>
//       </div>
//     </div>
//   );
// };

// export default FeedbackPopup;