import { useState, useEffect } from "react";
import PageLayout from "../layout/PageLayout";
import OnboardInput from "../components/OnboardInput";
import bgphoneimage from "../assets/phonebg.png";
import { ChevronRight, Clock, Info, InfoIcon, Send, Shield, Zap } from "lucide-react";

const PushNotificationPage = () => {
  const [formData, setFormData] = useState({
    title: "",
    message: "",
  });

  const [time, setTime] = useState<string>("");
  const [sendType, setSendType] = useState<"now" | "later">("now");
  const [selectedAudience, setSelectedAudience] = useState<string[]>([]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const toggleAudience = (segment: string) => {
    setSelectedAudience((prev) =>
      prev.includes(segment)
        ? prev.filter((s) => s !== segment)
        : [...prev, segment]
    );
  };

  const segments = [
    "All Users",
    "Free Users",
    "Premium Users",
    "Nigerian Users",
    "International",
  ];

  return (
    <PageLayout>
      <div className=" min-h-screen text-white p-6">
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-6">
            <div className="bg-[#141414] p-6 rounded-xl">
              <h3  className="flex gap-3 items-center text-2xl font-semibold">
                <Send className="w-5 h-5 text-[#00F680]"/> Broadcast Message
              </h3>
              <p className="text-sm mt-2 max-w-2xl">Compose your notification message and define its core parameters. </p>
            

              <OnboardInput
                value={formData.title}
                name="title"
                placeholder="e.g., New Market Signal Detected!"
                change={handleChange}
                label="Notification Title"
              />

              <div>
                <label className="text-md font-bold text-white mb-1 block mt-4">
                  Message Body
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  maxLength={150}
                  placeholder="Enter the notification content here..."
                  className="w-full bg-[#292B2980] border border-[#E2E2E1]/10 text-black rounded-md p-4 outline-none text-sm placeholder-white" 
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span className="flex gap-2 items-center"><Info className="w-3 h-3" />Emojis are supported and encouraged.</span>
                  <span>{formData.message.length}/150</span>
                </div>
              </div>
            </div>

            <div className="bg-[#141414] p-6 rounded-xl">
              <h2 className="text-lg font-semibold mb-4">
                Target Audience
              </h2>

              <div className="grid grid-cols-2 gap-4">
                {segments.map((segment) => (
                  <div
                    key={segment}
                    onClick={() => toggleAudience(segment)}
                    className="flex justify-between items-center bg-[#292B2980] p-4 rounded-lg border border-[#E2E2E1]/10 cursor-pointer hover:bg-[#353735] transition-colors"
                  >
                    <span>{segment}</span>
                    <input
                      type="checkbox"
                      checked={selectedAudience.includes(segment)}
                      onChange={() => {}} // Keep onChange to avoid React warning, but onClick handles the toggle
                      onClick={(e) => e.stopPropagation()} // Prevent double toggling when clicking the checkbox itself
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#141414] p-6 rounded-xl">
              <h2 className="text-lg font-semibold mb-4">
                Delivery Schedule
              </h2>

              <div className="flex gap-4">
                <button
                  onClick={() => setSendType("now")}
                  className={`flex gap-3 items-center p-3 rounded-lg border ${
                    sendType === "now"
                      ? "bg-[#2196F3]/10 border-blue-500"
                      : "bg-[#0f172a] border-slate-600"
                  }`}
                >
                  <Zap className="w-5 h-5 text-[#2196F3]"/>
                  Send Immediately
                </button>

                <button
                  onClick={() => setSendType("later")}
                  className={`flex gap-3 items-center p-3 rounded-lg border text-white ${
                    sendType === "later"
                      ? "bg-[#0f172a] border-slate-600 "
                      : "bg-transparent border border-[#E2E2E1]"
                  }`}
                >
                  <Clock className="w-5 h-5 text-whie"/>
                  Schedule for Later
                </button>
              </div>
            </div>
            <div className="bg-[#141414] p-6 rounded-xl flex items-center">
              <div className="bg-[#E2E2E1]/30 rounded-full p-2">
                <InfoIcon className="w-5 h-5 text-white"/>
              </div>
              <div>
                <p className="font-semibold">Review your details</p>
                <p className="text-xs text-gray-400">
                  Notifications cannot be undone once sent.
                </p>
              </div>

              <button className="flex ml-auto items-center gap-3 bg-green-500 hover:bg-green-600 text-white font-semibold px-6 py-3 rounded-lg">
                Send Notification 
                <ChevronRight className="w-5 h-5 text-white"/>
              </button>
            </div>
          </div>

          <div className="bg-[#141414] border border-[#E2E2E1]/10 p-6 rounded-xl">
            <h2 className="text-lg font-semibold mb-4">
              Live Preview
            </h2>

            <div className="flex justify-center">
              <div className="w-72 h-[560px] bg-black rounded-[40px] p-4 relative shadow-2xl">
                <div
                  className="rounded-[30px] h-full relative overflow-hidden bg-gray-200 bg-center"
                  style={{
                    backgroundImage: `url(${bgphoneimage})`,
                  }}
                >
                <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]" />
                  <div className="text-center mt-10 relative z-10">
                    <p className="text-4xl font-semibold text-black">
                      {time}
                    </p>
                    <p className="text-sm text-gray-600">
                      {new Date().toLocaleDateString(undefined, {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="absolute top-40 left-4 right-4 bg-white rounded-xl p-4 shadow-lg z-10">
                    <p className="text-xs text-gray-500 font-semibold">
                      SETUPRADAR · now
                    </p>
                    <p className="font-semibold text-black">
                      {formData.title || "Notification Title"}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formData.message ||
                        "Your message content will appear here once you start typing..."}
                    </p>
                  </div>
                </div>
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-b-xl"></div>
              </div>
            </div>

            <div className="flex items-center bg-[#141414] border border-[#E2E2E1] p-2 gap-3 rounded-lg mt-3 ">
              <div className="bg-[#E2E2E1]/30 rounded-full p-2">
                <Shield className="w-5 h-5 text-white"/>
              </div>
              <div className="text-sm text-white">
                <h3 className="font-bold text-lg">Safe Broadcast Check</h3>
                <p>Our AI has sanned your message for potential span triggers or offensive content. All clear.</p>
             </div>
           </div> 
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default PushNotificationPage;