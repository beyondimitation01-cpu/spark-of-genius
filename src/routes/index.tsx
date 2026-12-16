import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowDown, ArrowUpRight, Globe2, Search, Shield, Users, X, Menu, Bookmark, Share2, Sun, Moon, Sparkles, Command, Check, ChevronDown } from "lucide-react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Beyond the 5 — A world in motion" },
    { name: "description", content: "An interactive field guide to the institutions, ideas, and forces shaping our shared world." },
    { property: "og:title", content: "Beyond the 5 — A world in motion" },
    { property: "og:description", content: "Five worlds. One connected planet." },
  ] }), component: Index,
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
const chapters = [
  { id: "un", n: "01", name: "The UN", color: "#79b9ff", eyebrow: "THE COMMON TABLE", line: "One room.\n193 voices.", copy: "The United Nations is an imperfect table built for a world that cannot afford to stop talking.", stat: "193", label: "member states", beats: ["A charter signed in 1945.", "A forum for nearly every nation.", "A council where five hold a veto."] },
  { id: "malls", n: "02", name: "Malls", color: "#ff9d72", eyebrow: "THE EVERYDAY ECONOMY", line: "Where the city\nmeets itself.", copy: "Public life happens in unexpected places: under skylights, beside food courts, between errands.", stat: "24/7", label: "the city never stops", beats: ["Commerce is also social infrastructure.", "A meeting place with many doors.", "Small encounters shape a shared city."] },
  { id: "jobs", n: "03", name: "Jobs", color: "#9fe28c", eyebrow: "THE WORK OF TOMORROW", line: "Every path starts\nwith one door.", copy: "Work connects personal possibility to the vast systems changing around us.", stat: "1", label: "next step at a time", beats: ["Skills travel across borders.", "Opportunity is shaped by policy.", "A future is built from many first steps."] },
  { id: "politics", n: "04", name: "Politics", color: "#ff8282", eyebrow: "THE SHAPE OF POWER", line: "Power has a shape.\nWatch it move.", copy: "Institutions decide who gets heard, how choices are made, and where responsibility lands.", stat: "∞", label: "ways to share power", beats: ["Rules make power visible.", "Representation is never automatic.", "Democracy is a practice, not a finish line."] },
  { id: "organizations", n: "05", name: "Other organizations", color: "#b5a0ff", eyebrow: "THE WIDER NETWORK", line: "Everything else\nthat holds us.", copy: "A web of regional bodies, coalitions, and institutions helps turn shared concerns into shared work.", stat: "12", label: "organisations to explore", beats: ["Some are regional, some global.", "Some set rules; others build trust.", "Together they make a wider map."] },
];
const jobs = [
  { title: "Climate Policy Fellow", field: "Climate", place: "Geneva · Hybrid", type: "Fellowship" },
  { title: "Humanitarian Data Analyst", field: "Humanitarian", place: "Nairobi · On-site", type: "Full time" },
  { title: "Regional Partnerships Associate", field: "Diplomacy", place: "Singapore · Hybrid", type: "Full time" },
];

