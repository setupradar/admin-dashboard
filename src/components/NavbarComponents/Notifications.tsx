import { useEffect, useRef, useState } from "react";
import SingleNotification from "../SingleNotification";
import SectionLoader from "../SectionLoader";
import NoData from "../NoData";
import { GoBell } from "react-icons/go";
import { BellDot } from "lucide-react";

interface Notification {
  id: string; // Assuming the ID is a string
  sender: string;
  message: string;
  time: string;
  isRead?: boolean; 
}

const Notifications = () => {
  const notificationRef: any = useRef(null);
  const [openNotification, setOpenNotification] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

   useEffect(() => {
    setLoading(false);
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setOpenNotification(false);
      }
    };

    document.addEventListener("click", handleOutsideClick);

    return () => {
      document.removeEventListener("click", handleOutsideClick);
    };
  }, []);

    const handleDeleteNotification = (id: string) => {
     setNotifications((prev) => prev.filter((notif) => notif.id !== id));
    };

  return (
    <div>
      <div
        className="w-10 h-10 flex items-center justify-center relative"
        ref={notificationRef}
      >
        <BellDot
          className="text-2xl cursor-pointer"
          onClick={() => setOpenNotification(!openNotification)}
        />

        {openNotification && (
          <div className="absolute bg-white top-16 right-0 p-2 w-80 text-[15px] rounded-md shadow-lg flex flex-col">
            <div className="flex justify-between">
                {/* <div className="text-xl font-semibold mb-2">Notifications</div> */}
                <div
                  className="text-sm cursor-pointer text-black"
                >
                  Unread notification
                </div>
                <div 
                className="text-sm cursor-pointer text-black">
                  Mark all as read
                </div>
              </div>

              {loading ? (
                <SectionLoader />
              ) : notifications.length < 1 ? (
                <NoData />
              ) : (
                notifications.map((notification: any, idx: number) => (
                  <SingleNotification key={idx} notification={notification} onDelete={handleDeleteNotification} />
                ))
              )}

              {/* Centered "All Notifications" at the bottom */}
              {/* <div className="mt-2 pt-2 border-t text-center text-sm cursor-pointer text-rightButton">
                <span onClick={fetchAllNotifications}>All Notifications</span>
              </div> */}
            </div>
          )}
      </div>
    </div>
  )
}

export default Notifications;