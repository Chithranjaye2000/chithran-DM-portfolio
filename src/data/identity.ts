export const person = {
  name: "Chithran Jayathunga",
  location: "Maharagama, Sri Lanka",
  email: "chithrajayathunga@gmail.com",
  phone: "+94 70 398 8927",
  linkedin: "https://www.linkedin.com/in/chithran-jayathunga/",
  qa: "https://chithran-portfolio.vercel.app/",
  drive:
    "https://drive.google.com/drive/folders/1t5QOCI1WDaIEDfz7zkXXqTCxRJIrHK_N?usp=sharing",
  cv: null as string | null,
  title: "Digital Marketer & Content Creator",
  intro:
    "I create social campaigns, AI visuals and videos that make products easier to understand.",
  university: "Uva Wellassa University of Sri Lanka",
};
export const emailLink = "mailto:" + person.email;
export const phoneLink = "tel:" + person.phone.replaceAll(" ", "");
export const whatsapp = "https://wa.me/" + person.phone.replace(/\D/g, "");
export const external = {
  target: "_blank",
  rel: "noopener noreferrer",
} as const;
export const nav = [
  ["home", "Home"],
  ["about", "About"],
  ["experience", "Experience"],
  ["work", "Work"],
  ["ai-lab", "AI Lab"],
  ["videos", "Videos"],
  ["skills", "Skills"],
] as const;
export const roles = [
  person.title,
  "Digital Marketer",
  "Creative Content Creator",
  "AI Content Creator",
  "Performance Marketer",
  "Video Editor",
  "Technical Content Creator",
];
