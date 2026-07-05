import { uid } from "./helpers.js";

export const emptySections = () => [
  { id: uid(), type: "experience", title: "Work Experience", visible: true, items: [] },
  { id: uid(), type: "education", title: "Education", visible: true, items: [] },
  { id: uid(), type: "skills", title: "Skills", visible: true, items: [] },
  { id: uid(), type: "languages", title: "Languages", visible: true, items: [] },
  { id: uid(), type: "certifications", title: "Certifications", visible: true, items: [] },
];

export const emptyData = () => ({
  profile: { name: "", title: "", email: "", phone: "", location: "", website: "", linkedin: "", summary: "", photo: null },
  sections: emptySections(),
});

export const sampleData = () => ({
  profile: {
    name: "Jakub Novák", title: "Full-Stack Developer",
    email: "jakub.novak@email.com", phone: "+421 900 123 456",
    location: "Bratislava, Slovakia", website: "jakubnovak.dev", linkedin: "linkedin.com/in/jakubnovak",
    summary: "Full-stack developer with 5+ years of experience shipping web products end to end. Strong in React, Node.js and cloud tooling; comfortable owning features from design review to production monitoring. Looking for a senior role on a product-focused team.",
    photo: null,
  },
  sections: [
    {
      id: uid(), type: "experience", title: "Work Experience", visible: true,
      items: [
        {
          id: uid(), role: "Senior Frontend Developer", company: "TechFlow s.r.o.", location: "Bratislava", start: "2023", end: "Present",
          description: "Led migration of the main product to Next.js, cutting page load times by 40%\nBuilt and documented a design system now used by 4 product teams\nMentored 3 junior developers; introduced structured code-review guidelines",
        },
        {
          id: uid(), role: "Web Developer", company: "Pixelworks Studio", location: "Košice", start: "2020", end: "2023",
          description: "Delivered 20+ client websites and e-shops from brief to launch\nIntroduced automated testing, raising coverage from 15% to 80%\nOwned client communication for technical scoping and estimates",
        },
      ],
    },
    {
      id: uid(), type: "education", title: "Education", visible: true,
      items: [{ id: uid(), degree: "B.Sc. Computer Science", school: "Technical University of Košice", location: "Košice", start: "2016", end: "2020", note: "Thesis: computer-vision control of a robotic arm" }],
    },
    {
      id: uid(), type: "skills", title: "Skills", visible: true,
      items: [
        { id: uid(), name: "JavaScript / TypeScript", level: 5 }, { id: uid(), name: "React & Next.js", level: 5 },
        { id: uid(), name: "Node.js", level: 4 }, { id: uid(), name: "Python", level: 4 },
        { id: uid(), name: "SQL & PostgreSQL", level: 3 }, { id: uid(), name: "Docker & CI/CD", level: 3 },
      ],
    },
    {
      id: uid(), type: "languages", title: "Languages", visible: true,
      items: [{ id: uid(), name: "Slovak", level: "Native" }, { id: uid(), name: "English", level: "C1" }, { id: uid(), name: "German", level: "B1" }],
    },
    {
      id: uid(), type: "certifications", title: "Certifications", visible: true,
      items: [{ id: uid(), name: "AWS Cloud Practitioner", issuer: "Amazon Web Services", year: "2024" }],
    },
  ],
});

export const newItem = (type) => {
  switch (type) {
    case "experience": return { id: uid(), role: "", company: "", location: "", start: "", end: "", description: "" };
    case "education": return { id: uid(), degree: "", school: "", location: "", start: "", end: "", note: "" };
    case "skills": return { id: uid(), name: "", level: 4 };
    case "languages": return { id: uid(), name: "", level: "" };
    case "certifications": return { id: uid(), name: "", issuer: "", year: "" };
    default: return { id: uid(), heading: "", sub: "", date: "", description: "" };
  }
};
