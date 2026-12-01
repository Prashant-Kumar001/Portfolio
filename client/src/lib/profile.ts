// Static content for the About and Now pages. Edit freely: it's plain data.
export const profile = {
  bio: [
    "I'm a full-stack developer who likes turning vague ideas into products people actually use. I work across the stack: designing APIs and data models, then building the interface on top.",
    "I care about the small things: fast pages, accessible forms, clear error messages and code the next person can read. Outside of work I write about what I learn and tinker with side projects.",
  ],
  skills: [
    {
      group: "Frontend",
      items: [
        "React",
        "TypeScript",
        "Tailwind CSS",
        "shadcn/ui",
        "Next.js",
        "Accessibility",
      ],
    },
    {
      group: "Backend",
      items: [
        "Node.js",
        "Express",
        "REST APIs",
        "JWT auth",
        "Zod",
        "WebSockets",
      ],
    },
    {
      group: "Data and cloud",
      items: [
        "MongoDB",
        "Mongoose",
        "PostgreSQL",
        "Docker",
        "Vercel",
        "Render",
      ],
    },
    {
      group: "Tools",
      items: ["Git and GitHub", "Vite", "Postman", "Figma", "Jest"],
    },
  ],
  experience: [
    {
      role: "Full-stack Developer",
      company: "xxxx",
      period: "2024 to present",
      summary:
        "Own features end to end for a product used by thousands of people.",
      highlights: [
        "Cut average page load time by 40% with code splitting and caching",
        "Built the role-based admin dashboard used by the support team",
      ],
    },
    {
      role: "Frontend Developer Intern",
      company: "xxxx",
      period: "2023 to 2024",
      summary: "Worked on the customer-facing web app with a small team.",
      highlights: [
        "Shipped a reusable form component library",
        "Fixed accessibility issues found in an external audit",
      ],
    },
  ],
  education: [
    {
      school: "Bundelkhand University",
      degree: "Bachelor's in Computer Science",
      period: "2023 to 2025",
    },
    {
      school: "Bundelkhand University",
      degree: "Master's in Computer Science",
      period: "2025 to Present",
    }
  ],
  now: {
    updated: "November 2026",
    items: [
      {
        title: "Building",
        body: "This portfolio, plus a small open-source tool for tracking freelance invoices.",
      },
      {
        title: "Learning",
        body: "Deeper TypeScript patterns and how databases plan queries.",
      },
      {
        title: "Reading",
        body: "A book on software design that I keep going back to.",
      },
      {
        title: "Open to",
        body: "Freelance projects and full-time roles starting early next year.",
      },
    ],
  },
};
