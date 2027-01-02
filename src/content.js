export const NAME = "Sinura Wahalathanthri";
export const EMAIL = "sinurawahalathanthri11@gmail.com";
export const PHONE = "+94 76 613 3230";
export const INSTAGRAM = "https://www.instagram.com/sinura.codes/";
export const RESUME = "/files/resume.pdf";
export const AGE = 15; // Shown in the intro. Update it on your birthday.

// The first project is shown full width, the rest in pairs.
export const projects = [
  {
    id: "sinotch",
    name: "SiNotch",
    result: "Free Windows app, 2026",
    text: "A Dynamic Island for Windows. Music with synced lyrics, files, calls, calendar and AI agents live in one small notch at the top of the screen, using under 1% of the CPU at idle.",
    stack: "Windows 10 and 11",
    href: "https://sinotch.app/",
    link: "Visit sinotch.app",
    image: "/media/sinotch.webp",
  },
  {
    id: "mobile-pos",
    name: "Mobile POS",
    result: "Point of sale for small shops, 2026",
    text: "A till that runs on the phone a shop already has or the computer on its counter. Stock and takings update with every bill, and each cashier signs in with their own PIN.",
    stack: "Android, iPhone, Windows and web",
    href: "https://getmobilepos.vercel.app/",
    link: "Visit Mobile POS",
    image: "/media/mobilepos.webp",
  },
  {
    id: "strafe-master",
    name: "Strafe Master",
    result: "Tool for competitive players, 2026",
    text: "Snap tap for any keyboard, where the last key pressed wins. A live overlay judges every shot and tells players how many milliseconds early they fired.",
    stack: "Windows 10 and 11",
    href: "https://strafe-master.vercel.app/",
    link: "Visit Strafe Master",
    image: "/media/strafe.webp",
  },
  {
    id: "embercal",
    name: "EmberCal",
    result: "Global nominee, NASA Space Apps 2026",
    text: "A prototype calendar of fire activity. It is designed to bring two generations of NASA fire satellites onto one scale, so people can compare seasons and spot unusual months. Recent detections come from NASA FIRMS.",
    stack: "React, TypeScript, MapLibre",
    href: "https://github.com/SinuraWahalathanthri/ember-cal",
    link: "View code",
    image: "/media/embercal.webp",
  },
  {
    id: "weatherly",
    name: "Weatherly",
    result: "Global top 40, NASA Space Apps 2025",
    text: "A forecast that looks years ahead. It reads NASA climate data, finds the long-term trends and charts future temperature and rainfall.",
    stack: "React, TypeScript, Python, machine learning",
    href: "https://github.com/SinuraWahalathanthri/weatherly",
    link: "View code",
    image: "/media/weatherly.webp",
  },
  {
    id: "venturelink",
    name: "VentureLink",
    result: "Second runners-up, CryptX 2.0",
    text: "Equity crowdfunding for Sri Lankan small businesses. Owners publish their plan and funding need, and investors compare and commit.",
    stack: "Web app",
    href: "https://github.com/SinuraWahalathanthri/VentureLink",
    link: "View code",
    image: "/media/venturelink.webp",
  },
  {
    id: "unilink",
    name: "UniLink",
    result: "Champions, Hacktivate ’25",
    text: "One social network for a whole campus. Students post updates, ask lecturers questions and follow events in a single place.",
    stack: "React Native, Expo, Firebase, Node.js",
    href: "https://github.com/SinuraWahalathanthri/uni-link",
    link: "View code",
    image: "/media/unilink.webp",
  },
];

