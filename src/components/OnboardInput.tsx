type inputType = {
  value: string | number;
  placeholder: string;
  name: string;
  change: (e: any) => void;
  type?: string;
  showBor?: boolean;
  label?: string;
  error?: string;
  readOnly?: boolean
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
  readOnly
}) => {
  return (
    <div className={`${showBor ? "" : "mb-6"}`}>
      {label && (
        <label htmlFor="" className=" text-md font-bold text-[#FFF] font-Montserrat mb-1 block mt-4">
          {label}
        </label>
      )}
      <input
        type={type ?? "text"}
        value={value}
        placeholder={placeholder}
        onChange={change}
        name={name}
        readOnly={readOnly}
        required
        className={`border border-[#E2E2E1]/10  ${
          showBor ? "border-0" : "border-[#E2E2E1]10"
        } border-[#E2E2E1]/10 bg-[#292B2980] rounded-md p-4 w-full text-sm text-black  autofill:text-black placeholder-white`}
      />

      {error && <div className="text-red-600 text-sm">{error}</div>}
    </div>
  );
};

export default OnboardInput;
