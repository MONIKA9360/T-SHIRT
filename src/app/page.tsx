import { db } from "@/lib/db";
import Storefront from "@/components/Storefront";

export default async function Home() {
  const categories = await db.category.findMany({
    orderBy: {
      name: "asc",
    },
  });

  const products = await db.product.findMany({
    include: {
      category: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Serialize Prisma Decimal type to plain strings before passing to the client
  const serializedProducts = products.map((product) => ({
    ...product,
    price: product.price.toString(),
  }));

  return (
    <Storefront 
      initialProducts={serializedProducts} 
      categories={categories} 
    />
  );
}