export const moreWork = [
  { name: "GlucoGuard", text: "Type 2 diabetes awareness and habit tracking for teenagers, built as a duo with my sister.", stack: "Teens in AI Techathon 2026" },
  { name: "SpendWise", text: "Expense tracking app.", stack: "React Native, Expo, Java, MySQL" },
  { name: "BookVerse", text: "Library management system.", stack: "Java EE, JSP" },
  { name: "Lifeline", text: "Mental health platform for students, mentors and admins, built with the team at TECXA.", stack: "React Native, Firebase, Node.js" },
  { name: "Smart Trade", text: "Desktop point of sale and inventory system.", stack: "Java, MySQL" },
  { name: "Spice Store", text: "Online shop for a spice-selling business.", stack: "PHP, JavaScript, MySQL" },
];

// Pointing at an award shows its photo (at: which part to keep), or where there is none a drawing from src/fx/scenes.js.
export const awards = [
  { when: "2026", title: "Global nominee", where: "NASA Space Apps Challenge 2026", photo: "/media/spaceapps26-selfie.webp", at: "70% 50%", text: "With Ceylon Xzora, for EmberCal. Our second year in a row.", href: "https://www.spaceappschallenge.org/2026/find-a-team/ceylon-xzora1/", link: "See the team page" },
  { when: "May 2026", title: "Second runners-up", where: "CryptX 2.0, University of Sri Jayewardenepura", photo: "/media/cryptx-team.webp", at: "40% 50%", text: "With Ceylon Xzora, for VentureLink, reworked and pitched after a six-hour build. Our sixth hackathon as a team." },
  { when: "2026", title: "Second runners-up", where: "Teens in AI Sri Lanka Techathon", scene: "drop", text: "For GlucoGuard, a type 2 diabetes risk predictor for teenagers. A two-person team with my sister." },
  { when: "Dec 2025", title: "Global finalist", where: "NASA Space Apps Challenge 2025", photo: "/media/weatherly.webp", at: "0% 50%", text: "Top 40 worldwide with Ceylon Xzora, the first Sri Lankan team to reach this stage.", href: "https://www.linkedin.com/posts/sinuraw_ceylon-xzora-to-the-global-top-40-finalists-activity-7402186097767878656-ZoLp", link: "Read the post" },
  { when: "Oct 2025", title: "Global nominee", where: "NASA Space Apps Colombo 2025", photo: "/media/spaceapps25-award.webp", at: "50% 50%", text: "Highest-scoring of the five nominated teams, for Weatherly." },
  { when: "Oct 2025", title: "Champions", where: "Hacktivate ’25, NSBM Green University", photo: "/media/hacktivate-team.webp", at: "60% 50%", text: "Won our very first hackathon with UniLink.", href: "https://www.linkedin.com/posts/sinuraw_excited-to-share-that-our-team-xzora-emerged-activity-7381007496267718656-w72J", link: "Read the post" },
  { when: "Oct 2025", title: "Champions", where: "Java Institute Hardware Hackathon", scene: "drone", text: "A drone landing pod prototype using Arduino, ESP32, NFC and ultrasonic sensors." },
  { when: "Nov 2024", title: "In the press", where: "The Sunday Times, Sri Lanka", scene: "paper", text: "Named with the TECXA team in a feature on mental health apps.", href: "https://www.sundaytimes.lk/241103/education/the-rise-of-mental-health-apps-how-technology-is-changing-the-way-we-approach-well-being-575800.html", link: "Read the article" },
  { when: "2024", title: "Merit award", where: "NBQSA, health and wellbeing", photo: "/media/nbqsa-award.webp", at: "50% 52%", text: "For Lifeline, with TECXA." },
];

/**
 * The strip above the awards, oldest first.
 * shape: height ÷ width of the card. at: which part of the picture to keep, left to right.
 * trim: share of the bottom to hide, where the photo has an event banner.
 */
