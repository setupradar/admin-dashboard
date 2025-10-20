import ButtonLoader from "./ButtonLoader"

const OnboardButton = ({
  text,
  disable,
  click,
  type,
  loading,
  className,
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
    <div>
      <button
        className={`flex justify-center items-center text-sm text-[#000000] w-full rounded-md py-3 mt-4 font-normal flex-center gap-2${
          disable || loading ? "" : "opacity-100"
        } ${disable || loading ? "bg-[#CADFB9]" : "bg-[#7BAF50]"}  ${className}`}
        //  style={{
        //   backgroundColor: disable || loading ? '#CADFB9' : '#7BAF50'
        // }}
        disabled={loading || disable}
        onClick={click}
        type={type ?? "button"}
      >
        {icon}
        {loading && <ButtonLoader />}
        {text}
      </button>
    </div>
  );
};

export default OnboardButton;
