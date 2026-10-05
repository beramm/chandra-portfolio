import { config } from "dotenv";
config({ path: ".env.local" });
async function main(){
  const { sql } = await import("@vercel/postgres");
  const { rows } = await sql`SELECT slug, milestones FROM projects WHERE jsonb_array_length(milestones) > 0 ORDER BY created_at DESC`;
  for (const r of rows as { slug: string; milestones: {title:string;problem:string;approach:string;result:string}[] }[]) {
    console.log("\n========== " + r.slug + " ==========");
    r.milestones.forEach((m,i)=>{
      console.log(`\n[${i+1}] ${m.title}`);
      console.log("  PROBLEM  (" + m.problem.length + "): " + m.problem);
      console.log("  APPROACH (" + m.approach.length + "): " + m.approach);
      console.log("  RESULT   (" + m.result.length + "): " + m.result);
    });
  }
}
main().catch(e=>{console.error(e);process.exit(1)});
