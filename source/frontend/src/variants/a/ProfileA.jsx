import { withProgressWrite } from "@/lib/progressLock";
import { createContext, useEffect, useRef, useState } from "react";
import { Check, Target, BookOpen, Gem, Volume2, Download, Upload } from "lucide-react";
import { useGame, useProfileGeneration, levelInfo, saveProfile, solvedTaskCount, exportProfile, importProfile } from "@/lib/game";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { useMuted, toggleMute } from "@/lib/sound";
import { AVATARS } from "@/lib/avatars";
import { afterPaint } from "@/lib/afterPaint";
import { BrandMark } from "./BrandMark";
import { MAX_PROFILE_BYTES } from "@/lib/profileTransfer";
import { plural } from "@/lib/format";

export const ProfileLauncher = createContext(null);

function PortraitImage({ avatar, className, sizes, loading }) {
  const [retries, setRetries] = useState(null);
  const src = retries ? retries[0] : avatar.src;
  if (!src) return <span className={`portrait-mark ${className}`}><BrandMark /></span>;

  const retry = ({ currentTarget: image }) => {
    let next;
    if (retries) {
      next = retries.slice(1);
    } else {
      const sources = avatar.sources ?? [avatar.src];
      const failedUrl = image.currentSrc || (!avatar.srcSet ? image.src : "");
      const index = sources.findIndex(url => new URL(url, image.baseURI).href === failedUrl);
      next = [...sources.slice(index + 1), ...sources.slice(0, Math.max(0, index)).reverse()];
    }
    setRetries(previous => previous === retries ? next : previous);
  };

  return <img key={retries ? src : "responsive"} className={className} src={src}
    srcSet={retries ? undefined : avatar.srcSet} sizes={sizes} onError={retry}
    width="96" height="96" alt="" loading={loading} decoding="async" draggable="false" />;
}

export function ProfilePortrait({ id, className = "profile-portrait", sizes = "38px", loading }) {
  const avatar = AVATARS.find(a => a.id === id) ?? AVATARS[0];
  return <PortraitImage key={avatar.id} avatar={avatar} className={className} sizes={sizes} loading={loading} />;
}

const profileName = nickname => nickname?.trim() || "Профиль без имени";

function TransferProfile({ profile, progress, children }) {
  return <div className="profile-import-identity">
    <ProfilePortrait id={profile.avatar} sizes="48px" />
    <div>
      <p><strong>{profileName(profile.nickname)}</strong></p>
      {children}
      <p>
        {progress.lessons} {plural(progress.lessons, "урок", "урока", "уроков")}
        {" · "}{progress.tasks} {plural(progress.tasks, "задача", "задачи", "задач")}
        {" · "}{progress.drafts} {plural(progress.drafts, "черновик", "черновика", "черновиков")}
      </p>
    </div>
  </div>;
}

