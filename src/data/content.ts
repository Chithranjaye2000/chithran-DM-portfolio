import { person } from "./identity";
export const about = [
  "I’m " +
    person.name +
    ", an Industrial Information Technology undergraduate at Uva Wellassa University, based in " +
    person.location +
    ".",
  "I combine creativity and technology to create engaging digital experiences through social media marketing, visual content, artificial intelligence and video production.",
  "Through my work with CeyTech Solutions and its client Fancy Plaza, I gained hands-on experience in social media management, content planning, creative advertising, Meta Ads campaigns and performance reporting.",
  "During my internship at Sri Lanka Telecom, I also developed my technical storytelling skills by creating software demonstrations, onboarding tutorials, capability videos and official product launch videos.",
  "I enjoy exploring new technologies and creative approaches to help brands communicate more effectively with their audiences.",
];
export const practices = [
  [
    "Creative Content",
    "Product advertising, social media visuals and brand storytelling",
  ],
  ["Performance Marketing", "Campaign management, monitoring and reporting"],
  ["AI-Powered Creativity", "AI-generated images, videos and voiceovers"],
  [
    "Video Production",
    "Technical demonstrations, corporate videos and product launches",
  ],
];
export const jobs = [
  {
    company: "CeyTech Solutions",
    title: "Digital Marketing & Content Creator",
    dates: "July 2026 – November 2026",
    team: "Client: Fancy Plaza | Beauty & Personal Care",
    summary:
      "Managed social content for Fancy Plaza and worked with the CeyTech team on four Meta Ads campaigns.",
    duties: [
      "Managed Facebook, Instagram and TikTok business accounts.",
      "Planned, created and published social media content.",
      "Developed weekly content plans.",
      "Designed product advertisements and promotional graphics.",
      "Created AI-generated images and video advertisements.",
      "Collaboratively managed four Meta Ads campaigns.",
      "Supported post boosting and campaign monitoring.",
      "Prepared daily summaries, weekly reports and campaign performance reports.",
      "Created promotional captions and product descriptions.",
      "Developed AI-assisted storyboards.",
      "Maintained brand consistency and supported brand awareness initiatives.",
    ],
  },
  {
    company: "Sri Lanka Telecom PLC",
    title: "Quality Assurance Intern",
    dates: "09 May 2026 – 09 November 2026",
    team: "Quality Engineering / Digital Platforms | 6 months",
    summary:
      "During my six-month internship at Sri Lanka Telecom, I combined my technical knowledge with creative video production. Alongside my quality assurance responsibilities, I created 12 technical videos, including software demonstrations, onboarding tutorials, capability presentations and official product launch videos.",
    duties: [
      "Produced corporate capability videos and software demonstrations.",
      "Created onboarding walkthroughs for employees and interns.",
      "Edited product launch videos and handled post-production in CapCut.",
      "Combined technical communication with software quality assurance.",
    ],
    videos: true,
  },
];
const spent = 18.93,
  conversations = 130;
export const metrics = [
  ["Total Campaigns", "04"],
  ["Messaging Conversations", String(conversations)],
  ["Amount Spent", "$" + spent.toFixed(2)],
  ["Impressions", "21,227"],
  ["Sum of Campaign Reach", "15,603"],
  ["Average Cost per Conversation", "$" + (spent / conversations).toFixed(2)],
];
export const skills = [
  [
    "Digital Marketing",
    "Facebook Marketing · Instagram Marketing · TikTok Marketing · Social Media Management · Content Strategy · Content Writing",
  ],
  [
    "Performance Marketing",
    "Meta Ads Manager · Meta Business Manager · Campaign Management · Post Boosting · Campaign Monitoring · Marketing Analytics · A/B Testing",
  ],
  [
    "Creative Content",
    "Graphic Designing · Canva Designing · Promotional Design · Product Advertising · Video Editing · Reels Creation · Creative Copywriting",
  ],
  [
    "AI Content Creation",
    "AI Image Generation · AI Video Generation · AI Voice Generation · Prompt Engineering · AI Storytelling · AI Character Creation · AI-assisted Advertising",
  ],
  [
    "Technical Video Production",
    "Software Demonstrations · Corporate Videos · Product Launch Videos · System Walkthroughs · Onboarding Tutorials · Technical Explainer Videos · Video Editing & Post-production",
  ],
];
export const tools = [
  ["Canva", "Design Studio"],
  ["CapCut", "Video Editing"],
  ["ChatGPT", "Creative Partner"],
  ["Google Gemini", "AI Assistant"],
  ["Claude", "AI Collaborator"],
  ["Google Flow", "AI Video Creation"],
  ["Meta Ads Manager", "Campaign Management"],
  ["Meta Business Manager", "Social Publishing"],
  ["ElevenLabs", "AI Voice"],
  ["Google AI Studio", "AI Voiceovers"],
];
export const degree = {
  title: "BSc (Hons) in Industrial Information Technology",
  coursework:
    "Technical Content Creation, Business Analytics, IT Project Management, Web Application Development.",
};
export const copy = {
  hero: "I help brands connect with their audiences through data-driven digital marketing, creative storytelling and AI-powered content.",
  ai: "I explore how artificial intelligence can support creative advertising through visual storytelling, product commercials, character-based content, motion and voice.",
  videos:
    "I create software demonstrations, onboarding walkthroughs, capability videos and product launch videos that transform technical information into clear and engaging visual content.",
  drive: "Select any video to watch it directly or open it in Google Drive.",
  contact:
    "Have a project, creative idea or career opportunity in mind? I’d love to connect and explore how we can work together.",
  tagline: "Digital Marketing · AI Content Creation · Video Production",
  quote: "Creativity is where technology meets imagination.",
};
