import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUpRight, Globe2, Search, Shield, Users, X } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Beyond the 5 — A wider view of world affairs" },
      { name: "description", content: "Explore the institutions, alliances, and ideas shaping a world beyond the UN Security Council's permanent five." },
    ],
  }),
  component: Index,
});

type Org = { name: string; short: string; kind: string; region: string; members: string; founded: string; summary: string; tag: string };
const organizations: Org[] = [
  { name: "African Union", short: "AU", kind: "Regional union", region: "Africa", members: "55 members", founded: "2002", summary: "A continental body advancing African integration, peace, and shared development priorities.", tag: "Continental voice" },
  { name: "Association of Southeast Asian Nations", short: "ASEAN", kind: "Regional bloc", region: "Asia-Pacific", members: "10 members", founded: "1967", summary: "A forum for regional cooperation, economic integration, and diplomacy across Southeast Asia.", tag: "Regional diplomacy" },
  { name: "European Union", short: "EU", kind: "Political & economic union", region: "Europe", members: "27 members", founded: "1993", summary: "A distinctive political and economic union with shared institutions and a single market.", tag: "Shared institutions" },
  { name: "BRICS", short: "BRICS", kind: "Intergovernmental forum", region: "Global", members: "10 members", founded: "2009", summary: "A forum bringing together major emerging economies to coordinate on global governance and development.", tag: "Emerging economies" },
  { name: "Group of Twenty", short: "G20", kind: "Economic forum", region: "Global", members: "19 countries + EU + AU", founded: "1999", summary: "The principal forum for international economic cooperation among major economies.", tag: "Global economy" },
  { name: "Non-Aligned Movement", short: "NAM", kind: "Political movement", region: "Global South", members: "120 members", founded: "1961", summary: "A platform for countries seeking an independent voice in international affairs.", tag: "Independent voices" },
  { name: "World Trade Organization", short: "WTO", kind: "Global institution", region: "Global", members: "166 members", founded: "1995", summary: "Sets the framework for global trade rules and provides a place to negotiate and resolve disputes.", tag: "Trade & rules" },
  { name: "NATO", short: "NATO", kind: "Security alliance", region: "Europe & North America", members: "32 members", founded: "1949", summary: "A transatlantic collective-defence alliance with a central role in Euro-Atlantic security.", tag: "Collective security" },
  { name: "G77 and China", short: "G77", kind: "Coalition", region: "Global South", members: "134 members", founded: "1964", summary: "A coalition coordinating positions on development, trade, and negotiations at the United Nations.", tag: "Development agenda" },
  { name: "Shanghai Cooperation Organisation", short: "SCO", kind: "Regional organisation", region: "Eurasia", members: "10 members", founded: "2001", summary: "A Eurasian forum focused on regional security, cooperation, and economic links.", tag: "Eurasian cooperation" },
  { name: "Organization of American States", short: "OAS", kind: "Regional organisation", region: "Americas", members: "35 states", founded: "1948", summary: "A regional body supporting dialogue, democracy, human rights, and security in the Americas.", tag: "Regional institutions" },
  { name: "Pacific Islands Forum", short: "PIF", kind: "Regional forum", region: "Pacific", members: "18 members", founded: "1971", summary: "A collective voice for Pacific nations on development, resilience, and climate priorities.", tag: "Pacific priorities" },
];
const filters = ["All organisations", "Regional", "Economic", "Security", "Global South"];

