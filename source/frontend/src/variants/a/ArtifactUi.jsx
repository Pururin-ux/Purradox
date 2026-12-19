import { withProgressWrite } from "@/lib/progressLock";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, CheckCircle2, Crown, Diamond, Gem, ImageOff, Lock, Sparkles, X, Zap, ZoomIn, ZoomOut } from "lucide-react";
import { Link } from "react-router-dom";
import { ART_BY_ID, ARTIFACT_LESSONS, RARITY, artImg, artThumbnail, yoursWord } from "@/lib/artifacts";
import artifactBounds from "@/lib/artifactBounds";
import { SHELF_MAX, buy, replaceShelfItem, toggleShelf, useGame, useProfileGeneration, useSaveError } from "@/lib/game";
import { collectionItem, LINKS } from "@/lib/nav";
import { formatJoules } from "@/lib/format";
import { celebrate } from "@/lib/celebrate";
import { haptic, useSfx } from "@/lib/sound";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { DialogPortal, DialogOverlay, DialogSurface, DialogClose, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PrismExperiment } from "./PrismExperiment";
import { LavaLampGift } from "./LavaLampGift";
import { TuningForkGift } from "./TuningForkGift";
import { RadiometerInspection } from "./RadiometerInspection";
import { CradleInspection } from "./CradleInspection";

const rarityIcons = { common: Diamond, rare: Gem, epic: Sparkles, legendary: Crown };
const purchaseGifts = {
  lava: { Picture: LavaLampGift, name: "Лампа" },
  tuning: { Picture: TuningForkGift, name: "Камертон" },
};
const ownedTitle = (art, gift) => `${gift?.name ?? art.name} теперь ${yoursWord(art)}`;

export function RarityBadge({ rarity, className = "" }) {
  const Icon = rarityIcons[rarity];
  return <Badge variant="secondary" className={"shop-rarity " + className} data-rarity={rarity}><Icon aria-hidden="true" /><span>{RARITY[rarity].name}</span></Badge>;
}

export function ArtifactArt({ id, image = id, alt = "", className = "", eager = false, trim = false, sizes, width = 512, height = 512 }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [image]);
  const thumbnailWidths = id === "capsule" ? [72, 144] : [180, 360];
  const srcSet = sizes ? thumbnailWidths.map(width => `${artThumbnail(image, width)} ${width}w`).join(", ") : undefined;
  const src = artImg(image);
  const bounds = trim ? artifactBounds[id] : undefined;
  return <span className={"shop-art " + className}>
    {failed ? <span className="shop-art-error" role="img" aria-label="Рисунок не загрузился"><ImageOff aria-hidden="true" /><span>Нет рисунка</span></span>
      : bounds ? <svg className="shop-art-viewport" viewBox={bounds} preserveAspectRatio="xMidYMax meet"
        aria-hidden={alt ? undefined : true} role={alt ? "img" : undefined} aria-label={alt || undefined}>
        <image href={src} x="0" y="0" width="512" height="512" onError={() => setFailed(true)} />
      </svg>
      : <img
          sizes={sizes}
          srcSet={srcSet}
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? "eager" : "lazy"}
          decoding={sizes ? "async" : undefined}
          draggable="false"
          onError={() => setFailed(true)}
        />}
  </span>;
}

export function ArtifactCard({ art, mode, onOpen, arrival }) {
  const g = useGame(), owned = g.owned.includes(art.id), onShelf = g.shelf.includes(art.id);
  const reveal = owned || Boolean(art.price), name = reveal ? art.name : "Неизвестная находка";
  const meta = owned ? (onShelf ? "На полке" : "В коллекции") : art.price ? art.price + " Дж" : art.how;
  const tid = mode === "store" ? "shop-item-card-" + art.id : "collection-artifact-slot-" + art.id;
  return <Button id={tid} type="button" variant="ghost" className="shop-object" data-rarity={art.rarity} data-owned={owned || undefined} data-hidden={!reveal || undefined} data-arrival={arrival || undefined}
    aria-label={name + ". Редкость: " + RARITY[art.rarity].name + ". " + meta + ". Осмотреть"} aria-haspopup="dialog" onClick={event => onOpen(art, event.currentTarget)} data-testid={tid}>
    <span className="shop-object-meta"><RarityBadge rarity={art.rarity} />{owned && <Check className="shop-owned-mark" aria-hidden="true" />}</span>
    <ArtifactArt id={art.id} sizes="(max-width: 520px) min(138px, calc(50vw - 51px)), 178px" />
    <span className="shop-object-name">{name}</span>
    <span className="shop-object-caption">{!owned && art.price && <Zap aria-hidden="true" />}{meta}</span>
  </Button>;
}

