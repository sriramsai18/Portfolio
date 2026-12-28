// Profile, smaller projects, experience and documents.
// The featured projects are one file each in src/content/work.

export type Link = { label: string; href: string };
export type Project = {
  title: string;
  category: string;
  summary: string;
  tags: string[];
  date: string;
  links: Link[];
};
export type Doc = { title: string; detail: string; href: string | null };

export const PROFILE = {
  name: "Sriram Sai",
  headline: "I build AI tools and the data pipelines behind them.",
  bio: "I'm Sriram Sai, a 2026 computer science graduate. I train LLM and build retrieval (RAG) systems with Python, LangChain and FAISS, and pipelines with Spark and Kafka. Currently looking for internships.",
  photo: "/NANII.png",
  site: "https://sriramsailaggisetti.vercel.app",
  email: "sriramlaggisetti@gmail.com",
  resume: "/Sriram_Sai_Laggisetti-AI.pdf",
  github: "https://github.com/sriramsai18",
  linkedin: "https://linkedin.com/in/sriram-sai-laggisetti",
  huggingface: "https://huggingface.co/sriiram18",
  credly: "https://www.credly.com/users/sriram-sai-laggisetti/badges",
  updated: "December 2026",
};

export const PROJECTS: Project[] = [
  {
    title: "Neeladriraopeta at Sankranti",
    category: "Web",
    summary: "A 3D walk through my village in Andhra Pradesh during the Sankranti festival: temples, the canal bridge, bonfires and kites.",
    tags: ["React", "Three.js", "Vite"],
    date: "December 2026",
    links: [
      { label: "Visit the village", href: "https://neeladriraopeta.vercel.app" },
      { label: "View code", href: "https://github.com/sriramsai18/Neeladriraopeta" },
    ],
  },
  {
    title: "QueryDocs AI",
    category: "AI",
    summary: "Answers questions about the documents you upload.",
    tags: ["Python", "LangChain", "FAISS", "Streamlit"],
    date: "November 2025",
    links: [{ label: "Live app", href: "https://huggingface.co/spaces/sriiram18/Querydocs" }],
  },
  {
    title: "AI image generator",
    category: "AI",
    summary: "Generates images from text prompts with Stable Diffusion.",
    tags: ["Hugging Face", "Stable Diffusion"],
    date: "December 2025",
    links: [{ label: "Live app", href: "https://huggingface.co/spaces/sriiram18/Ai-Image-Generator" }],
  },
  {
    title: "Employee performance prediction",
    category: "AI",
    summary: "Machine learning model that predicts employee performance.",
    tags: ["Python", "XGBoost", "Flask"],
    date: "March 2026",
    links: [{ label: "View code", href: "https://github.com/sriramsai18/Employee_performance_prediction" }],
  },
  {
    title: "Sales and revenue dashboard",
    category: "Analytics",
    summary: "Interactive sales and revenue dashboard.",
    tags: ["Streamlit", "Plotly"],
    date: "February 2026",
    links: [{ label: "Live app", href: "https://salesdashboard18.streamlit.app/" }],
  },
  {
    title: "Amazon sales analysis",
    category: "Analytics",
    summary: "Finds patterns and trends in Amazon sales data.",
    tags: ["Dashboard", "KPIs"],
    date: "January 2024",
    links: [{ label: "Live app", href: "https://amazon18.streamlit.app/" }],
  },
  {
    title: "Livnest Interiors website",
    category: "Web",
    summary: "Website for an interior design business, showing its services and work.",
    tags: ["HTML", "CSS", "JavaScript"],
    date: "Ongoing",
    links: [{ label: "View code", href: "https://github.com/sriramsai18/LIVnest" }],
  },
  {
    title: "Portfolio website",
    category: "Web",
    summary: "This site.",
    tags: ["Next.js", "React Three Fiber", "GSAP"],
    date: "December 2026",
    links: [{ label: "View code", href: "https://github.com/sriramsai18/Portfolio" }],
  },
];

