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