export const timeline = [
  { when: "2024", src: "/media/gallery-7.webp", caption: "National ICT Awards, NBQSA", shape: 1, at: "58%" },
  { when: "October 2025", src: "/media/gallery-1.webp", caption: "Champions at Hacktivate ’25", shape: 1.25, at: "48%", trim: 0.12 },
  { when: "October 2025", src: "/media/unilink.webp", caption: "UniLink", shape: 0.83, at: "50%" },
  { when: "October 2025", src: "/media/gallery-4.webp", caption: "Presenting at NASA Space Apps Colombo", shape: 1.33, at: "88%", trim: 0.1 },
  { when: "October 2025", src: "/media/weatherly.webp", caption: "Weatherly", shape: 0.83, at: "50%" },
  { when: "October 2025", src: "/media/gallery-3.webp", caption: "Ceylon Xzora at the Space Apps awards", shape: 1.25, at: "56%", trim: 0.1 },
  { when: "April 2026", src: "/media/cryptx-focus.webp", caption: "Building at the CryptX 2.0 finale", shape: 1, at: "88%" },
  { when: "April 2026", src: "/media/cryptx-speaking.webp", caption: "Pitching VentureLink at CryptX 2.0", shape: 1.33, at: "54%", start: true },
  { when: "April 2026", src: "/media/venturelink.webp", caption: "VentureLink", shape: 0.83, at: "50%" },
  { when: "April 2026", src: "/media/cryptx-pitch.webp", caption: "On stage with the team", shape: 1.25, at: "24%" },
  { when: "May 2026", src: "/media/cryptx-team.webp", caption: "CryptX 2.0 awards", shape: 1, at: "76%" },
  { when: "May 2026", src: "/media/cryptx-lamp.webp", caption: "Lighting the lamp at the CryptX awards", shape: 1.33, at: "62%" },
  { when: "Late 2026", src: "/media/embercal.webp", caption: "EmberCal, NASA Space Apps 2026", shape: 1, at: "50%" },
  { when: "Late 2026", src: "/media/mobilepos.webp", caption: "Mobile POS", shape: 0.83, at: "0%" },
  { when: "Late 2026", src: "/media/strafe.webp", caption: "Strafe Master", shape: 1, at: "12%" },
  { when: "Late 2026", src: "/media/sinotch.webp", caption: "SiNotch", shape: 1.25, at: "10%" },
];