export const EXPERIENCE: { role: string; org: string; period: string; note?: string }[] = [
  {
    role: "AI / ML intern",
    org: "Labmentix",
    period: "May – Nov 2026",
    note: "Built NLP classification and recommendation models.",
  },
  { role: "Data science intern", org: "Cognifyz Technologies", period: "Jun – Jul 2025" },
  {
    role: "AI / ML intern",
    org: "Infinitude",
    period: "May – Jun 2025",
    note: "Built a retrieval (RAG) pipeline for legal documents.",
  },
  { role: "Data visualization trainee", org: "Tata Group", period: "Jul 2024" },
  { role: "Data analyst intern", org: "SkillDzire", period: "Apr – Jun 2024" },
];

export const TOOLS = [
  { group: "Data engineering", items: ["Python", "SQL", "PySpark", "Delta Lake", "dbt", "Airflow", "Kafka", "PostgreSQL", "Docker"] },
  { group: "AI", items: ["scikit-learn", "LangChain", "LangGraph", "FAISS", "Hugging Face", "Ollama"] },
  { group: "Dashboards and web", items: ["Power BI", "Grafana", "Streamlit", "React", "FastAPI"] },
];

export const CERTIFICATIONS = [
  {
    title: "Excel for Intermediate Level",
    issuer: "Great Learning",
    date: "September 2026",
    href: "https://drive.google.com/file/d/1k3oKwoQPj7RfSzDTM7FSk9HH0KJloDGK/view?usp=sharing",
  },
  {
    title: "Fundamentals of Machine Learning and Artificial Intelligence",
    issuer: "AWS Training & Certification",
    date: "May 2026",
    href: "https://drive.google.com/file/d/15FUwmBuwYpVTNvJPtZXRuVu_2BMWC27a/view?usp=sharing",
  },
  {
    title: "OCI 2025 Certified Generative AI Professional",
    issuer: "Oracle",
    date: "September 2025",
    href: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=312B372588E6FAD6434D27143674231BFADEE726196236A95ED9426521D39FB8",
  },
  {
    title: "Generative AI: Prompt Engineering Basics",
    issuer: "IBM, on Coursera",
    date: "August 2025",
    href: "https://drive.google.com/file/d/1iouHLPYFSAAorbC4evVzyC-6iR-tkTQu/view?usp=sharing",
  },
  {
    title: "MySQL HeatWave Implementation Certified Associate",
    issuer: "Oracle",
    date: "",
    href: "https://catalog-education.oracle.com/ords/certview/sharebadge?id=B1F9DCC0C329E5990A03444296458DA7A41B1422AC8789F3821CC39C5AB6F358",
  },
];

export const EDUCATION = [
  {
    title: "B.Tech, Computer Science and Engineering",
    place: "Aditya Engineering College",
    detail: "2022 – 2026, First Class",
    href: "https://aec.edu.in",
  },
  {
    title: "Higher secondary (MPC)",
    place: "Sri Chaitanya Junior College",
    detail: "Completed 2022",
    href: "https://tinyurl.com/srichaitanyajrcollege",
  },
];

// A document with `href: null` shows "Request by email" instead of a link.
export const DOCUMENTS: { group: string; items: Doc[] }[] = [
  {
    group: "B.Tech, Aditya Engineering College",
    items: [
      { title: "Provisional certificate", detail: "First Class, April 2026", href: null },
      { title: "Consolidated memorandum of marks", detail: "All eight semesters", href: null },
      {
        title: "Transfer certificate",
        detail: "Issued September 2026",
        href: "https://drive.google.com/file/d/1BFAz-9qyxqALFp6V93u7TreQ5fMPEzV1/view?usp=sharing",
      },
    ],
  },
  {
    group: "School",
    items: [
      { title: "12th grade certificate", detail: "Intermediate (MPC), 2022", href: null },
      {
        title: "10th grade certificate",
        detail: "SSC, March 2020",
        href: "https://drive.google.com/file/d/1wJBkXFpPchAQJIZRj-X68KqMGud0FrNd/view?usp=sharing",
      },
    ],
  },
];
