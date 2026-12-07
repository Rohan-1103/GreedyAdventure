import { sql, type SQL } from 'drizzle-orm';
import catalog from '../../data/greedy-adventures.json';

// Parameterized statements work with Neon HTTP batch and isolated Postgres tests.
export function catalogSeedStatements(): SQL[] {
  const { destinations, packages, ...content } = catalog;
  const statements: SQL[] = destinations.map(d => sql`
    insert into destinations (slug,name,altitude_ft,starting_price_display,hero_image_url,source_url,verified_at,data,catalog_content)
    values (${d.id},${d.name},${d.altitudeDisplay ? Number(d.altitudeDisplay.replace(/[^0-9]/g,'')) : null},${d.startingPriceDisplay},${d.imageUrl},${d.sourceUrl},${d.verifiedAt},${JSON.stringify(d)}::jsonb,${JSON.stringify(content)}::jsonb)
    on conflict (slug) do update set name=excluded.name,altitude_ft=excluded.altitude_ft,starting_price_display=excluded.starting_price_display,hero_image_url=excluded.hero_image_url,source_url=excluded.source_url,verified_at=excluded.verified_at,data=excluded.data,catalog_content=excluded.catalog_content,updated_at=now()`);
  for (const p of packages) {
    const e = content.experiences.find(e=>e.id===p.experienceId);
    if (!e) throw new Error('Catalog has an invalid experience reference.');
    statements.push(sql`insert into packages (id,destination_slug,title,category,duration,altitude_ft,freefall_seconds,price_amount,currency,price_display,inclusions,image_url,source_url,verified_at,data)
      values (${p.id},${p.destinationId},${p.title},${e.category},${e.duration},${p.altitudeFt},${p.freefallSeconds},${p.priceAmount},${p.currency},${p.priceDisplay},${JSON.stringify(p.inclusions)}::jsonb,${p.imageUrl},${p.sourceUrl},${p.verifiedAt},${JSON.stringify(p)}::jsonb)
      on conflict (id) do update set destination_slug=excluded.destination_slug,title=excluded.title,category=excluded.category,duration=excluded.duration,altitude_ft=excluded.altitude_ft,freefall_seconds=excluded.freefall_seconds,price_amount=excluded.price_amount,currency=excluded.currency,price_display=excluded.price_display,inclusions=excluded.inclusions,image_url=excluded.image_url,source_url=excluded.source_url,verified_at=excluded.verified_at,data=excluded.data`);
  }
  return statements;
}
