import { rolesDatabase } from "./careerData";

export interface Mentor {
  id: string;
  name: string;
  subject: string;
  role: string;
  branch: "IT" | "CSE";
  email: string;
  rating: number;
  experience: string;
  pricePerSession: number;
  price: number;
  location: string;
  avatar: string;
}

export interface Booking {
  id: string;
  mentorId: string;
  mentorName: string;
  subject: string;
  date: string;
  time: string;
  status: "pending" | "confirmed" | "completed";
}

const predefinedMentors = [
  "Riddhi Srivastava", "Tanu Kushwaha", "Satyam Pandey", "Vishnu Dubey",
  "Juni Srivastava", "Abhay Pandey", "Abhijeet Gupta", "Aditya Gupta",
  "Satyam Gupta", "Adarsh Chauhan", "Srishti Singh",
];

const gorakhpurAreas = [
  "Indira Nagar, Gorakhpur", "Golghar, Gorakhpur", "Mohaddipur, Gorakhpur",
  "Bedi Hatha, Gorakhpur", "Padri Bazar, Gorakhpur", "Tara Mandal, Gorakhpur",
  "Maharaj Ganj, Gorakhpur",
];

const avatarColors = ["🟣", "🔵", "🟢", "🟠", "🔴"];

// ✅ Role mapping
const skillRoleMap: Record<string, string> = {
  react: "Frontend Developer",
  html: "Frontend Developer",
  css: "Frontend Developer",
  tailwind: "Frontend Developer",
  javascript: "Frontend Developer",
  typescript: "Frontend Developer",

  "node.js": "Backend Developer",
  nodejs: "Backend Developer",
  express: "Backend Developer",

  mongodb: "Full Stack Developer",
  mern: "Full Stack Developer",

  angular: "MEAN Stack Developer",

  sql: "Data Analyst",
  excel: "Data Analyst",
  "power bi": "Data Analyst",
  tableau: "Data Analyst",

  python: "Data Scientist",
  "machine learning": "Data Scientist",
  ml: "Data Scientist",
  "deep learning": "Data Scientist",
};

// ✅ STRICT IT / CSE mapping
const skillBranchMap: Record<string, "IT" | "CSE"> = {
  react: "CSE",
  html: "CSE",
  css: "CSE",
  javascript: "CSE",
  typescript: "CSE",
  "node.js": "CSE",
  nodejs: "CSE",
  express: "CSE",
  mongodb: "CSE",
  mern: "CSE",
  angular: "CSE",

  sql: "IT",
  excel: "IT",
  "power bi": "IT",
  tableau: "IT",
  python: "IT",
  "machine learning": "IT",
  ml: "IT",
  "deep learning": "IT",
};

function getSkillRole(skill: string): string {
  return skillRoleMap[skill.toLowerCase().trim()] || `${skill} Specialist`;
}

// ✅ FIXED + DEBUGGED branch function
function getSkillBranch(skill: string): "IT" | "CSE" {
  const key = skill.toLowerCase().trim();

  if (!skillBranchMap[key]) {
    console.warn("⚠️ Unknown skill detected:", skill);
  }

  return skillBranchMap[key] || "CSE";
}

// ✅ Email generator
function generateEmail(name: string): string {
  return name.toLowerCase().replace(/\s+/g, ".") + "@growguide.com";
}

function buildSkillWeightMap(): Map<string, number> {
  const map = new Map<string, number>();
  for (const role of rolesDatabase) {
    for (const s of role.requiredSkills) {
      const key = s.name.toLowerCase();
      map.set(key, (map.get(key) || 0) + s.weight);
    }
  }
  return map;
}

function seededRandom(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash % 1000) / 1000;
}

export function generateMentorsForSkills(
  missingSkills: { name: string }[]
): Mentor[] {
  if (!missingSkills.length) return [];

  const weightMap = buildSkillWeightMap();

  const mentors: (Mentor & { score: number })[] = missingSkills
    .slice(0, 8)
    .map((skill, idx) => {
      const r = seededRandom(skill.name + idx);
      const name = predefinedMentors[idx % predefinedMentors.length];

      const rating = +(3.5 + r * 1.5).toFixed(1);
      const skillWeight = weightMap.get(skill.name.toLowerCase()) || 1;
      const score = skillWeight + rating * 2;

      const price = Math.floor(50 + r * 25);

      const mentor: Mentor & { score: number } = {
        id: `mentor-${skill.name.toLowerCase().replace(/\s+/g, "-")}-${idx}`,
        name,
        subject: skill.name,
        role: getSkillRole(skill.name),

        branch: getSkillBranch(skill.name), // ✅ guaranteed

        email: generateEmail(name),

        rating,
        experience: `${Math.floor(1 + r * 2)}+ years`,

        pricePerSession: price,
        price: price,

        location:
          gorakhpurAreas[
            Math.floor(
              seededRandom(skill.name + "loc") * gorakhpurAreas.length
            )
          ],

        avatar: avatarColors[idx % avatarColors.length],
        score,
      };

      // ✅ DEBUG (check console)
      console.log("Generated Mentor:", mentor);

      return mentor;
    });

  mentors.sort((a, b) => b.score - a.score);

  return mentors.slice(0, 5).map(({ score, ...m }) => m);
}

export function getTopMentorsSmart(
  missingSkills: { name: string }[]
): Mentor[] {
  return generateMentorsForSkills(missingSkills);
}

const BOOKINGS_KEY = "growguide_bookings";

export function getBookings(): Booking[] {
  try {
    return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]");
  } catch {
    return [];
  }
}

export function addBooking(booking: Booking): void {
  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
}