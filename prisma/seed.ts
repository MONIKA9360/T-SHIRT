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
    } catch { /* fallback */ }
  }
  return url;
}

const connectionString = getDatabaseUrl();
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting database seeding...");

  // Clean existing data
  await prisma.wishlistItem.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  console.log("🗑️  Database cleaned.");

  // Users
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash("admin1234", salt);
  const userPassword = await bcrypt.hash("user1234", salt);

  await prisma.user.create({
    data: { email: "admin@fabriks.com", name: "Monika Admin", password: adminPassword, role: "ADMIN", emailVerified: new Date() },
  });
  await prisma.user.create({
    data: { email: "user@fabriks.com", name: "John Customer", password: userPassword, role: "USER", emailVerified: new Date() },
  });
  console.log("👤 Users created.");

  // Categories
  const essentials = await prisma.category.create({
    data: { name: "Essentials", slug: "essentials", description: "Daily premium basic apparel designed for maximum comfort and utility." },
  });
  const winter = await prisma.category.create({
    data: { name: "Winter Wear", slug: "winter-wear", description: "Cozy knits, heavy cotton layers, and premium outerwear for colder seasons." },
  });
  const activewear = await prisma.category.create({
    data: { name: "Activewear", slug: "activewear", description: "High-performance dry-fit materials for active training and lifestyles." },
  });
  const aesthetics = await prisma.category.create({
    data: { name: "Aesthetics", slug: "aesthetics", description: "Statement pieces, denims, and street-ready wear for modern styling." },
  });
  console.log("📂 Categories created.");

  // ─── ESSENTIALS ────────────────────────────────────────────────────────────
  const essentialProducts = [
    {
      name: "Tailored Linen Shirt",
      slug: "tailored-linen-shirt",
      description: "100% premium European flax linen. Highly breathable, soft-washed, and cut in a relaxed yet refined fit. Perfect for warm-weather styling.",
      price: 45.00, categoryId: essentials.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Sand Beige", "Bright White", "Ocean Blue"],
      stock: 35, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Urban Cargo Pants",
      slug: "urban-cargo-pants",
      description: "Tough stretch-twill canvas with water-resistant coating. Multiple utility pockets, articulated knees, and drawcord adjustable cuffs.",
      price: 65.00, categoryId: essentials.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Olive Green", "Midnight Black", "Stone Grey"],
      stock: 40, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Classic White Tee",
      slug: "classic-white-tee",
      description: "200GSM supima cotton. Preshrunk, reinforced collar, and a relaxed boxy cut that pairs with everything. The cornerstone of any wardrobe.",
      price: 25.00, categoryId: essentials.id,
      sizes: ["XS", "S", "M", "L", "XL"], colors: ["White", "Black", "Grey Marl"],
      stock: 120, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Slim-Fit Oxford Shirt",
      slug: "slim-fit-oxford-shirt",
      description: "Classic Oxford weave in a lightweight, breathable cotton blend. Features a button-down collar and a tailored slim silhouette for effortless polish.",
      price: 52.00, categoryId: essentials.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Classic Blue", "White", "Pink"],
      stock: 28, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Essential Polo Shirt",
      slug: "essential-polo-shirt",
      description: "Piqué cotton polo with a three-button placket, ribbed collar and cuffs. A versatile everyday piece built for casual and smart-casual occasions alike.",
      price: 38.00, categoryId: essentials.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Navy", "White", "Forest Green"],
      stock: 55, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Relaxed Jogger Pants",
      slug: "relaxed-jogger-pants",
      description: "Soft brushed fleece interior with a tapered fit and adjustable drawstring. Ribbed ankle cuffs and two side pockets for everyday ease.",
      price: 48.00, categoryId: essentials.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Heather Grey", "Black", "Navy"],
      stock: 60, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1552902865-b72c031ac5ea?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Casual Chore Coat",
      slug: "casual-chore-coat",
      description: "A structured overshirt-jacket in midweight canvas. Four patch pockets, clean stitching, and a boxy shape that works as a layering staple year-round.",
      price: 78.00, categoryId: essentials.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Khaki", "Charcoal", "Ecru"],
      stock: 22, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Henley Long Sleeve",
      slug: "henley-long-sleeve",
      description: "Waffle-knit cotton with a three-button henley neckline. Relaxed fit through the chest and sleeves — perfect for layering or wearing solo.",
      price: 34.00, categoryId: essentials.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Off-White", "Brown", "Slate Blue"],
      stock: 45, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1585999059041-b22f84d9cd05?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Basic Crewneck Sweatshirt",
      slug: "basic-crewneck-sweatshirt",
      description: "360GSM fleece-back cotton. Pre-washed for softness, with a classic crew neck and dropped shoulder fit. A timeless wardrobe anchor.",
      price: 42.00, categoryId: essentials.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Washed Black", "Stone", "Faded Blue"],
      stock: 70, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1583744946564-b52d61af8168?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Linen Drawstring Trousers",
      slug: "linen-drawstring-trousers",
      description: "Wide-leg linen trousers with an elasticated waistband and side seam pockets. Lightweight and breathable for effortlessly relaxed warm-weather wear.",
      price: 55.00, categoryId: essentials.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Ecru", "Black", "Sage"],
      stock: 30, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Structured Denim Shorts",
      slug: "structured-denim-shorts",
      description: "Mid-rise denim shorts in a classic 5-pocket construction. Slightly distressed finish with a clean hem. Pairs effortlessly with everything.",
      price: 44.00, categoryId: essentials.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Light Wash", "Dark Indigo"],
      stock: 35, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1591195853828-11db59a44f43?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Everyday Canvas Tote",
      slug: "everyday-canvas-tote",
      description: "Heavy 12oz canvas with reinforced handles and an interior zip pocket. Printed with a minimal FABRIKS logo — functional, durable, and stylish.",
      price: 28.00, categoryId: essentials.id,
      sizes: ["One Size"], colors: ["Natural", "Black"],
      stock: 80, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800&q=80&fit=crop&auto=format"],
    },
  ];

  // ─── WINTER WEAR ────────────────────────────────────────────────────────────
  const winterProducts = [
    {
      name: "Premium Cotton Hoodie",
      slug: "premium-cotton-hoodie",
      description: "Crafted from 450GSM heavy cotton French terry. Double-lined hood, kangaroo pocket, and ribbed side panels. Pre-shrunk for a perfect fit that lasts.",
      price: 59.99, categoryId: winter.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Charcoal", "Pitch Black", "Off-White"],
      stock: 50, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1556821840-3a63f15732ce?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Minimalist Knit Sweater",
      slug: "minimalist-knit-sweater",
      description: "Knitted from a luxurious merino wool blend. Features a mock neck design, dropped shoulders, and a textured waffle knit structure.",
      price: 79.99, categoryId: winter.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Cream", "Charcoal Grey", "Forest Green"],
      stock: 20, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Heavy Wool Overcoat",
      slug: "heavy-wool-overcoat",
      description: "80% wool, 20% polyester blend. Double-breasted with peaked lapels, a structured shoulder, and a full satin lining. An investment piece built to last decades.",
      price: 189.99, categoryId: winter.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Camel", "Charcoal", "Navy"],
      stock: 12, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Down Puffer Jacket",
      slug: "down-puffer-jacket",
      description: "600-fill power responsibly sourced duck down. Packable into its own pocket, windproof ripstop shell, and seam-sealed for total protection.",
      price: 129.99, categoryId: winter.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Black", "Olive", "Burgundy"],
      stock: 25, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Cashmere Turtleneck",
      slug: "cashmere-turtleneck",
      description: "100% Grade A cashmere from Inner Mongolia. Slim ribbed turtleneck with a fine gauge knit. Extraordinarily soft, warm, and refined.",
      price: 149.00, categoryId: winter.id,
      sizes: ["XS", "S", "M", "L"], colors: ["Ivory", "Black", "Dusty Rose"],
      stock: 10, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Thermal Base Layer",
      slug: "thermal-base-layer",
      description: "Merino wool thermal henley with a 4-way stretch for unrestricted movement. Naturally temperature-regulating and moisture-wicking.",
      price: 68.00, categoryId: winter.id,
      sizes: ["S", "M", "L", "XL"], colors: ["White", "Heather Grey", "Dark Navy"],
      stock: 40, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Sherpa Zip-Up Fleece",
      slug: "sherpa-zip-up-fleece",
      description: "Plush sherpa-lined fleece with a full-zip front and two hand pockets. Incredibly warm without the bulk — perfect for layering or wearing solo.",
      price: 85.00, categoryId: winter.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Tan", "Black", "Cream"],
      stock: 30, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Ribbed Mock-Neck Pullover",
      slug: "ribbed-mock-neck-pullover",
      description: "Medium gauge rib-knit cotton blend with a relaxed oversized silhouette. The perfect transitional layering piece between seasons.",
      price: 72.00, categoryId: winter.id,
      sizes: ["XS", "S", "M", "L", "XL"], colors: ["Oatmeal", "Black", "Sage Green"],
      stock: 18, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Alpine Parka",
      slug: "alpine-parka",
      description: "Waterproof-bonded shell with a faux fur-trimmed hood, 800-fill down insulation, and a drop hem. Built for extreme cold without sacrificing style.",
      price: 219.00, categoryId: winter.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Slate", "Forest", "Rust"],
      stock: 8, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1578587018452-892bacefd3f0?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Cable-Knit Crew Sweater",
      slug: "cable-knit-crew-sweater",
      description: "Hand-framed cable knit in a chunky gauge merino blend. Features a classic crewneck, heritage pattern, and a substantial weight for serious warmth.",
      price: 95.00, categoryId: winter.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Ecru", "Navy", "Rust"],
      stock: 15, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1604644401890-0596852b33e4?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Quilted Puffer Vest",
      slug: "quilted-puffer-vest",
      description: "Lightweight quilted vest with recycled down fill and a durable water-repellent finish. A versatile layering essential for the transitional months.",
      price: 74.00, categoryId: winter.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Black", "Olive", "Caramel"],
      stock: 22, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Heavyweight Plaid Flannel",
      slug: "heavyweight-plaid-flannel",
      description: "Brushed 200GSM flannel in a classic tartan check. Boxy overshirt cut with a single chest pocket and a split hem. The ultimate cosy layer.",
      price: 62.00, categoryId: winter.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Red Plaid", "Blue Plaid", "Green Plaid"],
      stock: 28, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1585914924626-cc3ee4d6d8ec?w=800&q=80&fit=crop&auto=format"],
    },
  ];

  // ─── ACTIVEWEAR ─────────────────────────────────────────────────────────────
  const activewearProducts = [
    {
      name: "Performance Dry-Fit Tee",
      slug: "performance-dry-fit-tee",
      description: "Ultra-lightweight mesh knit engineered for moisture-wicking and maximum airflow. Features anti-odor treatment and flatlock seams.",
      price: 29.99, categoryId: activewear.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Electric Blue", "Stealth Black", "White"],
      stock: 100, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Compression Leggings",
      slug: "compression-leggings",
      description: "4-way stretch compression fabric with a high-rise waistband and hidden pocket. Squat-proof and sweat-wicking for every workout.",
      price: 54.99, categoryId: activewear.id,
      sizes: ["XS", "S", "M", "L", "XL"], colors: ["Black", "Navy", "Graphite"],
      stock: 75, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "7-Inch Training Shorts",
      slug: "7-inch-training-shorts",
      description: "Lightweight woven shorts with a 7-inch inseam, built-in liner brief, and zippered back pocket. Made for runs, gym sessions, and everything in between.",
      price: 39.99, categoryId: activewear.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Black", "Grey", "Royal Blue"],
      stock: 80, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1594381898411-846e7d193883?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Windbreaker Running Jacket",
      slug: "windbreaker-running-jacket",
      description: "Packable windbreaker with reflective detailing and a packable hood. Wind and light-rain resistant with underarm vents for breathability.",
      price: 89.99, categoryId: activewear.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Neon Yellow", "Black", "Cobalt"],
      stock: 35, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1539111090365-4e84847adf68?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "High-Support Sports Bra",
      slug: "high-support-sports-bra",
      description: "Cross-back high-support bra with removable pads and moisture-wicking fabric. Designed for high-impact workouts without compromise on comfort.",
      price: 44.99, categoryId: activewear.id,
      sizes: ["XS", "S", "M", "L", "XL"], colors: ["Black", "White", "Blush"],
      stock: 60, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Tapered Track Pants",
      slug: "tapered-track-pants",
      description: "Tricot track pants with a tapered leg, zip pockets, and an elasticated waistband with a drawstring. Smooth-feeling and incredibly versatile.",
      price: 58.00, categoryId: activewear.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Black", "Navy", "Grey"],
      stock: 55, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1518611507436-f9221403f3b8?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Gym Pullover Hoodie",
      slug: "gym-pullover-hoodie",
      description: "Moisture-wicking French terry hoodie with a kangaroo pocket and flat-seam construction. Built specifically for high-intensity training sessions.",
      price: 64.99, categoryId: activewear.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Heather Grey", "Black", "Navy"],
      stock: 45, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Muscle-Fit Tank Top",
      slug: "muscle-fit-tank-top",
      description: "Seamless ribbed knit with a slim muscle fit. Exceptional stretch-recovery and a dropped armhole for full range of motion during lifts.",
      price: 24.99, categoryId: activewear.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["White", "Black", "Slate"],
      stock: 90, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1532910404247-7ee9488d7292?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Pro Zip-Up Windshell",
      slug: "pro-zip-up-windshell",
      description: "Full-zip windshell with a packable hood, thumbholes, and laser-cut ventilation panels. Ultralight and compressible for easy transport.",
      price: 99.00, categoryId: activewear.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Electric Orange", "Black", "Storm Blue"],
      stock: 20, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1617952739439-5e3d07faa39e?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "High-Rise Yoga Pants",
      slug: "high-rise-yoga-pants",
      description: "Buttery-soft Supplex nylon with four-way stretch and a wide flat waistband. No seams down the front, deep pockets, and a squat-proof weave.",
      price: 62.00, categoryId: activewear.id,
      sizes: ["XS", "S", "M", "L", "XL"], colors: ["Black", "Olive", "Dusty Mauve"],
      stock: 65, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Quarter-Zip Training Top",
      slug: "quarter-zip-training-top",
      description: "Midlayer quarter-zip in a brushed moisture-wicking jersey. Thumbholes, a chest zip pocket, and a drop-tail hem for extra coverage mid-workout.",
      price: 48.00, categoryId: activewear.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Black", "Cobalt", "Burgundy"],
      stock: 38, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Seamless Workout Set",
      slug: "seamless-workout-set",
      description: "Matching ribbed seamless sports bra and bike shorts set. High-compression, body-sculpting fit with minimal seaming for zero chafing.",
      price: 78.00, categoryId: activewear.id,
      sizes: ["XS", "S", "M", "L", "XL"], colors: ["Earth Brown", "Black", "Sage"],
      stock: 42, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1564415315949-7a0c4c73aab4?w=800&q=80&fit=crop&auto=format"],
    },
  ];

  // ─── AESTHETICS ─────────────────────────────────────────────────────────────
  const aestheticsProducts = [
    {
      name: "Classic Denim Jacket",
      slug: "classic-denim-jacket",
      description: "Heavyweight 14oz raw selvedge denim. Boxy, classic silhouette with dual chest pockets and custom branded steel buttons. Built to break in and age beautifully.",
      price: 89.99, categoryId: aesthetics.id,
      sizes: ["XS", "S", "M", "L", "XL"], colors: ["Indigo Wash", "Washed Black", "Light Wash"],
      stock: 15, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Oversized Graphic Tee",
      slug: "oversized-graphic-tee",
      description: "240GSM heavyweight boxy tee screen-printed with original FABRIKS artwork. Drop shoulders and a cropped boxy cut for a premium streetwear feel.",
      price: 38.00, categoryId: aesthetics.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Black", "White", "Vintage Wash"],
      stock: 55, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Multi-Pocket Cargo Pants",
      slug: "multi-pocket-cargo-pants",
      description: "Six-pocket utility cargo in a heavyweight cotton ripstop. Relaxed straight leg with zip-secure thigh pockets and adjustable hem tabs.",
      price: 72.00, categoryId: aesthetics.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Khaki", "Black", "Camo Green"],
      stock: 30, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Satin Bomber Jacket",
      slug: "satin-bomber-jacket",
      description: "Silky-smooth satin shell with a quilted lining, ribbed collar, cuffs, and hem. Embroidered chest logo and a contrast lining — the ultimate statement outerwear.",
      price: 118.00, categoryId: aesthetics.id,
      sizes: ["S", "M", "L", "XL"], colors: ["Black", "Cobalt Blue", "Burgundy"],
      stock: 12, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1548126032-079a0fb0099d?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Wide-Leg Trousers",
      slug: "wide-leg-trousers",
      description: "Relaxed wide-leg trousers in a premium ponte fabric. High-rise fit, elasticated back waistband, and a clean front pleat for refined streetwear sophistication.",
      price: 84.00, categoryId: aesthetics.id,
      sizes: ["XS", "S", "M", "L", "XL"], colors: ["Black", "Cream", "Chocolate"],
      stock: 22, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Oversized Button-Up Shirt",
      slug: "oversized-button-up-shirt",
      description: "Boxy oversized shirt in a premium poplin cotton. Double-stitched seams, a chest utility pocket, and a soft drape that works tucked, tied, or open over a tee.",
      price: 55.00, categoryId: aesthetics.id,
      sizes: ["XS", "S", "M", "L", "XL"], colors: ["White", "Black", "Sage"],
      stock: 38, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Vintage Wash Tee",
      slug: "vintage-wash-tee",
      description: "Pigment-dyed 220GSM jersey for a broken-in vintage look straight from the bag. Relaxed boxy fit with a raw hem and over-dyed finish.",
      price: 32.00, categoryId: aesthetics.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Faded Black", "Washed Blue", "Rust"],
      stock: 65, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Faux-Leather Biker Jacket",
      slug: "faux-leather-biker-jacket",
      description: "Vegan PU leather with an asymmetric front zip, zippered chest pockets, and a belted waist. Fully lined with a plush satin interior for structure and comfort.",
      price: 135.00, categoryId: aesthetics.id,
      sizes: ["XS", "S", "M", "L"], colors: ["Jet Black", "Cognac", "Midnight"],
      stock: 10, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Streetwear Tracksuit",
      slug: "streetwear-tracksuit",
      description: "Matching zip-up top and relaxed jogger in a smooth tricot fabric. Tonal embroidered logo, zippered pockets, and a clean minimal aesthetic.",
      price: 115.00, categoryId: aesthetics.id,
      sizes: ["S", "M", "L", "XL", "XXL"], colors: ["Black", "Charcoal", "Stone"],
      stock: 18, isFeatured: true,
      images: ["https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Cropped Utility Jacket",
      slug: "cropped-utility-jacket",
      description: "Structured cropped jacket in a dense cotton twill. Features multiple cargo pockets, epaulette details, and a cinched-waist silhouette.",
      price: 98.00, categoryId: aesthetics.id,
      sizes: ["XS", "S", "M", "L"], colors: ["Olive", "Black", "Tan"],
      stock: 16, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Straight-Leg Raw Denim",
      slug: "straight-leg-raw-denim",
      description: "12.5oz unsanforized Japanese selvedge denim. Straight leg cut from hip to hem. Will develop unique fades and character with each wear.",
      price: 110.00, categoryId: aesthetics.id,
      sizes: ["28", "30", "32", "34", "36"], colors: ["Raw Indigo", "One Wash"],
      stock: 14, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=800&q=80&fit=crop&auto=format"],
    },
    {
      name: "Minimal Blazer",
      slug: "minimal-blazer",
      description: "Unstructured single-breasted blazer in a tech-fabric crepe blend. One-button front, clean lapels, and two welt pockets. Sharp but relaxed.",
      price: 125.00, categoryId: aesthetics.id,
      sizes: ["XS", "S", "M", "L", "XL"], colors: ["Black", "Camel", "Chalk White"],
      stock: 11, isFeatured: false,
      images: ["https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=800&q=80&fit=crop&auto=format"],
    },
  ];

  // Insert all products
  for (const product of [...essentialProducts, ...winterProducts, ...activewearProducts, ...aestheticsProducts]) {
    await prisma.product.create({ data: product });
  }

  console.log(`✅ Created ${essentialProducts.length} Essentials products`);
  console.log(`✅ Created ${winterProducts.length} Winter Wear products`);
  console.log(`✅ Created ${activewearProducts.length} Activewear products`);
  console.log(`✅ Created ${aestheticsProducts.length} Aesthetics products`);
  console.log("🎉 Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