// Photos in the photo room. note: an extra line shown when the photo is open. The first seven also stand on the landing shelf. shape: height ÷ width of the picture.
export const photos = [
  { src: "/media/cryptx-speaking.webp", shape: 0.676, name: "CryptX 2.0 grand finale", when: "4 April 2026", credit: "Photo by Tharindu Lakshan, Horizon Visuals", alt: "Sinura pitching in front of a projected app screen." },
  { src: "/media/cryptx-team.webp", shape: 0.580, name: "CryptX 2.0 awards", when: "23 May 2026", credit: "Photo by Kanchana Dasnayaka, Eventistry by Kanchana", alt: "Ceylon Xzora on stage behind the illuminated CryptX sign." },
  { src: "/media/cryptx-pitch.webp", shape: 0.676, name: "CryptX 2.0 grand finale", when: "4 April 2026", credit: "Photo by Tharindu Lakshan, Horizon Visuals", alt: "Sinura speaking into a microphone while three teammates stand beside a desk of laptops." },
  { src: "/media/gallery-3.webp", shape: 0.666, name: "NASA Space Apps Colombo", when: "October 2025", credit: "Photo by Magnetar, SEDS Sri Lanka", alt: "The team in front of the NASA Space Apps Colombo 2025 banner." },
  { src: "/media/cryptx-focus.webp", shape: 0.676, name: "CryptX 2.0 grand finale", when: "4 April 2026", credit: "Photo by Tharindu Lakshan, Horizon Visuals", alt: "The team working on laptops around a wooden table." },
  { src: "/media/cryptx-lamp.webp", shape: 0.580, name: "CryptX 2.0 awards", when: "23 May 2026", credit: "Photo by Kanchana Dasnayaka, Eventistry by Kanchana", alt: "Lighting a traditional brass oil lamp at the start of the ceremony." },
  { src: "/media/gallery-1.webp", shape: 0.613, name: "Hacktivate ’25", when: "October 2025", alt: "The team as champions at Hacktivate ’25." },
  { src: "/media/spaceapps26-selfie.webp", shape: 0.580, name: "NASA Space Apps Colombo", when: "2026", credit: "Photo by Masida Paboth, SLIIT Faculty of Engineering Media Club", alt: "The team waving from their table of laptops during the hackathon." },
  { src: "/media/with-friends.webp", shape: 0.750, name: "Our first EMP lecture", note: "With the original Ceylon Xzora and another team", alt: "The original Ceylon Xzora and another team posing together, some making peace signs." },
  { src: "/media/cryptx-building.webp", shape: 0.676, name: "CryptX 2.0 grand finale", when: "4 April 2026", credit: "Photo by Tharindu Lakshan, Horizon Visuals", alt: "The team in discussion during the build." },
  { src: "/media/nbqsa-award.webp", shape: 1.250, name: "National ICT Awards, NBQSA", when: "October 2024", alt: "Sinura on stage in a brown suit, holding a trophy and certificate." },
  { src: "/media/tv.webp", shape: 0.611, name: "Jeewithartha, Haritha TV", note: "A television interview about what my sister and I have achieved", alt: "Sinura being interviewed on television in a white sweatshirt." },
  { src: "/media/gallery-2.webp", shape: 0.666, name: "NASA Space Apps Colombo", when: "October 2025", credit: "Photo by Magnetar, SEDS Sri Lanka", alt: "Ceylon Xzora receiving their award on stage." },
  { src: "/media/hacktivate-team.webp", shape: 0.560, name: "Hacktivate ’25", when: "October 2025", credit: "Photo by Dilina Chamika, Magic Hour Photography", alt: "The team making hearts with their hands beside the champions’ cheque." },
  { src: "/media/kandyan-dress.webp", shape: 1.333, name: "Gangaramaya Navam Maha Perahera", when: "2026", note: "Dressed as a Nilame", alt: "Sinura dressed as a Nilame in maroon velvet, beneath a bo tree between yellow umbrellas." },
  { src: "/media/cryptx-demo.webp", shape: 0.676, name: "CryptX 2.0 grand finale", when: "4 April 2026", credit: "Photo by Tharindu Lakshan, Horizon Visuals", alt: "A teammate demonstrating the product while the others look on." },
  { src: "/media/spaceapps26-focus.webp", shape: 0.570, name: "NASA Space Apps Colombo", when: "2026", credit: "Photo by Vimuth Kapurubandara, SLIIT Faculty of Engineering Media Club", alt: "Sinura and a teammate deep in thought behind their laptops." },
  { src: "/media/infotel-vr.webp", shape: 1.250, name: "INFOTEL exhibition, BMICH", when: "November 2023", alt: "Sinura trying a virtual reality headset." },
  { src: "/media/cryptx-everyone.webp", shape: 0.580, name: "CryptX 2.0 awards", when: "23 May 2026", credit: "Photo by Kanchana Dasnayaka, Eventistry by Kanchana", alt: "All finalists, organisers and judges on the auditorium stage." },
  { src: "/media/cryptx-campus.webp", shape: 1.333, name: "CryptX 2.0", when: "2026", alt: "Sinura outside the Faculty of Technology, University of Sri Jayewardenepura." },
  { src: "/media/spaceapps25-award.webp", shape: 0.590, name: "NASA Space Apps Colombo", when: "October 2025", credit: "Photo by Magnetar, SEDS Sri Lanka", alt: "The team holding their award plaque in front of the stage." },
  { src: "/media/gallery-4.webp", shape: 0.666, name: "NASA Space Apps Colombo", when: "October 2025", alt: "Presenting at NASA Space Apps Colombo." },
  { src: "/media/robotics-lecture.webp", shape: 0.751, name: "Robotics lecture, Java Institute", when: "July 2023", alt: "A robotics class around a table of laptops and parts." },
  { src: "/media/meeting.webp", shape: 0.695, name: "With Dr. Terence W. Cavanaugh", note: "At a conference at the Hilton, organised by PathFinders and the US Embassy", alt: "A selfie with Dr. Terence W. Cavanaugh in a hotel function room." },
  { src: "/media/gallery-7.webp", shape: 0.549, name: "National ICT Awards, NBQSA", when: "2024", alt: "At the National ICT Awards." },
  { src: "/media/hacktivate-win.webp", shape: 0.560, name: "Hacktivate ’25", when: "October 2025", credit: "Photo by Dilina Chamika, Magic Hour Photography", alt: "The team on their feet as the audience applauds." },
  { src: "/media/infotel-robot.webp", shape: 1.250, name: "INFOTEL exhibition, BMICH", when: "November 2023", alt: "Sinura and friends posing with a white service robot." },
  { src: "/media/coding-2024.webp", shape: 0.750, name: "At my desk", when: "May 2024", alt: "Sinura smiling beside a monitor full of code." },
  { src: "/media/spaceapps26-hall.webp", shape: 0.570, name: "NASA Space Apps Colombo", when: "2026", credit: "Photo by Vimuth Kapurubandara, SLIIT Faculty of Engineering Media Club", alt: "A hall full of teams at work, Ceylon Xzora in the front row." },
];

