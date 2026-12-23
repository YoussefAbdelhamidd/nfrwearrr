// Defensive patch for react-smoke 1.2.0.
// Its per-frame loop reads particle userData (velocity / turbulence vectors)
// that are assigned in passive effects. When the smoke re-renders/remounts
// (route transitions, prop changes, reduced-motion toggles) a frame can run
// before those effects, and the loop throws
// "Cannot read properties of undefined (reading 'x')".
// Guards: skip particles without a velocity yet, and only apply turbulence
// when the turbulence vector exists. Idempotent; runs on every `npm install`
// via the postinstall script.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const edits = [
  // turbulence guards
  {
    file: "node_modules/react-smoke/dist/react-smoke.es.js",
    from: /if \(n && \(b\.set\(\s*Math\.sin\(u\.x\)/,
    to: (m) => m.replace("if (n && (", "if (n && u && ("),
    done: "if (n && u && (b.set(",
  },
  {
    file: "node_modules/react-smoke/dist/react-smoke.umd.js",
    from: /if\(n&&\(l\.set\(Math\.sin\(c\.x\)/,
    to: () => "if(n&&c&&(l.set(Math.sin(c.x)",
    done: "if(n&&c&&(l.set(Math.sin(c.x)",
  },
  // velocity guards
  {
    file: "node_modules/react-smoke/dist/react-smoke.es.js",
    from: "const m = t.userData.velocity, u = t.userData.turbulence;",
    to: "const m = t.userData.velocity, u = t.userData.turbulence;\n        if (!m) return;",
    done: "if (!m) return;",
  },
  {
    file: "node_modules/react-smoke/dist/react-smoke.umd.js",
    from: "const m=s.userData.velocity,c=s.userData.turbulence;",
    to: "const m=s.userData.velocity,c=s.userData.turbulence;if(!m)return;",
    done: "if(!m)return;",
  },
];

for (const p of edits) {
  if (!existsSync(p.file)) continue;
  const src = readFileSync(p.file, "utf8");
  if (src.includes(p.done)) continue;
  const found = typeof p.from === "string" ? src.includes(p.from) : p.from.test(src);
  if (!found) {
    console.warn(`[patch-react-smoke] pattern not found in ${p.file}; skipped`);
    continue;
  }
  writeFileSync(p.file, src.replace(p.from, p.to));
  console.log(`[patch-react-smoke] patched ${p.file}`);
}
