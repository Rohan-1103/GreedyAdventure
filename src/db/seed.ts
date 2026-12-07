import { config } from 'dotenv';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { catalogSeedStatements } from './catalog-seed';
config({ path: '.env.local', quiet: true });
config({ quiet: true });
async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required. Follow docs/setup.md.');
  const db=drizzle(neon(process.env.DATABASE_URL));
  const statements=catalogSeedStatements().map(statement=>db.execute(statement));
  await db.batch(statements as [typeof statements[number], ...typeof statements]);
  console.log('Catalog seeded: 6 destinations and 12 packages. User records were not modified.');
}
main().catch(()=>{console.error('Catalog seed failed. Check database configuration and apply the schema; credentials are never printed.');process.exitCode=1;});
