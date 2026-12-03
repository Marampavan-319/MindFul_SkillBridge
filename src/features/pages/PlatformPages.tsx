import { useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../auth/AuthProvider";
import {
  useDashboard,
  useDiscovery,
  useExchanges,
  useLearningGoals,
  useNotifications,
  useOfferedSkills,
  useProfile,
  useSkillCatalog,
  skillBridgeQueryKeys,
} from "../../hooks/useSkillBridgeQueries";
import { discoveryService, exchangeService, notificationService, profileService, skillsService } from "../../services";
import type { DiscoverableProfile, LearningGoal, OfferedSkill } from "../../types/database";

type Person = { id: string; name: string; role: string; teaches: string[]; learns: string[]; initials: string; color: string; match: string };
const people: Person[] = [
  { id: "elena-vance", name: "Elena Vance", role: "Product designer · Berlin", teaches: ["Design systems", "Figma prototyping"], learns: ["TypeScript", "React patterns"], initials: "EV", color: "mint", match: "94%" },
  { id: "marcus-vance", name: "Marcus Vance", role: "Frontend developer · Austin", teaches: ["TypeScript", "System design"], learns: ["UX research"], initials: "MV", color: "peach", match: "91%" },
  { id: "sora-takahashi", name: "Sora Takahashi", role: "Data analyst · Kyoto", teaches: ["Python", "Data visualization"], learns: ["Product design"], initials: "ST", color: "lavender", match: "88%" },
  { id: "mateo-silva", name: "Mateo Silva", role: "Language coach · Lisbon", teaches: ["Conversational Spanish", "Public speaking"], learns: ["SQL", "Analytics"], initials: "MS", color: "blue", match: "86%" },
];

export function MemberPage({ page }: { page: string }) {
  switch (page) {
    case "dashboard": return <DashboardPage />;
    case "discover": return <DiscoverPage />;
    case "skills": return <SkillsPage />;
    case "exchanges": return <ExchangesPage />;
    case "exchange-details": return <ExchangeDetailsPage />;
    case "sessions": return <SessionsPage />;
    case "messages": return <MessagesPage />;
    case "notifications": return <NotificationsPage />;
    case "reviews": return <ReviewsPage />;
    case "community": return <CommunityPage />;
    case "profile": return <ProfilePage />;
    case "person": return <PublicProfilePage />;
    case "settings": return <SettingsPage />;
    default: return <HelpPage />;
  }
}

function PageHeader({ eyebrow, title, copy, action }: { eyebrow?: string; title: string; copy?: string; action?: ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <span className="page-eyebrow">{eyebrow}</span>}<h1>{title}</h1>{copy && <p>{copy}</p>}</div>{action && <div className="page-heading-action">{action}</div>}</div>;
}

function PreviewNote({ children = "Preview content · No account data is connected." }: { children?: string }) {
  return <div className="preview-banner"><span aria-hidden="true">ⓘ</span><span>{children}</span></div>;
}

function Surface({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  return <section id={id} className={`surface-card ${className}`}>{children}</section>;
}

function Pill({ children, tone = "" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

function DashboardPage() {
  const { user } = useAuth();
  const query = useDashboard(user?.id);
  if (query.isPending) return <LoadingState />;
  if (query.error) return <QueryErrorState error={query.error} />;
  const data = query.data;
  if (!data) return <EmptyState title="Dashboard data unavailable" copy="Your account did not return dashboard information." />;
  const active = data.exchanges.filter((exchange) => exchange.status === "accepted" || exchange.status === "active").length;
  const completed = data.exchanges.filter((exchange) => exchange.status === "completed").length;
  const displayName = data.profile?.display_name || user?.email || "there";
  return <div className="content-stack">
    <PreviewNote>Account data is loaded from SkillBridge. Session scheduling and review history are not connected.</PreviewNote>
    <PageHeader eyebrow="YOUR LEARNING SPACE" title={`Welcome back, ${displayName}!`} copy="Ready to share what you know and discover something new?" action={<Link className="button button-primary" to="/app/skills">＋ Add a skill</Link>} />
    <div className="quick-actions"><Link className="button button-secondary" to="/app/discover">⌕ Find learning partners</Link><Link className="button button-secondary" to="/app/exchanges">⇄ View exchange requests</Link><Link className="button button-secondary" to="/app/sessions">▣ Learning sessions</Link></div>
    <div className="stat-grid">{[[String(data.offeredSkills.length), "Skills offered", "✳"], [String(data.learningGoals.length), "Learning goals", "◇"], [String(active), "Active exchanges", "⇄"], [String(completed), "Completed exchanges", "☆"]].map(([value, label, icon], i) => <Surface className={`stat-card stat-${i}`} key={label}><span className="stat-icon">{icon}</span><b>{value}</b><span>{label}</span></Surface>)}</div>
    <div className="dashboard-columns"><div className="content-stack">
      <SectionHeading title="Your exchanges" trailing={<Link className="text-link" to="/app/exchanges">View all →</Link>} />
      {data.exchanges.length ? data.exchanges.slice(0, 4).map((exchange) => <Surface className="exchange-card" key={exchange.id}><span className="exchange-mark">⇄</span><div className="exchange-info"><span className="page-eyebrow">{new Date(exchange.updated_at).toLocaleDateString()}</span><h2>Exchange request</h2><p>Exchange ID · {exchange.id.slice(0, 8)}</p></div><Pill>{exchange.status}</Pill><Link className="button button-secondary" to={`/app/exchanges/${exchange.id}`}>Details</Link></Surface>) : <EmptyState title="No exchanges yet" copy="When you connect with a learning partner, your exchanges will appear here." />}
      <SectionHeading title="Find learning partners" trailing={<Link className="text-link" to="/app/discover">Explore people →</Link>} />
      <Surface><p className="muted">Explore discoverable profiles and find someone whose learning goals match yours.</p><Link className="button button-primary" to="/app/discover">Discover people</Link></Surface>
    </div><aside className="content-stack">
      <SectionHeading title="Upcoming sessions" trailing={<Link className="text-link" to="/app/sessions">Sessions →</Link>} />
      <Surface><EmptyState compact title="Session data is not connected" copy="Calendar and session services are not available in this integration yet." /></Surface>
      <SectionHeading title="Recent notifications" trailing={<Link className="text-link" to="/app/notifications">View all →</Link>} />
      {data.unreadNotifications.length ? data.unreadNotifications.slice(0, 3).map((notification) => <Surface key={notification.id}><b>{notification.title}</b><p className="muted">{notification.body || "You have a new account notification."}</p></Surface>) : <Surface><EmptyState compact title="You’re all caught up" copy="No unread notifications." /></Surface>}
    </aside></div>
  </div>;
}

function DiscoverPage() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const [timezone, setTimezone] = useState("All time zones");
  const result = useDiscovery(user?.id, query);
  const timezones = Array.from(new Set((result.data || []).map((profile) => profile.timezone).filter((value): value is string => Boolean(value))));
  const profiles = (result.data || []).filter((profile) => timezone === "All time zones" || profile.timezone === timezone);
  if (result.isPending) return <LoadingState />;
  if (result.error) return <QueryErrorState error={result.error} />;
  return <div className="content-stack"><PreviewNote>Discoverable profiles below come from the connected member directory. Skill matching is not yet available.</PreviewNote>
    <PageHeader eyebrow="FIND YOUR NEXT LEARNING PARTNER" title="Discover people" copy="Meet peers who can help you learn—and learn from you." />
    <Surface className="filter-panel"><label className="search-field"><span aria-hidden="true">⌕</span><span className="sr-only">Search people</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by username or display name…" /></label><label className="select-field">Timezone<select value={timezone} onChange={(e) => setTimezone(e.target.value)}><option>All time zones</option>{timezones.map((value) => <option key={value}>{value}</option>)}</select></label><span className="result-count">{profiles.length} profiles</span></Surface>
    {profiles.length ? <div className="people-grid people-grid-large">{profiles.map((profile) => <DiscoverProfileCard key={profile.id} profile={profile} />)}</div> : <EmptyState title="No discoverable profiles found" copy="Try another search. Only profiles shared with the community appear here." />}
  </div>;
}

function DiscoverProfileCard({ profile }: { profile: DiscoverableProfile }) {
  const name = profile.display_name || profile.username;
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part.charAt(0)).join("").toUpperCase();
  return <Surface className="person-card"><div className="person-card-head"><span className="avatar avatar-mint" aria-hidden="true">{initials}</span><div><h3>{name}</h3><p className="muted">@{profile.username}</p></div></div><p className="person-intro">{profile.bio || "This member has not added a bio yet."}</p>{profile.timezone && <Pill>{profile.timezone}</Pill>}<p className="tiny-note">Skills and exchange preferences are not included in the directory response.</p><div className="card-actions"><Link className="button button-primary" to={`/app/people/${profile.id}`}>View profile</Link></div></Surface>;
}

function Avatar({ person, large = false }: { person: Person; large?: boolean }) {
  return <span className={`avatar avatar-${person.color}${large ? " avatar-large" : ""}`} aria-hidden="true">{person.initials}</span>;
}

function SkillsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const offered = useOfferedSkills(user?.id);
  const goals = useLearningGoals(user?.id);
  const catalog = useSkillCatalog();
  const [tab, setTab] = useState("Skills I can teach");
  const [showForm, setShowForm] = useState(false);
  const [editingRow, setEditingRow] = useState<OfferedSkill | LearningGoal | null>(null);
  const [message, setMessage] = useState("");
  const loading = offered.isPending || goals.isPending || catalog.isPending;
  const error = offered.error || goals.error || catalog.error;
  const rows = tab === "Skills I can teach" ? (offered.data || []) : (goals.data || []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    const form = new FormData(e.currentTarget);
    const skillId = String(form.get("skillId") || "");
    const proficiency = String(form.get("proficiency") || "beginner");
    try {
      if (tab === "Skills I can teach") {
        const description = String(form.get("description") || "") || null;
        if (editingRow) await skillsService.updateOffered(editingRow.id, { skill_id: skillId, proficiency, description });
        else await skillsService.createOffered(user.id, { skill_id: skillId, proficiency, description });
        await queryClient.invalidateQueries({ queryKey: skillBridgeQueryKeys.offers(user.id) });
      } else {
        const goal = String(form.get("goal") || "");
        if (editingRow) await skillsService.updateGoal(editingRow.id, { skill_id: skillId, proficiency, goal });
        else await skillsService.createGoal(user.id, { skill_id: skillId, proficiency, goal });
        await queryClient.invalidateQueries({ queryKey: skillBridgeQueryKeys.goals(user.id) });
      }
      setMessage(editingRow ? "Your skill changes were saved." : "Your skill information was saved.");
      setShowForm(false);
      setEditingRow(null);
    } catch (reason) { setMessage(reason instanceof Error ? reason.message : "The skill could not be saved."); }
  }
  async function removeSkill(id: string) {
    if (!user) return;
    try {
      if (tab === "Skills I can teach") {
        await skillsService.deleteOffered(id);
        await queryClient.invalidateQueries({ queryKey: skillBridgeQueryKeys.offers(user.id) });
      } else {
        await skillsService.deleteGoal(id);
        await queryClient.invalidateQueries({ queryKey: skillBridgeQueryKeys.goals(user.id) });
      }
      setMessage("The skill was removed from your account.");
    } catch (reason) { setMessage(reason instanceof Error ? reason.message : "The skill could not be removed."); }
  }
  if (loading) return <LoadingState />;
  if (error) return <QueryErrorState error={error} />;
  return <div className="content-stack"><PreviewNote>Your listed skills and goals are loaded from your account.</PreviewNote><PageHeader title="My skills" copy="Share your strengths and set goals for what you’d like to learn." action={<button className="button button-primary" onClick={() => { setEditingRow(null); setShowForm((v) => !v); setMessage(""); }}>{showForm && !editingRow ? "Close form" : "＋ Add new skill"}</button>} />
    <div className="tabs" role="tablist" aria-label="Skill list"><button role="tab" aria-selected={tab === "Skills I can teach"} className={tab === "Skills I can teach" ? "selected" : ""} onClick={() => { setTab("Skills I can teach"); setShowForm(false); setEditingRow(null); }}>Skills I can teach <span>{offered.data?.length || 0}</span></button><button role="tab" aria-selected={tab === "Skills I want to learn"} className={tab === "Skills I want to learn" ? "selected" : ""} onClick={() => { setTab("Skills I want to learn"); setShowForm(false); setEditingRow(null); }}>Skills I want to learn <span>{goals.data?.length || 0}</span></button></div>
    {showForm && <Surface><h2>{editingRow ? "Edit skill information" : tab === "Skills I can teach" ? "Add a skill you can teach" : "Add a learning goal"}</h2><form key={editingRow?.id || `new-${tab}`} className="inline-form" onSubmit={submit}><label>Skill<select name="skillId" required defaultValue={editingRow?.skill_id || ""}><option value="" disabled>Choose from skill catalog</option>{catalog.data?.map((skill) => <option value={skill.id} key={skill.id}>{skill.name}</option>)}</select></label><label>Experience level<select name="proficiency" defaultValue={editingRow?.proficiency || "beginner"}><option value="beginner">Beginner</option><option value="intermediate">Comfortable</option><option value="advanced">Advanced</option></select></label>{tab === "Skills I can teach" ? <label>Details<input name="description" maxLength={240} defaultValue={editingRow && "description" in editingRow ? editingRow.description || "" : ""} placeholder="Optional detail about this skill" /></label> : <label>Learning goal<input name="goal" required minLength={3} defaultValue={editingRow && "goal" in editingRow ? editingRow.goal : ""} placeholder="What would you like to achieve?" /></label>}<button className="button button-primary" type="submit">{editingRow ? "Save changes" : "Save to my skills"}</button>{editingRow && <button className="button button-secondary" type="button" onClick={() => { setEditingRow(null); setShowForm(false); }}>Cancel</button>}</form></Surface>}
    {message && <p className="form-message" role="status">{message}</p>}
    {rows.length ? <div className="skill-list">{rows.map((row, i) => {
      const name = catalog.data?.find((skill) => skill.id === row.skill_id)?.name || `Skill ${row.skill_id.slice(0, 8)}`;
      const detail = tab === "Skills I can teach" ? (("description" in row && row.description) || row.proficiency) : (("goal" in row && row.goal) || row.proficiency || "Learning goal");
      return <Surface className="skill-row" key={row.id}><span className="skill-symbol">{["⌘", "◈", "◉", "⌁", "✧"][i % 5]}</span><div className="skill-row-copy"><h3>{name}</h3><p>{detail}</p></div><Pill>{row.proficiency || (tab === "Skills I can teach" ? "Skill offer" : "Learning goal")}</Pill><button className="text-button" onClick={() => { setEditingRow(row); setShowForm(true); setMessage(""); }}>Edit</button><button className="icon-button" aria-label={`Remove ${name}`} onClick={() => void removeSkill(row.id)}>×</button></Surface>;
    })}</div> : <EmptyState title={tab === "Skills I can teach" ? "No skills listed yet" : "No learning goals yet"} copy="Add a skill or goal to get started. Items you add are saved to your account." />}
  </div>;
}

function ExchangesPage() {
  const { user } = useAuth();
  const result = useExchanges(user?.id);
  const [tab, setTab] = useState("All exchanges");
  const [query, setQuery] = useState("");
  const visible = useMemo(() => (result.data || []).filter((exchange) => {
    const activeTab = tab === "All exchanges" || (tab === "In progress" ? ["accepted", "active", "completion_requested"].includes(exchange.status) : tab === "Awaiting response" ? exchange.status === "requested" : exchange.status === "completed");
    return activeTab && `${exchange.id} ${exchange.requester_id} ${exchange.recipient_id} ${exchange.status}`.toLowerCase().includes(query.toLowerCase());
  }), [result.data, query, tab]);
  if (result.isPending) return <LoadingState />;
  if (result.error) return <QueryErrorState error={result.error} />;
  return <div className="content-stack"><PreviewNote>Exchange records and statuses are loaded from your account. Participant names and skill labels are not included in this service response.</PreviewNote><PageHeader title="My exchanges" copy="Keep track of your skill swaps and learning progress." action={<Link className="button button-primary" to="/app/discover">Find a partner</Link>} />
    <div className="filter-panel"><div className="tabs compact-tabs">{["All exchanges", "In progress", "Awaiting response", "Completed"].map((x) => <button key={x} className={tab === x ? "selected" : ""} onClick={() => setTab(x)}>{x}</button>)}</div><label className="search-field"><span>⌕</span><span className="sr-only">Filter exchanges</span><input placeholder="Filter exchanges…" value={query} onChange={(e) => setQuery(e.target.value)} /></label></div>
    <div className="exchange-list">{visible.map((x) => <Surface className="exchange-card" key={x.id}><span className="exchange-mark">⇄</span><div className="exchange-info"><span className="page-eyebrow">Updated {new Date(x.updated_at).toLocaleDateString()}</span><h2>Skill exchange request</h2><p>Exchange #{x.id.slice(0, 8)}</p></div><Pill tone={x.status === "completed" ? "pill-positive" : "pill-warm"}>{x.status.replaceAll("_", " ")}</Pill><Link className="button button-secondary" to={`/app/exchanges/${x.id}`}>View details</Link></Surface>)}</div>
    {!visible.length && <EmptyState title={query || tab !== "All exchanges" ? "No exchanges match this filter" : "No exchanges yet"} copy={query || tab !== "All exchanges" ? "Choose another status or adjust your search." : "A new skill exchange will appear here after you send or receive a request."} />}
  </div>;
}

function ExchangeDetailsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { id } = useParams();
  const exchangeQuery = useQuery({ queryKey: ["exchange", id], queryFn: () => exchangeService.getById(id!), enabled: Boolean(id) });
  const skillsQuery = useQuery({ queryKey: ["exchange-skills", id], queryFn: () => exchangeService.listSkills(id!), enabled: Boolean(id) });
  const eventsQuery = useQuery({ queryKey: ["exchange-events", id], queryFn: () => exchangeService.listEvents(id!), enabled: Boolean(id) });
  const [transitionPending, setTransitionPending] = useState(false);
  const [transitionMessage, setTransitionMessage] = useState("");
  if (exchangeQuery.isPending || skillsQuery.isPending || eventsQuery.isPending) return <LoadingState />;
  const error = exchangeQuery.error || skillsQuery.error || eventsQuery.error;
  if (error) return <QueryErrorState error={error} />;
  const exchange = exchangeQuery.data;
  if (!exchange) return <div className="content-stack"><Link className="back-link" to="/app/exchanges">← Back to exchanges</Link><EmptyState title="Exchange not found" copy="This exchange may not exist or may not be available to your account." /></div>;
  const isRequester = user?.id === exchange.requester_id;
  const isRecipient = user?.id === exchange.recipient_id;
  async function transition(action: "accept" | "reject" | "cancel") {
    if (!id || !user) return;
    setTransitionPending(true);
    setTransitionMessage("");
    try {
      if (action === "accept") await exchangeService.acceptRequest(id);
      else if (action === "reject") await exchangeService.rejectRequest(id);
      else await exchangeService.cancelRequest(id);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["exchange", id] }),
        queryClient.invalidateQueries({ queryKey: ["exchange-events", id] }),
        queryClient.invalidateQueries({ queryKey: skillBridgeQueryKeys.exchanges(user.id) }),
        queryClient.invalidateQueries({ queryKey: skillBridgeQueryKeys.dashboard(user.id) }),
      ]);
      setTransitionMessage(`Exchange request ${action === "accept" ? "accepted" : action === "reject" ? "rejected" : "cancelled"}.`);
    } catch (reason) {
      setTransitionMessage(reason instanceof Error ? reason.message : `The request could not be ${action}ed.`);
    } finally {
      setTransitionPending(false);
    }
  }
  const canAcceptOrReject = exchange.status === "requested" && isRecipient;
  const canCancel = exchange.status === "requested" && isRequester;
  return <div className="content-stack"><PreviewNote>Exchange details are retrieved from your account. Skill names, participant profiles, and session details are separate services.</PreviewNote><Link className="back-link" to="/app/exchanges">← Back to exchanges</Link><PageHeader eyebrow={`EXCHANGE #${exchange.id.slice(0, 8)}`} title="Skill exchange request" copy={`Created ${new Date(exchange.created_at).toLocaleString()}`} action={<Pill tone="pill-positive">{exchange.status.replaceAll("_", " ")}</Pill>} />
    <div className="detail-grid"><div className="content-stack"><Surface><SectionHeading title="Skills being exchanged" />{skillsQuery.data?.length ? skillsQuery.data.map((skill) => <div className="permission-row" key={skill.id}><span>Skill ID · {skill.skill_id}</span><Pill>{skill.owner_id === exchange.requester_id ? "Requester" : "Recipient"}</Pill></div>) : <EmptyState compact title="No skills listed" copy="This exchange has no visible skill selections." />}</Surface><Surface><SectionHeading title="Session history" trailing={<Link className="text-link" to="/app/sessions">Sessions →</Link>} /><EmptyState compact title="Session service not connected" copy="Scheduled learning sessions are not available in the current API contract." /></Surface></div><aside className="content-stack"><Surface><SectionHeading title="Participants" /><p className="muted">Requester</p><code className="id-value">{exchange.requester_id}</code><p className="muted">Recipient</p><code className="id-value">{exchange.recipient_id}</code></Surface><Surface><SectionHeading title="Exchange activity" />{eventsQuery.data?.length ? eventsQuery.data.map((event) => <div className="permission-row" key={event.id}><span>{event.event_type.replaceAll("_", " ")}</span><small>{new Date(event.created_at).toLocaleString()}</small></div>) : <EmptyState compact title="No activity details" copy="No exchange events are available." />}</Surface></aside></div>
    {(canAcceptOrReject || canCancel) && <Surface><SectionHeading title="Request actions" /><p className="muted">{canAcceptOrReject ? "As the recipient, you can accept or reject this request." : "As the requester, you can cancel this pending request."}</p><div className="request-action-bar">{canAcceptOrReject && <><button className="button button-primary" disabled={transitionPending} onClick={() => void transition("accept")}>{transitionPending ? "Updating…" : "Accept request"}</button><button className="button button-secondary" disabled={transitionPending} onClick={() => void transition("reject")}>Reject request</button></>}{canCancel && <button className="button button-secondary" disabled={transitionPending} onClick={() => void transition("cancel")}>{transitionPending ? "Updating…" : "Cancel request"}</button>}</div>{transitionMessage && <p className="form-message" role="status">{transitionMessage}</p>}</Surface>}
    {exchange.status !== "requested" && <Surface><SectionHeading title="Request actions" /><p className="muted">No further request transition is available for status “{exchange.status.replaceAll("_", " ")}”.</p></Surface>}
  </div>;
}

