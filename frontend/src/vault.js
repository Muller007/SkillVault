export const KEY = "skillvault-demo-v1";
export const CATEGORIES = [
  "Handyman & repairs",
  "Beauty & grooming",
  "Cleaning",
  "Tailoring",
  "Garden care",
  "Digital services",
];
export const AREAS = [
  "Johannesburg CBD",
  "Soweto",
  "Sandton",
  "Randburg",
  "Alexandra",
  "Roodepoort",
];
const doc = (id, title, description) => ({
  id,
  title,
  description,
  kind: "Work sample",
});
export const professionals = [
  {
    id: "demo-1",
    name: "Mpho R.",
    title: "Home repairs & assembly",
    category: CATEGORIES[0],
    area: AREAS[1],
    description:
      "Furniture assembly, small non-structural home repairs and general maintenance.",
    skills: ["Furniture assembly", "Door repairs", "Home maintenance"],
    evidence: [
      doc(
        "a",
        "Bookshelf assembly",
        "Description of a completed flat-pack installation.",
      ),
      doc("b", "Door handle repair", "Self-reported maintenance job."),
    ],
    color: "sand",
  },
  {
    id: "demo-2",
    name: "Lerato M.",
    title: "Braiding & hair styling",
    category: CATEGORIES[1],
    area: AREAS[0],
    description:
      "Protective styles, braids and hair care for everyday and special occasions.",
    skills: ["Braiding", "Natural hair care", "Styling"],
    evidence: [
      doc(
        "a",
        "Braided style portfolio",
        "Description of a sample styling project.",
      ),
    ],
    color: "rose",
  },
  {
    id: "demo-3",
    name: "Sizwe D.",
    title: "Residential cleaning",
    category: CATEGORIES[2],
    area: AREAS[3],
    description:
      "Regular home cleaning, move-out cleaning and small office cleaning.",
    skills: ["Home cleaning", "Deep cleaning", "Organisation"],
    evidence: [
      doc("a", "Move-out checklist", "Sample cleaning checklist."),
      doc("b", "Kitchen deep clean", "Description of a completed sample task."),
    ],
    color: "mint",
  },
  {
    id: "demo-4",
    name: "Ayanda K.",
    title: "Alterations & sewing",
    category: CATEGORIES[3],
    area: AREAS[4],
    description:
      "Clothing alterations, repairs and custom sewing for everyday wear.",
    skills: ["Hemming", "Clothing repairs", "Sewing"],
    evidence: [
      doc("a", "Trouser alterations", "Description of a sample alteration."),
    ],
    color: "blue",
  },
  {
    id: "demo-5",
    name: "Thabo N.",
    title: "Garden & outdoor care",
    category: CATEGORIES[4],
    area: AREAS[5],
    description: "Lawn mowing, weeding, planting and outdoor space upkeep.",
    skills: ["Garden cleanup", "Plant care", "Lawn mowing"],
    evidence: [],
    color: "mint",
  },
  {
    id: "demo-6",
    name: "Nandi S.",
    title: "Small business design",
    category: CATEGORIES[5],
    area: AREAS[2],
    description:
      "Simple posters, social media graphics and digital documents for local businesses.",
    skills: ["Graphic design", "Posters", "Document layout"],
    evidence: [
      doc(
        "a",
        "Market poster",
        "Description of a fictional promotional poster.",
      ),
    ],
    color: "sand",
  },
];
export function initial() {
  return {
    profile: {
      name: "My demo profile",
      title: "Handyman & repairs",
      category: CATEGORIES[0],
      area: AREAS[0],
      description: "I offer small home maintenance and furniture assembly.",
      skills: ["Home maintenance", "Furniture assembly"],
      evidence: [
        doc(
          "local-1",
          "Furniture assembly",
          "Sample description of assembling a small shelving unit.",
        ),
      ],
    },
    requests: [],
  };
}
const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export function saveProfile(input, existing) {
  const name = clean(input.name, 50),
    title = clean(input.title, 70),
    description = clean(input.description, 320),
    skills = String(input.skills)
      .split(",")
      .map((s) => clean(s, 45))
      .filter(Boolean);
  if (
    !name ||
    !title ||
    !description ||
    !CATEGORIES.includes(input.category) ||
    !AREAS.includes(input.area) ||
    !skills.length
  )
    throw Error(
      "Complete the display name, service title, category, area, description and skills.",
    );
  return {
    ...existing,
    name,
    title,
    description,
    category: input.category,
    area: input.area,
    skills: [...new Set(skills)].slice(0, 8),
  };
}
export const KINDS = ["Work sample", "Training record", "Reference summary"];
export function addEvidence(input) {
  const title = clean(input.title, 80),
    description = clean(input.description, 350);
  if (!title || !description || !KINDS.includes(input.kind))
    throw Error("Add an evidence title, type and description.");
  return { id: crypto.randomUUID(), title, description, kind: input.kind };
}
export function searchPros(
  list,
  {
    query = "",
    category = "All categories",
    area = "All areas",
    evidenceOnly = false,
  },
) {
  const q = query.trim().toLowerCase();
  return list.filter(
    (p) =>
      (category === "All categories" || p.category === category) &&
      (area === "All areas" || p.area === area) &&
      (!evidenceOnly || p.evidence.length > 0) &&
      [p.name, p.title, p.category, p.area, p.description, ...p.skills]
        .join(" ")
        .toLowerCase()
        .includes(q),
  );
}
export function makeRequest(pro, input) {
  const description = clean(input.description, 300),
    date = input.date;
  if (
    !professionals.some((p) => p.id === pro.id) ||
    !description ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  )
    throw Error("Describe the job and select a date.");
  const d = new Date(date + "T00:00:00Z");
  if (
    !Number.isFinite(+d) ||
    d.toISOString().slice(0, 10) !== date ||
    date < today()
  )
    throw Error("Choose today or a future date.");
  return {
    id: crypto.randomUUID(),
    professionalId: pro.id,
    professionalName: pro.name,
    title: pro.title,
    description,
    date,
    status: "Requested",
  };
}
export function validDate(s) {
  try {
    return (
      /^\d{4}-\d{2}-\d{2}$/.test(s) &&
      new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s
    );
  } catch {
    return false;
  }
}
export const today = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Johannesburg",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
export const dateLabel = (d) =>
  new Intl.DateTimeFormat("en-ZA", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(d + "T00:00:00Z"));
