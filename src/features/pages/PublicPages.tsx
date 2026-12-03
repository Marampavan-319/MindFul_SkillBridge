import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { supabaseConfiguration } from "../../lib/supabase";

type AuthMode = "login" | "register";

export function LandingPage() {
  const categories = ["Programming", "Web development", "AI & data science", "UX / UI design", "Business", "Communication", "Languages", "Creative arts"];
  return (
    <div className="public-page">
      <header className="public-nav">
        <Link className="brand" to="/" aria-label="SkillBridge home"><span className="brand-mark">∞</span><span>SkillBridge</span></Link>
        <nav aria-label="Main navigation" className="public-links">
          <a href="#how-it-works">How it works</a><a href="#explore">Explore skills</a><a href="#community">Our community</a>
        </nav>
        <div className="public-actions"><Link className="button button-quiet" to="/login">Log in</Link><Link className="button button-primary" to="/register">Get started <span aria-hidden="true">→</span></Link></div>
      </header>
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> Peer-to-peer skill exchange</span>
            <h1>Your skills have value.<br /><span>Share them. Grow together.</span></h1>
            <p>Trade what you know for what you want to learn. SkillBridge connects curious people for one-on-one knowledge exchange—no courses, no gatekeeping, just people helping people.</p>
            <div className="hero-actions"><Link className="button button-primary" to="/register">Find your learning partner <span aria-hidden="true">→</span></Link><a className="button button-secondary" href="#how-it-works"><span aria-hidden="true">▷</span> Explore how it works</a></div>
            <div className="hero-proof"><span className="proof-avatar">M</span><span className="proof-avatar proof-two">D</span><span className="proof-avatar proof-three">S</span><p><b>A community built around sharing</b><br />Make your next learning connection here.</p></div>
          </div>
          <div className="hero-art" aria-label="Illustration of two people sharing knowledge">
            <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
            <div className="art-window"><div className="art-window-top"><i /><i /><i /><span>learn together</span></div><div className="art-table"><span className="art-person person-left">✦</span><span className="art-screen">↔</span><span className="art-person person-right">✧</span></div><div className="art-chat">Let’s build something together <b>✦</b></div></div>
            <div className="floating-badge badge-match"><span>✦</span><div><b>A great match</b><small>Shared learning goals</small></div></div>
            <div className="floating-badge badge-swap"><span>↔</span><div><b>Skill for skill</b><small>Grow at your own pace</small></div></div>
          </div>
        </section>
        <section id="how-it-works" className="section-block">
          <SectionLabel number="01" title="Simple process" />
          <div className="section-heading-row"><div><h2>How SkillBridge works</h2><p>Go from signing up to your first skill exchange in a few simple steps.</p></div><span className="small-note">Learn together, one conversation at a time</span></div>
          <div className="steps-grid">{[
            ["01", "Create your profile", "Tell the community a little about what you know and what you’re curious about.", "♙"],
            ["02", "Add skills to share", "List your strengths, interests, and experience in your own words.", "✳"],
            ["03", "Add skills to learn", "Choose a goal you’d love a peer to help you explore.", "⌕"],
            ["04", "Discover your match", "Find people with complementary skills and shared interests.", "◇"],
            ["05", "Connect & exchange", "Set a time, share knowledge, and make progress together.", "↔"],
          ].map(([n, title, copy, icon]) => <article className={`step-card${n === "05" ? " step-featured" : ""}`} key={n}><div className="step-card-top"><span className="step-icon">{icon}</span><span>{n}</span></div><h3>{title}</h3><p>{copy}</p></article>)}</div>
        </section>
        <section id="explore" className="category-section">
          <SectionLabel number="02" title="Explore topics" />
          <div className="section-heading-row"><div><h2>Popular skill categories</h2><p>Bring your curiosity. There’s always something new to learn.</p></div><Link className="text-link" to="/register">Explore all skills <span aria-hidden="true">→</span></Link></div>
          <div className="category-grid">{categories.map((category, index) => <Link className="category-card" to="/register" key={category}><span className="category-icon" aria-hidden="true">{["⌘", "▤", "✧", "◈", "▦", "◉", "文", "✿"][index]}</span><span><b>{category}</b><small>Find a peer to learn with</small></span><span className="category-arrow" aria-hidden="true">›</span></Link>)}</div>
        </section>
        <section id="community" className="community-section">
          <SectionLabel number="03" title="A human-first way to learn" />
          <div className="community-layout"><div className="community-feature"><span className="feature-mark">✦</span><h2>Knowledge grows<br />when it’s shared.</h2><p>SkillBridge is a place for genuine exchanges: one person’s experience can be another person’s next big step.</p><Link className="button button-light" to="/register">Join the community <span aria-hidden="true">→</span></Link></div><div className="benefit-grid">{[["Learn without expensive courses", "Learn from people who have done the work."], ["Share knowledge", "Teach something you love, in your own way."], ["Meet new people", "Build connections around shared curiosity."], ["Grow your skills", "Make learning a regular part of your life."]].map(([title, copy], i) => <article className="benefit-card" key={title}><span className="category-icon">{["⌁", "✧", "♧", "↗"][i]}</span><h3>{title}</h3><p>{copy}</p></article>)}</div></div>
        </section>
        <section className="cta-panel"><div><span className="eyebrow">A better way to learn together</span><h2>Start sharing your skills today.</h2><p>Create a profile, find a learning partner, and take your next step together.</p></div><Link className="button button-primary" to="/register">Get started <span aria-hidden="true">→</span></Link></section>
      </main>
      <footer className="public-footer"><Link className="brand" to="/"><span className="brand-mark">∞</span><span>SkillBridge</span></Link><span>Share what you know. Learn what’s next.</span><div><Link to="/login">Log in</Link><Link to="/register">Create account</Link><Link to="/forgot-password">Account help</Link></div></footer>
    </div>
  );
}

