import express from "express";

const router = express.Router();

const templates = [
  {
    key: "Delivery",
    title: "Delivery Helper",
    salaryRange: "12k–18k",
    hours: "9am–7pm",
    recommendedRoles: ["Delivery", "Runner"],
    jd: "Pickup and deliver packages, handle cash on delivery, basic smartphone usage."
  },
  {
    key: "Retail",
    title: "Retail Associate",
    salaryRange: "10k–16k",
    hours: "10am–8pm",
    recommendedRoles: ["Sales", "Retail"],
    jd: "Assist customers, restock shelves, billing support, basic communication."
  },
  {
    key: "Housekeeping",
    title: "Housekeeping",
    salaryRange: "9k–14k",
    hours: "8am–6pm",
    recommendedRoles: ["Housekeeping", "Cleaner"],
    jd: "Maintain cleanliness, assist with laundry, support staff with routine tasks."
  },
  {
    key: "Kitchen",
    title: "Kitchen Helper",
    salaryRange: "11k–17k",
    hours: "8am–8pm",
    recommendedRoles: ["Kitchen", "Helper"],
    jd: "Assist chef, chopping, cleaning, basic food prep, maintain hygiene."
  },
  {
    key: "Sales",
    title: "Sales Helper",
    salaryRange: "12k–20k",
    hours: "10am–8pm",
    recommendedRoles: ["Sales", "Retail"],
    jd: "Pitch products, customer engagement, follow-ups, basic record keeping."
  }
];

router.get("/", (req, res) => {
  res.json({ success: true, templates });
});

export default router;