function SessionsPage() {
  const [view, setView] = useState("Week");
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setMessage("Your session was not scheduled. Calendar services are not connected yet."); }
  const sessions = ["Design Systems & Figma Tokens", "TypeScript Generics Deep Dive", "Conversational Spanish for Tech", "SQL Query Optimization", "Public Speaking & Pitch Decks"];
  return <div className="content-stack"><PreviewNote>Example sessions · Calendar data and scheduling are not connected.</PreviewNote><PageHeader title="Learning sessions" copy="Make time to share what you know and learn something new." action={<button className="button button-primary" onClick={() => setShowForm((v) => !v)}>＋ Schedule a session</button>} />
    <Surface className="calendar-toolbar"><button className="button button-secondary" aria-label="Previous month" onClick={() => setMessage("Calendar navigation is a visual preview.")}>←</button><h2>May 2025</h2><button className="button button-secondary" aria-label="Next month" onClick={() => setMessage("Calendar navigation is a visual preview.")}>→</button><div className="tabs compact-tabs">{["Week", "Month"].map((x) => <button key={x} className={view === x ? "selected" : ""} onClick={() => setView(x)}>{x}</button>)}</div></Surface>
    {message && <p className="form-message" role="status">{message}</p>}
    {showForm && <Surface><h2>Schedule a learning session</h2><form className="inline-form" onSubmit={submit}><label>Session title<input required placeholder="What would you like to learn?" /></label><label>Date<input type="date" required /></label><label>Time<input type="time" required /></label><button className="button button-primary" type="submit">Request session</button></form><p className="tiny-note">This preview will not send an invitation or create a calendar event.</p></Surface>}
    <div className={`session-grid ${view === "Month" ? "month-view" : ""}`}>{sessions.map((x, i) => <Surface className="session-card" key={x}><div className="session-date"><b>{String(20 + i).padStart(2, "0")}</b><span>MAY</span></div><div><Pill>{i % 2 ? "Scheduled preview" : "Upcoming preview"}</Pill><h3>{x}</h3><p className="muted">Illustrative event · {["10:00 AM", "1:30 PM", "3:00 PM"][i % 3]}</p></div><button className="icon-button" onClick={() => setMessage("Session details are not connected to a calendar service.")} aria-label={`Session details for ${x}`}>→</button></Surface>)}</div>
  </div>;
}

