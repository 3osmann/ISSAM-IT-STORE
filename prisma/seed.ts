/**
 * ISSAM IT STORE — Database Seed
 * Creates: admin/demo users, categories, brands, products, reviews,
 * coupons, settings, menus, homepage sections, testimonials, blog & FAQ.
 */
import { PrismaClient, Role, OrderStatus, PaymentMethod, PaymentStatus, ProductStatus, CouponType, ReviewStatus } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@issamitstore.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Admin123!";

const IMG = {
  laptop: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=1200&auto=format&fit=crop",
  macbook: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=1200&auto=format&fit=crop",
  monitor: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=1200&auto=format&fit=crop",
  keyboard: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=1200&auto=format&fit=crop",
  mouse: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?q=80&w=1200&auto=format&fit=crop",
  headphone: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop",
  phone: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=1200&auto=format&fit=crop",
  gpu: "https://images.unsplash.com/photo-1555680202-c86f0e12f086?q=80&w=1200&auto=format&fit=crop",
  router: "https://images.unsplash.com/photo-1606765962248-7ff407b51667?q=80&w=1200&auto=format&fit=crop",
  printer: "https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?q=80&w=1200&auto=format&fit=crop",
  camera: "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?q=80&w=1200&auto=format&fit=crop",
  speaker: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?q=80&w=1200&auto=format&fit=crop",
  ssd: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?q=80&w=1200&auto=format&fit=crop",
  ram: "https://images.unsplash.com/photo-1562976540-1502c2145186?q=80&w=1200&auto=format&fit=crop",
  drone: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?q=80&w=1200&auto=format&fit=crop",
  watch: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1200&auto=format&fit=crop",
  gaming: "https://images.unsplash.com/photo-1587202372634-32705e3bf49c?q=80&w=1200&auto=format&fit=crop",
};

