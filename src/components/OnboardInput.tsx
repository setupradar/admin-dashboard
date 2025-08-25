type inputType = {
  value: string | number;
  placeholder: string;
  name: string;
  change: (e: any) => void;
  type?: string;
  showBor?: boolean;
  label?: string;
  error?: string;
};

const OnboardInput: React.FC<inputType> = ({
  value,
  change,
  placeholder,
  type,
  name,
  showBor,
  label,
  error,
}) => {
  return (
    <div className={`${showBor ? "" : "mb-6"}`}>
      {label && (
        <label htmlFor="" className=" text-md text-[#000000] font-Montserrat mb-2 block">
          {label}
        </label>
      )}
      <input
        type={type ?? "text"}
        value={value}
        placeholder={placeholder}
        onChange={change}
        name={name}
        required
        className={`${
          showBor ? "border-0" : "border-0"
        } border-inputColor bg-[#f1f1f1] rounded-md p-3 outline-none w-full text-sm text-[#000000] autofill:bg-[#f1f1f1] autofill:text-[#000000]`}
      />

      {error && <div className="text-red-600 text-sm">{error}</div>}
    </div>
  );
};

export default OnboardInput;