function MessagesPage() {
  const [selected, setSelected] = useState(0);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [conversationQuery, setConversationQuery] = useState("");
  const visiblePeople = people.filter((person) => person.name.toLowerCase().includes(conversationQuery.toLowerCase()));
  const selectedPerson = people[selected] || people[0];
  return <div className="content-stack"><PreviewNote>Message preview · Conversations are sample content and sending is disabled.</PreviewNote><PageHeader title="Messages" copy="Stay in touch with your learning partners." />
    <Surface className="messages-shell"><aside className="conversation-list"><label className="search-field"><span>⌕</span><span className="sr-only">Search conversations</span><input placeholder="Search conversations…" value={conversationQuery} onChange={(e) => setConversationQuery(e.target.value)} /></label>{visiblePeople.length ? visiblePeople.map((person) => { const i = people.indexOf(person); return <button key={person.id} className={`conversation-item ${selected === i ? "conversation-selected" : ""}`} onClick={() => { setSelected(i); setNotice(""); }}><Avatar person={person} /><span><b>{person.name}</b><small>{["That sounds like a great learning plan!", "Thanks for sharing the docs.", "I can show you a small example.", "Talk soon!"][i]}</small></span><time>10:2{i} am</time></button>; }) : <p className="muted">No matching preview conversations.</p>}</aside>
      <section className="chat-pane"><header className="chat-header"><Avatar person={selectedPerson} /><div><b>{selectedPerson.name}</b><small>{selectedPerson.role}</small></div><Link className="button button-secondary" to={`/app/people/${selectedPerson.id}`}>View profile</Link></header><div className="chat-messages"><p className="day-divider">TODAY · SAMPLE CONVERSATION</p><div className="message-bubble">Hi! I’d love to trade a little TypeScript knowledge for your design systems experience.<small>10:18 am · sample</small></div><div className="message-bubble message-outgoing">That sounds like a great learning plan! What would you like to start with?<small>10:20 am · sample</small></div><div className="message-bubble">{selectedPerson.name.split(" ")[0]}: I’d love to compare notes and pick a first topic.<small>10:21 am · sample</small></div></div>
        <form className="message-compose" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) setNotice("Message not sent. Messaging is not connected yet."); }}><label className="sr-only" htmlFor="message-draft">Write a message</label><input id="message-draft" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Write a message…" /><button type="submit" className="button button-primary">Send <span aria-hidden="true">→</span></button></form>{notice && <p className="form-message" role="status">{notice}</p>}</section>
    </Surface>
  </div>;
}

function NotificationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const result = useNotifications(user?.id);
  const [filter, setFilter] = useState("All");
  const [notice, setNotice] = useState("");
  async function markAllRead() {
    if (!user) return;
    try { await notificationService.markAllRead(user.id); await queryClient.invalidateQueries({ queryKey: skillBridgeQueryKeys.notifications(user.id) }); setNotice("All notifications were marked as read."); }
    catch (reason) { setNotice(reason instanceof Error ? reason.message : "Notifications could not be updated."); }
  }
  async function markRead(id: string) {
    if (!user) return;
    try { await notificationService.markRead(id); await queryClient.invalidateQueries({ queryKey: skillBridgeQueryKeys.notifications(user.id) }); setNotice("Notification marked as read."); }
    catch (reason) { setNotice(reason instanceof Error ? reason.message : "Notification could not be updated."); }
  }
  if (result.isPending) return <LoadingState />;
  if (result.error) return <QueryErrorState error={result.error} />;
  const notifications = result.data || [];
  const visible = notifications.filter((item) => filter === "All" || (filter === "Unread" ? !item.read_at : Boolean(item.read_at)));
  return <div className="content-stack"><PreviewNote>Notifications and read states are loaded from your account.</PreviewNote><PageHeader title="Notifications" copy="Updates about your exchanges, sessions, and community." action={<button className="button button-secondary" onClick={() => void markAllRead()} disabled={!notifications.some((item) => !item.read_at)}>Mark all as read</button>} />
    <div className="tabs">{["All", "Unread", "Read"].map((x) => <button key={x} className={filter === x ? "selected" : ""} onClick={() => setFilter(x)}>{x}</button>)}</div>{notice && <p role="status" className="form-message">{notice}</p>}
    {visible.length ? <Surface className="notification-list">{visible.map((item, i) => <div className="notification-row" key={item.id}><span className={`notification-icon notification-${i % 5}`}>{item.read_at ? "✓" : "♧"}</span><div><b>{item.title}</b><p>{item.body || "There are no additional details for this notification."}</p><small>{new Date(item.created_at).toLocaleString()} · {item.read_at ? "Read" : "Unread"}</small></div>{!item.read_at && <button className="text-button" onClick={() => void markRead(item.id)}>Mark read</button>}</div>)}</Surface> : <EmptyState title={filter === "Unread" ? "No unread notifications" : "No notifications yet"} copy="Notifications will appear here when activity is recorded on your account." />}
  </div>;
}