export function AuthPage({ mode }: { mode: AuthMode }) {
  const register = mode === "register";
  const { signIn, signUp, error: authError } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    try {
      if (register) {
        const result = await signUp(email, password, `${window.location.origin}/app/dashboard`);
        if (result.session) navigate("/app/dashboard", { replace: true });
        else setMessage("Account registration was accepted. Check your email for any confirmation step before logging in.");
      } else {
        await signIn(email, password);
        navigate("/app/dashboard", { replace: true });
      }
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Authentication could not be completed.");
    } finally {
      setPending(false);
    }
  }
  return <div className="auth-page">
    <Link className="brand auth-brand" to="/"><span className="brand-mark">∞</span><span>SkillBridge</span></Link>
    <div className="auth-layout">
      <section className="auth-art"><span className="eyebrow">PEER-TO-PEER LEARNING</span><h1>{register ? "Trade skills, grow together." : "Welcome back! Continue your learning journey."}</h1><p>{register ? "A community where everyone has something to teach and something to learn." : "Pick up where your curiosity left off. Your next great exchange starts with a hello."}</p><div className="auth-art-card"><span className="auth-illustration">✦ <span>↔</span> ✧</span><b>Share a skill. Discover a new one.</b><small>Good things happen when knowledge moves.</small></div><div className="auth-art-dots">●　●　●　●</div></section>
      <section className="auth-panel"><div className="auth-panel-inner"><span className="form-kicker">{register ? "YOUR NEXT CHAPTER" : "WELCOME BACK"}</span><h2>{register ? "Create your account" : "Log in to SkillBridge"}</h2><p className="muted">{register ? "It’s free to join. Start with the skills you already have." : "Enter your details to continue."}</p>
        <AuthConfigurationNotice error={authError} />
        <form className="stack-form" onSubmit={submit}>
          <label>Email address<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></label>
          <label>Password<input name="password" type="password" autoComplete={register ? "new-password" : "current-password"} placeholder={register ? "At least 8 characters" : "Enter your password"} required minLength={8} /></label>
          {!register && <div className="form-inline"><span /> <Link to="/forgot-password">Forgot password?</Link></div>}
          {register && <><label className="check-label"><input type="checkbox" required /> <span>I agree to the SkillBridge Terms of Service and Privacy Policy.</span></label><button className="text-button" type="button" onClick={() => setMessage("The full Terms of Service and Privacy Policy are not included in this preview.")}>Read terms and privacy policy</button></>}
          <button className="button button-primary button-wide" type="submit" disabled={pending}>{pending ? "Please wait…" : register ? "Create account" : "Log in"} {!pending && <span aria-hidden="true">→</span>}</button>
          {message && <p className="form-message" role="status">{message}</p>}
        </form>
        <div className="auth-switch">{register ? "Already have an account?" : "New to SkillBridge?"} <Link to={register ? "/login" : "/register"}>{register ? "Log in" : "Create an account"}</Link></div>
        <div className="auth-availability"><span aria-hidden="true">ⓘ</span> {register ? "Use a valid email address and password. Email confirmation may be required." : "Your account is checked securely by SkillBridge authentication."}</div>
      </div></section>
    </div>
    <footer className="auth-footer"><Link to="/">← Back to SkillBridge</Link><span>© SkillBridge · Built for curious people</span></footer>
  </div>;
}

