// One place to edit your personal details. Used by the navbar, footer, SEO and the home page.
export const site = {
  name: "Prashant Kumar",
  handle: "Prashant Kumar",
  role: "Full-stack developer",
  description:
    "Full-stack developer building web products with React, Node and MongoDB. Projects, writing and ways to get in touch.",
  email: "prashant0kumar101@gmail.com",
  location: "Mahoba, India",
  availability: "Open to freelance and full-time roles",
  nowWorkingOn: "Building this portfolio with the MERN stack",
  resume: "/resume.pdf", // replace client/public/resume.pdf with your own file
  // Public address of this site, used for canonical links and share previews
  url: (
    import.meta.env.VITE_SITE_URL ??
    (typeof window !== "undefined" ? window.location.origin : "")
  ).replace(/\/$/, ""),
  socials: [
    { label: "GitHub", href: "https://github.com/Prashant-Kumar001" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/prashant-kumar-582166340",
    },
    { label: "X", href: "https://x.com/Prashant5173" },
  ],
  photo: "public//prashant.jpg",
};