function Index() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All organisations");
  const [active, setActive] = useState<Org | null>(null);
  const [palette, setPalette] = useState(false);
  const [skip, setSkip] = useState(false);
  const [dark, setDark] = useState(true);
  const [saved, setSaved] = useState<string[]>([]);
  const [jobField, setJobField] = useState("All fields");
  const [toast, setToast] = useState("");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [watchFilm, setWatchFilm] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const filtered = useMemo(() => organizations.filter((org) => {
    const textMatch = `${org.name} ${org.short} ${org.kind} ${org.region} ${org.summary}`.toLowerCase().includes(query.toLowerCase());
    const match = filter === "All organisations" || (filter === "Regional" && /regional|union|bloc/i.test(org.kind)) || (filter === "Economic" && /economic|trade/i.test(`${org.kind} ${org.tag}`)) || (filter === "Security" && /security|nato/i.test(`${org.kind} ${org.name}`)) || (filter === "Global South" && /global south|africa|asia|pacific/i.test(`${org.region} ${org.name}`));
    return textMatch && match;
  }), [query, filter]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return undefined;
    {
      const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.85 });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>(".story-reveal").forEach((el) => gsap.fromTo(el, { y: 48, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 84%", once: true } }));
        gsap.utils.toArray<HTMLElement>(".chapter-scene").forEach((el) => {
          const orb = el.querySelector<HTMLElement>(".chapter-orb");
          if (orb) gsap.fromTo(orb, { rotate: -18, scale: .72 }, { rotate: 14, scale: 1.08, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 } });
        });
        gsap.to(".story-progress-fill", { scaleY: 1, ease: "none", scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: true } });
      }, rootRef);
      document.fonts.ready.then(() => ScrollTrigger.refresh());
      const refresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", refresh);
      return () => { window.removeEventListener("load", refresh); ctx.revert(); gsap.ticker.remove(tick); lenis.destroy(); };
    }
  }, []);

  useEffect(() => {
    const key = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setPalette((v) => !v); } if (event.key === "Escape") setPalette(false); };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, []);

  useEffect(() => {
    const videos = Array.from(document.querySelectorAll<HTMLVideoElement>(".chapter-loop-video"));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      const video = entry.target as HTMLVideoElement;
      if (entry.isIntersecting) void video.play().catch(() => undefined);
      else video.pause();
    }), { threshold: 0.12 });
    videos.forEach((video) => observer.observe(video));
    return () => { observer.disconnect(); videos.forEach((video) => video.pause()); };
  }, []);

  const jump = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); setPalette(false); setMenuOpen(false); };
  const share = async () => { try { await navigator.clipboard.writeText(window.location.href); setToast("Link copied"); } catch { setToast("Copy this page link from your browser"); } window.setTimeout(() => setToast(""), 2200); };
  const toggleSaved = (title: string) => setSaved((all) => all.includes(title) ? all.filter((x) => x !== title) : [...all, title]);

  return <main className={`cinema ${dark ? "cinema-dark" : "cinema-light"}`} ref={rootRef}>
    <div className="film-grain" aria-hidden="true" /><div className="side-progress" aria-label="Story progress"><div className="story-progress-fill" />{["top", "prologue", ...chapters.map((c) => c.id), "finale"].map((id, i) => <button key={id} aria-label={`Jump to ${i === 0 ? "prologue" : i === 7 ? "finale" : chapters[i - 2]?.name}`} onClick={() => jump(id)} />)}</div>
    <div className="cinema-topbar"><a className="cinema-brand" href="#top" onClick={(e) => { e.preventDefault(); jump("top"); }}><span className="brand-mark">B5</span><span>ON BEYOND<br /><b>THE FIVE</b></span></a><nav className={menuOpen ? "nav-open" : ""} aria-label="Story navigation">{chapters.map((c) => <button key={c.id} onClick={() => jump(c.id)}>{c.name}</button>)}</nav><div className="top-actions"><button className="search-trigger" onClick={() => setPalette(true)} aria-label="Open search"><Search size={16}/><span>Search</span><kbd>⌘ K</kbd></button><button className="icon-control" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={() => setDark(!dark)}>{dark ? <Sun size={16}/> : <Moon size={16}/>}</button><button className="menu-control" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}><Menu size={19}/></button></div></div>
    <button className="skip-story" onClick={() => { setSkip(!skip); jump("explore"); }}>{skip ? "Return to story" : "Skip the story"} <ArrowUpRight size={13}/></button>

    <section className="cinema-hero" id="top"><div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/><div className="hero-globe" aria-hidden="true"><div className="globe-latitudes"/><div className="globe-meridian"/><i/><i/><i/><i/><i/><span className="globe-node node-a"/><span className="globe-node node-b"/><span className="globe-node node-c"/><span className="globe-node node-d"/><span className="globe-node node-e"/></div><div className="hero-starfield" aria-hidden="true"/><div className="hero-copy"><p className="cinema-kicker"><span/> A FIELD GUIDE TO OUR SHARED WORLD</p><h1><span>ON BEYOND</span><span className="gold-text">THE FIVE</span></h1><p className="hero-sub">Five worlds. One story.<br/>Scroll to see the connections.</p><button className="scroll-cue" onClick={() => jump("prologue")}><span>BEGIN THE JOURNEY</span><ArrowDown size={16}/></button><button className="film-watch-button" onClick={() => setWatchFilm(true)}>WATCH THE STORY <span>▶</span></button></div><div className="hero-side-note">A LIVING ATLAS <span>·</span> 2026</div><div className="hero-index">01 — 07</div></section>

    <section className="prologue scene-section" id="prologue"><div className="section-index story-reveal">PROLOGUE <span>— THE THREAD</span></div><div className="prologue-statement story-reveal"><p>Every day, five worlds quietly decide how we live.</p><h2>Institutions.<br/>Places. <em>Possibilities.</em><br/>Power. And the ties<br/>between them.</h2></div><p className="prologue-foot story-reveal">The world is not a map of separate rooms. It is a system of doors, paths, and shared horizons.</p><div className="prologue-spheres" aria-hidden="true">{chapters.map((c, i) => <span key={c.id} style={{ "--sphere": c.color, "--i": i } as CSSProperties}>{c.n}</span>)}</div></section>

    <div className="chapter-intro-band"><span>FIVE WORLDS</span><span>ONE CONNECTED PLANET</span></div>
    {chapters.map((c, index) => <section key={c.id} className={`chapter-scene chapter-${c.id}`} id={c.id} style={{ "--chapter": c.color } as CSSProperties}>
      <div className="chapter-backdrop" aria-hidden="true"><video className="chapter-loop-video" muted playsInline loop preload="none" tabIndex={-1} aria-hidden="true"><source src={`/video/chapter-${c.id}-loop.mp4`} type="video/mp4"/></video><div className="chapter-orb"><div className="orb-inner"/><div className="orb-rings"/><div className="orb-cross"/></div><div className="chapter-particles"/></div>
      <div className="chapter-content"><div className="chapter-heading story-reveal"><div className="chapter-eyebrow"><span>{c.n}</span> / {c.eyebrow}</div><h2>{c.name}</h2><div className="chapter-counter">0{index + 1}<i/>05</div></div><div className="chapter-grid"><div className="chapter-story story-reveal"><p className="chapter-line">{c.line}</p><p className="chapter-copy">{c.copy}</p><div className="chapter-stat"><strong>{c.stat}</strong><span>{c.label}</span></div><div className="chapter-actions"><button className="chapter-link" onClick={() => jump(c.id === "organizations" ? "explore" : c.id === "jobs" ? "job-board" : c.id === "politics" ? "politics-guide" : c.id === "un" ? "p5" : "malls-gallery")}>DIVE DEEPER <ArrowUpRight size={15}/></button><button className="story-action" onClick={() => toggleSaved(c.id)} aria-label={saved.includes(c.id) ? "Remove bookmark" : "Bookmark story"}><Bookmark size={15} fill={saved.includes(c.id) ? "currentColor" : "none"}/></button><button className="story-action" onClick={share} aria-label="Share story"><Share2 size={15}/></button></div></div><div className="chapter-beats story-reveal">{c.beats.map((beat, i) => <div key={beat} className="beat-row"><span>0{i + 1}</span><p>{beat}</p><ArrowUpRight size={14}/></div>)}<span className="beat-caption">FIELD NOTE — {c.eyebrow}</span></div></div></div>
      {index === 0 && <div className="chapter-extra un-extra" id="p5"><div className="extra-heading"><span>THE PERMANENT FIVE</span><p>Five permanent seats. Ten elected members. One council.</p></div><div className="p5-chips">{["China", "France", "Russia", "United Kingdom", "United States"].map((name, i) => <span key={name}><small>0{i + 1}</small>{name}<Shield size={13}/></span>)}</div><div className="milestone-track">{[[1945,"Charter signed"],[1946,"Council convenes"],[1965,"Membership expands"],[2024,"A changing world"]].map(([year,label]) => <div key={year}><i/><strong>{year}</strong><span>{label}</span></div>)}</div></div>}
      {index === 1 && <div className="chapter-extra mall-extra" id="malls-gallery"><div><span className="extra-label">A CITY UNDER ONE ROOF</span><h3>Commerce is only<br/>the beginning.</h3></div><div className="mall-floors"><span>ROOFTOP <i/></span><span>FOOD & CULTURE <i/></span><span>EVERYDAY NEEDS <i/></span><span>THE STREET <i/></span></div><div className="day-cycle"><Sun size={14}/><input aria-label="Day and night atmosphere" type="range" min="0" max="100" defaultValue="52"/><Moon size={14}/></div></div>}
      {index === 2 && <div className="chapter-extra job-extra" id="job-board"><div className="job-title-row"><div><span className="extra-label">OPPORTUNITY BOARD</span><h3>Paths into global work.</h3></div><label className="job-filter">Field <select value={jobField} onChange={(e) => setJobField(e.target.value)}><option>All fields</option><option>Climate</option><option>Humanitarian</option><option>Diplomacy</option></select></label></div><div className="job-list">{jobs.filter((job) => jobField === "All fields" || job.field === jobField).map((job) => <article key={job.title}><span className="job-dot"/><div><strong>{job.title}</strong><small>{job.field} · {job.place}</small></div><span className="job-type">{job.type}</span><button aria-label={`${saved.includes(job.title) ? "Unsave" : "Save"} ${job.title}`} onClick={() => toggleSaved(job.title)}><Bookmark size={15} fill={saved.includes(job.title) ? "currentColor" : "none"}/></button></article>)}</div><p className="editorial-note">Illustrative opportunities — listings will be added as verified sources become available.</p></div>}
      {index === 3 && <div className="chapter-extra politics-extra" id="politics-guide"><span className="extra-label">A PLAIN-LANGUAGE GLOSSARY</span><div className="term-grid">{[["Veto", "A power to block a decision, even when most members support it."],["Coalition", "A group that works together around a shared goal."],["Multilateral", "A process involving three or more countries."]].map(([term, desc]) => <details key={term}><summary>{term}<ChevronDown size={15}/></summary><p>{desc}</p></details>)}</div></div>}
      {index === 4 && <div className="chapter-extra org-extra" id="explore"><div className="directory-top"><div><span className="extra-label">THE WIDER CAST</span><h3>Meet the organisations.</h3></div><p>Explore a starting map of international cooperation.</p></div><div className="b5-search-row"><label className="b5-search"><Search size={16}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search organisations, regions, topics…" aria-label="Search organisations"/></label><span className="b5-result-count">{filtered.length.toString().padStart(2,"0")} FOUND</span></div><div className="b5-filters" aria-label="Filter organisations">{filters.map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? "active" : ""}>{item}</button>)}</div><div className="b5-org-grid">{filtered.map((org, i) => <button className="b5-org-card" key={org.short} onClick={() => setActive(org)}><div className="b5-card-top"><span className="b5-org-monogram">{org.short}</span><span className="b5-card-number">{String(i + 1).padStart(2,"0")}</span></div><div className="b5-card-body"><span className="b5-card-tag">{org.tag}</span><h3>{org.name}</h3><p>{org.summary}</p></div><div className="b5-card-meta"><span><Users size={13}/> {org.members}</span><span>{org.region}</span><ArrowUpRight size={16}/></div></button>)}</div>{filtered.length === 0 && <div className="b5-empty">No matches yet. Try another name, region, or topic.</div>}</div>}
      <div className="chapter-tail"><span>CONTINUE THE JOURNEY</span><ArrowDown size={14}/></div>
    </section>)}

    <section className="finale" id="finale"><div className="finale-sphere" aria-hidden="true"><i/><i/><i/><i/><i/></div><div className="finale-copy story-reveal"><span className="cinema-kicker"><Sparkles size={14}/> THE FINALE</span><h2>The five<br/>become <em>one.</em></h2><p>Now you see beyond the five. The story is yours to keep exploring.</p><button className="finale-cta" onClick={() => jump("explore")}>EXPLORE EVERYTHING <ArrowUpRight size={17}/></button></div><form className="newsletter" onSubmit={(e) => { e.preventDefault(); if (email.includes("@")) setSubscribed(true); }}><span>FIELD NOTES, OCCASIONALLY</span><p>A considered dispatch on the forces shaping our world.</p><div><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Your email address"/><button aria-label="Subscribe">{subscribed ? <Check size={17}/> : <ArrowUpRight size={17}/>}</button></div><small>{subscribed ? "Thanks. The mailing list service isn't connected yet." : "Signup preview — the mailing list isn't connected yet."}</small></form><div className="finale-footer"><a href="#top" className="outline-brand" onClick={(e) => { e.preventDefault(); jump("top"); }}>BEYOND THE FIVE</a><div><button onClick={share}>SHARE THIS JOURNEY <Share2 size={13}/></button><button onClick={() => jump("top")}>BACK TO TOP <ArrowUpRight size={13}/></button></div></div></section>

    {palette && <div className="palette-shade" role="presentation" onClick={() => setPalette(false)}><div className="command-palette" role="dialog" aria-modal="true" aria-label="Search the story" onClick={(e) => e.stopPropagation()}><div className="palette-search"><Search size={18}/><input autoFocus placeholder="Search the story…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search story"/><kbd>ESC</kbd></div><div className="palette-results"><p>JUMP TO A WORLD</p>{chapters.map((c) => <button key={c.id} onClick={() => jump(c.id)}><span style={{ color: c.color }}>{c.n}</span><span>{c.name}</span><ArrowUpRight size={15}/></button>)}<p>ORGANISATIONS · {filtered.length} RESULTS</p>{filtered.slice(0,4).map((org) => <button key={org.short} onClick={() => { setActive(org); setPalette(false); jump("explore"); }}><span className="palette-mono">{org.short}</span><span>{org.name}</span><ArrowUpRight size={15}/></button>)}</div><div className="palette-foot"><span><Command size={12}/>K to close</span><span>BEYOND THE 5 SEARCH</span></div></div></div>}
    {watchFilm && <div className="film-modal-backdrop" role="presentation" onClick={() => setWatchFilm(false)}><section className="film-modal" role="dialog" aria-modal="true" aria-label="Watch On Beyond the Five" onClick={(e) => e.stopPropagation()}><button className="film-modal-close" onClick={() => setWatchFilm(false)} aria-label="Close film">×</button><video controls autoPlay playsInline preload="metadata" poster="/video/beyond-the-five-poster.jpg"><source src="/video/beyond-the-five-16x9.webm" type="video/webm"/><source src="/video/beyond-the-five-16x9.mp4" type="video/mp4"/><track kind="captions" src="/video/beyond-the-five.vtt" srcLang="en" label="English captions"/></video><p>ON BEYOND THE FIVE <span>·</span> ANIMATED FIELD GUIDE · CAPTIONS BURNED IN</p></section></div>}
    {active && <div className="b5-modal-backdrop" role="presentation" onClick={() => setActive(null)}><article className="b5-modal" role="dialog" aria-modal="true" aria-labelledby="org-title" onClick={(e) => e.stopPropagation()}><button className="b5-modal-close" onClick={() => setActive(null)} aria-label="Close details"><X size={20}/></button><span className="b5-card-tag">{active.tag}</span><div className="b5-org-monogram b5-modal-mono">{active.short}</div><h2 id="org-title">{active.name}</h2><p>{active.summary}</p><dl><div><dt>Established</dt><dd>{active.founded}</dd></div><div><dt>Membership</dt><dd>{active.members}</dd></div><div><dt>Reach</dt><dd>{active.region}</dd></div><div><dt>Type</dt><dd>{active.kind}</dd></div></dl><small>Membership and institutional details can change; confirm current information with the organisation.</small></article></div>}
    {toast && <div className="cinema-toast" role="status">{toast}</div>}
  </main>;
}