export const education = {
  degree: "BSc (Hons) Software Engineering, final year",
  school: "Birmingham City University",
  partner: "with Java Institute for Advanced Technology",
};

// from and to are years, with the month as a fraction. Leave "to" out for something still going on.
// scene is the moving picture beside it: cap, terminal, globe or phone (src/fx/scenes.js).
export const roles = [
  { scene: "cap", what: education.degree, where: `${education.school}, ${education.partner}`, when: "2022 to now", from: 2022, text: "Won the institute’s hardware hackathon with a drone landing pod prototype." },
  { scene: "terminal", what: "Co-lead and mentor", where: "Hack Club, Sri Lanka", when: "Dec 2025 to now", from: 2025.92, text: "Mentoring students aged 13 to 18. Co-hosted an AMA with Sahan Yapa, founder of SPERA Labs." },
  { scene: "globe", what: "Founder, developer, UI/UX designer", where: "Ceylon Xzora", when: "Aug 2025 to now", from: 2025.58, text: "Our university technology team. Two NASA Space Apps global nominations, one global final and a Hacktivate championship." },
  { scene: "phone", what: "Associate software engineer", where: "TECXA, United Kingdom (remote, part-time)", when: "Nov 2023 to Mar 2025", from: 2023.83, to: 2025.25, text: "Worked on Lifeline, a mental health platform for students, mentors and admins." },
];

// Each entry is [name, icon in src/fx/brands.js]. Without an icon the name is set in letters.
export const skills = [
  { name: "Interfaces", list: [["React", "react"], ["Next.js", "next"], ["TypeScript", "typescript"], ["JavaScript", "javascript"], ["React Native", "react"], ["Expo", "expo"], ["Tailwind CSS", "tailwind"], ["Sass", "sass"]] },
  { name: "Systems", list: [["Node.js", "node"], ["Java", "java"], ["Python", "python"], ["C++", "cpp"], ["MongoDB", "mongodb"], ["MySQL", "mysql"], ["Firebase", "firebase"], ["Supabase", "supabase"]] },
  { name: "Tools and hardware", list: [["Git", "git"], ["Docker", "docker"], ["AWS"], ["Cloudinary", "cloudinary"], ["Arduino", "arduino"], ["Unity", "unity"]] },
];

export const socials = [
  { name: "GitHub", href: "https://github.com/SinuraWahalathanthri" },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/sinuraw/" },
  { name: "X", href: "https://x.com/Sinura_SW" },
];
