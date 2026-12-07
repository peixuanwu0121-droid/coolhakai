"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownLeft, ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, CheckCheck, ChevronDown, CircleHelp, Clock3, Coffee, Headphones, House, Languages, Mic, MicOff, Music2, Pause, Play, Plus, Settings2, Sparkles, Volume2, VolumeX, X, Zap } from "lucide-react";
import { lessons as seedLessons, media as seedMedia, type Lesson } from "@/lib/data";

type Lyrics = { time: number; hakka: string; pinyin: string; mandarin: string; words: { word: string; meaning: string }[] };
type Media = { title: string; artist: string; youtubeId: string; lyricsJson: Lyrics[] };
type View = "today" | "library" | "music" | "progress";

const navItems: { id: View; label: string; icon: typeof House }[] = [
  { id: "today", label: "今日", icon: House }, { id: "library", label: "課程", icon: BookOpen }, { id: "music", label: "音樂", icon: Music2 }, { id: "progress", label: "我的", icon: AudioLines },
];
const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export default function Home() {
  const [view, setView] = useState<View>("today");
  const [lessonList, setLessonList] = useState<Lesson[]>(seedLessons);
  const [mediaItem, setMediaItem] = useState<Media>(seedMedia as Media);
  const [selected, setSelected] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [quiet, setQuiet] = useState(false);
  const [onboarding, setOnboarding] = useState(false);
  const [dialect, setDialect] = useState("四縣腔");
  const [reminder, setReminder] = useState("08:30");
  const [toast, setToast] = useState("");
  const [playing, setPlaying] = useState(false);
  const [activeLyric, setActiveLyric] = useState(0);
  const [quizOpen, setQuizOpen] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [recording, setRecording] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const [supportRec, setSupportRec] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [wordReveal, setWordReveal] = useState(false);
  const [todayLabel, setTodayLabel] = useState("");
  const [pickedChunks, setPickedChunks] = useState<number[]>([]);

  useEffect(() => {
    setTodayLabel(new Intl.DateTimeFormat("zh-TW", { weekday: "long", month: "long", day: "numeric" }).format(new Date()));
    try {
      const saved = JSON.parse(localStorage.getItem("hp-state") || "{}");
      if (saved.doneDate === dateKey(new Date()) && saved.done) setDone(saved.done); if (saved.xp) setXp(saved.xp); if (saved.streak) setStreak(saved.streak);
      if (saved.dialect) setDialect(saved.dialect); if (saved.reminder) setReminder(saved.reminder);
      if (!saved.setup) setOnboarding(true);
    } catch { setOnboarding(true); }
    fetch("/api/lessons").then(r => r.ok ? r.json() : null).then(data => { if (Array.isArray(data) && data.length) setLessonList(data); }).catch(() => {});
    fetch("/api/media").then(r => r.ok ? r.json() : null).then(data => { if (data?.youtubeId) setMediaItem(data); }).catch(() => {});
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  useEffect(() => { if (playing) { const timer = window.setInterval(() => setElapsed(v => v + 1), 1000); return () => clearInterval(timer); } }, [playing]);
  useEffect(() => { const lines = mediaItem.lyricsJson || []; const index = [...lines].reverse().findIndex(line => line.time <= elapsed); if (index >= 0) setActiveLyric(lines.length - 1 - index); }, [elapsed, mediaItem]);

  const lesson = lessonList[selected] ?? seedLessons[0];
  const doneToday = done.length > 0;
  function persist(patch: Record<string, unknown>) {
    const saved = JSON.parse(localStorage.getItem("hp-state") || "{}");
    localStorage.setItem("hp-state", JSON.stringify({ ...saved, ...patch }));
  }
  function notify(message: string) { setToast(message); window.setTimeout(() => setToast(""), 2600); }
  function completeLesson(score = 100) {
    if (done.includes(lesson.id)) { setQuizOpen(false); return; }
    const saved = JSON.parse(localStorage.getItem("hp-state") || "{}");
    const today = dateKey(new Date()); const yesterdayDate = new Date(); yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const nextDone = [...(saved.doneDate === today ? done : []), lesson.id]; const nextXp = xp + 20;
    const nextStreak = saved.lastPracticeDate === today ? streak : saved.lastPracticeDate === dateKey(yesterdayDate) ? streak + 1 : 1;
    setDone(nextDone); setXp(nextXp); setStreak(nextStreak); persist({ done: nextDone, doneDate: today, xp: nextXp, streak: nextStreak, lastPracticeDate: today });
    fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cardId: lesson.id, score, dialect: dialect === "四縣腔" ? "sixian" : "hailu" }) }).catch(() => {});
    setQuizOpen(false); setAnswer(null); notify("完成今日練習！獲得 20 XP");
  }
  function speak(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) { notify("此瀏覽器尚未支援語音播放"); return; }
    window.speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = "zh-TW"; utterance.rate = 0.82; window.speechSynthesis.speak(utterance);
  }
  async function toggleRecording() {
    if (!recording) {
      if (!navigator.mediaDevices?.getUserMedia) { setSupportRec(false); setRecording(true); window.setTimeout(() => { setRecording(false); notify("很棒的練習！模擬分數 88 分"); }, 2400); return; }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!("MediaRecorder" in window)) { stream.getTracks().forEach(track => track.stop()); setSupportRec(false); setRecording(true); window.setTimeout(() => { setRecording(false); notify("很棒的練習！模擬分數 88 分"); }, 2400); return; }
        const recorder = new MediaRecorder(stream); recorderRef.current = recorder;
        recorder.onstop = () => { stream.getTracks().forEach(track => track.stop()); setRecording(false); notify("很棒的練習！模擬分數 88 分"); };
        recorder.start(); setRecording(true); window.setTimeout(() => { if (recorder.state === "recording") recorder.stop(); }, 2400);
      }
      catch { setSupportRec(false); notify("麥克風未開啟，改用文字跟讀也很棒"); }
    } else if (recorderRef.current?.state === "recording") recorderRef.current.stop(); else setRecording(false);
  }
  function savePrefs() { persist({ setup: true, dialect, reminder }); setOnboarding(false); notify("設定完成，來開始今天的 3 分鐘吧"); }

  return <main className="app-shell">
    <aside className="side-rail">
      <button className="brand-lockup" onClick={() => setView("today")}><span className="brand-icon">H<span>·</span></span><span className="brand-name">hakka<span>pulse</span></span></button>
      <div className="rail-caption">你的每日練習</div>
      <nav className="rail-nav">{navItems.map(({ id, label, icon: Icon }) => <button key={id} className={`rail-link ${view === id ? "active" : ""}`} onClick={() => setView(id)}><Icon size={18} strokeWidth={1.8} />{label}{id === "today" && !doneToday && <span className="nav-dot" />}</button>)}</nav>
      <button className={`quiet-card ${quiet ? "quiet-on" : ""}`} onClick={() => setQuiet(!quiet)}><span className="quiet-icon">{quiet ? <VolumeX size={17} /> : <Headphones size={17} />}</span><span><b>安靜通勤模式</b><small>{quiet ? "已開啟 · 無聲練習" : "捷運上也能練"}</small></span><span className={`switch ${quiet ? "switch-on" : ""}`} /></button>
      <div className="rail-foot"><span className="avatar">林</span><span className="profile-text"><b>台北通勤者</b><small>{dialect} · 初級</small></span><button className="icon-button subtle" onClick={() => setOnboarding(true)} aria-label="偏好設定"><Settings2 size={18} /></button></div>
    </aside>

    <header className="mobile-top"><button className="brand-lockup" onClick={() => setView("today")}><span className="brand-icon">H<span>·</span></span><span className="brand-name">hakka<span>pulse</span></span></button><button className={`mobile-quiet ${quiet ? "is-on" : ""}`} onClick={() => setQuiet(!quiet)}>{quiet ? <VolumeX size={16} /> : <Headphones size={16} />}<span>安靜模式</span><span className={`switch ${quiet ? "switch-on" : ""}`} /></button></header>

    <section className="main-column">
      <header className="topbar"><div className="crumb"><span>{todayLabel}</span><span className="crumb-sep">/</span><b>{view === "today" ? "每日練習" : navItems.find(i => i.id === view)?.label}</b></div><div className="top-actions"><span className="streak-pill"><span className="flame">✳</span> {streak} 天連續</span><span className="xp-pill"><Zap size={14} fill="currentColor" /> {xp} XP</span><button className="avatar top-avatar" onClick={() => setOnboarding(true)}>林</button></div></header>
      {view === "today" && <div className="page-content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line" />MONDAY, DECEMBER 07</div><h1>早安，<em>宜庭。</em></h1><p className="welcome-sub">給自己三分鐘，讓客語離生活近一點。</p></div><div className="daily-progress"><span className="progress-orbit"><span>{doneToday ? "✓" : "03"}</span><small>MIN</small></span><span className="progress-copy"><b>{doneToday ? "今日完成" : "今日目標"}</b><small>{doneToday ? "你今天做得很好" : "3 分鐘，剛剛好"}</small></span></div></section>
        <div className="content-grid"><section className="lesson-column">
          <div className="section-heading"><div><span className="section-kicker">TODAY’S LITTLE LESSON</span><h2>今天學一句 <span className="asterisk">✳</span></h2></div><button className="text-link" onClick={() => setView("library")}>全部課程 <ArrowRight size={15} /></button></div>
          <article className={`lesson-card palette-${lesson.color || "peach"}`}>
            <div className="lesson-topline"><span className="category-chip"><span className="category-dot" />{lesson.category} · 情境會話</span><span className="duration"><Clock3 size={13} />{lesson.duration || "3 分鐘"}</span></div>
            <div className="lesson-title-line"><div><h3>{lesson.title}</h3><p className="lesson-context">把日常一小句，說得自然一點。</p></div><div className="lesson-index">{String(selected + 1).padStart(2, "0")}<span> / 05</span></div></div>
            <div className="phrase-box"><div className="phrase-label">今日一句 <span>客語 · {dialect}</span></div><p className="hakka-text">{lesson.hakkaText}</p><p className="pinyin-text">{lesson.pinyin}</p><div className="translation-row"><span className="translation-rule" />{lesson.mandarinText}<button className="listen-button" onClick={() => speak(lesson.hakkaText)} aria-label="播放客語句子"><Volume2 size={16} /><span>聽一句</span></button></div></div>
            {!quiet && <div className="vocabulary"><div className="vocabulary-heading"><span><Sparkles size={14} /> 城市詞彙小百科</span><span className="mini-label">WORD NOTES</span></div><div className="vocab-list">{(lesson.vocabularyJson || []).slice(0, 3).map((item, index) => <div className="vocab-item" key={item.word}><span className="vocab-number">0{index + 1}</span><div><b>{item.word}</b><small>{item.pinyin}</small></div><span className="vocab-meaning">{item.meaning}</span></div>)}</div></div>}
            <div className="lesson-actions"><button className="secondary-button" onClick={() => setWordReveal(!wordReveal)}><Languages size={16} />{wordReveal ? "收起單字" : "單字小卡"}</button><button className={`primary-button ${done.includes(lesson.id) ? "completed-button" : ""}`} onClick={() => { setPickedChunks([]); setAnswer(null); setQuizOpen(true); }}>{done.includes(lesson.id) ? <><Check size={16} />今天已完成</> : <>開始練習<ArrowRight size={16} /></>}</button></div>
            {wordReveal && <div className="revealed-words">{lesson.vocabularyJson?.map(v => <span key={v.word}><b>{v.word}</b> {v.meaning}</span>)}</div>}
          </article>
          <div className="lesson-switcher"><button onClick={() => setSelected((selected + lessonList.length - 1) % lessonList.length)}><ArrowLeft size={14} />上一句</button><div className="lesson-dots">{lessonList.map((l, i) => <button key={l.id} className={selected === i ? "current" : done.includes(l.id) ? "finished" : ""} onClick={() => setSelected(i)} aria-label={`第 ${i + 1} 課`} />)}</div><button onClick={() => setSelected((selected + 1) % lessonList.length)}>下一句<ArrowRight size={14} /></button></div>
          <section className="micro-quote"><span className="quote-mark">“</span><div><p>聽得懂已經很好了，開口只要多一點點勇氣。</p><small>今天的微小提醒</small></div><span className="quote-leaf">✳</span></section>
        </section>
        <aside className="right-column"><section className="streak-card"><div className="side-card-head"><div><span className="section-kicker">YOUR RHYTHM</span><h3>慢慢來，也很好。</h3></div><span className="streak-symbol">✳</span></div><div className="week-row">{["一", "二", "三", "四", "五", "六", "日"].map((d, i) => <div className="week-day" key={d}><span className={`week-check ${doneToday && i === 0 ? "checked" : i < Math.min(streak, 4) ? "past" : ""}`}>{doneToday && i === 0 ? <Check size={12} /> : i < Math.min(streak, 4) ? "·" : ""}</span><small>{d}</small></div>)}</div><div className="streak-footer"><span>本週已練習</span><b>{Math.min(streak, 7)} <small>/ 7 天</small></b></div></section>
          <section className="up-next-card"><div className="up-next-top"><span className="section-kicker">UP NEXT</span><span className="tiny-duration">03 MIN</span></div><div className="up-next-body"><span className="up-next-icon"><Coffee size={19} /></span><div><h4>{lessonList[(selected + 1) % lessonList.length]?.title || "下一句練習"}</h4><span>一點點日常，一點點客語</span></div></div><button className="up-next-action" onClick={() => { setSelected((selected + 1) % lessonList.length); window.scrollTo({ top: 0, behavior: "smooth" }); }}>先看看 <ArrowDownLeft size={14} /></button></section>
          <section className="breath-card"><span className="breath-star">✳</span><p>不需要很厲害，<br />只要每天多一句。</p><small>HAKKA, AT YOUR OWN PACE.</small></section>
          <button className="edit-preferences" onClick={() => setOnboarding(true)}><Settings2 size={14} />調整學習偏好</button>
        </aside></div>
      </div>}
      {view === "library" && <section className="page-content alt-page"><div className="eyebrow"><span className="eyebrow-line" />A LITTLE, EVERY DAY</div><h1>日常，<em>都能練。</em></h1><p className="welcome-sub">為通勤途中、午休空檔，準備的生活客語。</p><div className="library-grid">{lessonList.map((item, i) => <button key={item.id} className={`library-card palette-${item.color || "peach"}`} onClick={() => { setSelected(i); setView("today"); window.scrollTo({ top: 0 }); }}><div className="library-card-top"><span className="category-chip"><span className="category-dot" />{item.category}</span><span className="library-num">0{i + 1}</span></div><div className="library-card-body"><span className="library-glyph">{["茶", "飲", "家", "話", "飯"][i % 5]}</span><div><h3>{item.title}</h3><p>{item.mandarinText}</p></div></div><div className="library-card-foot"><span><Clock3 size={13} />{item.duration || "3 分鐘"}</span><span>{done.includes(item.id) ? "已完成" : "開始練習"}<ArrowRight size={14} /></span></div></button>)}</div></section>}
      {view === "music" && <section className="page-content alt-page music-page"><div className="eyebrow"><span className="eyebrow-line" />LISTEN A LITTLE CLOSER</div><h1>聽見，<em>客家新聲。</em></h1><p className="welcome-sub">讓歌陪你通勤，點一句歌詞，認識它的意思。</p><div className="music-layout"><div className="music-main"><div className="video-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${mediaItem.youtubeId}?rel=0&modestbranding=1`} title={`${mediaItem.title} — ${mediaItem.artist}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div><div className="track-meta"><div><span className="section-kicker">HAKKA INDIE · FEATURED</span><h2>{mediaItem.title}</h2><p>{mediaItem.artist} <span>·</span> 客家流行音樂</p></div><button className={`play-round ${playing ? "is-playing" : ""}`} onClick={() => { setPlaying(!playing); if (!playing) setElapsed(0); }} aria-label={playing ? "暫停歌詞導讀" : "播放歌詞導讀"}>{playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button></div><div className="lyrics-panel"><div className="lyrics-head"><div><span className="section-kicker">LYRIC NOTES · DEMO</span><h3>一句一句，聽懂。</h3></div><span className="sync-badge"><span className={playing ? "sync-pulse" : ""} />{playing ? "逐句導讀中" : "點擊任一句"}</span></div><div className="lyrics-list">{(mediaItem.lyricsJson || []).map((line, i) => <button key={`${line.time}-${i}`} className={`lyric-line ${activeLyric === i ? "lyric-active" : ""}`} onClick={() => { setActiveLyric(i); setPlaying(true); setElapsed(line.time); }}><span className="lyric-time">{String(Math.floor(line.time / 60)).padStart(2, "0")}:{String(line.time % 60).padStart(2, "0")}</span><span className="lyric-content"><b>{line.hakka}</b>{activeLyric === i && <><small>{line.pinyin}</small><span className="lyric-mandarin">{line.mandarin}</span><span className="lyric-words">{line.words.map(w => <span key={w.word}><b>{w.word}</b><i>{w.meaning}</i></span>)}</span></>}</span><span className="lyric-play"><Play size={13} fill="currentColor" /></span></button>)}</div></div></div><aside className="music-aside"><div className="now-listening"><span className="section-kicker">SOUNDTRACK FOR TODAY</span><span className="record-art"><span className="record-ring">✳</span><span className="record-hole" /></span><h3>把客語，放進耳機裡。</h3><p>聽不懂也沒關係，先讓聲音陪你走一段路。</p><span className="listening-duration"><Headphones size={14} /> 通勤推薦 · 3 分鐘</span></div><div className="quiet-tip"><Headphones size={16} /><div><b>捷運上不方便開聲音？</b><p>開啟安靜模式，改用歌詞閱讀與點選解析。</p></div></div></aside></div></section>}
      {view === "progress" && <section className="page-content alt-page progress-page"><div className="eyebrow"><span className="eyebrow-line" />YOUR LITTLE WINS</div><h1>每一句，<em>都算數。</em></h1><p className="welcome-sub">學語言沒有快慢，願意回來就是進步。</p><div className="stats-grid"><div className="stat-card"><span className="stat-icon sage"><Zap size={19} /></span><span className="section-kicker">TOTAL EXPERIENCE</span><b>{xp} <small>XP</small></b><p>再練習一句，點亮下一格。</p></div><div className="stat-card"><span className="stat-icon apricot">✳</span><span className="section-kicker">CURRENT STREAK</span><b>{streak} <small>天</small></b><p>每天一點點，就是好習慣。</p></div><div className="stat-card"><span className="stat-icon blue"><BookOpen size={19} /></span><span className="section-kicker">LESSONS FINISHED</span><b>{done.length} <small>句</small></b><p>把聽過的句子，慢慢變成自己的。</p></div></div><div className="progress-bottom"><section className="history-card"><span className="section-kicker">YOUR PRACTICE LOG</span><h3>最近練習</h3>{done.length ? done.slice().reverse().map(id => { const l = lessonList.find(x => x.id === id); return <div className="history-row" key={id}><span className="history-check"><Check size={14} /></span><div><b>{l?.title || id}</b><small>今日完成 · {l?.category || "日常"}</small></div><span className="history-xp">+20 XP</span></div>; }) : <div className="empty-history"><span>✳</span><p>今天的第一句，等你來點亮。</p><button onClick={() => setView("today")}>開始今天的練習 <ArrowRight size={14} /></button></div>}</section><section className="goal-card"><span className="goal-illustration">日</span><span className="section-kicker">A GENTLE REMINDER</span><h3>不必一次記很多。</h3><p>今天多會的一句，<br />就是送給自己的禮物。</p><button onClick={() => setOnboarding(true)}>調整偏好設定 <ArrowRight size={14} /></button></section></div></section>}
      <footer className="footer"><span>© 2026 HakkaPulse</span><span>用一點點時間，留住一點點語言。</span><span>MADE FOR YOUR EVERYDAY</span></footer>
    </section>
    <nav className="bottom-nav">{navItems.map(({ id, label, icon: Icon }) => <button key={id} className={view === id ? "active" : ""} onClick={() => setView(id)}><Icon size={20} strokeWidth={1.8} /><span>{label}</span></button>)}</nav>

    {quizOpen && <div className="modal-backdrop" onClick={() => { setQuizOpen(false); setAnswer(null); setPickedChunks([]); }}><section className="practice-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => { setQuizOpen(false); setAnswer(null); setPickedChunks([]); }}><X size={18} /></button><div className="modal-topline"><span className="section-kicker">A TINY PRACTICE</span><span className={`quiet-toggle ${quiet ? "toggle-active" : ""}`} onClick={() => { setQuiet(!quiet); setAnswer(null); setPickedChunks([]); }}>{quiet ? <VolumeX size={14} /> : <Headphones size={14} />}{quiet ? "安靜模式" : "通勤安靜模式"}</span></div><h2>{quiet ? "聽一聽，選一句。" : "跟著說，不用怕錯。"}</h2><p className="modal-prompt">{quiet ? `「${lesson.mandarinText}」的客語怎麼說？` : "先聽一次，再試著跟讀這句客語。"}</p>{quiet && <button className="listen-prompt" onClick={() => speak(lesson.hakkaText)}><Volume2 size={15} />播放客語題目</button>}{quiet ? <><div className="quiz-options">{[lesson.hakkaText, seedLessons[(selected + 1) % seedLessons.length].hakkaText, seedLessons[(selected + 2) % seedLessons.length].hakkaText].map((choice, i) => <button key={i} className={`quiz-option ${answer === i ? (i === 0 ? "correct" : "incorrect") : ""}`} onClick={() => setAnswer(i)}><span>{String.fromCharCode(65 + i)}</span>{choice}{answer === i && (i === 0 ? <Check size={16} /> : <X size={16} />)}</button>)}</div><div className="chunk-box"><div className="chunk-head"><b>語塊重組</b><span>依序點選，排出客語句子</span></div><div className="chunk-answer">{pickedChunks.length ? pickedChunks.map(i => lesson.hakkaText.split(/\s+/)[i]).join(" ") : <span>點選下方語塊開始</span>}</div><div className="chunk-options">{lesson.hakkaText.split(/\s+/).map((chunk, i) => ({ chunk, i })).reverse().map(({ chunk, i }) => <button key={`${chunk}-${i}`} disabled={pickedChunks.includes(i)} onClick={() => { const next = [...pickedChunks, i]; setPickedChunks(next); if (next.length === lesson.hakkaText.split(/\s+/).length) { if (next.every((value, position) => value === position)) window.setTimeout(() => completeLesson(100), 500); else window.setTimeout(() => { setPickedChunks([]); notify("再試一次，慢慢排就好"); }, 600); } }}>{chunk}</button>)}</div></div></> : <><div className="practice-phrase"><button className="phrase-speaker" onClick={() => speak(lesson.hakkaText)}><Volume2 size={18} /></button><div><b>{lesson.hakkaText}</b><small>{lesson.pinyin}</small></div></div><button className={`record-button ${recording ? "recording" : ""}`} onClick={toggleRecording}>{recording ? <><span className="recording-dot" />正在聆聽…</> : <><Mic size={17} />按住或點擊跟讀</>}</button><p className="record-note">{supportRec ? "放心跟讀，模擬回饋只在你的裝置上。" : "不方便說話？你可以先聽、在心裡跟讀。"}</p></>}<div className="modal-foot"><span><Clock3 size={13} /> 約 1 分鐘</span>{!quiet && <button onClick={() => completeLesson(90)}>我練習好了 <ArrowRight size={14} /></button>}{quiet && answer === 0 && <button onClick={() => completeLesson(100)} className="success-note"><CheckCheck size={14} />完成測驗</button>}</div></section></div>}

    {onboarding && <div className="modal-backdrop" onClick={() => setOnboarding(false)}><section className="preferences-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setOnboarding(false)}><X size={18} /></button><span className="onboard-mark">H<span>·</span></span><div className="eyebrow"><span className="eyebrow-line" />MAKE IT YOURS</div><h2>用你喜歡的步調，<br /><em>學一點客語。</em></h2><p>先選擇你的學習偏好，之後隨時都能調整。</p><label className="field-label">想學哪一種腔調？</label><div className="dialect-options"><button className={dialect === "四縣腔" ? "selected" : ""} onClick={() => setDialect("四縣腔")}><span>四</span><b>四縣腔</b><small>主流常見 · 桃竹苗</small>{dialect === "四縣腔" && <Check size={15} />}</button><button className={dialect === "海陸腔" ? "selected" : ""} onClick={() => setDialect("海陸腔")}><span>海</span><b>海陸腔</b><small>沿海特色 · 新竹、花東</small>{dialect === "海陸腔" && <Check size={15} />}</button></div><label className="field-label" htmlFor="reminder-time">每日提醒時間</label><div className="time-field"><Clock3 size={16} /><span>想練習的時段</span><input id="reminder-time" type="time" value={reminder} onChange={e => setReminder(e.target.value)} /></div><p className="privacy-note"><CircleHelp size={14} />時段會保存在這台裝置；MVP 尚未啟用通知。</p><button className="primary-button onboarding-submit" onClick={savePrefs}>開始我的客語日常 <ArrowRight size={16} /></button><button className="skip-onboarding" onClick={() => { persist({ setup: true }); setOnboarding(false); }}>先逛逛再說</button></section></div>}
    {toast && <div className="toast"><span><Check size={15} /></span>{toast}</div>}
  </main>;
}