export function ProfileA({ open, onOpenChange, onCloseAutoFocus }) {
  const titleRef = useRef(null);
  const cancelInitialFocus = useRef(null);
  const g = useGame(), L = levelInfo(g.xp);
  const generation = useProfileGeneration();
  const muted = useMuted();
  const [avatarEdit,setAvatarEdit] = useState(null), [nameEdit,setNameEdit] = useState(null);
  const [editConflict,setEditConflict] = useState(false);
  const avatar = avatarEdit?.value ?? g.avatar;
  const avatarLabel = AVATARS.find(item => item.id === avatar)?.label ?? AVATARS[0].label;
  const name = nameEdit?.value ?? g.nickname;
  const hasEdits = avatar !== g.avatar || name.trim() !== g.nickname;
  const [backup,setBackup] = useState(null), [importCode,setImportCode] = useState("");
  const [note,setNote] = useState(null), [pending,setPending] = useState(null);
  const fileRef = useRef(null);
  const chooseFileRef = useRef(null);
  const confirmTitle = useRef(null);
  const fileRead = useRef(0);
  const wasOpen = useRef(false);
  const lastGeneration = useRef(generation);
  useEffect(() => () => {
    cancelInitialFocus.current?.();
    fileRead.current++;
  }, []);
  useEffect(() => {
    if (open && (!wasOpen.current || lastGeneration.current !== generation)) {
      setAvatarEdit(null); setNameEdit(null); setEditConflict(false); setPending(null);
      if (!wasOpen.current) { setBackup(null); setImportCode(""); setNote(null); }
    }
    wasOpen.current = open;
    lastGeneration.current = generation;
  }, [open,generation]);
  useEffect(() => {
    if (pending) confirmTitle.current?.focus();
  }, [pending]);
  const saveEdits = (override = false) => withProgressWrite(() => {
    const result = saveProfile({
      avatar: avatarEdit?.value, nickname: nameEdit?.value, profileGeneration: generation,
      expected: override ? undefined : { avatar: avatarEdit?.before, nickname: nameEdit?.before },
    });
    if (result === true) close(false);
    else setEditConflict(result === "conflict");
  });
  const doExport = () => {
    const res = exportProfile();
    if (!res.ok) { setNote({ kind: "error", text: res.error }); return; }
    const url = URL.createObjectURL(new Blob([res.json], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = res.filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    setBackup({ code: res.code, fileName: res.filename, nickname: res.profile.nickname });
    setNote(res.skippedDrafts ? { kind: "warn", text: `Файл готов. Повреждённые черновики остались в этом браузере (${res.skippedDrafts}).` } : null);
  };
  const applyImport = (file, replace) => withProgressWrite(() => {
    if (file.request !== fileRead.current) return;
    const res = importProfile(file.text, { replace });
    if (res.needsConfirm) { setPending({ ...file, ...res }); setNote(null); return; }
    fileRead.current++;
    chooseFileRef.current?.focus({ preventScroll:true });
    setPending(null);
    if (!res.ok) { setNote({ kind: "error", text: res.error }); return; }
    setAvatarEdit(null);
    setNameEdit(null);
    setEditConflict(false);
    setImportCode(res.code);
    setNote({ kind: "ok", text: "Профиль и черновики перенесены." });
  });
  const cancelImport = () => {
    fileRead.current++;
    setPending(null);
    chooseFileRef.current?.focus();
  };
  const onFile = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const request = ++fileRead.current;
    setImportCode("");
    setNote(null);
    setPending(null);
    if (file.size > MAX_PROFILE_BYTES) { setNote({ kind: "error", text: "Файл профиля больше 16 МБ." }); return; }
    const reader = new FileReader();
    reader.onload = () => {
      if (request === fileRead.current) applyImport({ request, fileName: file.name, text: String(reader.result ?? "") });
    };
    reader.onerror = () => { if (request === fileRead.current) setNote({ kind: "error", text: "Не удалось прочитать файл. Попробуй ещё раз." }); };
    reader.readAsText(file);
  };
  const close = next => {
    if (!next) {
      cancelInitialFocus.current?.();
      fileRead.current++;
    }
    onOpenChange(next);
  };
  const downloadButton = <Button type="button" variant="secondary" onClick={doExport} aria-describedby={hasEdits ? "profile-export-saved-note" : undefined}>
    <Download aria-hidden="true" />{pending ? "Скачать копию" : "Скачать файл"}
  </Button>;
  const backupReceipt = backup && <div className="profile-copy-receipt" aria-live="polite">
    <p>Резервная копия · {profileName(backup.nickname)}</p>
    <p className="profile-file-name">{backup.fileName}</p>
    <p className="profile-code">Код резервной копии <strong>{backup.code}</strong></p>
  </div>;
  return <Dialog open={open} onOpenChange={close}><DialogContent className="profile-dialog" portalContainer={globalThis.document?.body}
    onOpenAutoFocus={event => {
      event.preventDefault();
      const title = titleRef.current;
      if (!title) return;
      const owner = title.ownerDocument;
      const surface = event.currentTarget;
      // Move focus off the page before Radix hides that page from assistive tech.
      if (owner.activeElement !== owner.body) owner.activeElement?.blur?.();
      cancelInitialFocus.current?.();
      cancelInitialFocus.current = afterPaint(() => {
        if (surface?.dataset.state === "open" && title.isConnected && !surface.contains(owner.activeElement)) {
          title.focus({ preventScroll: true });
        }
      });
    }}
    onCloseAutoFocus={onCloseAutoFocus}>
    <DialogHeader className="profile-dialog-heading">
      <DialogTitle ref={titleRef} tabIndex={-1}>Твоя мастерская</DialogTitle>
      <DialogDescription className="sr-only">Профиль и настройки</DialogDescription>
    </DialogHeader>
    <div className="profile-dialog-body">
      <div className="profile-preview"><ProfilePortrait id={avatar} sizes="(max-width: 480px) 64px, 95px" /><div><h2>{name.trim() || L.title}</h2><p>Уровень {L.level} · {L.cur}/{L.need} XP</p><Progress value={L.pct*100} aria-label="Опыт до следующего уровня" /></div></div>
      <div className="profile-identity">
        <fieldset className="profile-avatars">
          <legend><span className="profile-avatar-legend">
            <span>Выбери аватар</span><span className="profile-avatar-name" aria-hidden="true">{avatarLabel}</span>
          </span></legend>
          <div>{AVATARS.map(a => <Button key={a.id} type="button" variant="ghost" aria-pressed={a.id === avatar}
            aria-label={a.label} onClick={() => setAvatarEdit(edit => ({ before: edit?.before ?? g.avatar, value: a.id }))}>
            <ProfilePortrait id={a.id} sizes="70px" />{a.id === avatar && <Check aria-hidden="true" />}
          </Button>)}</div>
        </fieldset>
        <div className="profile-name"><Label htmlFor="profile-name">Как к тебе обращаться</Label><Input id="profile-name" value={name} maxLength={28} placeholder="Твоё имя" onChange={e => {
          const value = e.target.value;
          setNameEdit(edit => ({ before: edit?.before ?? g.nickname, value }));
        }} /></div>
        <Button className="study-next profile-save-identity" type="button" onClick={() => saveEdits()}>
          Сохранить имя и аватар
        </Button>
        {editConflict && <div className="profile-transfer-confirm" role="status">
          <p>Имя или аватар изменились в другой вкладке. Какой вариант оставить?</p>
          <div><Button type="button" variant="secondary" onClick={() => saveEdits(true)}>Мой вариант</Button>
            <Button type="button" variant="ghost" onClick={() => {
              setAvatarEdit(null); setNameEdit(null); setEditConflict(false);
            }}>Из другой вкладки</Button></div>
        </div>}
      </div>
      <dl className="profile-numbers"><div><BookOpen aria-hidden="true" /><dt>Уроков</dt><dd>{g.completedLessons.length}</dd></div><div><Target aria-hidden="true" /><dt>Задач</dt><dd>{solvedTaskCount(g)}</dd></div><div><Gem aria-hidden="true" /><dt>Предметов</dt><dd>{g.owned.length}</dd></div></dl>
      <div className="profile-sound">
        <div>
          <Label htmlFor="profile-sound"><Volume2 aria-hidden="true" />Звуки действий</Label>
          <p id="profile-sound-save-note">Настройка сохраняется сразу</p>
        </div>
        <Switch id="profile-sound" aria-label="Звуки действий" aria-describedby="profile-sound-save-note" checked={!muted} onCheckedChange={toggleMute} />
      </div>
      <section className="profile-transfer" aria-label="Перенос профиля">
        <h3>Перенос на другое устройство</h3>
        <p>Скачай файл и выбери его в профиле на другом устройстве. Сверь код на обоих экранах.</p>
        {hasEdits && <p id="profile-export-saved-note" className="profile-export-note">В файл войдут сохранённые имя и аватар. Чтобы скачать новый вариант, сначала сохрани изменения.</p>}
        <div className="profile-transfer-actions">
          {!pending && downloadButton}
          <Button ref={chooseFileRef} type="button" variant="secondary" onClick={() => fileRef.current?.click()}><Upload aria-hidden="true" />Выбрать файл</Button>
          <Input ref={fileRef} type="file" accept=".json,application/json" hidden className="hidden" onChange={onFile} aria-label="Выбрать файл профиля" />
        </div>
        {!pending && backupReceipt}
        {importCode && <p className="profile-code" aria-live="polite">Код перенесённого файла <strong>{importCode}</strong></p>}
        {note && <p role={note.kind === "error" ? "alert" : "status"} className={"profile-transfer-" + note.kind}>{note.text}</p>}
        {pending && <section className="profile-transfer-confirm" aria-labelledby="profile-import-title">
          <h4 id="profile-import-title" ref={confirmTitle} tabIndex={-1}>Заменить профиль в этом браузере?</h4>
          <section className="profile-import-source" aria-label="Сейчас в этом браузере">
            <h5>Сейчас в этом браузере</h5>
            {pending.currentProfile && <TransferProfile profile={pending.currentProfile} progress={pending.current} />}
            {pending.damaged && <p>Текущий профиль повреждён. Его исходная запись останется в браузере.</p>}
            {downloadButton}
            {backupReceipt}
          </section>
          <section className="profile-import-source" aria-label="Выбранный файл">
            <h5>Будет загружено из файла</h5>
            <TransferProfile profile={pending.profile} progress={pending.summary}>
              <p className="profile-file-name">{pending.fileName}</p>
              <p className="profile-code">Код выбранного файла <strong>{pending.code}</strong></p>
            </TransferProfile>
          </section>
          <p className="profile-import-warning">Файл <strong>{pending.code}</strong> с профилем «{profileName(pending.profile.nickname)}» заменит прогресс и черновики
            {pending.currentProfile ? ` профиля «${profileName(pending.currentProfile.nickname)}».` : " в этом браузере."}
          </p>
          <div className="profile-import-actions"><Button type="button" variant="secondary" onClick={() => applyImport(pending, pending.confirmation)}>Заменить</Button>
            <Button type="button" variant="ghost" onClick={cancelImport}>Оставить текущий</Button></div>
        </section>}
      </section>
      {!pending && <p className="profile-local-note">Прогресс хранится в этом браузере. Перед очисткой данных скачай файл профиля.</p>}
    </div>
  </DialogContent></Dialog>;
}