function ReviewsPage() {
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setMessage("Your review was not submitted. Review services are not connected yet."); }
  return <div className="content-stack"><PreviewNote>Review examples are illustrative only; ratings are not live.</PreviewNote><PageHeader title="Reviews & reputation" copy="Celebrate the knowledge shared and the progress you made together." action={<button className="button button-primary" onClick={() => setShowForm((v) => !v)}>＋ Submit a review</button>} />
    <div className="review-summary"><Surface className="rating-total"><span className="big-rating">4.9</span><span className="stars">★★★★★</span><p>Sample rating preview</p></Surface><Surface className="rating-breakdown"><h2>Rating breakdown</h2>{[5, 4, 3, 2, 1].map((n) => <div className="rating-bar" key={n}><span>{n} ★</span><span className="bar-track"><i style={{ width: `${n === 5 ? 78 : n === 4 ? 18 : 4}%` }} /></span><small>{n === 5 ? "Sample" : "—"}</small></div>)}</Surface></div>
    {showForm && <Surface><h2>Share exchange feedback</h2><form className="stack-form review-form" onSubmit={submit}><label>Exchange partner<select required defaultValue=""><option value="" disabled>Select a completed exchange</option><option>Example partner — preview only</option></select></label><label>Your review<textarea required minLength={10} placeholder="What did you learn from this exchange?" /></label><label>Rating<select required defaultValue=""><option value="" disabled>Choose a rating</option><option>5 stars</option><option>4 stars</option><option>3 stars</option></select></label><button className="button button-primary" type="submit">Submit review</button>{message && <p className="form-message" role="status">{message}</p>}</form></Surface>}
    <SectionHeading title="Recent reviews" /><div className="review-list">{["Elena Rostova", "Marcus Vance", "Sora Takahashi"].map((name, i) => <Surface className="review-card" key={name}><div className="review-card-head"><Avatar person={people[i]} /><div><b>{name}</b><small>Peer learning exchange · sample</small></div><span className="stars">★★★★★</span></div><p>“A thoughtful and generous learning partner. We shared practical ideas and made the time useful for both of us.”</p><Link className="text-link" to={`/app/people/${people[i].id}`}>View profile →</Link></Surface>)}</div>
  </div>;
}

function CommunityPage() {
  const [active, setActive] = useState("Popular categories");
  const [notice, setNotice] = useState("");
  const topicGroups: Record<string, string[]> = {
    "Popular categories": ["Programming", "Design", "AI & data science", "Business", "Communication", "Languages"],
    "Trending topics": ["Prompt engineering", "Portfolio feedback", "Career transitions", "Learning in public"],
    "Learning resources": ["First 30-minute skill swap agenda", "Peer feedback checklist", "Conversation starters", "Community guidelines"],
  };
  return <div className="content-stack"><PreviewNote>Community guides and topic examples are static previews; no posts or memberships are connected.</PreviewNote><PageHeader title="SkillBridge community" copy="A welcoming space to share ideas, learn from peers, and find your people." />
    <div className="community-tabs tabs">{Object.keys(topicGroups).map((x) => <button key={x} className={active === x ? "selected" : ""} onClick={() => setActive(x)}>{x}</button>)}</div>
    <div className="community-columns"><div className="content-stack"><Surface><SectionHeading title={active} /><div className="topic-grid">{topicGroups[active].map((x, i) => <Link className="topic-card" to="/app/discover" key={x}><span className="category-icon">{["⌘", "◈", "✧", "♧", "文", "▤"][i % 6]}</span><span><b>{x}</b><small>Explore peers and shared interests</small></span><span>→</span></Link>)}</div></Surface><Surface><SectionHeading title="Community conversation" /><div className="discussion-card"><div className="avatar avatar-mint">ML</div><div><b>What’s one small thing you learned this week?</b><p className="muted">A prompt to spark a thoughtful exchange.</p><Pill>Community prompt · preview</Pill></div><button className="button button-secondary" onClick={() => setNotice("Community posts are not connected. No post was opened or created.")}>Explore prompt</button></div>{notice && <p className="form-message" role="status">{notice}</p>}</Surface></div>
      <aside className="content-stack"><Surface><SectionHeading title="Learning resources" />{["First 30-minute skill swap agenda", "Peer feedback & portfolio review rubric", "Language exchange conversation starters", "Community guidelines"].map((x) => <Link className="resource-link" to="/app/help" key={x}><span>▤</span>{x}<b>→</b></Link>)}</Surface><Surface><SectionHeading title="Community values" /><p className="muted">Be generous with what you know. Stay curious about what you don’t. Make every exchange respectful and welcoming.</p><Link className="text-link" to="/app/help">Read our guidelines →</Link></Surface></aside></div>
  </div>;
}

function ProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const profileQuery = useProfile(user?.id);
  const offered = useOfferedSkills(user?.id);
  const goals = useLearningGoals(user?.id);
  const catalog = useSkillCatalog();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const loading = profileQuery.isPending || offered.isPending || goals.isPending || catalog.isPending;
  const error = profileQuery.error || offered.error || goals.error || catalog.error;
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    const form = new FormData(e.currentTarget);
    try {
      await profileService.update(user.id, {
        display_name: String(form.get("display_name") || ""),
        username: String(form.get("username") || ""),
        bio: String(form.get("bio") || ""),
        timezone: String(form.get("timezone") || "") || null,
        visibility: String(form.get("visibility") || "members") as "public" | "members" | "private",
        discoverable: form.get("discoverable") === "on",
      });
      await queryClient.invalidateQueries({ queryKey: skillBridgeQueryKeys.profile(user.id) });
      setMessage("Your profile changes were saved.");
      setEditing(false);
    } catch (reason) { setMessage(reason instanceof Error ? reason.message : "Profile changes could not be saved."); }
  }
  if (loading) return <LoadingState />;
  if (error) return <QueryErrorState error={error} />;
  const profile = profileQuery.data;
  if (!profile) return <div className="content-stack"><PreviewNote>Your authenticated session is active, but no profile record is available to display.</PreviewNote><EmptyState title="Profile not found" copy="Contact support if you believe this account should have a profile." /></div>;
  const name = profile.display_name || profile.username;
  const skillName = (id: string) => catalog.data?.find((skill) => skill.id === id)?.name || `Skill ${id.slice(0, 8)}`;
  return <div className="content-stack"><PreviewNote>Your profile details and skill lists are retrieved from your account.</PreviewNote><PageHeader title="My profile" copy="Help potential learning partners understand what you can share." action={<button className="button button-primary" onClick={() => { setEditing((v) => !v); setMessage(""); }}>{editing ? "Close editor" : "Edit profile"}</button>} />
    <Surface className="profile-hero"><span className="avatar avatar-mint avatar-large" aria-hidden="true">{name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><div><Pill>{profile.visibility} profile</Pill><h2>{name}</h2><p className="muted">@{profile.username}{profile.timezone ? ` · ${profile.timezone}` : ""}</p><p>{profile.bio || "Add a short bio to help people understand your interests."}</p></div><div className="profile-metric"><b>{profile.discoverable ? "On" : "Off"}</b><span>Discoverable</span></div></Surface>
    {message && <p className="form-message" role="status">{message}</p>}
    {editing && <Surface><h2>Edit personal information</h2><form className="inline-form" onSubmit={submit}><label>Display name<input name="display_name" defaultValue={profile.display_name} required /></label><label>Username<input name="username" defaultValue={profile.username} required pattern="[A-Za-z0-9_]{3,30}" /></label><label>Timezone<input name="timezone" defaultValue={profile.timezone || ""} /></label><label>Profile visibility<select name="visibility" defaultValue={profile.visibility}><option value="public">Public</option><option value="members">Members</option><option value="private">Private</option></select></label><label>About me<textarea name="bio" defaultValue={profile.bio || ""} maxLength={500} /></label><label className="check-label"><input type="checkbox" name="discoverable" defaultChecked={profile.discoverable} /><span>Show my profile in discovery</span></label><button className="button button-primary" type="submit">Save changes</button></form></Surface>}
    <div className="profile-grid"><Surface><SectionHeading title="Skills I can teach" />{offered.data?.length ? <div className="tag-cloud">{offered.data.map((skill) => <Pill key={skill.id}>{skillName(skill.skill_id)}</Pill>)}</div> : <p className="muted">No skills added yet.</p>}</Surface><Surface><SectionHeading title="Skills I want to learn" />{goals.data?.length ? <div className="tag-cloud">{goals.data.map((goal) => <Pill tone="pill-soft" key={goal.id}>{skillName(goal.skill_id)}</Pill>)}</div> : <p className="muted">No learning goals added yet.</p>}</Surface><Surface><SectionHeading title="Availability" /><p className="muted">Availability scheduling is not included in the connected profile service.</p></Surface><Surface><SectionHeading title="Exchanges & reputation" /><p className="muted">Reviews and reputation services are not connected yet.</p><Link className="text-link" to="/app/reviews">Open reviews →</Link></Surface></div>
  </div>;
}

function PublicProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const profileQuery = useProfile(id);
  const targetOffersQuery = useQuery({
    queryKey: ["offered-skills", "discoverable-user", id],
    queryFn: () => discoveryService.listActiveOffersForUser(id!),
    enabled: Boolean(id),
  });
  const myOffersQuery = useOfferedSkills(user?.id);
  const catalogQuery = useSkillCatalog();
  const [requestedSkillIds, setRequestedSkillIds] = useState<string[]>([]);
  const [offeredSkillIds, setOfferedSkillIds] = useState<string[]>([]);
  const [requestPending, setRequestPending] = useState(false);
  const [requestNotice, setRequestNotice] = useState<{ kind: "success" | "error"; text: string; exchangeId?: string } | null>(null);
  const [requestMessage, setRequestMessage] = useState("");
  if (profileQuery.isPending || targetOffersQuery.isPending || myOffersQuery.isPending || catalogQuery.isPending) return <LoadingState />;
  const error = profileQuery.error || targetOffersQuery.error || myOffersQuery.error || catalogQuery.error;
  if (error) return <QueryErrorState error={error} />;
  const profile = profileQuery.data;
  if (!profile) return <div className="content-stack"><Link className="back-link" to="/app/discover">← Back to discover</Link><EmptyState title="Profile unavailable" copy="This profile is private, not found, or unavailable to your account." /></div>;
  const name = profile.display_name || profile.username;
  const targetOffers = targetOffersQuery.data || [];
  const myOffers = myOffersQuery.data || [];
  const skillName = (skillId: string) => catalogQuery.data?.find((skill) => skill.id === skillId)?.name || "Skill name unavailable";
  function toggleSelection(current: string[], setCurrent: (value: string[]) => void, skillId: string) {
    setCurrent(current.includes(skillId) ? current.filter((value) => value !== skillId) : [...current, skillId]);
  }
  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !id) {
      setRequestNotice({ kind: "error", text: "Sign in before creating an exchange request." });
      return;
    }
    if (requestedSkillIds.length < 1 || offeredSkillIds.length < 1) {
      setRequestNotice({ kind: "error", text: "Select at least one skill you want to learn and one skill you can offer." });
      return;
    }
    setRequestPending(true);
    setRequestNotice(null);
    try {
      const exchange = await exchangeService.createRequest({
        recipient_id: id,
        requested_skill_ids: requestedSkillIds,
        offered_skill_ids: offeredSkillIds,
        request_message: requestMessage.trim() || null,
      });
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: skillBridgeQueryKeys.exchanges(user.id) }),
        queryClient.invalidateQueries({ queryKey: skillBridgeQueryKeys.dashboard(user.id) }),
      ]);
      setRequestNotice({ kind: "success", text: "Your exchange request was created.", exchangeId: exchange.id });
      setRequestedSkillIds([]);
      setOfferedSkillIds([]);
      setRequestMessage("");
    } catch (reason) {
      setRequestNotice({ kind: "error", text: reason instanceof Error ? reason.message : "The exchange request could not be created." });
    } finally {
      setRequestPending(false);
    }
  }
  return <div className="content-stack"><PreviewNote>Profile and active skill offers are loaded from SkillBridge. Exchange requests use the account’s selected offered skills.</PreviewNote><Link className="back-link" to="/app/discover">← Back to discover</Link>
    <Surface className="public-profile-hero"><span className="avatar avatar-mint avatar-large" aria-hidden="true">{name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><div><Pill>{profile.visibility} profile</Pill><h1>{name}</h1><p className="muted">@{profile.username}{profile.timezone ? ` · ${profile.timezone}` : ""}</p><p>{profile.bio || "This member has not added a bio yet."}</p><div className="card-actions"><button className="button button-primary" onClick={() => document.getElementById("exchange-request-form")?.scrollIntoView({ behavior: "smooth", block: "start" })}>Request skill exchange</button></div></div></Surface>
    <Surface id="exchange-request-form" className="exchange-request-form"><SectionHeading title="Request a skill exchange" /><p className="muted">Choose at least one skill offered by {name} that you want to learn, and one of your own active offers to share.</p>
      {!targetOffers.length && <div className="empty-inline">This member has no active skill offers available for exchange.</div>}
      {!myOffers.length && <div className="empty-inline">You have no active skill offers yet. Add one under <Link to="/app/skills">My skills</Link> before requesting an exchange.</div>}
      <form className="stack-form exchange-request-fields" onSubmit={submitRequest}>
        <fieldset className="skill-choice-group"><legend>Skills you want to learn from {name} <span>(choose at least one)</span></legend>{targetOffers.length ? targetOffers.map((offer) => <label className="skill-choice" key={offer.id}><input type="checkbox" checked={requestedSkillIds.includes(offer.skill_id)} onChange={() => toggleSelection(requestedSkillIds, setRequestedSkillIds, offer.skill_id)} /><span><b>{skillName(offer.skill_id)}</b><small>{offer.proficiency}{offer.description ? ` · ${offer.description}` : ""}</small></span></label>) : <p className="tiny-note">No target skill offers to select.</p>}</fieldset>
        <fieldset className="skill-choice-group"><legend>Your skills to offer <span>(choose at least one)</span></legend>{myOffers.length ? myOffers.map((offer) => <label className="skill-choice" key={offer.id}><input type="checkbox" checked={offeredSkillIds.includes(offer.skill_id)} onChange={() => toggleSelection(offeredSkillIds, setOfferedSkillIds, offer.skill_id)} /><span><b>{skillName(offer.skill_id)}</b><small>{offer.proficiency}{offer.description ? ` · ${offer.description}` : ""}</small></span></label>) : <p className="tiny-note">Add active skill offers to your profile first.</p>}</fieldset>
        <label>Optional message<textarea value={requestMessage} onChange={(event) => setRequestMessage(event.target.value)} maxLength={500} placeholder="Share a little context about what you’d like to learn." /></label>
        <button className="button button-primary" type="submit" disabled={requestPending || !targetOffers.length || !myOffers.length}>{requestPending ? "Sending request…" : "Send exchange request"}</button>
      </form>
      {requestNotice && <p className={`form-message ${requestNotice.kind === "error" ? "form-message-error" : ""}`} role="status">{requestNotice.text}{requestNotice.exchangeId && <> <Link to={`/app/exchanges/${requestNotice.exchangeId}`}>View request →</Link></>}</p>}
    </Surface>
    <div className="profile-grid"><Surface><SectionHeading title="Skills I can teach" />{targetOffers.length ? <div className="tag-cloud">{targetOffers.map((offer) => <Pill key={offer.id}>{skillName(offer.skill_id)}</Pill>)}</div> : <EmptyState compact title="No active offers" copy="This member has not shared active skills." />}</Surface><Surface><SectionHeading title="Skills I want to learn" /><EmptyState compact title="Learning goals not available" copy="Learning goals are not included in the current public profile service." /></Surface><Surface><SectionHeading title="About me" /><p className="muted">{profile.bio || "No profile description has been added."}</p></Surface><Surface><SectionHeading title="Availability" /><p className="muted">Availability is not included in the current profile service.</p></Surface></div>
    <Surface><SectionHeading title="Reviews & reputation" /><EmptyState compact title="Review service not connected" copy="Member reviews are not included in the current API contract." /><Link className="text-link" to="/app/reviews">Open reviews →</Link></Surface>
  </div>;
}

