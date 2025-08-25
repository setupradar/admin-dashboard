import ButtonLoader from "./ButtonLoader"

const OnboardButton = ({
  text,
  disable,
  click,
  type,
  loading,
}: {
  text: string;
  type?: "button" | undefined | "submit" | "reset";
  disable?: boolean;
  loading?: boolean;
  click?: () => void;
}) => {
  return (
    <div>
      <button
        className={`text-sm text-[#000000] w-full rounded-md py-3 mt-4 font-normal flex-center gap-2 ${
          disable || loading ? "" : "opacity-100"
        }`}
         style={{
          backgroundColor: disable || loading ? '#CADFB9' : '#7BAF50'
        }}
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