const shelfRows = ["Верхний ярус", "Нижний ярус"];
const shelfColumns = ["слева", "по центру", "справа"];
const shelfPosition = slot => `${shelfRows[Math.floor(slot / shelfColumns.length)]}, ${shelfColumns[slot % shelfColumns.length]}`;

function ShelfReplacement({ art, shelf, onReplace, onCancel, children }) {
  const heading = useRef(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll:true });
    heading.current?.scrollIntoView?.({ block:"nearest" });
  }, []);
  return <div className="shop-shelf-replacement" data-testid="artifact-shelf-choices">
    <DialogTitle ref={heading} tabIndex={-1} className="shop-dialog-title">Что убрать с полки?</DialogTitle>
    <DialogDescription className="shop-object-fact">«{art.name}» займёт выбранное место. Прежний предмет останется в коллекции.</DialogDescription>
    {children}
    {shelfRows.map((label, row) => {
      const firstSlot = row * shelfColumns.length;
      return <div key={label} className="shop-shelf-replacement-row">
        <h3>{label}</h3>
        <ul>
          {shelf.slice(firstSlot, firstSlot + shelfColumns.length).map((id, column) => {
            const item = ART_BY_ID[id], slot = firstSlot + column;
            return <li key={id}><Button type="button" variant="ghost" className="shop-shelf-replacement-option"
              aria-label={`${item.name}. ${shelfPosition(slot)}`} onClick={event => onReplace(event, id, slot)} data-testid={`artifact-replace-${id}`}>
              <ArtifactArt id={id} image={item.mountedImage} trim /><span>{item.name}</span>
            </Button></li>;
          })}
        </ul>
      </div>;
    })}
    <Button type="button" variant="ghost" className="shop-secondary" onClick={onCancel} data-testid="artifact-replace-cancel">Отмена</Button>
  </div>;
}

