import {
  siCplusplus,
  siCss,
  siD3,
  siDocker,
  siExpress,
  siFastapi,
  siGit,
  siHtml5,
  siJavascript,
  siLangchain,
  siLanggraph,
  siMongodb,
  siMysql,
  siNodedotjs,
  siOpenjdk,
  siPandas,
  siPostgresql,
  siPython,
  siPytorch,
  siReact,
  siSocketdotio,
  siStreamlit,
  siTailwindcss,
} from "simple-icons";

// Every text, link, colour and icon on the site lives in this dictionary
export const content = {
  nav: {
    home: "Home",
links: [
      ["About", "about"],
      ["Projects", "work"],
      ["Skills", "skills"],
      ["Contributions", "contributions"],
      ["Certificates", "certs"],
      ["Contact", "contact"],
    ],
    menuColors: ["#ff8cc6", "#c9a7ff", "#fbf7fd", "#ffb3d4", "#b98cf0","#6c2bee"],
  },
  loader: { ticker: "Welcome to the portfolio of Bhavya Sachula • " },
  hero: {
    name: ["BHAVYA", "SACHULA"],
    bands: [
      "Curious ✶ Hands-on ✶ Always building ✶ ",
      "Design ✶ Build ✶ Ship ✶ Improve ✶ ",
    ],
  },
  about: {
    title: "About",
    gradeLabel: "CGPA out of 10",
    steps: [
      {
        title: "Diploma, 2020",
        lines: ["Computer Engineering", "Government Polytechnic, Gandhinagar"],
        grade: "9.24",
      },
      {
        title: "Degree, 2026",
        lines: [
          "B.Tech in Computer Engineering",
          "New LJ Institute of Engineering and Technology, Ahmedabad",
        ],
        grade: "8.26",
      },
      {
        title: "Building now",
        lines: ["Full stack apps and agentic workflows"],
      },
    ],
  },
  skills: {
    title: "Skills",
    layers: [
      {
        name: "Interface",
        color: "#ff8cc6",
        ink: "#17101f",
        tools: [
          ["React", siReact],
          ["Tailwind", siTailwindcss],
          ["JavaScript", siJavascript],
          ["HTML", siHtml5],
          ["CSS", siCss],
        ],
      },
      {
        name: "Server",
        color: "#c9a7ff",
        ink: "#17101f",
        tools: [
          ["Node.js", siNodedotjs],
          ["Express", siExpress],
          ["FastAPI", siFastapi],
          ["Socket.io", siSocketdotio],
          ["Python", siPython],
          ["Java", siOpenjdk],
          ["C++", siCplusplus],
          ["REST APIs", null],
        ],
      },
      {
        name: "Intelligence",
        color: "#8b3fd1",
        ink: "#ffffff",
        tools: [
          ["LangChain", siLangchain],
          ["LangGraph", siLanggraph],
          ["PyTorch", siPytorch],
          ["Streamlit", siStreamlit],
          ["LangSmith", {img:"https://cdn.jsdelivr.net/npm/@lobehub/icons-static-png@latest/light/langsmith.png"}],
          ["RAG", null],
          ["Prompting", null],
        ],
      },
      {
        name: "Data",
        color: "#7a1f5c",
        ink: "#ffffff",
        tools: [
          ["MongoDB", siMongodb],
          ["PostgreSQL", siPostgresql],
          ["MySQL", siMysql],
          ["Pandas", siPandas],
          ["ChromaDB", {img:"https://miro.medium.com/1*2crwn9fsu58hVQua-dEa3w.png"}],
          ["FAISS", {img:"https://haystack.deepset.ai/logos/meta.png"}],
        ],
      },
      {
        name: "Delivery",
        color: "#1b1226",
        ink: "#ffffff",
        tools: [
          ["Git", siGit],
          ["Docker", siDocker],
          ["D3.js", siD3],
          ["Tableau", {img : "https://img.icons8.com/color/1200/tableau-software.jpg"}],
        ],
      },
    ],
  },
  certificates: {
    title: "Certificates",
    seal: "CERTIFIED • CERTIFIED • CERTIFIED •",
    items: [
      {
        name: "Agentic AI Foundations Associate",
        by: "Oracle",
        year: "2026",
        color: "linear-gradient(135deg, #15101d, #3b1c5a 60%, #7b2f8f)",
      },
      {
        name: "Claude Code in Action",
        by: "Anthropic",
        year: "2025",
        color: "linear-gradient(135deg, #7a1f5c, #3a1650 55%, #120d18)",
      },
    ],
  },
};
