require("dotenv").config();
const mongoose = require("mongoose");
const Business = require("./models/Business");

const oneYearFromNow = new Date();
oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

const today = new Date();

const businesses = [
  {
    name: "Al Sham Restaurant",
    slug: "al-sham-restaurant",
    type: "restaurant",
    logo: "/uploads/sample-logo.jpg",
    theme: "#00B37E",
    categories: [
      {
        name: "Grills",
        items: [
          { name: "Shish Tawook", price: 5, image: "/uploads/sample-item.webp" },
          { name: "Kebab", price: 6, image: "/uploads/sample-item.webp" },
        ],
      },
      {
        name: "Drinks",
        items: [
          { name: "Lemon Mint", price: 2 },
          { name: "Tea", price: 1 },
          { name: "Coffee", price: 1.5 },
        ],
      },
    ],
    owner: { name: "Ahmad", phone: "0790000000", email: "ahmad@example.com" },
    billing: { package: "small" },
    contract: { startDate: today, years: 1, endDate: oneYearFromNow },
    expiresAt: oneYearFromNow,
  },
  {
    name: "Fresh Market",
    slug: "fresh-market",
    type: "market",
    logo: "/uploads/sample-logo-2.png",
    theme: "#E85D04",
    categories: [
      {
        name: "Vegetables",
        items: [
          { name: "Tomato (1kg)", price: 0.8 },
          { name: "Cucumber (1kg)", price: 0.7 },
        ],
      },
      {
        name: "Dairy",
        items: [
          { name: "Milk", price: 1.2 },
          { name: "Labneh", price: 2 },
          { name: "Cheese", price: 3 },
        ],
      },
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