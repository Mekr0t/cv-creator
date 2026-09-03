export const A4_W = 794;
export const A4_H = 1123;
export const STORE_KEY = "cvstudio-draft";

export const C = {
  bg: "#131418", panel: "#1b1d23", panel2: "#22252d",
  border: "#2e323c", borderSoft: "#262932",
  text: "#eae8e2", dim: "#989dab", faint: "#6b7080",
  brass: "#c9a86a", brassDim: "#8f7a4e",
  green: "#5fae6e", amber: "#d0a24a", red: "#c97070",
};

export const ACCENTS = [
  { id: "navy", color: "#1f3a5f", name: "Navy" },
  { id: "slate", color: "#3c4453", name: "Slate" },
  { id: "teal", color: "#0f6e66", name: "Teal" },
  { id: "forest", color: "#2f5e3f", name: "Forest" },
  { id: "burgundy", color: "#78303f", name: "Burgundy" },
  { id: "brass", color: "#96793d", name: "Brass" },
];

export const DEFAULT_DESIGN = {
  template: "classic", accent: ACCENTS[0].color, font: "inter", showPhoto: true, atsMode: false,
};

export const FONTS = [
  { id: "inter", name: "Modern", stack: "'Inter','Helvetica Neue',Arial,sans-serif" },
  { id: "serif", name: "Classic", stack: "'Source Serif 4',Georgia,'Times New Roman',serif" },
  { id: "grotesk", name: "Distinct", stack: "'Space Grotesk','Segoe UI',sans-serif" },
];

export const TEMPLATES = [
  { id: "classic", name: "Classic", ats: "high", badges: ["ATS-safe", "Universal"], desc: "Single column, plain structure. Parses reliably in tracking systems." },
  { id: "executive", name: "Executive", ats: "medium", badges: ["Corporate"], desc: "Accent header band. Single column body keeps parsing risk moderate." },
  { id: "sidebar", name: "Sidebar Pro", ats: "low", badges: ["Human-facing", "Photo", "EU"], desc: "Two columns, photo, skill bars. For a human reader — not for job portals." },
  { id: "minimal", name: "Minimal", ats: "medium", badges: ["Creative"], desc: "Airy and typographic. Product, design and creative-adjacent roles." },
];
export const ATS_DOT = { high: C.green, medium: C.amber, low: C.red };

export const ATS_TITLES = {
  experience: "Work Experience", education: "Education", skills: "Skills",
  languages: "Languages", certifications: "Certifications",
};

/* Section headings carry NO letter-spacing.
   PDF text extractors insert a space between glyphs once tracking grows large
   relative to the font size, so "PROJECTS" comes out of the text layer as
   "P R OJ E C TS" and an ATS can no longer match the heading it uses to
   segment the CV. Measured against Chromium output, <=1px still extracted
   intact at these sizes — but the threshold shifts with font, size and
   renderer (Firefox differs), so headings sit at zero rather than near a
   cliff edge. Do not raise this for looks. */
export const HEADING_TRACKING = 0;

export const SKILL_LEVELS = ["Basic", "Intermediate", "Good", "Advanced", "Expert"];

export const ACTION_VERBS = new Set(("achieved,administered,analyzed,architected,automated,built,collaborated,conceived,configured,coordinated,created,cut,debugged,decreased,delivered,deployed,designed,developed,directed,drove,eliminated,engineered,established,evaluated,expanded,fixed,founded,generated,grew,implemented,improved,increased,initiated,integrated,introduced,launched,led,maintained,managed,mentored,migrated,modernized,negotiated,optimized,orchestrated,organized,overhauled,owned,partnered,performed,pioneered,planned,presented,produced,programmed,published,raised,rebuilt,redesigned,reduced,refactored,released,resolved,restructured,reviewed,scaled,secured,shipped,simplified,solved,spearheaded,standardized,streamlined,supervised,supported,taught,tested,trained,transformed,upgraded,won,wrote").split(","));

export const VAGUE_PHRASES = ["responsible for", "helped with", "worked on", "involved in", "assisted with", "participated in", "duties included", "tasked with"];

export const STOPWORDS = new Set(("a,an,the,and,or,but,if,then,else,when,at,by,for,with,about,against,between,into,through,during,before,after,to,from,up,down,in,out,on,off,over,under,again,further,once,here,there,all,any,both,each,few,more,most,other,some,such,no,nor,not,only,own,same,so,than,too,very,can,will,just,should,now,we,you,your,our,their,they,them,this,that,these,those,is,are,was,were,be,been,being,have,has,had,do,does,did,of,as,it,its,what,which,who,whom,how,why,where,us,per,across,within,including,etc,able,strong,plus,years,year,experience,work,working,team,teams,role,job,candidate,ideal,looking,join,must,required,requirements,preferred,nice,bonus,skills,knowledge,ability,excellent,good,great,new,help,day,daily,also,well,make,using,use,like,one,two,least,along,related,relevant,company,position,offer,benefits,salary,apply,application,opportunity,responsibilities,qualifications,degree,understanding,environment,tools,solutions,seeking,hire,hiring").split(","));

export const SHORT_TECH = new Set(["c#", "c++", "go", "ai", "ml", "ux", "ui", "qa", "ci", "cd", "aws", "gcp", "sql", "css", "api", "git", "js", "k8s", "php", "ios", "seo", "crm", "erp"]);
