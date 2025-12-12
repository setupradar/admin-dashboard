import ButtonLoader from "./ButtonLoader";

const OnboardButton = ({
  text,
  disable,
  click,
  type,
  loading,
  className = "",
  icon,
}: {
  text: string | React.ReactNode;
  type?: "button" | undefined | "submit" | "reset";
  disable?: boolean;
  loading?: boolean;
  click?: () => void;
  className?: string;
  icon?: React.ReactNode;
}) => {
  return (
    <button
      className={`w-full flex justify-center items-center text-sm rounded-md py-3 mt-4 font-normal gap-2
      ${disable || loading ? "bg-[#CADFB9]" : "bg-[#1D4D4F]"} 
      ${className}`}
      disabled={loading || disable}
      onClick={click}
      type={type ?? "button"}
    >
      {icon}
      {loading && <ButtonLoader />}
      {text}
    </button>
  );
};

export default OnboardButton;




// import ButtonLoader from "./ButtonLoader"
// const OnboardButton = ({
//   text,
//   disable,
//   click,
//   type,
//   loading,
//   className = "",
//   icon,
// }: {
//   text: string | React.ReactNode;
//   type?: "button" | undefined | "submit" | "reset";
//   disable?: boolean;
//   loading?: boolean;
//   click?: () => void;
//   className?: string;
//   icon?: React.ReactNode;
// }) => {
//   return (
//     <div>
//     <button
//       className={`w-full flex justify-center items-center text-sm rounded-md py-3 mt-4 font-normal gap-2 
//       ${disable || loading ? "bg-[#CADFB9]" : "bg-[#1D4D4F]"} 
//       ${className}`}
//       disabled={loading || disable}
//       onClick={click}
//       type={type ?? "button"}
//     >
//       {icon}
//       {loading && <ButtonLoader />}
//       {text}
//     </button>
//     </div>
//   );
// };

// export default OnboardButton;
