import path from "node:path";
import { exportVillaGlb } from "./villas/common.mjs";
import { buildVilla1Spec } from "./villas/villa1.mjs";
import { buildVilla2Spec } from "./villas/villa2.mjs";
import { buildVilla3Spec } from "./villas/villa3.mjs";
import { buildVilla4Spec } from "./villas/villa4.mjs";

const BUILDERS = [
  { id: "villa-1", build: buildVilla1Spec },
  { id: "villa-2", build: buildVilla2Spec },
  { id: "villa-3", build: buildVilla3Spec },
  { id: "villa-4", build: buildVilla4Spec },
];

async function main() {
  for (const item of BUILDERS) {
    const outPath = path.resolve(`public/models/${item.id}.glb`);
    const bytes = await exportVillaGlb(outPath, item.build());
    console.log(`Generated ${outPath} (${(bytes / 1024).toFixed(1)} KB)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