function Index() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All organisations");
  const [active, setActive] = useState<Org | null>(null);
  const filtered = useMemo(() => organizations.filter((org) => {
    const textMatch = `${org.name} ${org.short} ${org.kind} ${org.region} ${org.summary}`.toLowerCase().includes(query.toLowerCase());
    const filterMatch = filter === "All organisations" ||
      (filter === "Regional" && /regional|union|bloc/i.test(org.kind)) ||
      (filter === "Economic" && /economic|trade/i.test(`${org.kind} ${org.tag}`)) ||
      (filter === "Security" && /security|nato/i.test(`${org.kind} ${org.name}`)) ||
      (filter === "Global South" && /global south|africa|asia|pacific/i.test(`${org.region} ${org.name}`));
    return textMatch && filterMatch;
  }), [query, filter]);

  return <main className="b5-page">
    <section className="b5-hero" id="top">
      <div className="b5-hero-grid" />
      <div className="b5-hero-inner">
        <p className="b5-kicker"><span className="b5-live-dot" /> THE WORLD IS MORE THAN FIVE</p>
        <h1>Power has<br /><em>more than</em> five voices.</h1>
        <div className="b5-hero-bottom">
          <p className="b5-deck">A clear-eyed guide to the organisations, alliances, and ideas shaping our shared world.</p>
          <a className="b5-round-link" href="#explore" aria-label="Explore organisations"><ArrowDown size={20} /></a>
        </div>
        <div className="b5-hero-stamp"><span>FIELD NOTES</span><strong>01—26</strong><small>GLOBAL AFFAIRS<br />EXPLAINED</small></div>
      </div>
      <div className="b5-hero-index">01 / A WIDER LENS</div>
    </section>

    <section className="b5-intro" id="why">
      <div className="b5-section-label"><span>01</span> THE FRAME</div>
      <div className="b5-intro-copy"><h2>The world is not<br />a closed room.</h2><p>The UN Security Council’s five permanent members hold a unique power. But the decisions shaping everyday life are also negotiated in regional unions, economic forums, coalitions, and institutions spanning every continent.</p><a href="#explore" className="b5-text-link">Meet the wider cast <ArrowUpRight size={15} /></a></div>
      <div className="b5-stat-strip"><div><strong>193</strong><span>UN member states</span></div><div><strong>1</strong><span>shared planet</span></div><div><strong>∞</strong><span>ways to cooperate</span></div></div>
    </section>

    <section className="b5-explainer">
      <div className="b5-section-label"><span>02</span> A QUICK PRIMER</div>
      <div className="b5-primer-heading"><h2>So, who are<br />“the five”?</h2><p>The permanent members of the UN Security Council—often called the P5—are China, France, Russia, the United Kingdom, and the United States.</p></div>
      <div className="b5-p5-list">{[{n:"01", country:"China", note:"Permanent member since 1945"},{n:"02", country:"France", note:"Permanent member since 1945"},{n:"03", country:"Russia", note:"Permanent member since 1991"},{n:"04", country:"United Kingdom", note:"Permanent member since 1945"},{n:"05", country:"United States", note:"Permanent member since 1945"}].map((item) => <div className="b5-p5-row" key={item.country}><span>{item.n}</span><strong>{item.country}</strong><small>{item.note}</small><Shield size={15} /></div>)}</div>
      <p className="b5-explainer-foot">The Council has 15 members in total. Ten elected members serve two-year terms. A negative vote by any permanent member can veto a substantive resolution.</p>
    </section>

    <section className="b5-explore" id="explore">
      <div className="b5-explore-top"><div><div className="b5-section-label"><span>03</span> THE DIRECTORY</div><h2>Institutions in<br /><em>motion.</em></h2></div><p>Explore the bodies that bring countries together—from continental unions to the forums setting the global economic agenda.</p></div>
      <div className="b5-search-row"><label className="b5-search"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search organisations, regions, topics…" aria-label="Search organisations" /></label><span className="b5-result-count">{filtered.length.toString().padStart(2,"0")} FOUND</span></div>
      <div className="b5-filters" aria-label="Filter organisations">{filters.map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? "active" : ""}>{item}</button>)}</div>
      <div className="b5-org-grid">{filtered.map((org, index) => <button className="b5-org-card" key={org.short} onClick={() => setActive(org)}><div className="b5-card-top"><span className="b5-org-monogram">{org.short}</span><span className="b5-card-number">{String(index + 1).padStart(2,"0")}</span></div><div className="b5-card-body"><span className="b5-card-tag">{org.tag}</span><h3>{org.name}</h3><p>{org.summary}</p></div><div className="b5-card-meta"><span><Users size={13} /> {org.members}</span><span>{org.region}</span><ArrowUpRight size={16} /></div></button>)}</div>
      {filtered.length === 0 && <div className="b5-empty">No matches yet. Try another name, region, or topic.</div>}
    </section>

    <section className="b5-bottom-note"><Globe2 size={26} /><div><span>THE CONVERSATION CONTINUES</span><h2>Global problems need<br />more than one perspective.</h2></div><a href="#explore" aria-label="Return to directory"><ArrowUpRight size={21} /></a></section>
    <footer className="b5-footer"><a href="#top" className="b5-footer-brand">BEYOND <span>THE</span> 5</a><p>An independent guide to global affairs.</p><span>LEARN WIDER. LOOK CLOSER.</span></footer>

    {active && <div className="b5-modal-backdrop" role="presentation" onClick={() => setActive(null)}><article className="b5-modal" role="dialog" aria-modal="true" aria-labelledby="org-title" onClick={(event) => event.stopPropagation()}><button className="b5-modal-close" onClick={() => setActive(null)} aria-label="Close details"><X size={20} /></button><span className="b5-card-tag">{active.tag}</span><div className="b5-org-monogram b5-modal-mono">{active.short}</div><h2 id="org-title">{active.name}</h2><p>{active.summary}</p><dl><div><dt>Established</dt><dd>{active.founded}</dd></div><div><dt>Membership</dt><dd>{active.members}</dd></div><div><dt>Reach</dt><dd>{active.region}</dd></div><div><dt>Type</dt><dd>{active.kind}</dd></div></dl><small>Membership and institutional details can change; confirm current information with the organisation.</small></article></div>}
  </main>;
}
