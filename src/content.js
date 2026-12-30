export const EMAIL = "sinurawahalathanthri11@gmail.com";
export const RESUME = "/files/resume.pdf";

// Each project gets its own patch of sky: [top, bottom].
export const projects = [
  {
    id: "weatherly",
    name: "Weatherly",
    result: "Global Top 40, NASA Space Apps Challenge 2025",
    text: "A forecast that looks years ahead. Weatherly reads NASA climate and atmospheric data, finds the long-term trends, and shows future temperature and rainfall on a clear, interactive dashboard.",
    stack: ["React", "TypeScript", "Python", "Machine learning"],
    href: "https://github.com/SinuraWahalathanthri/weatherly",
    image: "/media/weatherly.webp",
    alt: "Weatherly home page: green hills under low cloud with the line “a perfect day deserves a perfect forecast”.",
    ratio: 800 / 411,
    sky: ["#ffd06b", "#fff0cf"],
  },
  {
    id: "unilink",
    name: "UniLink",
    result: "Champions, Hacktivate ’25 at NSBM Green University",
    text: "One social network for a whole campus. Students post updates, ask lecturers questions and follow events on mobile or web, instead of chasing them across WhatsApp groups and email.",
    stack: ["React Native", "Expo", "Firebase", "Node.js"],
    href: "https://github.com/SinuraWahalathanthri/uni-link",
    image: "/media/unilink.webp",
    alt: "UniLink running on two phones and a laptop, showing events and consultation requests.",
    ratio: 16 / 9,
    sky: ["#7fb2ff", "#dcebff"],
  },
  {
    id: "venturelink",
    name: "VentureLink",
    result: "Built for the CryptX Hackathon",
    text: "Funding for Sri Lankan small businesses. Owners publish their idea, plan and funding need; investors compare opportunities and commit money to help them grow.",
    stack: ["Web app", "Crowdfunding", "Investor dashboard"],
    href: "https://github.com/SinuraWahalathanthri/VentureLink",
    image: "/media/venturelink.webp",
    alt: "VentureLink on a laptop and phone, showing a business profile for GreenHarvest AgriTech.",
    ratio: 16 / 9,
    sky: ["#8fd8ae", "#e8f6e2"],
  },
];

export const moreWork = [
  { name: "Lifeline", text: "Mental health platform for students, mentors and admins. Built with the team at TECXA.", stack: "React Native, Firebase, Node.js" },
  { name: "Smart Trade", text: "Desktop point of sale and inventory system for shops.", stack: "Java, MySQL" },
  { name: "Spice Store", text: "Online shop for a spice-selling business.", stack: "PHP, JavaScript, MySQL" },
];

export const awards = [
  { when: "2026", title: "Second runners-up", where: "Teens in AI Sri Lanka Techathon", text: "A type 2 diabetes risk predictor for teenagers, with exercise and meal suggestions." },
  { when: "Dec 2025", title: "Global finalist", where: "NASA Space Apps Challenge", text: "Top 40 worldwide with Ceylon Xzora, the first Sri Lankan team to reach this stage.", href: "https://www.linkedin.com/posts/sinuraw_ceylon-xzora-to-the-global-top-40-finalists-activity-7402186097767878656-ZoLp" },
  { when: "Oct 2025", title: "Champions", where: "Hacktivate ’25, NSBM Green University", text: "Won our very first hackathon with UniLink.", href: "https://www.linkedin.com/posts/sinuraw_excited-to-share-that-our-team-xzora-emerged-activity-7381007496267718656-w72J" },
  { when: "Oct 2025", title: "Champions", where: "Java Institute Hardware Hackathon", text: "A drone landing pod prototype using Arduino, ESP32, NFC and ultrasonic sensors." },
  { when: "2024", title: "Merit award", where: "NBQSA, health and wellbeing", text: "For Lifeline, with TECXA." },
];

export const photos = [
  { src: "/media/gallery-1.webp", ratio: 1280 / 785, caption: "Hacktivate 2025, champions" },
  { src: "/media/gallery-2.webp", ratio: 1.5, caption: "Awards ceremony, NASA Space Apps Colombo" },
  { src: "/media/gallery-3.webp", ratio: 1.5, caption: "Ceylon Xzora at NASA Space Apps Colombo" },
  { src: "/media/gallery-4.webp", ratio: 1.5, caption: "Hackathon day, NASA Space Apps Colombo" },
  { src: "/media/gallery-5.webp", ratio: 1.5, caption: "Between sessions at the awards ceremony" },
  { src: "/media/gallery-6.webp", ratio: 4 / 3, caption: "With the Space Apps Colombo crew" },
  { src: "/media/gallery-7.webp", ratio: 1310 / 719, caption: "National ICT Awards, NBQSA 2024" },
];

export const roles = [
  { what: "Co-lead and mentor", where: "Hack Club, Sri Lanka", when: "Dec 2025 to now" },
  { what: "Founder, developer, UI/UX designer", where: "Ceylon Xzora", when: "Aug 2025 to now" },
  { what: "Research-based young developer", where: "TECXA, London", when: "Sep 2023 to now" },
  { what: "BSc Software Engineering", where: "Birmingham City University", when: "2022 to now" },
];

export const skills = [
  "React", "Next.js", "TypeScript", "JavaScript", "React Native", "Expo", "Tailwind CSS", "Sass",
  "Node.js", "Java", "Python", "C++", "MongoDB", "MySQL", "Firebase", "Supabase",
  "Git", "Docker", "AWS", "Cloudinary", "Arduino", "Unity",
];

export const socials = [
  { name: "GitHub", href: "https://github.com/SinuraWahalathanthri" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/sinuraw/" },
  { name: "X", href: "https://x.com/Sinura_SW" },
  { name: "Website", href: "https://sinurawahalathanthri.com/" },
];

// Order of cards around the 3D ring. Projects sit three apart, photos fill the gaps.
const project = (i) => ({ src: projects[i].image, ratio: projects[i].ratio });
export const ring = [
  project(0), photos[0], photos[2],
  project(1), photos[1], photos[3],
  project(2), photos[5], photos[6], photos[4],
];
export const PROJECT_STEP = 3;
