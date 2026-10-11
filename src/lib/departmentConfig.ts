export interface DepartmentConfigType {
  ruleBasisOptions: string[];
  defaultWindowDays: number;
  longlistMultiplier: number;
  maxLonglist: number;
  minCostWeight: number;
  durationMin: number;
  durationMax: number;
  sectorList: string[];
}

export const DEPARTMENT_CONFIG: DepartmentConfigType = {
  ruleBasisOptions: [
    "GFR Rule 173(i) (central)",
    "Maharashtra State Innovative Startup Policy 2018",
    "Department's own procurement rules (explain in reason)",
  ],
  defaultWindowDays: 21,
  longlistMultiplier: 4,
  maxLonglist: 20,
  minCostWeight: 20,
  durationMin: 15,
  durationMax: 180,
  sectorList: [
    "Waste & Sanitation",
    "Water & Sewerage",
    "Urban Mobility",
    "Health Services",
    "Education & Skilling",
    "Agriculture & Rural",
    "Energy & Environment",
    "Public Safety & Disaster",
    "Citizen Services",
    "Finance & Revenue",
    "Other",
  ],
};

export function getDepartmentConfig(): DepartmentConfigType {
  return DEPARTMENT_CONFIG;
}