function Actions({ art, gift, onPurchase, onViewItem, choosingShelf, setChoosingShelf }) {
  const g = useGame(), generation = useProfileGeneration(), saveError = useSaveError(), play = useSfx();
  const [outcome, setOutcome] = useState(null);
  const kind = outcome?.kind;
  const receipt = useRef(null);
  const placement = useRef(null);
  const restorePlacementFocus = useRef(false);
  const swapRequest = useRef(null);
  const pickerPress = useRef(null);
  const slot = g.shelf.indexOf(art.id);
  const owned = g.owned.includes(art.id), onShelf = slot >= 0;
  const buyItem = () => withProgressWrite(() => {
    const result = buy(art.id);
    if (result.ok) {
      play("buy"); haptic([15, 30, 15]); setOutcome({ kind:"bought" }); onPurchase?.();
      celebrate("purchase", { price: art.price });
    }
    else if (result.reason === "storage" || result.reason === "poor") { play("bad"); setOutcome({ kind:result.reason }); }
  });
  const shelf = () => withProgressWrite(() => {
    if (toggleShelf(art.id, !onShelf)) {
      play("pop"); setOutcome({ kind:onShelf ? "removed" : "placed" });
      if (!onShelf) celebrate("shelf", { name: art.name });
    }
    else { play("bad"); setOutcome({ kind:"storage" }); }
  });
  const chooseShelf = event => {
    pickerPress.current = event.detail > 0 ? { x:event.clientX, y:event.clientY, time:event.timeStamp } : null;
    restorePlacementFocus.current = true;
    setOutcome(null);
    setChoosingShelf(true);
  };
  const cancelReplacement = () => {
    swapRequest.current = null;
    setOutcome(null);
    setChoosingShelf(false);
  };
  const replace = async (event, previousId, position) => {
    const openingPress = pickerPress.current;
    // An extra tap on the opener can land on a choice when the dialog changes size.
    if (openingPress && event.detail > 0 && event.timeStamp - openingPress.time < 300
      && Math.hypot(event.clientX - openingPress.x, event.clientY - openingPress.y) < 10) return;
    if (swapRequest.current) return;
    const request = {};
    swapRequest.current = request;
    try {
      await withProgressWrite(() => {
        if (swapRequest.current !== request) return;
        const result = replaceShelfItem(art.id, previousId, position, generation);
        if (result.ok) {
          play("pop");
          celebrate("shelf", { name: art.name });
          setOutcome({ kind:"replaced", previousId });
          setChoosingShelf(false);
        } else {
          play("bad");
          setOutcome({ kind:result.reason });
        }
      });
    } catch {
      if (swapRequest.current === request) setOutcome({ kind:"storage" });
    } finally {
      if (swapRequest.current === request) swapRequest.current = null;
    }
  };
  const full = !onShelf && g.shelf.length >= SHELF_MAX;
  const quietPlacement = art.id === "cradle";
  const lack = Math.max(0, (art.price || 0) - g.joules);
  const priceId = useId();
  const shortageId = useId();
  useEffect(() => () => { swapRequest.current = null; }, [choosingShelf]);
  useEffect(() => {
    if (choosingShelf) return;
    const target = kind === "bought" || kind === "replaced" ? receipt.current
      : restorePlacementFocus.current ? placement.current : null;
    restorePlacementFocus.current = false;
    target?.focus({ preventScroll:true });
    target?.scrollIntoView?.({ block:"nearest", inline:"nearest" });
  }, [choosingShelf, kind]);
  const error = kind === "storage" || kind === "poor" || kind === "shelf-changed";
  const status = (error || kind === "placed" || kind === "removed") && <Alert className="shop-action-status" role={error ? "alert" : "status"}
    data-kind={kind} data-testid="artifact-action-status">
    {kind === "placed" && <AlertDescription>{art.name} теперь на полке.</AlertDescription>}
    {kind === "removed" && <AlertDescription>Снято с полки. Предмет остаётся в коллекции.</AlertDescription>}
    {kind === "storage" && <AlertDescription>{saveError || "Не удалось сохранить действие. Повтори его ещё раз."}</AlertDescription>}
    {kind === "poor" && <AlertDescription>Не хватает {lack} Дж. Можно вернуться после занятий.</AlertDescription>}
    {kind === "shelf-changed" && <AlertDescription>Полка изменилась. Выбери действие ещё раз.</AlertDescription>}
  </Alert>;
  if (choosingShelf) return <ShelfReplacement art={art} shelf={g.shelf} onReplace={replace} onCancel={cancelReplacement}>{status}</ShelfReplacement>;
  if (kind === "bought" && owned) {
    const Picture = gift?.Picture;
    const description = <AlertDescription>
      <p>{onShelf ? "Стоит на полке." : full ? `Лежит в коллекции: все ${SHELF_MAX} мест на полке заняты.` : "Лежит в коллекции."}</p>
      <p><span className="inline-block max-w-full">Отдано <span className="whitespace-nowrap">{formatJoules(art.price)},</span></span>{" "}
        <span className="inline-block max-w-full">осталось <span className="whitespace-nowrap">{formatJoules(g.joules)}.</span></span></p>
    </AlertDescription>;
    return <div className="shop-object-actions shop-object-receipt">
      {Picture && <Picture />}
      <Alert ref={receipt} tabIndex={-1} className="shop-action-status" role="status" data-kind="bought" data-testid="artifact-action-status">
        <CheckCircle2 aria-hidden="true" /><AlertTitle role="heading" aria-level={3}>{ownedTitle(art, gift)}</AlertTitle>
        {gift ? <DialogDescription asChild>{description}</DialogDescription> : description}
      </Alert>
      <Button asChild variant="ghost" className="shop-secondary">
        <Link to={collectionItem(art.id)} onClick={onViewItem} data-testid="artifact-view-purchase">
          {onShelf ? "Показать на полке" : "Показать в коллекции"}<ArrowRight aria-hidden="true" />
        </Link>
      </Button>
    </div>;
  }
  if (kind === "replaced" && onShelf) return <div className="shop-object-actions shop-object-receipt">
    <Alert ref={receipt} tabIndex={-1} className="shop-action-status" role="status" data-kind="replaced" data-testid="artifact-action-status">
      <CheckCircle2 aria-hidden="true" /><AlertTitle role="heading" aria-level={3}>Предмет на полке</AlertTitle>
      <AlertDescription>
        <p>{shelfPosition(slot)}.</p>
        <p>«{ART_BY_ID[outcome.previousId].name}» остаётся в коллекции.</p>
      </AlertDescription>
    </Alert>
    <Button asChild variant="ghost" className="shop-secondary">
      <Link to={collectionItem(art.id)} onClick={onViewItem} data-testid="artifact-view-replacement">Показать на полке<ArrowRight aria-hidden="true" /></Link>
    </Button>
  </div>;
  return <div className="shop-object-actions">
    {status}
    {owned ? (
      <Button ref={placement} type="button" variant={quietPlacement ? "ghost" : undefined}
        className={quietPlacement ? "shop-cradle-placement" : onShelf ? "shop-secondary" : "study-next"}
        onClick={full ? chooseShelf : shelf} data-testid={full ? "artifact-shelf-replace-btn" : "artifact-shelf-toggle-btn"}>
        {full ? "Заменить предмет на полке" : onShelf ? "Убрать с полки" : "Поставить на полку"}
      </Button>
    ) : art.price ? <>
      <div className="shop-purchase-summary">
        <p className="shop-object-price" id={priceId}><span>Цена</span><strong>{art.price} Дж</strong></p>
        <p className="shop-action-note">Твой баланс {g.joules} Дж.</p>
        {lack > 0 && <p className="shop-action-note" id={shortageId} data-testid="shop-lack">Не хватает {lack} Дж.</p>}
      </div>
      <Button type="button" className="study-next" disabled={lack > 0} onClick={buyItem} data-testid="shop-buy-btn"
        aria-describedby={lack > 0 ? `${priceId} ${shortageId}` : priceId}><Zap aria-hidden="true" />Купить</Button>
    </> : null}
  </div>;
}

