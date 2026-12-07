require("dotenv").config();
const mongoose = require("mongoose");
const Business = require("./models/Business");

const oneYearFromNow = new Date();
oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

const today = new Date();

const businesses = [
  {
    name: { ar: "مطعم الشام", en: "Al Sham Restaurant" },
    slug: "al-sham-restaurant",
    type: "restaurant",
    logo: "/uploads/sample-logo.png",
    theme: "#00B37E",
    categories: [
      {
        name: { ar: "مشاوي", en: "Grills" },
        items: [
          { name: { ar: "شيش طاووق", en: "Shish Tawook" }, price: 5, image: "/uploads/sample-item.webp" },
          { name: { ar: "كباب", en: "Kebab" }, price: 6, image: "/uploads/sample-item.webp" },
        ],
      },
      {
        name: { ar: "مشروبات", en: "Drinks" },
        items: [
          { name: { ar: "ليمون ونعنع", en: "Lemon Mint" }, price: 2 },
          { name: { ar: "شاي", en: "Tea" }, price: 1 },
          // English name only, to test that the Arabic menu falls back to it
          { name: { en: "Coffee" }, price: 1.5 },
        ],
      },
    ],
    owner: { name: "Ahmad", phone: "0790000000", email: "ahmad@example.com" },
    billing: { package: "small" },
    contract: { startDate: today, years: 1, endDate: oneYearFromNow },
    expiresAt: oneYearFromNow,
  },
  {
    name: { ar: "السوق الطازج", en: "Fresh Market" },
    slug: "fresh-market",
    type: "market",
    logo: "/uploads/sample-logo-2.png",
    theme: "#E85D04",
    // a menu without categories: one plain list of items
    categories: [],
    items: [
      { name: { ar: "بندورة (١ كغ)", en: "Tomato (1kg)" }, price: 0.8 },
      { name: { ar: "خيار (١ كغ)", en: "Cucumber (1kg)" }, price: 0.7 },
      { name: { ar: "حليب", en: "Milk" }, price: 1.2 },
      { name: { ar: "لبنة", en: "Labneh" }, price: 2 },
      // Arabic name only, to test that the English menu falls back to it
      { name: { ar: "جبنة" }, price: 3 },
    ],
    owner: { name: "Sara", phone: "0780000000", email: "sara@example.com" },
    billing: { package: "small" },
    contract: { startDate: today, years: 1, endDate: oneYearFromNow },
    expiresAt: oneYearFromNow,
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Business.deleteMany({});
    await Business.insertMany(businesses);
    console.log("Seeded");
  } catch (err) {
    console.error(err);
  } finally {
    await mongoose.disconnect();
  }
}

seed();