function SettingsPage() {
  const [section, setSection] = useState("Preferences");
  const [notice, setNotice] = useState("");
  const options = section === "Preferences" ? ["Product updates", "Learning reminders", "Community highlights"] : section === "Privacy" ? ["Show profile to other members", "Display learning interests", "Allow exchange invitations"] : ["Email notifications", "Weekly learning digest", "Session reminders"];
  return <div className="content-stack"><PreviewNote>Settings are an interactive preview only; preferences are not saved to an account.</PreviewNote><PageHeader title="Settings" copy="Manage your preferences and account details." />
    <div className="settings-layout"><nav className="settings-nav" aria-label="Settings sections">{["Preferences", "Account settings", "Notifications", "Privacy", "Security", "Blocked users"].map((x) => <button key={x} className={section === x ? "selected" : ""} onClick={() => { setSection(x); setNotice(""); }}>{x}</button>)}</nav><div className="content-stack"><Surface><SectionHeading title={section} /><p className="muted">Adjust these controls for this preview. Changes will not be saved.</p>{options.map((x, i) => <label className="setting-row" key={x}><span><b>{x}</b><small>{i === 0 ? "Choose how SkillBridge keeps you in the loop." : "You can update this preference at any time."}</small></span><input type="checkbox" defaultChecked={i !== 2} aria-label={x} /></label>)}<button className="button button-primary" onClick={() => setNotice("Settings were not saved. Account services are not connected yet.")}>Save preferences</button>{notice && <p className="form-message" role="status">{notice}</p>}</Surface><Surface><SectionHeading title="Account management" /><p className="muted">Password, active sessions, blocked users, and account deletion controls will be available when connected.</p><Link className="text-link" to="/forgot-password">Password help →</Link></Surface></div></div>
  </div>;
}

function HelpPage() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState("");
  const guides = ["Getting started with SkillBridge", "How skill exchange works", "Finding learning partners", "Managing exchanges", "Scheduling learning sessions", "Community guidelines", "Report a problem"];
  const faqs = [["How does a skill exchange work?", "You and another member agree on what each of you would like to learn, then arrange time to share your knowledge."], ["Is SkillBridge free to use?", "SkillBridge is designed around peer-to-peer learning. Account and membership details will be shared when services are connected."], ["Can I change my availability?", "You can update availability from your profile settings once account services are available."]];
  const matchedGuides = guides.filter((x) => x.toLowerCase().includes(query.toLowerCase()));
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setMessage("Your message was not sent. Support services are not connected yet."); }
  return <div className="content-stack"><PreviewNote>Help articles and contact form are static previews; support is not connected.</PreviewNote><div className="help-hero"><span className="eyebrow">HERE TO HELP</span><h1>How can we help you learn & share today?</h1><p>Find an answer, explore a guide, or get in touch.</p><label className="search-field help-search"><span>⌕</span><span className="sr-only">Search help articles</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search guides and frequently asked questions…" /></label></div>
    <div className="help-grid"><Surface><SectionHeading title="Quick-access guides" /><div className="guide-list">{matchedGuides.map((x) => <button key={x} onClick={() => setNotice(`${x}: This guide will be available when the help content service is connected.`)}><span>▤</span>{x}<b>→</b></button>)}{matchedGuides.length === 0 && <p className="muted">No guides match your search.</p>}</div>{notice && <p className="form-message" role="status">{notice}</p>}</Surface><Surface><SectionHeading title="Frequently asked questions" />{faqs.map(([question, answer]) => <div className="faq-item" key={question}><button aria-expanded={open === question} onClick={() => setOpen(open === question ? null : question)}>{question}<span>{open === question ? "−" : "+"}</span></button>{open === question && <p>{answer}</p>}</div>)}</Surface></div>
    <Surface><SectionHeading title="Contact support" /><p className="muted">Need a hand? Send us a note and we’ll point you in the right direction.</p><form className="inline-form" onSubmit={submit}><label>Your email<input type="email" required placeholder="you@example.com" /></label><label>How can we help?<textarea required minLength={10} placeholder="Tell us what you need help with…" /></label><button className="button button-primary" type="submit">Send message</button></form>{message && <p className="form-message" role="status">{message}</p>}</Surface>
  </div>;
}

export function AdminPage({ page }: { page: string }) {
  const labels: Record<string, string> = { overview: "Administrative overview", users: "User management", skills: "Skill management", exchanges: "Exchange management", sessions: "Session management", reviews: "Reviews management", reports: "Reports & moderation", announcements: "Announcements", settings: "Admin settings & governance" };
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const heading = labels[page] || "Administration";
  const dataPages: Record<string, { search: string; filter: string; columns: string[] }> = {
    users: { search: "Search users by name or email…", filter: "Account status", columns: ["User", "Email", "Joined", "Status", "Actions"] },
    skills: { search: "Search skill names…", filter: "Category", columns: ["Skill", "Category", "Members", "Status", "Actions"] },
    exchanges: { search: "Search participants or skills…", filter: "Exchange status", columns: ["Exchange", "Participants", "Created", "Status", "Actions"] },
    sessions: { search: "Search sessions or participants…", filter: "Session status", columns: ["Session", "Participants", "Date", "Status", "Actions"] },
    reviews: { search: "Search review content…", filter: "Review status", columns: ["Review", "Reviewer", "Rating", "Date", "Actions"] },
    reports: { search: "Search reports…", filter: "Report status", columns: ["Report", "Reported item", "Submitted", "Priority", "Actions"] },
  };
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setMessage(page === "announcements" ? "Announcement was not published. Admin services are not connected." : "Changes were not saved. Admin services are not connected."); }
  return <div className="content-stack"><PreviewNote>Administrative screens are presentation-only. No platform data or moderation actions are connected.</PreviewNote><PageHeader eyebrow="SKILLBRIDGE · ADMINISTRATION" title={heading} copy={page === "overview" ? "A high-level view of platform operations and activity." : `Review and manage ${heading.toLowerCase()} when the admin service is connected.`} action={page === "announcements" ? <button className="button button-primary" onClick={() => setShowForm((v) => !v)}>＋ Create announcement</button> : undefined} />
    {page === "overview" ? <AdminOverview /> : page === "settings" ? <AdminSettings message={message} setMessage={setMessage} /> : page === "announcements" ? <AdminAnnouncements showForm={showForm} setShowForm={setShowForm} submit={submit} message={message} /> : <AdminDataTable page={page} heading={heading} config={dataPages[page] || dataPages.users} query={query} setQuery={setQuery} status={status} setStatus={setStatus} />}
  </div>;
}

