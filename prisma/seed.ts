// See database seeding https://www.prisma.io/docs/orm/prisma-migrate/workflows/seeding

import { type DishType, PrismaClient } from "@prisma/client";
import { format } from "date-fns";
const prisma = new PrismaClient();

// Seeding command
// npx prisma db seed

// Default password hash for "password"
const DEFAULT_PASSWORD = "$2b$10$BiSIOgndKrrL46etGqB.WedZJcd1j4JVNheTofbzgF35z157DdVYG";

async function seed() {
  console.log("🌱 Starting database seed...");

  // 1. Create Groups (required for Users)
  console.log("📦 Creating groups...");
  const group1 = await prisma.group.upsert({
    where: { email: "engineering@test.com" },
    create: {
      name: "Engineering Department",
      email: "engineering@test.com",
      address: "123 Tech Street, Metro Manila",
      contactNumber: "+63 912 345 6789",
      isFreeForFirstMainOrder: true,
      isFreeForFirstSideOrder: false,
    },
    update: {},
  });

  const group2 = await prisma.group.upsert({
    where: { email: "marketing@test.com" },
    create: {
      name: "Marketing Department",
      email: "marketing@test.com",
      address: "456 Business Ave, Metro Manila",
      contactNumber: "+63 912 345 6790",
      isFreeForFirstMainOrder: false,
      isFreeForFirstSideOrder: true,
    },
    update: {},
  });

  const group3 = await prisma.group.upsert({
    where: { email: "hr@test.com" },
    create: {
      name: "HR Department",
      email: "hr@test.com",
      address: "789 People Plaza, Metro Manila",
      contactNumber: "+63 912 345 6791",
      isFreeForFirstMainOrder: true,
      isFreeForFirstSideOrder: true,
    },
    update: {},
  });

  // 2. Create Users
  console.log("👥 Creating users...");
  const users = [
    {
      email: "ariel@test.com",
      firstName: "Ariel",
      lastName: "Llanita",
      role: "ADMIN" as const,
      groupId: group1.id,
    },
    {
      email: "ellen@test.com",
      firstName: "Ma. Vic Ellen",
      lastName: "Apares",
      role: "ADMIN" as const,
      groupId: group1.id,
    },
    {
      email: "revemar@test.com",
      firstName: "Revemar Grace",
      lastName: "Surigao",
      role: "ADMIN" as const,
      groupId: group2.id,
    },
    {
      email: "clyde@test.com",
      firstName: "Clyde",
      lastName: "Valcorza",
      role: "ADMIN" as const,
      groupId: group2.id,
    },
    {
      email: "emman@test.com",
      firstName: "Emmanuel",
      lastName: "Galleto",
      role: "ADMIN" as const,
      groupId: group3.id,
    },
    {
      email: "florencio@test.com",
      firstName: "Florencio Jr.",
      lastName: "Terez",
      role: "ADMIN" as const,
      groupId: group3.id,
    },
    {
      email: "qa@test.com",
      firstName: "QA",
      lastName: "Admin",
      role: "ADMIN" as const,
      groupId: group1.id,
    },
    {
      email: "jane@test.com",
      firstName: "Jane",
      lastName: "Smith",
      role: "USER" as const,
      groupId: group2.id,
    },
  ];

  const createdUsers = [];
  for (const userData of users) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      create: {
        ...userData,
        password: DEFAULT_PASSWORD,
      },
      update: {},
    });
    createdUsers.push(user);
  }

  // 3. Create Suppliers
  console.log("🏪 Creating suppliers...");
  const supplier1 = await prisma.supplier.upsert({
    where: { name: "Mama's Kitchen" },
    create: {
      name: "Mama's Kitchen",
      isFreeMainDish: true,
      isFreeSideDish: false,
    },
    update: {},
  });

  const supplier2 = await prisma.supplier.upsert({
    where: { name: "Healthy Bites" },
    create: {
      name: "Healthy Bites",
      isFreeMainDish: false,
      isFreeSideDish: true,
    },
    update: {},
  });

  const supplier3 = await prisma.supplier.upsert({
    where: { name: "Spice Route" },
    create: {
      name: "Spice Route",
      isFreeMainDish: true,
      isFreeSideDish: true,
    },
    update: {},
  });

  // 4. Create Dishes
  console.log("🍽️ Creating dishes...");
  const dishes = [
    // Main dishes from supplier1
    {
      name: "Chicken Adobo",
      type: "MAIN" as DishType,
      sellingPrice: 120.0,
      actualCost: 80.0,
      tags: "Filipino,Traditional",
      supplierId: supplier1.id,
    },
    {
      name: "Beef Sinigang",
      type: "MAIN" as DishType,
      sellingPrice: 150.0,
      actualCost: 100.0,
      tags: "Filipino,Sour",
      supplierId: supplier1.id,
    },
    {
      name: "Pork Sisig",
      type: "MAIN" as DishType,
      sellingPrice: 130.0,
      actualCost: 85.0,
      tags: "Filipino,Spicy",
      supplierId: supplier1.id,
    },
    // Side dishes from supplier1
    {
      name: "Steamed Rice",
      type: "SIDE" as DishType,
      sellingPrice: 25.0,
      actualCost: 10.0,
      tags: "Basic",
      supplierId: supplier1.id,
    },
    {
      name: "Garlic Rice",
      type: "SIDE" as DishType,
      sellingPrice: 30.0,
      actualCost: 12.0,
      tags: "Garlic",
      supplierId: supplier1.id,
    },
    // Main dishes from supplier2
    {
      name: "Grilled Chicken Salad",
      type: "MAIN" as DishType,
      sellingPrice: 140.0,
      actualCost: 90.0,
      tags: "Healthy,Grilled",
      supplierId: supplier2.id,
    },
    {
      name: "Quinoa Bowl",
      type: "MAIN" as DishType,
      sellingPrice: 135.0,
      actualCost: 88.0,
      tags: "Healthy,Vegetarian",
      supplierId: supplier2.id,
    },
    // Side dishes from supplier2
    {
      name: "Mixed Vegetables",
      type: "SIDE" as DishType,
      sellingPrice: 40.0,
      actualCost: 20.0,
      tags: "Healthy,Vegetarian",
      supplierId: supplier2.id,
    },
    {
      name: "Fresh Fruit",
      type: "SIDE" as DishType,
      sellingPrice: 35.0,
      actualCost: 18.0,
      tags: "Healthy,Fresh",
      supplierId: supplier2.id,
    },
    // Main dishes from supplier3
    {
      name: "Spicy Curry Chicken",
      type: "MAIN" as DishType,
      sellingPrice: 145.0,
      actualCost: 95.0,
      tags: "Spicy,Curry,Indian",
      supplierId: supplier3.id,
    },
    {
      name: "Butter Chicken",
      type: "MAIN" as DishType,
      sellingPrice: 150.0,
      actualCost: 100.0,
      tags: "Creamy,Indian",
      supplierId: supplier3.id,
    },
    // Extra dishes
    {
      name: "Extra Sauce",
      type: "EXTRA" as DishType,
      sellingPrice: 15.0,
      actualCost: 5.0,
      tags: "Condiment",
      supplierId: supplier1.id,
    },
    {
      name: "Soft Drink",
      type: "EXTRA" as DishType,
      sellingPrice: 25.0,
      actualCost: 12.0,
      tags: "Beverage",
      supplierId: supplier2.id,
    },
    {
      name: "Dessert",
      type: "EXTRA" as DishType,
      sellingPrice: 50.0,
      actualCost: 25.0,
      tags: "Sweet",
      supplierId: supplier3.id,
    },
  ];

  const createdDishes = [];
  for (const dishData of dishes) {
    // Find existing dish by name and supplier to avoid duplicates
    const existingDish = await prisma.dish.findFirst({
      where: {
        name: dishData.name,
        supplierId: dishData.supplierId,
      },
    });

    const dish = existingDish
      ? existingDish
      : await prisma.dish.create({
          data: dishData,
        });
    createdDishes.push(dish);
  }

  // 5. Create Menus (for the next few days)
  console.log("📅 Creating menus...");
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const menus = [];
  // Create menus for the next 5 days
  for (let dayOffset = 0; dayOffset < 5; dayOffset++) {
    const menuDate = new Date(today);
    menuDate.setDate(today.getDate() + dayOffset);

    // Add 2-3 main dishes per day
    const mainDishes = createdDishes.filter((d) => d.type === "MAIN");
    // Check if menus already exist for this date/dish combination
    for (let i = 0; i < Math.min(3, mainDishes.length); i++) {
      const existingMenu = await prisma.menu.findFirst({
        where: {
          date: menuDate,
          dishId: mainDishes[i].id,
        },
      });

      if (!existingMenu) {
        const quantity = Math.floor(Math.random() * 50) + 20; // 20-70 servings
        const menu = await prisma.menu.create({
          data: {
            date: menuDate,
            quantity,
            remainingQuantity: quantity,
            dishId: mainDishes[i].id,
          },
        });
        menus.push(menu);
      } else {
        menus.push(existingMenu);
      }
    }

    // Add 1-2 side dishes per day
    const sideDishes = createdDishes.filter((d) => d.type === "SIDE");
    for (let i = 0; i < Math.min(2, sideDishes.length); i++) {
      const existingMenu = await prisma.menu.findFirst({
        where: {
          date: menuDate,
          dishId: sideDishes[i].id,
        },
      });

      if (!existingMenu) {
        const quantity = Math.floor(Math.random() * 100) + 50; // 50-150 servings
        const menu = await prisma.menu.create({
          data: {
            date: menuDate,
            quantity,
            remainingQuantity: quantity,
            dishId: sideDishes[i].id,
          },
        });
        menus.push(menu);
      } else {
        menus.push(existingMenu);
      }
    }
  }

  // 6. Create Orders (sample orders for today and yesterday)
  console.log("🛒 Creating orders...");
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const todayMenus = menus.filter((m) => {
    const menuDate = new Date(m.date);
    menuDate.setHours(0, 0, 0, 0);
    return menuDate.getTime() === today.getTime();
  });

  const yesterdayMenus = menus.filter((m) => {
    const menuDate = new Date(m.date);
    menuDate.setHours(0, 0, 0, 0);
    return menuDate.getTime() === yesterday.getTime();
  });

  // Check if orders already exist for today/yesterday to avoid duplicates
  const todayStart = new Date(today);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(today);
  todayEnd.setHours(23, 59, 59, 999);

  const existingTodayOrders = await prisma.order.count({
    where: {
      createdAt: {
        gte: todayStart,
        lte: todayEnd,
      },
    },
  });

  const yesterdayStart = new Date(yesterday);
  yesterdayStart.setHours(0, 0, 0, 0);
  const yesterdayEnd = new Date(yesterday);
  yesterdayEnd.setHours(23, 59, 59, 999);

  const existingYesterdayOrders = await prisma.order.count({
    where: {
      createdAt: {
        gte: yesterdayStart,
        lte: yesterdayEnd,
      },
    },
  });

  // Create orders for today (only if none exist)
  if (existingTodayOrders === 0 && todayMenus.length > 0) {
    for (let i = 0; i < Math.min(5, todayMenus.length); i++) {
      const menu = todayMenus[i];
      const dish = createdDishes.find((d) => d.id === menu.dishId);
      const user = createdUsers[i % createdUsers.length]; // Sequential to avoid duplicate (userId, menuId, orderDate)

      if (dish) {
        const quantity = Math.floor(Math.random() * 3) + 1; // 1-3 items
        const dishPrice = dish.sellingPrice;
        const discount = Math.random() > 0.7 ? dishPrice * 0.1 : 0; // 10% chance of 10% discount
        const total = dishPrice * quantity - discount;

        await prisma.order.create({
          data: {
            menuId: menu.id,
            userId: user.id,
            dishPrice,
            actualPrice: dish.actualCost,
            quantity,
            total,
            discount,
            note: i === 0 ? "No onions please" : "",
            orderDate: format(today, "yyyy-MM-dd"),
          },
        });
      }
    }
  } else if (existingTodayOrders > 0) {
    console.log(`   ⏭️  Skipping today's orders (${existingTodayOrders} already exist)`);
  }

  // Create orders for yesterday (only if none exist)
  if (existingYesterdayOrders === 0 && yesterdayMenus.length > 0) {
    for (let i = 0; i < Math.min(8, yesterdayMenus.length); i++) {
      const menu = yesterdayMenus[i];
      const dish = createdDishes.find((d) => d.id === menu.dishId);
      const user = createdUsers[i % createdUsers.length]; // Sequential to avoid duplicate (userId, menuId, orderDate)

      if (dish) {
        const quantity = Math.floor(Math.random() * 3) + 1;
        const dishPrice = dish.sellingPrice;
        const discount = Math.random() > 0.8 ? dishPrice * 0.15 : 0;
        const total = dishPrice * quantity - discount;

        await prisma.order.create({
          data: {
            menuId: menu.id,
            userId: user.id,
            dishPrice,
            actualPrice: dish.actualCost,
            quantity,
            total,
            discount,
            note: "",
            orderDate: format(yesterday, "yyyy-MM-dd"),
          },
        });
      }
    }
  } else if (existingYesterdayOrders > 0) {
    console.log(`   ⏭️  Skipping yesterday's orders (${existingYesterdayOrders} already exist)`);
  }

  console.log("✅ Database seed completed successfully!");
}

seed()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
