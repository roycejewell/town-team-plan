/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { TOWNIES } from "@/lib/data";
import { estimate, fmt, parsePlan, planName, recommend, usd } from "@/lib/plan";

/** Personalized share card, built only from the plan's query params. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const sp = Object.fromEntries(url.searchParams);
  const p = parsePlan(sp);
  const png = async (name: string) =>
    `data:image/png;base64,${(await readFile(join(process.cwd(), "public/og", `${name}.png`))).toString("base64")}`;
  const [slab, hand] = await Promise.all([
    readFile(join(process.cwd(), "assets/RobotoSlab-Medium.ttf")),
    readFile(join(process.cwd(), "assets/Caveat-Medium.ttf")),
  ]);
  const fonts = [
    { name: "Slab", data: slab, weight: 500 as const, style: "normal" as const },
    { name: "Hand", data: hand, weight: 500 as const, style: "normal" as const },
  ];

  if (!p) {
    return new ImageResponse(
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#f9f9f8", alignItems: "center", justifyContent: "center", fontFamily: "Slab", fontSize: 64 }}>
        Town for Business
      </div>,
      { fonts },
    );
  }

  const view = sp.for === "it" ? "it" : sp.for === "finance" ? "finance" : "lead";
  const routines = recommend(p);
  const est = estimate(p, routines);
  const building = p.dept.building.split("/").pop()!.replace(".webp", ".png");
  const others = TOWNIES.filter((t) => t !== p.dept.townie);
  const townies = [p.dept.townie, ...others.slice(p.size % 5, (p.size % 5) + 3)];
  const [buildingSrc, ...townieSrcs] = await Promise.all([png(building.replace(".png", "")), ...townies.map(png)]);
  const title =
    view === "it" ? `${p.team} wants Town.` : view === "finance" ? `What Town would cost ${p.team}` : `A plan for ${p.team}`;
  const stamp = view === "it" ? "for IT" : view === "finance" ? "for Finance" : "for the team";

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: `linear-gradient(160deg, ${p.dept.wash} 0%, #f9f9f8 60%)`, padding: 64, fontFamily: "Slab", color: "#1d1c19" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 640 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, color: "#6b685f" }}>
            <span style={{ fontWeight: 500, color: "#1d1c19" }}>Town</span>
            <span style={{ background: "rgba(0,0,0,.06)", borderRadius: 999, padding: "4px 14px", fontSize: 20 }}>for Business</span>
          </div>
          <div style={{ display: "flex", fontSize: 64, lineHeight: 1.05, marginTop: 40, letterSpacing: -1 }}>{title}</div>
          <div style={{ display: "flex", fontFamily: "Hand", fontSize: 40, color: p.dept.accent, marginTop: 14 }}>{stamp}</div>
          <div style={{ display: "flex", gap: 16, marginTop: "auto" }}>
            {[
              [`~${fmt(est.teamHours)} hrs`, "back each month"],
              [String(routines.length), "team routines"],
              [est.perSeat ? `${usd(est.perSeat)}/seat` : "Custom", planName(est.plan)],
            ].map(([v, l]) => (
              <div key={l} style={{ display: "flex", flexDirection: "column", background: "white", border: "1px solid #e6e7e1", borderRadius: 22, padding: "16px 20px" }}>
                <span style={{ fontSize: 34 }}>{v}</span>
                <span style={{ fontSize: 18, color: "#6b685f", fontFamily: "sans-serif" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", flex: 1, position: "relative" }}>
          <img src={buildingSrc} width={420} height={420} style={{ objectFit: "contain", position: "absolute", top: 0 }} alt="" />
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            {townies.map((t, i) => (
              <img key={t} src={townieSrcs[i]} height={150} style={{ objectFit: "contain", margin: "0 -6px" }} alt="" />
            ))}
          </div>
          <div style={{ display: "flex", fontFamily: "Hand", fontSize: 32, marginTop: 6, color: "#3d3b35" }}>{`${p.size} Townies for ${p.team}`}</div>
        </div>
      </div>
    ),
    { fonts, headers: { "Cache-Control": "public, max-age=86400, immutable" } },
  );
}
