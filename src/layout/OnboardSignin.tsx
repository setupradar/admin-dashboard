import type { ReactNode } from "react";
import bgImg from "../assets/signinimage.png";
import contentlogin from "../assets/textcontent.png";

const OnboardSignin = ({ children }: { children: ReactNode }) => {
  return (
    <div className="w-screen min-h-screen bg-white flex">
      {/* Left Side with background image - 50% width */}
      <div
        className="hidden md:flex w-1/2 items-center justify-center bg-cover bg-center relative"
        style={{ backgroundImage: `url(${bgImg})` }}
      >
        {/* Overlay content positioned at bottom */}
        <div className="absolute bottom-0 w-full flex items-center justify-center">
          <img
            src={contentlogin}
            alt=""
            className="w-full h-1400 md:h-40 lg:h-155 "
          />
        </div>
      </div>

      {/* Right Side (Children Content) - 50% width */}
      <div className="w-full md:w-1/2 flex items-center p-6 bg-white">
        <div className="w-full max-w-md p-8">{children}</div>
      </div>
    </div>
  );
};

export default OnboardSignin;