async function main() {
  console.log("🌱 Seeding ISSAM IT STORE...");

  // ---------------------------------------------------------------- users
  const adminPass = await hash(ADMIN_PASSWORD, 12);
  const customerPass = await hash("Customer123!", 12);

  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: {},
    create: {
      name: "Store Admin",
      email: ADMIN_EMAIL,
      password: adminPass,
      role: Role.ADMIN,
      phone: "+212600000000",
      emailVerified: new Date(),
      permissions: ["*"],
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@issamitstore.com" },
    update: {},
    create: {
      name: "Demo Customer",
      email: "customer@issamitstore.com",
      password: customerPass,
      role: Role.CUSTOMER,
      emailVerified: new Date(),
    },
  });

  await prisma.address.upsert({
    where: { id: "addr-demo" },
    update: {},
    create: {
      id: "addr-demo",
      userId: customer.id,
      fullName: "Demo Customer",
      addressLine1: "12 Tech Avenue, Gueliz",
      city: "Marrakech",
      state: "Marrakech-Safi",
      country: "Morocco",
      postalCode: "40000",
      phone: "+212600000001",
      isDefault: true,
    },
  });

  // ------------------------------------------------------------- categories
  const categories = [
    { name: "Laptops", icon: "💻", image: IMG.laptop, featured: true },
    { name: "Desktops & Towers", icon: "🖥️", image: IMG.gpu, featured: true },
    { name: "Gaming", icon: "🎮", image: IMG.gaming, featured: true },
    { name: "Smartphones", icon: "📱", image: IMG.phone, featured: true },
    { name: "Monitors", icon: "🖥️", image: IMG.monitor, featured: true },
    { name: "Keyboards & Mice", icon: "⌨️", image: IMG.keyboard, featured: true },
    { name: "Audio", icon: "🎧", image: IMG.headphone, featured: true },
    { name: "Storage & Memory", icon: "💾", image: IMG.ssd },
    { name: "Networking", icon: "🌐", image: IMG.router },
    { name: "Printers & Scanners", icon: "🖨️", image: IMG.printer },
    { name: "Photography", icon: "📷", image: IMG.camera },
    { name: "Smart Wearables", icon: "⌚", image: IMG.watch },
  ];

  const createdCategories: Record<string, string> = {};
  for (const [i, c] of categories.entries()) {
    const slug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const rec = await prisma.category.upsert({
      where: { slug },
      update: {},
      create: { name: c.name, slug, icon: c.icon, image: c.image, isFeatured: c.featured, isActive: true, sortOrder: i },
    });
    createdCategories[c.name] = rec.id;
  }

  // ---------------------------------------------------------------- brands
  const brands = [
    { name: "Apple", logo: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg", featured: true },
    { name: "Dell", logo: "https://upload.wikimedia.org/wikipedia/commons/1/18/Dell_logo_2016.svg", featured: true },
    { name: "HP", logo: "https://upload.wikimedia.org/wikipedia/commons/6/6d/HP_logo.svg", featured: true },
    { name: "Lenovo", logo: "https://upload.wikimedia.org/wikipedia/commons/6/6a/Lenovo_logo.svg", featured: true },
    { name: "ASUS", logo: "https://upload.wikimedia.org/wikipedia/commons/2/2e/AsusTek_logo.svg", featured: true },
    { name: "MSI", logo: "https://upload.wikimedia.org/wikipedia/commons/f/ff/MSI_logo.svg", featured: true },
    { name: "Samsung", logo: "https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg", featured: true },
    { name: "Logitech", logo: "https://upload.wikimedia.org/wikipedia/commons/5/5f/Logitech_logo.svg", featured: true },
    { name: "Razer", logo: "https://upload.wikimedia.org/wikipedia/commons/e/e1/Razer_logo.svg", featured: true },
    { name: "TP-Link", logo: "https://upload.wikimedia.org/wikipedia/commons/5/58/TP-Link_logo.svg" },
    { name: "Canon", logo: "https://upload.wikimedia.org/wikipedia/commons/2/2e/Canon_logo.svg" },
    { name: "Sonos", logo: "https://upload.wikimedia.org/wikipedia/commons/6/6c/Sonos_logo.svg" },
  ];

  const createdBrands: Record<string, string> = {};
  for (const [i, b] of brands.entries()) {
    const slug = b.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const rec = await prisma.brand.upsert({
      where: { slug },
      update: {},
      create: { name: b.name, slug, logo: b.logo, isFeatured: b.featured, isActive: true, sortOrder: i },
    });
    createdBrands[b.name] = rec.id;
  }

  // --------------------------------------------------------------- products
  const productDefs = [
    { name: "MacBook Pro 14\" M4 Pro", cat: "Laptops", brand: "Apple", price: 2499, compare: 2699, img: IMG.macbook, featured: true, best: true, stock: 14, rating: 4.9, sold: 320 },
    { name: "Dell XPS 15 OLED", cat: "Laptops", brand: "Dell", price: 1899, compare: 2099, img: IMG.laptop, featured: true, stock: 22, rating: 4.8, sold: 410 },
    { name: "ASUS ROG Zephyrus G14", cat: "Gaming", brand: "ASUS", price: 1599, compare: 1799, img: IMG.gaming, featured: true, best: true, stock: 18, rating: 4.7, sold: 265 },
    { name: "HP Spectre x360", cat: "Laptops", brand: "HP", price: 1399, img: IMG.laptop, stock: 25, rating: 4.6, sold: 198 },
    { name: "Lenovo ThinkPad X1 Carbon", cat: "Laptops", brand: "Lenovo", price: 1699, img: IMG.laptop, stock: 12, rating: 4.8, sold: 154 },
    { name: "MacBook Air 13\" M3", cat: "Laptops", brand: "Apple", price: 1099, compare: 1199, img: IMG.macbook, best: true, new: true, stock: 40, rating: 4.9, sold: 512 },
    { name: "iPhone 16 Pro Max", cat: "Smartphones", brand: "Apple", price: 1499, img: IMG.phone, featured: true, best: true, flash: true, flashPrice: 1299, stock: 60, rating: 4.9, sold: 1240 },
    { name: "Samsung Galaxy S25 Ultra", cat: "Smartphones", brand: "Samsung", price: 1299, img: IMG.phone, new: true, stock: 45, rating: 4.7, sold: 380 },
    { name: "MSI GeForce RTX 4090 24GB", cat: "Desktops & Towers", brand: "MSI", price: 1899, img: IMG.gpu, flash: true, flashPrice: 1699, stock: 8, rating: 4.9, sold: 96 },
    { name: "ASUS GeForce RTX 4070 Ti", cat: "Desktops & Towers", brand: "ASUS", price: 899, img: IMG.gpu, stock: 20, rating: 4.8, sold: 210 },
    { name: "Samsung Odyssey OLED G9 49\"", cat: "Monitors", brand: "Samsung", price: 1399, img: IMG.monitor, featured: true, stock: 10, rating: 4.8, sold: 87 },
    { name: "Dell UltraSharp 27\" 4K", cat: "Monitors", brand: "Dell", price: 599, compare: 699, img: IMG.monitor, stock: 30, rating: 4.6, sold: 160 },
    { name: "Apple Studio Display 27\"", cat: "Monitors", brand: "Apple", price: 1599, img: IMG.monitor, stock: 9, rating: 4.7, sold: 54 },
    { name: "Logitech MX Master 3S", cat: "Keyboards & Mice", brand: "Logitech", price: 99, img: IMG.mouse, featured: true, best: true, stock: 120, rating: 4.8, sold: 980 },
    { name: "Razer BlackWidow V4 Pro", cat: "Keyboards & Mice", brand: "Razer", price: 229, img: IMG.keyboard, stock: 55, rating: 4.7, sold: 310 },
    { name: "Logitech MX Mechanical", cat: "Keyboards & Mice", brand: "Logitech", price: 169, img: IMG.keyboard, new: true, stock: 70, rating: 4.6, sold: 145 },
    { name: "Apple AirPods Pro 2", cat: "Audio", brand: "Apple", price: 249, compare: 279, img: IMG.headphone, featured: true, best: true, stock: 85, rating: 4.8, sold: 1560 },
    { name: "Sony WH-1000XM5", cat: "Audio", brand: "Samsung", price: 349, img: IMG.headphone, flash: true, flashPrice: 299, stock: 40, rating: 4.9, sold: 620 },
    { name: "Sonos Era 300 Speaker", cat: "Audio", brand: "Sonos", price: 449, img: IMG.speaker, stock: 25, rating: 4.7, sold: 88 },
    { name: "Samsung 990 PRO 2TB NVMe SSD", cat: "Storage & Memory", brand: "Samsung", price: 179, img: IMG.ssd, best: true, stock: 90, rating: 4.9, sold: 720 },
    { name: "Corsair Vengeance 64GB DDR5", cat: "Storage & Memory", brand: "HP", price: 219, img: IMG.ram, stock: 48, rating: 4.7, sold: 260 },
    { name: "TP-Link Archer AXE95 WiFi 7", cat: "Networking", brand: "TP-Link", price: 349, img: IMG.router, new: true, stock: 18, rating: 4.6, sold: 64 },
    { name: "Netgear Nighthawk Tri-Band", cat: "Networking", brand: "TP-Link", price: 279, img: IMG.router, stock: 22, rating: 4.5, sold: 120 },
    { name: "Canon PIXMA G6020", cat: "Printers & Scanners", brand: "Canon", price: 249, img: IMG.printer, stock: 15, rating: 4.4, sold: 76 },
    { name: "Canon EOS R6 Mark II", cat: "Photography", brand: "Canon", price: 2199, img: IMG.camera, flash: true, flashPrice: 1999, stock: 7, rating: 4.9, sold: 42 },
    { name: "DJI Air 3 Drone", cat: "Photography", brand: "Canon", price: 1099, img: IMG.drone, new: true, stock: 11, rating: 4.8, sold: 58 },
    { name: "Apple Watch Series 10", cat: "Smart Wearables", brand: "Apple", price: 429, img: IMG.watch, featured: true, stock: 50, rating: 4.8, sold: 430 },
    { name: "Samsung Galaxy Watch 7", cat: "Smart Wearables", brand: "Samsung", price: 329, img: IMG.watch, stock: 35, rating: 4.6, sold: 190 },
    { name: "ASUS TUF Gaming Laptop RTX 4070", cat: "Gaming", brand: "ASUS", price: 1249, img: IMG.gaming, best: true, stock: 19, rating: 4.7, sold: 235 },
    { name: "MSI Katana 17 Gaming Laptop", cat: "Gaming", brand: "MSI", price: 1099, img: IMG.gaming, stock: 16, rating: 4.5, sold: 140 },
  ];

  let counter = 0;
  for (const p of productDefs) {
    counter++;
    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const sku = `ISSAM-${String(counter).padStart(4, "0")}`;
    const categoryId = createdCategories[p.cat];
    const brandId = createdBrands[p.brand];
    const ratingCount = Math.round(p.sold * 0.35);

    const existing = await prisma.product.findUnique({ where: { sku } });
    if (existing) continue;

    await prisma.product.create({
      data: {
        name: p.name,
        slug,
        sku,
        shortDescription: `Premium ${p.brand} ${p.cat.toLowerCase()} — engineered for performance and reliability.`,
        description: `<h3>Overview</h3><p>The <strong>${p.name}</strong> delivers flagship performance, premium build quality and modern connectivity — the perfect choice for professionals and enthusiasts.</p><h3>Key Features</h3><ul><li>Flagship ${p.brand} quality with industry-leading performance</li><li>Designed for demanding workloads and creative professionals</li><li>Modern connectivity, long battery life and premium design</li><li>Backed by a 2-year international warranty</li></ul><h3>What's in the box</h3><ul><li>${p.name}</li><li>Power adapter &amp; cables</li><li>Quick start guide &amp; warranty card</li></ul>`,
        price: p.price,
        compareAtPrice: p.compare ?? null,
        cost: Math.round(p.price * 0.7),
        stock: p.stock,
        lowStockThreshold: 5,
        isFeatured: p.featured ?? false,
        isBestSeller: p.best ?? false,
        isNewArrival: p.new ?? true,
        isFlashDeal: p.flash ?? false,
        flashDealPrice: p.flashPrice ?? null,
        flashDealEndsAt: p.flash ? new Date(Date.now() + 1000 * 60 * 60 * 48) : null,
        rating: p.rating,
        ratingCount,
        soldCount: p.sold,
        views: Math.round(p.sold * 7),
        status: ProductStatus.ACTIVE,
        warranty: "2 Years International Warranty",
        categoryId,
        brandId,
        seoTitle: `${p.name} — Buy at ISSAM IT STORE`,
        seoDescription: `Shop ${p.name} at the best price. Free shipping, official warranty and cash on delivery available across the region.`,
        images: {
          create: [{ url: p.img, alt: p.name, position: 0 }, { url: p.img, alt: `${p.name} detail`, position: 1 }],
        },
        variants: {
          create: [{ name: "Standard", sku: `${sku}-STD`, price: p.price, stock: p.stock, options: { edition: "Standard" } }],
        },
      },
    });
  }

  // ---------------------------------------------------------------- reviews
  await prisma.review.createMany({
    data: [
      { userId: customer.id, productId: (await prisma.product.findFirst({ where: { sku: "ISSAM-0001" } }))!.id, rating: 5, title: "Outstanding machine", comment: "Fast, beautiful and silent. The M4 chip is a beast.", status: ReviewStatus.APPROVED, isVerified: true },
      { userId: customer.id, productId: (await prisma.product.findFirst({ where: { sku: "ISSAM-0007" } }))!.id, rating: 5, title: "Best phone I've owned", comment: "Battery life and camera are incredible.", status: ReviewStatus.APPROVED, isVerified: true },
      { userId: customer.id, productId: (await prisma.product.findFirst({ where: { sku: "ISSAM-0014" } }))!.id, rating: 4, title: "Great mouse", comment: "Very comfortable, precise sensor.", status: ReviewStatus.APPROVED, isVerified: true },
    ],
  });

  // ----------------------------------------------------------------- coupons
  const coupons = [
    { code: "WELCOME10", type: CouponType.PERCENTAGE, value: 10, minOrder: 50, expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30) },
    { code: "SAVE50", type: CouponType.FIXED, value: 50, minOrder: 300, expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30) },
    { code: "FLASH20", type: CouponType.PERCENTAGE, value: 20, minOrder: 100, expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7) },
  ];
  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: { ...c },
    });
  }

  // ----------------------------------------------------------------- settings
  const defaultSettings: Record<string, unknown> = {
    site: {
      name: "ISSAM IT STORE",
      tagline: "Premium Technology, Delivered",
      logo: null,
      logoDark: null,
      favicon: null,
      description: "Premium eCommerce platform for cutting-edge IT, laptops, gaming gear and smart technology.",
    },
    seo: {
      metaTitle: "ISSAM IT STORE — Premium Tech & IT Store",
      metaDescription: "Shop premium laptops, gaming PCs, smartphones, monitors and smart tech at ISSAM IT STORE. Official warranty, fast delivery, cash on delivery.",
      ogImage: null,
    },
    theme: {
      primary: "#2563eb",
      secondary: "#7c3aed",
      accent: "#06b6d4",
      background: "#ffffff",
      card: "#ffffff",
      foreground: "#0f172a",
      textColor: "#0f172a",
      headingColor: "#0f172a",
      buttonColor: "#2563eb",
      buttonHover: "#1d4ed8",
      radius: 14,
      fontSans: "Inter",
      fontHeading: "Sora",
      fontScale: 100,
      headingScale: 110,
    },
    header: { sticky: true, announcementEnabled: true, cartEnabled: true, searchEnabled: true, currencySelector: true, languageSelector: true },
    footer: { about: "Your premium destination for the latest in laptops, gaming, smart tech and IT solutions — with official warranty and cash on delivery.", copyright: `© ${new Date().getFullYear()} ISSAM IT STORE. All rights reserved.` },
    contact: { email: "support@issamitstore.com", phone: "+212 600 000 000", whatsapp: "+212600000000", address: "12 Tech Avenue, Gueliz, Marrakech, Morocco", mapUrl: "" },
    currency: { code: "USD", symbol: "$", position: "before" },
    taxes: { enabled: true, rate: 20, label: "VAT" },
    shipping: { enabled: true, methods: [{ name: "Standard Delivery", price: 5, eta: "3-5 days" }, { name: "Express Delivery", price: 12, eta: "24h" }, { name: "Free Pickup", price: 0, eta: "Same day" }], freeShippingAbove: 100 },
    payment: { cod: true, stripe: false, methods: ["cod"] },
    social: { facebook: "https://facebook.com", instagram: "https://instagram.com", twitter: "https://x.com", tiktok: "https://tiktok.com", youtube: "https://youtube.com" },
    whatsapp: { enabled: false, number: "+212600000000", message: "Hello! I have a question about an order at ISSAM IT STORE." },
    localization: { locales: ["en", "fr", "ar"], defaultLocale: "en", defaultDirection: "ltr" },
    maintenance: { enabled: false, message: "We'll be right back — scheduled maintenance in progress." },
    store: { lowStockThreshold: 5, maxCompare: 4, reviewsEnabled: true, autoApproveReviews: false },
  };

  for (const [key, value] of Object.entries(defaultSettings)) {
    await prisma.setting.upsert({ where: { key }, update: {}, create: { key, value: value as never } });
  }

  // ------------------------------------------------------------- menus
  const menuItems = [
    { label: "Home", url: "/", location: "header", sortOrder: 0 },
    { label: "Shop", url: "/products", location: "header", sortOrder: 1 },
    { label: "Gaming", url: "/products?category=gaming", location: "header", sortOrder: 2 },
    { label: "Laptops", url: "/products?category=laptops", location: "header", sortOrder: 3 },
    { label: "Flash Deals", url: "/products?deal=flash", location: "header", sortOrder: 4 },
    { label: "Blog", url: "/blog", location: "header", sortOrder: 5 },
    { label: "Contact", url: "/contact", location: "header", sortOrder: 6 },
    { label: "Development", url: "/services", location: "header", sortOrder: 7 },
    { label: "About Us", url: "/about", location: "footer", sortOrder: 0 },
    { label: "Terms & Conditions", url: "/pages/terms", location: "footer", sortOrder: 1 },
    { label: "Privacy Policy", url: "/pages/privacy", location: "footer", sortOrder: 2 },
    { label: "Returns & Refunds", url: "/pages/returns", location: "footer", sortOrder: 3 },
    { label: "Track Your Order", url: "/order-tracking", location: "footer", sortOrder: 4 },
    { label: "My Account", url: "/account", location: "footer", sortOrder: 5 },
    { label: "Development Services", url: "/services", location: "footer", sortOrder: 6 },
    { label: "Home", url: "/", location: "mobile", sortOrder: 0 },
    { label: "Products", url: "/products", location: "mobile", sortOrder: 1 },
    { label: "Flash Deals", url: "/products?deal=flash", location: "mobile", sortOrder: 2 },
    { label: "Wishlist", url: "/wishlist", location: "mobile", sortOrder: 3 },
    { label: "Account", url: "/account", location: "mobile", sortOrder: 4 },
    { label: "Development", url: "/services", location: "mobile", sortOrder: 5 },
  ];
  for (const m of menuItems) {
    await prisma.menuItem.create({ data: m }).catch(() => {});
  }

  // ------------------------------------------------------ homepage sections
  const homepageSections = [
    { type: "hero", title: "Hero", data: { title: "The Future of Technology", subtitle: "Premium laptops, gaming rigs and smart devices — engineered for those who demand the best.", cta: { label: "Shop Now", url: "/products" }, secondaryCta: { label: "Flash Deals", url: "/products?deal=flash" }, image: IMG.macbook }, sortOrder: 0 },
    { type: "categories", title: "Shop by Category", subtitle: "Explore our curated collections", data: {}, sortOrder: 1 },
    { type: "banners", title: "Promo Banners", data: { banners: [{ title: "Gaming Week", subtitle: "Up to 20% off gaming gear", url: "/products?category=gaming", image: IMG.gaming }, { title: "MacBook Deals", subtitle: "Trade-in & save up to $300", url: "/products?category=laptops", image: IMG.macbook }] }, sortOrder: 2 },
    { type: "flash_deals", title: "Flash Deals", subtitle: "Limited time offers — grab them before they're gone", data: {}, sortOrder: 3 },
    { type: "featured", title: "Featured Products", subtitle: "Hand-picked by our experts", data: {}, sortOrder: 4 },
    { type: "best_sellers", title: "Best Sellers", subtitle: "Loved by thousands of customers", data: {}, sortOrder: 5 },
    { type: "new_arrivals", title: "New Arrivals", subtitle: "Fresh drops every week", data: {}, sortOrder: 6 },
    { type: "brands", title: "Trusted Brands", subtitle: "Official partners of the world's best brands", data: {}, sortOrder: 7 },
    { type: "services", title: "Services", data: { services: [{ icon: "Truck", title: "Fast Delivery", text: "Same-day & express options" }, { icon: "ShieldCheck", title: "Official Warranty", text: "2 years on all products" }, { icon: "BadgeDollarSign", title: "Cash on Delivery", text: "Pay when it arrives" }, { icon: "Headset", title: "24/7 Support", text: "We're always here to help" }] }, sortOrder: 8 },
    { type: "development", title: "Development", data: {}, sortOrder: 9 },
    { type: "testimonials", title: "What Our Customers Say", subtitle: "Real reviews from real customers", data: {}, sortOrder: 10 },
    { type: "blog", title: "Latest News", subtitle: "Tech insights & store updates", data: {}, sortOrder: 11 },
    { type: "instagram", title: "Follow Our Journey", subtitle: "@issamitstore on Instagram", data: {}, sortOrder: 12 },
    { type: "newsletter", title: "Newsletter", subtitle: "Get exclusive deals straight to your inbox", data: {}, sortOrder: 13 },
    { type: "contact", title: "Get in Touch", subtitle: "We'd love to hear from you", data: {}, sortOrder: 14 },
  ];
  for (const s of homepageSections) {
    await prisma.homepageSection.create({ data: { ...s, data: s.data as never } }).catch(() => {});
  }

  // ------------------------------------------------------------ testimonials
  const testimonials = [
    { name: "Yassine A.", role: "Software Engineer", content: "Best tech store experience. Ordered a MacBook Pro at 9am, received it the next morning. Fully genuine product with warranty.", rating: 5 },
    { name: "Salma B.", role: "Graphic Designer", content: "The RTX setup I bought handles 4K renders like butter. Their support team is incredibly responsive on WhatsApp.", rating: 5 },
    { name: "Omar K.", role: "Pro Gamer", content: "Paid cash on delivery for a full gaming rig. Zero stress, zero risk. This is how every store should work.", rating: 4 },
    { name: "Lina M.", role: "Student", content: "Found a better price than anywhere in the region and the student discount worked. Highly recommended!", rating: 5 },
  ];
  for (const t of testimonials) {
    await prisma.testimonial.create({ data: t }).catch(() => {});
  }

  // ------------------------------------------------------------------- faq
  const faqs = [
    { question: "Do you offer cash on delivery?", answer: "Yes! We offer cash on delivery across all cities we ship to. Pay only when your order arrives at your door.", category: "Orders" },
    { question: "How long does shipping take?", answer: "Express delivery arrives within 24 hours. Standard delivery takes 3-5 business days depending on your city.", category: "Shipping" },
    { question: "Is there a warranty on products?", answer: "Every product we sell comes with an official manufacturer warranty — typically 1 to 2 years depending on the brand.", category: "Products" },
    { question: "Can I return a product?", answer: "Yes. You have 14 days to return any unopened product for a full refund, and 30 days for defective items.", category: "Returns" },
    { question: "How can I track my order?", answer: "Log into your account or use the order tracking page with your order number and email.", category: "Orders" },
  ];
  for (const f of faqs) {
    await prisma.faq.create({ data: f }).catch(() => {});
  }

  // ------------------------------------------------------------------ blog
  const blogCat = await prisma.blogCategory.upsert({
    where: { slug: "tech-news" },
    update: {},
    create: { name: "Tech News", slug: "tech-news" },
  });

  await prisma.blogPost.createMany({
    data: [
      { title: "The M4 Chip Explained: Why It's a Game Changer", slug: "m4-chip-explained", categoryId: blogCat.id, excerpt: "Apple's newest silicon is redefining what a laptop can do. Here's everything you need to know.", content: "<p>Apple's M4 series brings huge leaps in performance-per-watt, AI capability and battery life...</p><p>With a 10-core CPU and up to 40-core GPU, creative professionals can now do in minutes what used to take hours.</p>", author: "ISSAM IT Store", coverImage: IMG.macbook, tags: ["apple", "macbook", "tech"], publishedAt: new Date() },
      { title: "WiFi 7 Is Here: Should You Upgrade?", slug: "wifi-7-guide", categoryId: blogCat.id, excerpt: "WiFi 7 promises 4x the speed of WiFi 6. Is it worth the upgrade?", content: "<p>WiFi 7 (802.11be) delivers multi-gigabit speeds and ultra-low latency...</p>", author: "ISSAM IT Store", coverImage: IMG.router, tags: ["networking", "wifi"], publishedAt: new Date(Date.now() - 86400000) },
      { title: "The Ultimate Gaming PC Build Guide 2026", slug: "gaming-pc-build-guide-2026", categoryId: blogCat.id, excerpt: "From budget to flagship — our complete guide to building the perfect gaming rig.", content: "<p>Building a gaming PC in 2026 is about balancing budget with future-proofing...</p>", author: "ISSAM IT Store", coverImage: IMG.gpu, tags: ["gaming", "pc-build"], publishedAt: new Date(Date.now() - 86400000 * 2) },
    ],
  });

  await prisma.announcementBar.create({
    data: { text: "🚀 Free express shipping on orders over $100 — Use code WELCOME10 for 10% off your first order!", link: "/products", isActive: true },
  }).catch(() => {});

  // -------------------------------------------------------------- legal pages
  const pages = [
    { title: "Terms & Conditions", slug: "terms", content: "By using ISSAM IT STORE you agree to these terms. All products are covered by official manufacturer warranties. Pricing and availability are subject to change without notice." },
    { title: "Privacy Policy", slug: "privacy", content: "We respect your privacy. We only collect the data required to process your orders and improve our service. Your payment details are never stored on our servers." },
    { title: "Returns & Refunds", slug: "returns", content: "You may return unopened products within 14 days of delivery for a full refund. Defective products are replaced or refunded within 30 days." },
    { title: "About Us", slug: "about", content: "ISSAM IT STORE is a premium technology retailer dedicated to bringing the world's best tech to your door — with official warranty, honest pricing and exceptional support." },
  ];
  for (const p of pages) {
    await prisma.page.create({ data: p }).catch(() => {});
  }

  console.log("✅ Seed complete!");
  console.log(`   Admin:     ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
  console.log(`   Customer:  customer@issamitstore.com / Customer123!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