function AdminOverview() {
  return <div className="content-stack"><div className="stat-grid admin-stat-grid">{[["—", "Registered users"], ["—", "Active exchanges"], ["—", "Sessions this month"], ["—", "Pending reports"]].map(([n, x]) => <Surface className="admin-stat" key={x}><span className="stat-icon">◇</span><b>{n}</b><span>{x}</span><small>Awaiting connection</small></Surface>)}</div>
    <div className="admin-chart-grid"><Surface><SectionHeading title="User registration trends" /><ChartPlaceholder /></Surface><Surface><SectionHeading title="Exchange activity" /><ChartPlaceholder /></Surface><Surface><SectionHeading title="Popular skill categories" /><EmptyState compact title="No category data" copy="Connect the admin API to load category analytics." /></Surface><Surface><SectionHeading title="Completed exchanges over time" /><ChartPlaceholder /></Surface></div>
    <div className="admin-chart-grid"><Surface><SectionHeading title="Recent user registrations" /><EmptyState compact title="No registration data" copy="Recent activity will appear here after integration." /></Surface><Surface><SectionHeading title="Pending moderation reports" /><EmptyState compact title="No report data" copy="Moderation queue is not connected." /></Surface></div>
  </div>;
}

function AdminDataTable({ page, heading, config, query, setQuery, status, setStatus }: { page: string; heading: string; config: { search: string; filter: string; columns: string[] }; query: string; setQuery: (v: string) => void; status: string; setStatus: (v: string) => void }) {
  const [message, setMessage] = useState("");
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  function submitCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Category was not created. Admin category management is not connected.");
  }
  return <div className="content-stack"><Surface className="admin-filter"><label className="search-field"><span>⌕</span><span className="sr-only">{config.search}</span><input placeholder={config.search} value={query} onChange={(e) => setQuery(e.target.value)} /></label><label className="select-field">{config.filter}<select value={status} onChange={(e) => setStatus(e.target.value)}><option>All statuses</option><option>Active</option><option>Pending</option><option>Completed</option><option>Flagged</option></select></label><button className="button button-secondary" onClick={() => setMessage("Filters are applied to the empty preview. No live records are available.")}>Apply filters</button>{page === "skills" && <button className="button button-primary" onClick={() => setShowCategoryForm((value) => !value)}>{showCategoryForm ? "Close" : "＋ Add category"}</button>}</Surface>
    {message && <p className="form-message" role="status">{message}</p>}
    {showCategoryForm && <Surface><SectionHeading title="Add skill category" /><form className="inline-form" onSubmit={submitCategory}><label>Category name<input required minLength={2} placeholder="e.g. Product management" /></label><label>Description<input maxLength={180} placeholder="Short description (optional)" /></label><button className="button button-primary" type="submit">Create category</button></form><p className="tiny-note">Category creation will be enabled when admin services are connected.</p></Surface>}
    <Surface className="table-surface"><div className="table-heading"><div><h2>{heading}</h2><p>Showing preview state · no records loaded</p></div><span className="pill">0 results</span></div><div className="table-scroll"><table><thead><tr>{config.columns.map((x) => <th key={x}>{x}</th>)}</tr></thead><tbody><tr><td colSpan={config.columns.length}><EmptyState compact title={`No ${page} data connected`} copy="This table will show real records when the backend service is available." /></td></tr></tbody></table></div></Surface>
  </div>;
}

function AdminAnnouncements({ showForm, setShowForm, submit, message }: { showForm: boolean; setShowForm: (v: boolean) => void; submit: (e: FormEvent<HTMLFormElement>) => void; message: string }) {
  return <div className="content-stack">{showForm && <Surface><SectionHeading title="Create new announcement" /><form className="stack-form" onSubmit={submit}><label>Announcement title<input required minLength={3} placeholder="A clear, helpful title" /></label><label>Message<textarea required minLength={10} placeholder="Write an announcement for the community…" /></label><label>Audience<select><option>All members</option><option>Active members</option><option>Administrators</option></select></label><div className="form-actions"><button className="button button-primary" type="submit">Publish announcement</button><button className="button button-secondary" type="button" onClick={() => setShowForm(false)}>Cancel</button></div></form>{message && <p className="form-message" role="status">{message}</p>}<p className="tiny-note">Publishing is disabled until admin services are connected.</p></Surface>}
    <Surface className="table-surface"><SectionHeading title="Announcement history" /><div className="table-scroll"><table><thead><tr>{["Announcement", "Audience", "Created", "Status"].map((x) => <th key={x}>{x}</th>)}</tr></thead><tbody><tr><td colSpan={4}><EmptyState compact title="No announcements connected" copy="Published announcements will appear here." /></td></tr></tbody></table></div></Surface>
  </div>;
}

function AdminSettings({ message, setMessage }: { message: string; setMessage: (v: string) => void }) {
  return <div className="content-stack"><div className="admin-settings-grid"><Surface><SectionHeading title="Admin profile" /><div className="admin-profile"><Avatar person={{ ...people[0], initials: "EV" }} /><div><b>Elena Vance</b><p className="muted">Administrator · preview identity</p></div></div><label className="setting-row"><span><b>Admin email</b><small>Account information is not connected.</small></span><input type="email" placeholder="admin@example.com" /></label><button className="button button-secondary" onClick={() => setMessage("Password changes are unavailable until admin authentication is connected.")}>Change password</button></Surface>
      <Surface><SectionHeading title="Admin roles & permissions" /><p className="muted">Role matrix will be loaded from the admin service.</p>{["User management", "Moderation", "Platform configuration"].map((x) => <div className="permission-row" key={x}><b>{x}</b><Pill>Not connected</Pill></div>)}</Surface>
      <Surface><SectionHeading title="Notification preferences" />{["New reports", "User activity alerts", "Platform updates"].map((x) => <label className="setting-row" key={x}><span><b>{x}</b><small>Preview only · not persisted.</small></span><input type="checkbox" defaultChecked /></label>)}</Surface>
      <Surface><SectionHeading title="Platform configuration" /><p className="muted">Configuration controls are read-only until the admin service is available.</p><button className="button button-secondary" onClick={() => setMessage("Platform configuration is not connected and was not changed.")}>Review configuration</button></Surface></div>{message && <p className="form-message" role="status">{message}</p>}</div>;
}

function ChartPlaceholder() {
  return <div className="chart-placeholder"><div className="chart-empty-icon">⌁</div><b>Analytics not connected</b><p>Chart data will appear when the reporting service is available.</p><div className="chart-grid-lines"><i /><i /><i /><i /></div></div>;
}

function SectionHeading({ title, trailing }: { title: string; trailing?: ReactNode }) {
  return <div className="subheading"><h2>{title}</h2>{trailing && <div>{trailing}</div>}</div>;
}

function EmptyState({ title, copy, compact = false }: { title: string; copy: string; compact?: boolean }) {
  return <div className={`empty-state${compact ? " empty-compact" : ""}`}><span aria-hidden="true">◇</span><h3>{title}</h3><p>{copy}</p></div>;
}

function LoadingState() {
  return <div className="loading-state" role="status"><span className="loading-spinner" aria-hidden="true" />Loading your SkillBridge data…</div>;
}

function QueryErrorState({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : "The request could not be completed.";
  return <div className="content-stack"><PreviewNote>SkillBridge could not retrieve current account data.</PreviewNote><div className="error-state" role="alert"><b>We couldn’t load this screen</b><p>{message}</p><p>Please try again shortly. No sample data has been substituted.</p></div></div>;
}
