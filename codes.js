// The lists the checker uses. To add a code, add one line here.
// Where each code comes from is explained in PLAN.md, section 1.

// ---------- State codes (characters 7 and 8 of a CIN) ----------

const STATES = {
  AN: "Andaman and Nicobar Islands",
  AP: "Andhra Pradesh",
  AR: "Arunachal Pradesh",
  AS: "Assam",
  BR: "Bihar",
  CH: "Chandigarh",
  CT: "Chhattisgarh",
  DD: "Dadra and Nagar Haveli and Daman and Diu",
  DL: "Delhi",
  DN: "Dadra and Nagar Haveli and Daman and Diu",
  GA: "Goa",
  GJ: "Gujarat",
  HP: "Himachal Pradesh",
  HR: "Haryana",
  JH: "Jharkhand",
  JK: "Jammu and Kashmir",
  KA: "Karnataka",
  KL: "Kerala",
  LD: "Lakshadweep",
  LH: "Ladakh",
  MH: "Maharashtra",
  ML: "Meghalaya",
  MN: "Manipur",
  MP: "Madhya Pradesh",
  MZ: "Mizoram",
  NL: "Nagaland",
  PB: "Punjab",
  PN: "Maharashtra (Pune office)",
  PY: "Puducherry",
  RJ: "Rajasthan",
  SK: "Sikkim",
  TN: "Tamil Nadu",
  TR: "Tripura",
  TZ: "Tamil Nadu (Coimbatore office)",
  UP: "Uttar Pradesh",
  WB: "West Bengal",

  // Three states changed their code in 2023. Both codes are correct.
  OR: "Odisha",
  OD: "Odisha",
  TG: "Telangana",
  TS: "Telangana",
  UR: "Uttarakhand",
  UT: "Uttarakhand",

  // New offices since 16 February 2026.
  DC: "Delhi (Delhi-II office)",
  ME: "Maharashtra (Nagpur office)",
  MR: "Maharashtra (Navi Mumbai office)",
  UW: "Uttar Pradesh (Noida office)",
  WR: "West Bengal (Kolkata-II office)",
};

// ---------- Company types (characters 13 to 15 of a CIN) ----------
// "notListed" is for types that are not normally on a stock exchange.
// A CIN that starts with L and has such a type gets a warning.

const TYPES = {
  PTC: { name: "Private", notListed: "private companies" },
  PLC: { name: "Public" },
  OPC: { name: "One-person company", notListed: "one-person companies" },
  GOI: { name: "Government (central)" },
  SGC: { name: "Government (state)" },
  NPL: { name: "Not-for-profit (Section 8)", notListed: "not-for-profit companies" },
  FTC: { name: "Private, subsidiary of a foreign company", notListed: "private companies" },
  FLC: { name: "Public, subsidiary of a foreign company" },
  PLN: { name: "Public, Nidhi (members’ savings company)", notListed: "Nidhi companies" },
  ULL: { name: "Public, unlimited liability" },
  ULT: { name: "Private, unlimited liability", notListed: "private companies" },
  GAP: { name: "Public, limited by guarantee or an association", notListed: "guarantee companies" },
  GAT: { name: "Private, limited by guarantee or an association", notListed: "guarantee companies" },
};

// ---------- Common wrong codes ----------
// "fix" is offered as a button. Use it only when there is one clear answer.

const WRONG_CODES = {
  CG: { hint: "Chhattisgarh is CT in a CIN.", fix: "CT" },
  UK: { hint: "Uttarakhand is UT in a CIN, or UR in older ones." },
  LA: { hint: "Ladakh is LH in a CIN." },
  PVT: { hint: "Private companies use PTC.", fix: "PTC" },
};

// ---------- Real numbers that break the rules ----------
// These five exact numbers are in FileSure's public list of companies.

const ODD_BUT_REAL = {
  U63010RH2012PLC040995: "RH is not a known state code, but this exact number is on record.",
  U01407LA1997PTC011730: "LA is not a known state code, but this exact number is on record.",
  U45201GJ1994NIL023650: "NIL is not a known company type, but this exact number is on record.",
  U25209GJ1993NIL019235: "NIL is not a known company type, but this exact number is on record.",
  U99999MH1976PLC000000: "A registration number is not normally 000000, but this exact number is on record.",
};

// ---------- Years ----------

const FIRST_YEAR = 1850; // India's first law for registering companies