export function ForgotPasswordPage() {
  const { user, resetPassword, updatePassword, error: authError } = useAuth();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const email = String(new FormData(event.currentTarget).get("email") || "").trim();
    try {
      await resetPassword(email, `${window.location.origin}/forgot-password`);
      setMessage("If this address is associated with an account, password recovery instructions have been requested.");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "Password recovery could not be completed.");
    } finally {
      setPending(false);
    }
  }
  async function submitNewPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password") || "");
    if (password !== String(form.get("confirmPassword") || "")) {
      setMessage("The passwords don’t match. Please try again.");
      return;
    }
    setPending(true);
    setMessage("");
    try {
      await updatePassword(password);
      setMessage("Your password was updated. You can continue to your account.");
    } catch (reason) {
      setMessage(reason instanceof Error ? reason.message : "The password could not be updated.");
    } finally {
      setPending(false);
    }
  }
  return <div className="auth-page"><Link className="brand auth-brand" to="/"><span className="brand-mark">∞</span><span>SkillBridge</span></Link>
    <section className="forgot-card"><span className="auth-icon">✉</span><span className="form-kicker">ACCOUNT RECOVERY</span><h1>{user ? "Choose a new password" : "Forgot your password?"}</h1><p className="muted">{user ? "Create a strong password to secure your account." : "Enter the email address associated with your account and we’ll help you get back to learning."}</p>
      <AuthConfigurationNotice error={authError} />
      {user ? <form className="stack-form" onSubmit={submitNewPassword}><label>New password<input type="password" name="password" autoComplete="new-password" minLength={8} required /></label><label>Confirm new password<input type="password" name="confirmPassword" autoComplete="new-password" minLength={8} required /></label><button className="button button-primary button-wide" type="submit" disabled={pending}>{pending ? "Updating…" : "Update password"}</button>{message && <p className="form-message" role="status">{message}</p>}{message.startsWith("Your password was updated") && <button className="button button-secondary button-wide" type="button" onClick={() => navigate("/app/dashboard")}>Continue to SkillBridge</button>}</form> : <form className="stack-form" onSubmit={submit}><label>Email address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></label><button className="button button-primary button-wide" type="submit" disabled={pending}>{pending ? "Please wait…" : "Continue"} {!pending && <span aria-hidden="true">→</span>}</button>{message && <p className="form-message" role="status">{message}</p>}</form>}
      {!user && <div className="auth-availability"><span aria-hidden="true">ⓘ</span> We’ll only confirm a reset request in a privacy-conscious way.</div>}<Link className="back-link" to={user ? "/app/dashboard" : "/login"}>← {user ? "Back to your dashboard" : "Back to log in"}</Link>
    </section>
    <footer className="auth-footer"><Link to="/">← Back to SkillBridge</Link><span>© SkillBridge</span></footer>
  </div>;
}

function AuthConfigurationNotice({ error }: { error: string | null }) {
  if (!supabaseConfiguration.configured) {
    return <div className="config-notice" role="status"><b>Authentication is not configured</b><p>Add a <code>.env.local</code> file with <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (or <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>), then restart Vite.</p><p>Public pages remain available; sign-in, registration, recovery, and member routes require this configuration.</p></div>;
  }
  if (error) return <div className="config-notice config-notice-warning" role="status"><b>Authentication status</b><p>{error}</p></div>;
  return null;
}

function SectionLabel({ number, title }: { number: string; title: string }) {
  return <div className="section-label"><span>{number} /</span> {title}</div>;
}