function CloseupToggle({ picture, closeup, setCloseup, detailLabel, overviewLabel, testId }) {
  return <Button type="button" variant="ghost" className="shop-lesson-link shop-closeup-toggle" aria-controls={picture}
    aria-label={closeup ? overviewLabel : detailLabel} onClick={() => setCloseup(value => !value)} data-testid={testId}>
    <span aria-hidden="true" data-current={!closeup || undefined}><ZoomIn />{detailLabel}</span>
    <span aria-hidden="true" data-current={closeup || undefined}><ZoomOut />{overviewLabel}</span>
  </Button>;
}

function CloudPicture({ closeup, setCloseup, rarity }) {
  const picture = useId();
  const directory = "/art/objects-transparent-20261107/inspection/";
  return <figure className="shop-closeup-inspection">
    <div id={picture} className="shop-object-stage shop-closeup-stage shop-cloud-picture" data-rarity={rarity} data-closeup={closeup || undefined}>
      <img src={directory + "cloud-tracks-512.webp"} width="512" height="512" hidden={closeup}
        alt="Камера Вильсона с двумя отдельными следами над дном" />
      <img src={directory + "cloud-track-detail-640.webp"} width="640" height="352" hidden={!closeup}
        alt="Тонкий извилистый и более плотный прямой след из капелек" />
    </div>
    <CloseupToggle picture={picture} closeup={closeup} setCloseup={setCloseup} testId="cloud-closeup-toggle"
      detailLabel="Крупный план следов" overviewLabel="Показать прибор целиком" />
  </figure>;
}

