export type ImageAsset = {
  src: string;
  width: number;
  height: number;
  thumb?: string;
};
export type ClipAsset = ImageAsset & {
  poster: string;
  duration: number;
  captions?: string;
};
export type Manifest = {
  portrait?: ImageAsset;
  art: Record<string, ImageAsset>;
  clips: Record<string, ClipAsset>;
  certificates: Record<string, ImageAsset>;
  technical: Record<string, ImageAsset>;
};
export const filters = [
  "All Creatives",
  "Product Advertisements",
  "Promotional Designs",
  "Seasonal Campaigns",
  "AI-generated Visuals",
  "Special Offers",
] as const;
type ArtSpec = [
  id: string,
  prefix: string,
  title: string,
  alt: string,
  tags: (1 | 2 | 3 | 4 | 5)[],
];
const designs: ArtSpec[] = [
  [
    "crystal-ball",
    "864101836",
    "Beauty Crystal Ball",
    "A model reaching toward two blue cooling globes in a blue studio.",
    [1, 4],
  ],
  [
    "vitamin-c",
    "861476130",
    "Skin Doctor Vitamin C",
    "Serum bottle and sliced oranges lit by a golden splash.",
    [1, 2],
  ],
  [
    "lavender",
    "901666100",
    "Provence Lavender",
    "A woman carrying an oversized lavender skincare tub among flowers.",
    [1, 4],
  ],
  [
    "dexe",
    "887033378",
    "Dexe Hair Building Fibers",
    "Miniature crew setting up a display of hair building fibers.",
    [1, 4],
  ],
  [
    "mists",
    "892434788",
    "Fragrance Collection",
    "Three pastel fragrance bottles surrounded by splashes and flowers.",
    [1],
  ],
  [
    "vatika",
    "864956880",
    "Vatika Hair Care",
    "A woman lifting a bag of hair cream with several tubs floating around her.",
    [1, 4],
  ],
  [
    "gold",
    "886519219",
    "La’Fresh Gold Scrub",
    "Gold scrub on the sand with a miniature figure in a flowing gold dress.",
    [1, 4],
  ],
  [
    "wax-strips",
    "809039221",
    "Disaar Hair Removal Wax Strips",
    "Green and white product promotion showing the wax strips and their benefits.",
    [1, 2],
  ],
  [
    "color",
    "862672478",
    "Color Your Style",
    "Hair color spray with a rainbow splash against black.",
    [1, 2],
  ],
  [
    "foot-cream",
    "882987833",
    "Foot Cream",
    "A woman holding an oversized foot cream tube in a field of daisies.",
    [1, 4],
  ],
  [
    "hair-mask",
    "903774967",
    "Skin Doctor Hair Mask",
    "Hair mask tucked into a denim pocket.",
    [1],
  ],
  [
    "curls",
    "753583645",
    "Define Your Curls",
    "Orange grapeseed curl cream with shea butter and jojoba oil.",
    [1, 2],
  ],
  [
    "trimmer",
    "852908834",
    "Face Hair Remover & Eyebrow Trimmer",
    "Pink grooming tools with a black case and rose petals.",
    [1],
  ],
  [
    "collaboration",
    "751870354",
    "CeyTech Solutions × Fancy Plaza",
    "Collaboration announcement with both brand marks and beauty products.",
    [2],
  ],
];
export const artworks = designs.map(([id, prefix, title, alt, tags]) => ({
  id,
  prefix,
  title,
  alt,
  tags: tags.map((index) => filters[index]),
}));
export const films = [
  {
    id: "wahl",
    file: "F3.mp4",
    title: "Wahl Magic Clip",
    category: "Product demonstration",
    alt: "Barber presenting a red Wahl clipper",
    frame: 7.55,
  },
  {
    id: "fancy-plaza",
    file: "Fancy Plaza221.mp4",
    title: "Inside Fancy Plaza",
    category: "Character-led storytelling",
    alt: "Presenter in a pink top introducing the salon collection",
    frame: 1.45,
  },
  {
    id: "serum",
    file: "F4.mp4",
    title: "Skin Doctor Vitamin C",
    category: "Skincare commercial",
    alt: "Vitamin C serum, orange slices and a dropper",
    frame: 1.45,
  },
];
export const categories = {
  D: "Software Demonstrations",
  T: "System Walkthroughs & Tutorials",
  E: "Technical Explainers & Capability Videos",
  L: "Product Launches & Project Showcases",
};
export type Category = keyof typeof categories;
const slt: [
  id: string,
  driveId: string,
  category: Category,
  title: string,
  stamp: string,
  description: string,
][] = [
  [
    "01",
    "1GLVhQu2LXeMOxeIOsln7a-JwV8FFAria",
    "E",
    "Digital Platform Division Video",
    "190132",
    "An introduction to the Digital Platform Division and its capabilities.",
  ],
  [
    "02",
    "1CBWMdQydqqYVNPI-VqQdSp4Fw7h6kTI1",
    "D",
    "Security Attendance Management System",
    "190253",
    "A software demo introducing the Security Attendance Management System.",
  ],
  [
    "03",
    "1ri1bPaxp5VL753WAmMV0DACTQ2pFApHv",
    "T",
    "SLT Trainee Guidelines Agreement",
    "190651",
    "A walkthrough of the SLT trainee guidelines agreement.",
  ],
  [
    "04",
    "1AKpPthcYLHpL8-50wphTCfZfecnHmbL5",
    "T",
    "TalentHub Onboarding Video for SLT Interns",
    "WhatsApp Image 2026-06-23 at 14.05.21.jpeg",
    "An introduction to TalentHub for new SLT interns.",
  ],
  [
    "05",
    "1eFYNOtIjvl7mKRxW9oKVREYQwxHYxSax",
    "T",
    "TalentTrail Onboarding Video for SLT Interns",
    "191314",
    "An onboarding guide to TalentTrail for SLT interns.",
  ],
  [
    "06",
    "1JBcoVInSbe41cS8rjNNkHz9jqBQ-16Ke",
    "E",
    "SLTMobitel TalentHub TalentTrail Capability Video",
    "190725",
    "An overview of what TalentHub and TalentTrail offer together.",
  ],
  [
    "07",
    "1gjav_jBe0d5VEoV3lEtPnBL_vKLqisMj",
    "E",
    "Smart Employee System – Solution Overview",
    "190815",
    "An introduction to the Smart Employee System.",
  ],
  [
    "08",
    "1MHkZ_6OEPIGKe5C_ML8X44YfGYFIL3KP",
    "L",
    "118 Launching Video",
    "190021",
    "A video presentation for the 118 launch.",
  ],
  [
    "09",
    "1HN7Kw1U--M9vIe17hf8_MfgUKUq3FDG1",
    "L",
    "Police Emergency Call Centre Launch 2026",
    "190048",
    "A launch video for the Police Emergency Call Centre in 2026.",
  ],
  [
    "10",
    "1bRhluXONeinfOZzq3oNKG-Y1sv1kbnlg",
    "L",
    "NTMI Smart Appointment Launch",
    "190156",
    "A launch presentation introducing NTMI Smart Appointment.",
  ],
  [
    "11",
    "1i57jNECUnyhEPpadlTuIJpKr90IkKEub",
    "L",
    "SLT-MOBITEL Internship Management System Official Launch",
    "190215",
    "The official launch video for the SLT-MOBITEL Internship Management System.",
  ],
  [
    "12",
    "1scEy78VG2K7pLq8U8igfOT2E_J778rsu",
    "L",
    "Sri Lanka Police Inventory Management System Launch",
    "190843",
    "A launch video introducing the Sri Lanka Police Inventory Management System.",
  ],
];
export const projects = slt.map(
  ([id, driveId, category, title, stamp, description]) => ({
    id,
    viewUrl: `https://drive.google.com/file/d/${driveId}/view`,
    previewUrl: `https://drive.google.com/file/d/${driveId}/preview`,
    category,
    title,
    description,
    alt: title + " — SLT video cover",
    original: stamp.includes(".")
      ? stamp
      : "Screenshot 2026-10-18 " + stamp + ".png",
  }),
);
const courses: [string, string, string, string, string?][] = [
  [
    "generative-ai-for-everyone",
    "Generative AI for Everyone",
    "Simplilearn",
    "Dec 2025",
  ],
  [
    "power-bi-for-beginners",
    "Power BI for Beginners",
    "Simplilearn",
    "Dec 2025",
  ],
  [
    "prompt-engineering-github-copilot",
    "Introduction to Prompt Engineering with GitHub Copilot",
    "Simplilearn",
    "Dec 2025",
  ],
  [
    "project-communication-stakeholder-management",
    "Project Communication and Stakeholder Management",
    "University of Moratuwa",
    "Dec 2025",
  ],
  [
    "agile-project-management",
    "Agile Project Management in ICT Projects",
    "University of Moratuwa",
    "Nov 2025",
  ],
  [
    "responsive-web-design",
    "Responsive Web Design (Advanced)",
    "LinkedIn Learning",
    "Jul 2025",
    "https://lnkd.in/gb4tw5vX",
  ],
];
export const certificates = courses.map(([id, title, issuer, date, link]) => ({
  id,
  title,
  issuer,
  date,
  link,
  alt: title + " certificate from " + issuer,
}));
