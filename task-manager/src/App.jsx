import { useEffect, useMemo, useRef, useState } from "react";
import { createUserWithEmailAndPassword, onAuthStateChanged, signInWithEmailAndPassword, signOut, updateProfile } from "firebase/auth";
import { createTask, deleteTask, getCurrentUser, getTasks, updateTask } from "./api/taskApi";
import { auth } from "./firebase";

const Icon = ({ name, className = "size-5" }) => {
  const paths = {
    check: <path d="m5 12 4 4L19 6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    trash: <path d="M3 6h18M8 6V4h8v2m-9 0 1 14h8l1-14M10 11v5m4-5v5" />,
    logout: <path d="M10 17l5-5-5-5m5 5H3m12-8h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />,
    spark: <path d="m12 3-1.6 4.4L6 9l4.4 1.6L12 15l1.6-4.4L18 9l-4.4-1.6L12 3Zm-6 9-.9 2.1L3 15l2.1.9L6 18l.9-2.1L9 15l-2.1-.9L6 12Z" />,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  };
  return <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
};

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: "", description: "" });
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const registrationInProgress = useRef(false);

  useEffect(() => onAuthStateChanged(auth, (currentUser) => {
    setUser(currentUser);
    setAuthReady(true);
  }), []);

  useEffect(() => {
    if (!user || registrationInProgress.current) return;
    const loadTasks = async () => {
      setLoading(true);
      setMessage("");
      try {
        const [taskData, profileData] = await Promise.all([getTasks(), getCurrentUser()]);
        setTasks(taskData);
        setProfile(profileData);
      }
      catch (error) { setMessage(error.message || "We couldn't load your tasks."); }
      finally { setLoading(false); }
    };
    loadTasks();
  }, [user]);

  const completedCount = useMemo(() => tasks.filter((task) => task.completed).length, [tasks]);

  const handleAuth = async (mode) => {
    if (!email.trim() || password.length < 6) {
      setMessage("Enter a valid email and a password with at least 6 characters.");
      return;
    }
    if (mode === "register" && username.trim().length < 2) {
      setMessage("Choose a username with at least 2 characters.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      if (mode === "register") {
        registrationInProgress.current = true;
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(credential.user, { displayName: username.trim() });
        await credential.user.getIdToken(true);
        const [taskData, profileData] = await Promise.all([getTasks(), getCurrentUser()]);
        setTasks(taskData);
        setProfile(profileData);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (error) {
      setMessage(error.message.replace("Firebase: ", ""));
    } finally {
      registrationInProgress.current = false;
      setLoading(false);
    }
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();
    if (!newTask.title.trim()) return;
    setLoading(true);
    setMessage("");
    try {
      const created = await createTask({ title: newTask.title.trim(), description: newTask.description.trim(), completed: false });
      setTasks((current) => [...current, created]);
      setNewTask({ title: "", description: "" });
    } catch (error) { setMessage(error.message || "We couldn't add that task."); }
    finally { setLoading(false); }
  };

  const handleToggleTask = async (task) => {
    try {
      const updated = await updateTask(task.id, { title: task.title, description: task.description, completed: !task.completed });
      setTasks((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (error) { setMessage(error.message || "We couldn't update that task."); }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await deleteTask(taskId);
      setTasks((current) => current.filter((task) => task.id !== taskId));
    } catch (error) { setMessage(error.message || "We couldn't delete that task."); }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setTasks([]);
    setProfile(null);
    setMessage("");
  };

  if (!authReady) return <div className="grid min-h-screen place-items-center bg-slate-950 text-sm text-slate-400">Opening your workspace…</div>;

  if (!user) {
    return (
      <main className="funky-grid relative grid min-h-screen place-items-center overflow-hidden bg-[#fff7e7] px-5 py-10 text-black">
        <div className="pointer-events-none absolute -left-16 top-16 size-56 rotate-12 rounded-[35%] border-4 border-black bg-[#ff5fa2]" />
        <div className="pointer-events-none absolute -bottom-20 right-0 size-72 -rotate-12 rounded-full border-4 border-black bg-[#77f2d0]" />
        <div className="pointer-events-none absolute right-[12%] top-[10%] hidden rotate-12 border-4 border-black bg-[#c8ff33] px-5 py-2 text-xl font-black shadow-[5px_5px_0_#000] lg:block">GET IT DONE! ✦</div>
        <section className="relative w-full max-w-md rotate-[-1deg] rounded-[2rem] border-4 border-black bg-[#fffdf7] p-7 shadow-[10px_10px_0_#000] sm:p-9">
          <div className="mb-8">
            <div className="mb-6 flex size-14 -rotate-6 items-center justify-center rounded-2xl border-4 border-black bg-[#c8ff33] text-black shadow-[4px_4px_0_#000]"><Icon name="check" className="size-7" /></div>
            <p className="mb-3 inline-block -rotate-2 bg-[#ffd84d] px-2 py-1 text-sm font-black tracking-wide">FOCUS, BUT MAKE IT FUN</p>
            <h1 className="text-4xl font-black leading-[.95] tracking-[-.05em] text-black sm:text-5xl">MAKE ROOM FOR WHAT MATTERS.</h1>
            <p className="mt-4 font-medium leading-7 text-slate-700">A loud little home for your daily tasks. Sign in and make some moves.</p>
          </div>
          <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); handleAuth(authMode); }}>
            {authMode === "register" && <label className="block text-sm font-black text-black">USERNAME
              <input className="funky-input" type="text" minLength={2} maxLength={40} autoComplete="username" placeholder="What should we call you?" value={username} onChange={(event) => setUsername(event.target.value)} />
            </label>}
            <label className="block text-sm font-black text-black">EMAIL ADDRESS
              <input className="funky-input" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label className="block text-sm font-black text-black">PASSWORD
              <input className="funky-input" type="password" autoComplete="current-password" placeholder="At least 6 characters" value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            {message && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{message}</p>}
            <button disabled={loading} className="funky-button group flex w-full items-center justify-center gap-2 bg-[#ff5fa2]" type="submit">{loading ? "HOLD TIGHT…" : authMode === "register" ? "CREATE MY ACCOUNT" : "LET'S GO"}{!loading && <Icon name="arrow" className="size-5 transition-transform group-hover:translate-x-1" />}</button>
            <button disabled={loading} className="funky-button w-full bg-[#77f2d0]" type="button" onClick={() => { setAuthMode((current) => current === "login" ? "register" : "login"); setMessage(""); }}>{authMode === "login" ? "I'M NEW HERE" : "BACK TO SIGN IN"}</button>
          </form>
        </section>
      </main>
    );
  }

  const displayName = profile?.username?.trim() || "there";
  return (
    <main className="funky-grid min-h-screen bg-[#fff7e7] text-black">
      <header className="border-b-4 border-black bg-[#ffd84d]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3"><div className="flex size-11 -rotate-6 items-center justify-center rounded-xl border-3 border-black bg-[#ff5fa2] shadow-[3px_3px_0_#000]"><Icon name="check" /></div><span className="text-xl font-black tracking-[-.04em]">DAYMARK!</span></div>
          <div className="flex items-center gap-3"><div className="hidden text-right sm:block"><p className="text-sm font-semibold">{user.email}</p><p className="text-xs text-slate-500">Signed in</p></div><button aria-label="Log out" title="Log out" onClick={handleLogout} className="grid size-10 place-items-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"><Icon name="logout" className="size-4" /></button></div>
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:py-14">
        <section>
          <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div><p className="mb-3 inline-flex -rotate-2 items-center gap-2 border-2 border-black bg-[#77f2d0] px-3 py-1 text-sm font-black shadow-[3px_3px_0_#000]"><Icon name="spark" className="size-4" /> YOUR DAY</p><h1 className="text-4xl font-black leading-none tracking-[-.05em] sm:text-6xl">HEY, <span className="text-stroke">{displayName}</span>!</h1><p className="mt-3 font-semibold text-slate-700">Small steps. Big energy. Let’s move.</p></div>
            <div className="rotate-2 rounded-2xl border-4 border-black bg-[#c8ff33] px-5 py-3 shadow-[5px_5px_0_#000]"><p className="text-xs font-black uppercase tracking-wider">PROGRESS-O-METER</p><p className="mt-1 text-2xl font-black">{completedCount}<span className="text-sm"> / {tasks.length} CRUSHED</span></p></div>
          </div>
          {message && <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{message}</p>}
          {loading && tasks.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">Loading your tasks…</div> : tasks.length === 0 ? (
            <div className="rounded-3xl border-4 border-dashed border-black bg-white px-6 py-14 text-center"><div className="mx-auto mb-4 grid size-14 -rotate-6 place-items-center rounded-2xl border-3 border-black bg-[#c8ff33] shadow-[4px_4px_0_#000]"><Icon name="check" /></div><h2 className="text-xl font-black">WOW, SUCH EMPTY!</h2><p className="mt-2 font-medium text-slate-600">Throw your first task into the mix.</p></div>
          ) : <ul className="space-y-3">{tasks.map((task) => (
            <li key={task.id} className="funky-card group flex items-start gap-4 p-4 sm:p-5">
              <button aria-label={task.completed ? `Mark ${task.title} incomplete` : `Complete ${task.title}`} onClick={() => handleToggleTask(task)} className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 transition ${task.completed ? "border-violet-500 bg-violet-500 text-white" : "border-slate-300 text-transparent hover:border-violet-400"}`}><Icon name="check" className="size-3.5" /></button>
              <div className="min-w-0 flex-1"><h2 className={`font-semibold ${task.completed ? "text-slate-400 line-through" : "text-slate-900"}`}>{task.title}</h2>{task.description && <p className={`mt-1 text-sm leading-6 ${task.completed ? "text-slate-300" : "text-slate-500"}`}>{task.description}</p>}</div>
              <button aria-label={`Delete ${task.title}`} onClick={() => handleDeleteTask(task.id)} className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-300 transition hover:bg-rose-50 hover:text-rose-500 sm:opacity-0 sm:group-hover:opacity-100"><Icon name="trash" className="size-4" /></button>
            </li>
          ))}</ul>}
        </section>
        <aside className="lg:top-56 lg:mt-40 lg:self-start">
          <form onSubmit={handleCreateTask} className="rotate-1 rounded-3xl border-4 border-black bg-[#7c5cff] p-6 text-white shadow-[8px_8px_0_#000] sm:p-7">
            <div className="mb-6 flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-white/10 text-violet-300"><Icon name="plus" /></div><div><h2 className="font-bold">Add a new task</h2><p className="text-xs text-slate-400">What needs your attention?</p></div></div>
            <label className="block text-sm font-medium text-slate-300">Task name<input required maxLength={120} className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-violet-400" placeholder="e.g. Finish project brief" value={newTask.title} onChange={(event) => setNewTask({ ...newTask, title: event.target.value })} /></label>
            <label className="mt-4 block text-sm font-medium text-slate-300">Notes <span className="font-normal text-slate-500">(optional)</span><textarea rows="4" maxLength={400} className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3 text-white outline-none placeholder:text-slate-600 focus:border-violet-400" placeholder="Add a little more detail…" value={newTask.description} onChange={(event) => setNewTask({ ...newTask, description: event.target.value })} /></label>
            <button disabled={loading || !newTask.title.trim()} className="funky-button mt-5 flex w-full items-center justify-center gap-2 bg-[#c8ff33] text-black disabled:cursor-not-allowed disabled:opacity-50" type="submit"><Icon name="plus" className="size-4" /> ADD THIS THING</button>
          </form>
        </aside>
      </div>
    </main>
  );
}

export default App;
