import image1 from "../assets/vetdoc.png";
import image2 from "../assets/profile.png";
import image3 from "../assets/signinimage.png";
import image4 from "../assets/justcow.png";

export type LivestockTypes = {
  id: string;
  type: string;
  sex: string;
  age: string;
  weight: number;
  health: string;
  activity: string;
  createdBy: string;
  assignedTo: string;
  lastUpdated: string;
};

export const mockData: LivestockTypes[] = [
  {
    id: "ATAF121",
    type: "Cattle - Bunaji",
    sex: "Female",
    age: "3 yrs 5 mths",
    weight: 450,
    health: "Sick - Diarrhea",
    activity: "Vaccinated",
    createdBy: "Aisha Bello",
    assignedTo: "Mary Obinnaya",
    lastUpdated: "Jun. 14, 2025",
  },
  {
    id: "ATAF122",
    type: "Cattle - Red Sokoto",
    sex: "Male",
    age: "3 yrs 2 mths",
    weight: 450,
    health: "Healthy",
    activity: "Weight recorded",
    createdBy: "John Chukwuma",
    assignedTo: "John Chukwuma",
    lastUpdated: "Jun. 14, 2025",
  },
  {
    id: "ATAF123",
    type: "Cattle - Bunaji",
    sex: "Male",
    age: "3 yrs 2 mths",
    weight: 450,
    health: "Rec. from injury",
    activity: "Reported sick",
    createdBy: "Rukky Suleiman",
    assignedTo: "Rukky Suleiman",
    lastUpdated: "Jun. 14, 2025",
  },
];




export type FarmMemberType = {
  id: string;
  name: string;
  role: string;
  email?: string;
  phoneNumber: string;
  status: string;
  lastActive: string;
  image?: string; 
};

export const FarmMemberData: FarmMemberType[] = [
  {
    id: "1",
    name: "Aisha Bello",
    image: image2,
    role: "Farm Keeper",
    email: "aisha@example.com",
    phoneNumber: "08012345678",
    status: "Active",
    lastActive: "Jun. 14, 2025",
    
  },
  {
    id: "2",
    name: "John Chukwuma",
    image: image3,
    role: "Coworker",
    email: "john@example.com",
    phoneNumber: "08087654321",
    status: "Inactive",
    lastActive: "March. 14, 2025",
  },
  {
    id: "3",
    name: "Rukky Suleiman",
    role: "Farm Keeper",
    image: image4,
    email: "rukky@example.com",
    phoneNumber: "08011223344",
    status: "Active",
    lastActive: "July. 24, 2025",
  },
  {
    id: "4",
    name: "Mary Obinnaya",
    role: "Coworker",
    image: image1,
    email: "mary@example.com",
    phoneNumber: "08099887766",
    status: "Active",
    lastActive: "Oct. 12, 2025",
  },
];
