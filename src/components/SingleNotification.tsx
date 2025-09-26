import { useEffect, useRef, useState } from "react";
import profPic from "../assets/profile.png";
import { FaEllipsisH } from "react-icons/fa";
import { IoTrashOutline } from "react-icons/io5";
import { GoBellSlash } from "react-icons/go";
// import { postRequest } from "../utils/request";

// Define the prop types
interface NotificationProps {
  notification: {
    id: string;
    sender: string;
    message: string;
    time: string;
    isRead?: boolean;
  };
  onDelete: (id: string) => void;
}

const SingleNotification: React.FC<NotificationProps> = ({ notification, onDelete }) => {
  const [openOption, setOpenOption] = useState(false);
  const optionRef = useRef<HTMLDivElement>(null);

//   const deleteNotification = async () => {
//     try {
//       await postRequest(`users/notification/${notification.id}/delete`, {
//         userId: localStorage.getItem('userId'),
//       });
//       onDelete(notification.id); // Pass the string ID
//       setOpenOption(false);
//     } catch (err) {
//       console.error("Failed to delete notification:", err);
//     }
//   };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        optionRef.current &&
        !optionRef.current.contains(event.target as Node)
      ) {
        setOpenOption(false);
      }
    };

    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  return (
    <div className="flex-between py-3 px-2">
      <div className="flex-start gap-2">
        <img src={profPic} alt="" className="w-8 h-8 rounded-md" />
        <div className="text-xs w-3/5 truncate">
          <div className="flex-start">
            <span className="font-semibold">{notification.sender || "samuel "}{"  "}</span>
            {"  "} {notification.message}
          </div>
          <div className="text-secondText">{notification.time || "12:30pm"}</div>
        </div>
      </div>

      <div className="relative" ref={optionRef}>
        <FaEllipsisH
          onClick={() => setOpenOption(!openOption)}
          className="cursor-pointer"
        />

        {openOption && (
          <div className="absolute bg-white rounded-md shadow-xl p-2 right-4 top-full w-56">
            <div
            //  onClick={deleteNotification}
             className="flex-start gap-2 cursor-pointer p-2"
            >
              <IoTrashOutline className="text-black" />
              <div className="text-secondText text-[11px]">Delete</div>
            </div>

            <div className="flex-start gap-2 cursor-pointer p-2">
              <GoBellSlash className="text-black" />
              <div className="text-secondText text-[11px]">
                Turn off information about {notification.sender || "delete"}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SingleNotification;

