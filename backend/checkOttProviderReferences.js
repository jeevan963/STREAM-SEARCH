import { prisma } from "./lib/prisma.js";

try {
  const rows = await prisma.$queryRaw`
    SELECT
      tc.table_name,
      kcu.column_name,
      rc.update_rule
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.constraint_schema = kcu.constraint_schema
    JOIN information_schema.constraint_column_usage ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.constraint_schema = tc.constraint_schema
    JOIN information_schema.referential_constraints rc
      ON rc.constraint_name = tc.constraint_name
      AND rc.constraint_schema = tc.constraint_schema
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND ccu.table_schema = 'public'
      AND ccu.table_name = 'OTTProvider'
      AND ccu.column_name = 'id';
  `;

  console.log(rows);
} finally {
  await prisma.$disconnect();
}
