import { useNavigate } from "react-router-dom";
import onScanLogo from "../assets/tagqq_logo.png";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full h-cover bg-cover bg-no-repeat bg-[url('../../src/assets/Frame.png')]">
      <div className="flex flex-col justify-center items-center px-4 md:px-8">
        <img className="w-60" src={onScanLogo} alt="OnScan Logo" />

        <div className="text-center">
          {/* Heading */}
          <h2 className="lg:text-[66px] font-bold text-[rgba(0,0,0,0.67)] sm:text-[50px]">
            OnScan Because Every
            <br className="hidden md:block" />
            Second Counts.
          </h2>
        </div>

        <div className="flex flex-col items-center mb-4 md:px-4 sm:px-5">
          {/* Subtext */}
          <p className="text-lg md:text-xl text-center text-[rgba(0,0,0,0.67)] max-w-2xl mb-10">
            OnScan is a smart emergency QR platform designed to keep you and
            your loved ones safe.
            <br />
            Register your contact details and generate a unique QR code that can
            be scanned during emergencies to instantly access vital information
            like your emergency contacts or medical data.
            <br />
            <span className="block text-center mt-2">
              Simple. Secure. Reliable.
            </span>
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-col justify-center items-center space-y-5 mb-8">
          <button
            onClick={() => navigate("/signup")}
            className="px-15 py-3 rounded-full bg-white text-black text-lg font-semibold shadow-lg transition hover:border-white hover:bg-transparent hover:text-white border-2 border-white"
          >
            Sign Up
          </button>
          <div className="text-sm text-white font-[400]">Already a member?</div>
          <button
            onClick={() => navigate("/login")}
            className="px-15 py-3 rounded-full border-2 border-white text-white text-lg font-semibold hover:bg-white hover:text-black transition"
          >
            Sign In
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className="w-full flex justify-center items-center py-4 bg-transparent">
        <h2 className="text-[#3A6158] font-bold">Powered By Xtown</h2>
      </div>
    </div>
  );
};

export default Landing;
