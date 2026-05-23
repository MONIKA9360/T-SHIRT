import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import bcrypt from "bcryptjs";

function getDatabaseUrl() {
  const url = process.env.DATABASE_URL;
  if (!url) return "";
  
  if (url.startsWith("prisma+postgres://")) {
    try {
      const parsedUrl = new URL(url);
      const apiKey = parsedUrl.searchParams.get("api_key");
      if (apiKey) {
        const decoded = Buffer.from(apiKey, "base64").toString("utf-8");
        const config = JSON.parse(decoded);
        return config.databaseUrl || url;
      }
    } catch {
      // fallback
    }
  }
  return url;
}

const connectionString = getDatabaseUrl();
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting database seeding...");

  // 1. Clean existing data
  await prisma.wishlistItem.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log("Database cleaned.");

  // 2. Create Users
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash("admin1234", salt);
  const userPassword = await bcrypt.hash("user1234", salt);

  const admin = await prisma.user.create({
    data: {
      email: "admin@fabriks.com",
      name: "Monika Admin",
      password: adminPassword,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: "user@fabriks.com",
      name: "John Customer",
      password: userPassword,
      role: "USER",
      emailVerified: new Date(),
    },
  });

  console.log("Users created:", { admin: admin.email, customer: customer.email });

  // 3. Create Categories
  const essentials = await prisma.category.create({
    data: {
      name: "Essentials",
      slug: "essentials",
      description: "Daily premium basic apparel designed for maximum comfort and utility.",
    },
  });

  const winter = await prisma.category.create({
    data: {
      name: "Winter Wear",
      slug: "winter-wear",
      description: "Cozy knits, heavy cotton layers, and premium outerwear for colder seasons.",
    },
  });

  const activewear = await prisma.category.create({
    data: {
      name: "Activewear",
      slug: "activewear",
      description: "High-performance dry-fit materials for active training and lifestyles.",
    },
  });

  const aesthetics = await prisma.category.create({
    data: {
      name: "Aesthetics",
      slug: "aesthetics",
      description: "Statement pieces, denims, and street-ready wear for modern styling.",
    },
  });

  console.log("Categories created.");

  // 4. Create Products
  const products = [
    {
      name: "Premium Cotton Hoodie",
      slug: "premium-cotton-hoodie",
      description: "Crafted from 450GSM heavy cotton French terry. Features a double-lined hood, kangaroo pocket, and ribbed side panels. Pre-shrunk for a perfect fit that lasts.",
      price: 59.99,
      categoryId: winter.id,
      sizes: ["S", "M", "L", "XL"],
      colors: ["Charcoal", "Pitch Black", "Off-White"],
      stock: 50,
      isFeatured: true,
      images: ["/images/products/hoodie-charcoal.jpg", "/images/products/hoodie-black.jpg"],
    },
    {
      name: "Tailored Linen Shirt",
      slug: "tailored-linen-shirt",
      description: "100% premium European flax linen. Highly breathable, soft-washed, and cut in a relaxed yet refined fit. Perfect for warm-weather styling.",
      price: 45.00,
      categoryId: essentials.id,
      sizes: ["M", "L", "XL"],
      colors: ["Sand Beige", "Bright White", "Ocean Blue"],
      stock: 35,
      isFeatured: true,
      images: ["/images/products/shirt-beige.jpg", "/images/products/shirt-white.jpg"],
    },
    {
      name: "Urban Cargo Pants",
      slug: "urban-cargo-pants",
      description: "Tough stretch-twill canvas with water-resistant coating. Outfitted with multiple utility pockets, articulated knees, and drawcord adjustable cuffs.",
      price: 65.00,
      categoryId: essentials.id,
      sizes: ["S", "M", "L"],
      colors: ["Olive Green", "Midnight Black"],
      stock: 40,
      isFeatured: false,
      images: ["/images/products/cargo-olive.jpg"],
    },
    {
      name: "Minimalist Knit Sweater",
      slug: "minimalist-knit-sweater",
      description: "Knitted from a luxurious merino wool blend. Features a mock neck design, dropped shoulders, and textured waffle knit structure.",
      price: 79.99,
      categoryId: winter.id,
      sizes: ["S", "M", "L"],
      colors: ["Cream", "Charcoal Grey"],
      stock: 20,
      isFeatured: true,
      images: ["/images/products/sweater-cream.jpg"],
    },
    {
      name: "Performance Dry-Fit Tee",
      slug: "performance-dry-fit-tee",
      description: "Ultra-lightweight mesh knit fabric engineered for moisture-wicking and maximum airflow. Features anti-odor treatment and flatlock seams.",
      price: 29.99,
      categoryId: activewear.id,
      sizes: ["M", "L", "XL"],
      colors: ["Electric Blue", "Stealth Black"],
      stock: 100,
      isFeatured: false,
      images: ["/images/products/tee-blue.jpg"],
    },
    {
      name: "Classic Denim Jacket",
      slug: "classic-denim-jacket",
      description: "Heavyweight 14oz raw selvedge denim. Boxy, classic silhouette with dual chest pockets and custom branded steel buttons. Built to break in and age beautifully.",
      price: 89.99,
      categoryId: aesthetics.id,
      sizes: ["S", "M", "L"],
      colors: ["Indigo Wash", "Washed Black"],
      stock: 15,
      isFeatured: true,
      images: ["/images/products/jacket-indigo.jpg"],
    },
  ];

  for (const product of products) {
    await prisma.product.create({
      data: product,
    });
  }

  console.log("Products created.");
  console.log("Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error during database seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
