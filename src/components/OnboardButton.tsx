import ButtonLoader from "./ButtonLoader"

const OnboardButton = ({
  text,
  disable,
  click,
  type,
  loading,
  className,
}: {
  text: string;
  type?: "button" | undefined | "submit" | "reset";
  disable?: boolean;
  loading?: boolean;
  click?: () => void;
  className?: string;
}) => {
  return (
    <div>
      <button
        className={`text-sm text-[#000000] w-full rounded-md py-3 mt-4 font-normal flex-center gap-2 ${
          disable || loading ? "" : "opacity-100"
        } ${disable || loading ? "bg-[#CADFB9]" : "bg-[#7BAF50]"}  ${className}`}
        //  style={{
        //   backgroundColor: disable || loading ? '#CADFB9' : '#7BAF50'
        // }}
        disabled={loading || disable}
        onClick={click}
        type={type ?? "button"}
      >
        {loading && <ButtonLoader />}
        {text}
      </button>
    </div>
  );
};

export default OnboardButton;