function MeteorPicture({ closeup, setCloseup, rarity, children }) {
  const picture = useId();
  return <figure className="shop-closeup-inspection">
    <div id={picture} className="shop-object-stage shop-closeup-stage shop-meteor-picture" data-rarity={rarity} data-closeup={closeup || undefined}>
      {closeup ? <ArtifactArt id="meteor" image="inspection/meteor-chip-v1" width={330} height={246}
        alt="Тёмная корка и светлая зернистая грань на сколе метеорита" eager /> : children}
    </div>
    <CloseupToggle picture={picture} closeup={closeup} setCloseup={setCloseup} testId="meteor-closeup-toggle"
      detailLabel="Рассмотреть скол" overviewLabel="Показать банку целиком" />
  </figure>;
}

export function ArtifactModal({ art, onViewItem, onCloseAutoFocus, onVisitLesson, initialTab = "object", initialAngle, initialCloudDetail = false }) {
  const g = useGame(), owned = g.owned.includes(art.id), reveal = owned || Boolean(art.price);
  const name = reveal ? art.name : "Неизвестная находка";
  const prism = art.id === "prism";
  const angleThumb = useRef(null);
  const lastAngle = useRef(initialAngle);
  const [panel, setPanel] = useState(initialTab);
  const [cloudDetail, setCloudDetail] = useState(initialCloudDetail);
  const [meteorDetail, setMeteorDetail] = useState(false);
  const [replacingShelf, setReplacingShelf] = useState(false);
  const [showGift, setShowGift] = useState(false);
  const choosingShelf = replacingShelf && owned && !g.shelf.includes(art.id) && g.shelf.length === SHELF_MAX;
  const gift = purchaseGifts[art.id];
  const giftReceipt = showGift && owned;
  const showingArtifact = !choosingShelf && !giftReceipt;
  const cradleStudy = art.id === "cradle" && reveal && showingArtifact;
  useEffect(() => {
    if (replacingShelf && !choosingShelf) setReplacingShelf(false);
  }, [replacingShelf, choosingShelf]);
  const lesson = ARTIFACT_LESSONS[art.id];
  const route = reveal && lesson ? { to: `/lesson/${lesson.slug}${lesson.block ? `?block=${lesson.block}` : ""}`, label: lesson.label }
    : !reveal && art.id === "train" ? { to: `/lesson/${lesson.slug}`, label: "Открыть урок" }
    : !reveal && art.id === "watch" ? { to: LINKS.ct, label: "Выбрать вариант ЦТ" }
    : null;
  const visitLesson = event => {
    if (!onVisitLesson || !route?.to.startsWith("/lesson/") || event.defaultPrevented || event.button !== 0
      || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onVisitLesson(route.to, { panel, angle: lastAngle.current, cloudDetail });
  };
  const lessonLink = route && <Button asChild variant="ghost" className="shop-lesson-link">
    <Link to={route.to} onClick={visitLesson}><BookOpen aria-hidden="true" />{route.label}<ArrowRight aria-hidden="true" /></Link>
  </Button>;
  const title = <DialogTitle className="shop-dialog-title" data-testid="artifact-modal-name">{name}</DialogTitle>;
  const artwork = <ArtifactArt id={art.id} image={owned ? art.mountedImage : undefined} alt={reveal ? art.name : "Силуэт неизвестной находки"} eager />;
  let picture = <figure className="shop-object-stage" data-rarity={art.rarity} data-hidden={!reveal || undefined}>{artwork}</figure>;
  if (art.id === "cloud" && reveal) picture = <CloudPicture closeup={cloudDetail} setCloseup={setCloudDetail} rarity={art.rarity} />;
  else if (art.id === "meteor" && reveal) picture = <MeteorPicture closeup={meteorDetail} setCloseup={setMeteorDetail} rarity={art.rarity}>{artwork}</MeteorPicture>;
  else if (art.id === "radiometer" && reveal) picture = <RadiometerInspection rarity={art.rarity}>{artwork}</RadiometerInspection>;
  else if (cradleStudy) picture = <CradleInspection rarity={art.rarity}>{artwork}</CradleInspection>;
  const object = <>
    {cradleStudy && <div className="shop-cradle-heading">{title}<RarityBadge rarity={art.rarity} /></div>}
    {showingArtifact && picture}
    <div className="shop-object-details">
      {showingArtifact && <>
        {!cradleStudy && <>
          <RarityBadge rarity={art.rarity} />
          {!prism && title}
        </>}
        {prism ? <p className="shop-object-fact" data-testid="artifact-modal-fact">{art.fact}</p>
          : reveal ? <DialogDescription asChild>
            <div className="shop-object-description">
              {art.rewardSource && <p className="shop-object-reward" data-testid="artifact-reward-source">{art.rewardSource}</p>}
              <p className="shop-object-fact" data-testid="artifact-modal-fact" aria-live={art.id === "meteor" ? "polite" : undefined}>
                {meteorDetail ? "Тёмная корка образовалась при оплавлении поверхности в атмосфере. На светлом сколе виден камень под коркой." : art.fact}
              </p>
            </div>
          </DialogDescription>
          : <DialogDescription className="shop-action-note shop-locked-how" data-testid="artifact-how"><Lock aria-hidden="true" />{art.how}</DialogDescription>}
      </>}
      {giftReceipt && title}
      {cradleStudy && lessonLink}
      {reveal && <Actions art={art} gift={gift} onPurchase={gift ? () => setShowGift(true) : undefined}
        onViewItem={onViewItem} choosingShelf={choosingShelf} setChoosingShelf={setReplacingShelf} />}
      {showingArtifact && !cradleStudy && lessonLink}
    </div>
  </>;
  return <DialogPortal>
    <DialogOverlay className="shop-dialog-overlay" />
    <DialogSurface className={"shop-dialog shop-inspect-dialog" + (prism ? " shop-prism-dialog" : "")} aria-modal="true"
      data-shelf-selection={choosingShelf || undefined} data-gift-receipt={giftReceipt || undefined} onCloseAutoFocus={onCloseAutoFocus}
      onEscapeKeyDown={event => {
        if (!choosingShelf) return;
        event.preventDefault();
        setReplacingShelf(false);
      }}
      onOpenAutoFocus={event => {
        if (initialTab !== "experiment" || !angleThumb.current) return;
        event.preventDefault();
        angleThumb.current.focus();
      }} data-testid="artifact-modal">
      <DialogClose asChild><Button type="button" variant="ghost" className="shop-dialog-close" aria-label="Закрыть осмотр" data-testid="artifact-modal-close-btn"><X aria-hidden="true" /></Button></DialogClose>
      <div className={"shop-inspect-body" + (prism ? "" : " shop-object-dialog")}
        data-cradle={cradleStudy || undefined}>{prism ? <Tabs value={panel} onValueChange={setPanel}>
        {!choosingShelf && <>
          {title}
          <DialogDescription className="sr-only">Осмотри призму или проверь, как она отклоняет свет.</DialogDescription>
          <TabsList className="shop-prism-tabs" aria-label="Осмотр призмы">
            <TabsTrigger value="object">Предмет</TabsTrigger>
            <TabsTrigger value="experiment">Опыт с призмой</TabsTrigger>
          </TabsList>
        </>}
        <TabsContent value="object" className="shop-object-dialog">{object}</TabsContent>
        <TabsContent value="experiment"><PrismExperiment angleThumb={angleThumb} initialAngle={lastAngle.current}
          onAngleChange={angle => { lastAngle.current = angle; }} />{lessonLink}</TabsContent>
      </Tabs> : object}</div>
    </DialogSurface>
  </DialogPortal>;
}