const transitions = {
  Requested: ["Accepted", "Cancelled"],
  Accepted: ["Completed", "Cancelled"],
  Completed: [],
  Cancelled: [],
};
export const allowed = (status) => transitions[status] || [];
export function changeStatus(request, status) {
  if (!allowed(request.status).includes(status))
    throw Error("Invalid request status");
  return { ...request, status };
}
export function read(storage) {
  try {
    const raw = storage.getItem(KEY);
    if (raw === null) return initial();
    const x = JSON.parse(raw);
    if (
      !x.profile ||
      typeof x.profile.name !== "string" ||
      typeof x.profile.title !== "string" ||
      !CATEGORIES.includes(x.profile.category) ||
      !AREAS.includes(x.profile.area) ||
      typeof x.profile.description !== "string" ||
      !Array.isArray(x.profile.skills) ||
      !x.profile.skills.every((s) => typeof s === "string") ||
      !Array.isArray(x.profile.evidence) ||
      !x.profile.evidence.every(
        (e) =>
          e &&
          typeof e.id === "string" &&
          typeof e.title === "string" &&
          typeof e.description === "string" &&
          KINDS.includes(e.kind),
      ) ||
      !Array.isArray(x.requests) ||
      !x.requests.every(
        (r) =>
          r &&
          typeof r.id === "string" &&
          professionals.some((p) => p.id === r.professionalId) &&
          typeof r.professionalName === "string" &&
          typeof r.title === "string" &&
          typeof r.description === "string" &&
          Object.hasOwn(transitions, r.status) &&
          validDate(r.date),
      )
    )
      throw Error();
    return x;
  } catch {
    return initial();
  }
}
