import { useNavigate } from "react-router-dom";
import onScanLogo from "../../assets/tagqq_logo.png";
import backgroundImage from "../../assets/BG.png";
const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="relative w-full min-h-screen overflow-hidden">
      {/* Background Layer */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-50"
        style={{ backgroundImage: `url(${backgroundImage})`, zIndex: 0 }}
      ></div>

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-col justify-center items-center px-4 md:px-8 min-h-screen">
        <img
          className="w-30 sm:w-20 md:w-40 lg:w-60"
          src={onScanLogo}
          alt="OnScan Logo"
        />
        <div className="text-center">
          <h2 className="lg:text-[66px] font-bold text-[rgba(0,0,0,0.67)] sm:text-[50px]">
            OnScan Because Every
            <br className="hidden md:block" />
            Second Counts.
          </h2>
        </div>

        <div className="flex flex-col items-center mb-4 md:px-4 sm:px-5">
          <p className="text-sm sm:text-sm md:text-xl lg:text-lg text-center text-[rgba(0,0,0,0.67)] max-w-2xl mb-10">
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
      <div className="flex flex-col justify-center items-center space-y-3 mb-4 gap-3">
  <button
    onClick={() => navigate("/partner")}
    className="px-8 py-2 rounded-full bg-white text-black text-lg font-semibold shadow-lg transition hover:border-white hover:bg-transparent hover:text-white border-2 border-white"
  >
    Go to Partner Login
  </button>
  <div className="text-lg text-[rgba(0,0,0,0.67)] font-[600]">
    Are you an Admin?
  </div>
  <button
    onClick={() => navigate("/admin")}
    className="px-8 py-2 rounded-full border-2 border-white text-white text-lg font-semibold hover:bg-white hover:text-black transition"
  >
    Go to Admin Login
  </button>
</div>


        {/* Footer */}
        <div className="w-full flex justify-center items-center py-4 bg-transparent ">
          <h2 className="font-bold text-[rgba(0,0,0,0.67)]">
            Powered By Xtown
          </h2>
        </div>
      </div>
    </div>
  );
};

export default Landing;
