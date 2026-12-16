import { canonicalJson, claimHash, hashContext, hashString, type HashContext } from './contentHash';
import {
  PRIMARY_SOURCE_TYPES,
  hasPlaceholder,
  packWarnings,
  supportsUnsuitableRating,
  shapeProblems,
  validateApprovals,
  validatePack,
  validHttpUrl,
} from './validate-pack';
import type { Claim, ContentPack, DoseSpec, Source, SourceType } from './types';

/**
 * Stage 2A-2: deterministik kaynak/iddia denetimi ve eczacı inceleme raporu.
 *
 * Bu modül ağa çıkmaz, saat okumaz, rastgelelik kullanmaz: aynı paket her zaman aynı raporu üretir.
 * Her iddia için ÜÇ AYRI durum raporlanır ve birbirinin yerine geçmez:
 *   1. `record`: kayıt biçimi/kaynak kaydı uygun mu? (araç bunu denetler)
 *   2. `textMatch`: kaynak metni ve alıntı bağımsız doğrulandı mı? Bu araç kaynağa ERİŞMEZ; bu yüzden
 *      durum her zaman `dogrulanmadi`'dır. Paketteki `autoCheck: 'kaynak-eslesti'` bir İDDİADIR,
 *      bu rapor onu doğrulamaz.
 *   3. `pharmacist`: eczacı bilimsel onay kaydı var mı / içerik özetiyle eşleşiyor mu? Kaydın gerçekten
 *      bir insandan geldiği bu araçla doğrulanamaz. Rapor hiçbir yerde "onaylandı" demez ve onay üretmez.
 */

export type RecordStatus = 'uygun' | 'sorunlu';
/** Bu araç kaynak metnine erişemez; tek olası değer budur (uydurma onay olmasın diye kasıtlı olarak tek). */
export type TextMatchStatus = 'dogrulanmadi';
export type PharmacistStatus = 'verilmedi' | 'kayit-var-ozet-eslesiyor' | 'kayit-var-ozet-eslesmiyor';
export type IssueSeverity = 'hata' | 'uyari' | 'bilgi';
export type UrlStatus = 'yok' | 'bicim-gecerli-erisilmedi' | 'gecersiz';

export interface AuditIssue {
  severity: IssueSeverity;
  code: string;
  message: string;
}

export interface AuditSourceRef {
  sourceId: string;
  sourceFound: boolean;
  sourceType: SourceType | null;
  title: string | null;
  publisher: string | null;
  year: number | null;
  url: string | null;
  urlStatus: UrlStatus;
  accessedAt: string | null;
  locator: string | null;
  quote: string | null;
  issues: AuditIssue[];
}

export interface AuditLinkedItem {
  kind: 'kart' | 'vaka-karari' | 'geri-donus-karari';
  id: string;
  label: string;
  status: string;
  learningObjective: string | null;
}

export interface AuditClaim {
  id: string;
  kind: string;
  text: string;
  evidence: string;
  risk: string;
  severity: string | null;
  action: string | null;
  certainty: string | null;
  certaintyRationale: string | null;
  dose: DoseSpec | null;
  autoCheckRecorded: string;
  sourceRefs: AuditSourceRef[];
  linkedItems: AuditLinkedItem[];
  statuses: {
    record: RecordStatus;
    textMatch: TextMatchStatus;
    textMatchNote: string;
    pharmacist: PharmacistStatus;
    pharmacistNote: string;
  };
  issues: AuditIssue[];
}

export interface AuditUnsuitableOption {
  option: string;
  linkedClaimIds: string[];
  note: string;
}

export interface AuditItem {
  kind: AuditLinkedItem['kind'];
  id: string;
  label: string;
  status: string;
  learningObjective: string | null;
  claimIds: string[];
  unsuitableOptions: AuditUnsuitableOption[];
  issues: AuditIssue[];
}

export interface AuditSourceEntry {
  id: string;
  type: string;
  title: string;
  publisher: string;
  year: number | null;
  url: string | null;
  urlStatus: UrlStatus;
  accessedAt: string | null;
  usedByClaimIds: string[];
  issues: AuditIssue[];
}

export interface AuditReport {
  reportVersion: 1;
  pack: { id: string; title: string; topic: string; contentFingerprint: string } | null;
  disclaimer: string[];
  summary: {
    claims: number;
    sources: number;
    items: number;
    errors: number;
    warnings: number;
    infos: number;
    textMatchVerified: 0;
    pharmacistRecordsPresent: number;
  };
  /** Paket şekli bozuksa yalnızca bu liste dolar; derin denetim yapılmaz. */
  shapeProblems: string[];
  generalIssues: AuditIssue[];
  claims: AuditClaim[];
  items: AuditItem[];
  sources: AuditSourceEntry[];
}

export const AUDIT_DISCLAIMER: string[] = [
  'Bu rapor bilimsel onay DEĞİLDİR ve onay imzası üretmez.',
  'Araç kaynaklara erişmez: kaynak adresi erişilebilirliği ve alıntının kaynakta birebir bulunduğu DOĞRULANMADI. Metin eşleşmesi olsa bile bilimsel yeterlik anlamına gelmez.',
  'Eczacı bilimsel onayı yalnızca insanın ayrı içerik onay kaydıdır. GitHub PR "Approve" işlemi bilimsel onay sayılmaz.',
  '"Kayıt uygun" yalnızca alanların biçim ve bağlantı tutarlılığını söyler; iddianın doğruluğunu söylemez.',
];

const TEXT_MATCH_NOTE =
  'Doğrulanmadı: araç kaynak metnine ve adresine erişmez. Alıntının kaynakta birebir bulunduğunu ve iddiayı desteklediğini eczacı kaynaktan kontrol etmelidir.';

/** "Kısa alıntı" sınırı (karakter). Aşan alıntı için telif/kısalık uyarısı verilir. */
export const MAX_QUOTE_LENGTH = 400;

/** Kesinlik bildiren sözcükler; YALNIZCA uyarı için kullanılır (bkz. validate-pack OVERCONFIDENT). */
const OVERCONFIDENT =
  /(^|[^\p{L}])(asla|kesinlikle|her zaman|hiçbir zaman|mutlaka|şüphesiz|kanıtlanmıştır|tartışmasız|hatasız|%100)([^\p{L}]|$)/iu;

const issue = (severity: IssueSeverity, code: string, message: string): AuditIssue => ({ severity, code, message });

const SEVERITY_ORDER: Record<IssueSeverity, number> = { hata: 0, uyari: 1, bilgi: 2 };
const sortIssues = (list: AuditIssue[]): AuditIssue[] =>
  [...list].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);

/** Doğrulayıcı mesajlarını (örn. "iddia X: ...") ilgili iddiaya/kaynağa bağlamak için. */
function mentions(message: string, prefix: 'iddia' | 'kaynak', id: string): boolean {
  return [':', ' ', ','].some((sep) => message.startsWith(`${prefix} ${id}${sep}`));
}

function urlStatusOf(url: string | undefined): UrlStatus {
  if (url === undefined) return 'yok';
  return validHttpUrl(url) ? 'bicim-gecerli-erisilmedi' : 'gecersiz';
}

function sourceIssues(s: Source): AuditIssue[] {
  const out: AuditIssue[] = [];
  const st = urlStatusOf(s.url);
  if (st === 'yok') out.push(issue('uyari', 'kaynak-url-yok', `kaynak ${s.id}: adres (url) yok; eczacı kaynağı bulamayabilir`));
  if (st === 'gecersiz') out.push(issue('hata', 'kaynak-url-gecersiz', `kaynak ${s.id}: adres geçerli bir HTTP(S) adresi değil`));
  if (st === 'bicim-gecerli-erisilmedi') {
    out.push(issue('bilgi', 'kaynak-url-erisilmedi', `kaynak ${s.id}: adres biçimi geçerli; erişilebilirlik DOĞRULANMADI`));
    if (/^http:/i.test(s.url as string)) {
      out.push(issue('uyari', 'kaynak-url-http', `kaynak ${s.id}: adres şifresiz (http); https tercih edilir`));
    }
  }
  if (s.accessedAt === undefined) {
    out.push(issue('uyari', 'kaynak-erisim-tarihi-yok', `kaynak ${s.id}: erişim tarihi yok (onaylı içerikte zorunlu)`));
  }
  if (s.year === undefined) out.push(issue('bilgi', 'kaynak-yil-yok', `kaynak ${s.id}: yayın yılı yok`));
  if (hasPlaceholder(s.title) || hasPlaceholder(s.publisher)) {
    out.push(issue('uyari', 'kaynak-yer-tutucu', `kaynak ${s.id}: başlık/yayıncı yer tutucu içeriyor`));
  }
  return out;
}

function refAudit(claim: Claim, ref: Claim['sourceRefs'][number], sources: ReadonlyMap<string, Source>): AuditSourceRef {
  const s = sources.get(ref.sourceId);
  const out: AuditIssue[] = [];
  const at = `iddia ${claim.id}, kaynak "${ref.sourceId}"`;
  if (!s) out.push(issue('hata', 'kaynak-kaydi-yok', `${at}: kaynak kaydı pakette yok`));
  if (ref.locator === undefined) out.push(issue('uyari', 'konum-yok', `${at}: konum (bölüm/tablo/sayfa) yok`));
  if (ref.quote === undefined) out.push(issue('uyari', 'alinti-yok', `${at}: alıntı yok`));
  if (ref.quote !== undefined && ref.quote.length > MAX_QUOTE_LENGTH) {
    out.push(issue('uyari', 'alinti-uzun', `${at}: alıntı ${ref.quote.length} karakter (kısa alıntı sınırı ${MAX_QUOTE_LENGTH}); telif ve kısalık için kısaltın`));
  }
  if (hasPlaceholder(ref.quote) || hasPlaceholder(ref.locator)) {
    out.push(issue('uyari', 'alinti-yer-tutucu', `${at}: alıntı/konum yer tutucu içeriyor`));
  }
  if (ref.quote !== undefined && ref.quote.trim() === claim.text.trim()) {
    out.push(issue('uyari', 'alinti-iddia-ayni', `${at}: alıntı iddia metniyle aynı; kaynaktan bağımsız bir alıntı olmayabilir`));
  }
  return {
    sourceId: ref.sourceId,
    sourceFound: s !== undefined,
    sourceType: s?.type ?? null,
    title: s?.title ?? null,
    publisher: s?.publisher ?? null,
    year: s?.year ?? null,
    url: s?.url ?? null,
    urlStatus: urlStatusOf(s?.url),
    accessedAt: s?.accessedAt ?? null,
    locator: ref.locator ?? null,
    quote: ref.quote ?? null,
    issues: sortIssues(out),
  };
}

function claimOwnIssues(c: Claim, sources: ReadonlyMap<string, Source>): AuditIssue[] {
  const out: AuditIssue[] = [];
  const at = `iddia ${c.id}`;
  if (c.sourceRefs.length === 0) out.push(issue('hata', 'kaynak-baglantisi-yok', `${at}: hiçbir kaynağa bağlı değil`));
  const ids = c.sourceRefs.map((r) => r.sourceId);
  if (new Set(ids).size !== ids.length) out.push(issue('uyari', 'kaynak-tekrar', `${at}: aynı kaynak birden fazla kez bağlanmış`));
  const types = c.sourceRefs.map((r) => sources.get(r.sourceId)?.type);
  if ((c.evidence === 'etiket' || c.evidence === 'kilavuz') && !types.includes(c.evidence)) {
    out.push(issue('uyari', 'kanit-kaynak-turu-uyumsuz', `${at}: kanıt düzeyi "${c.evidence}" ama bağlı kaynaklardan hiçbiri bu türde değil`));
  }
  if (c.risk === 'yuksek' && !types.some((t) => t !== undefined && PRIMARY_SOURCE_TYPES.includes(t))) {
    out.push(issue('uyari', 'yuksek-risk-birincil-kaynak-yok', `${at}: yüksek riskli ama bağlı birincil kaynak (etiket, kılavuz, monograf) yok`));
  }
  if (c.risk === 'yuksek' && new Set(ids).size < 2) {
    out.push(issue('uyari', 'yuksek-risk-tek-kaynak', `${at}: yüksek riskli iddiada ikinci bağımsız kaynak önerilir`));
  }
  if (c.certainty === undefined) {
    out.push(issue('uyari', 'kesinlik-belirtilmemis', `${at}: bilimsel kesinlik (certainty) BELİRTİLMEMİŞ; "yerleşik" varsayılmaz. İlk onaylı pakette zorunlu olması önerilir (karar bekliyor)`));
  } else if (c.certainty === 'yerlesik' && c.evidence === 'uzman') {
    out.push(issue('uyari', 'yerlesik-uzman-gorusu', `${at}: "yerlesik" kesinlik ama kanıt düzeyi yalnızca uzman görüşü`));
  }
  if ((c.certainty === 'sinirli' || c.certainty === 'celiskili') && OVERCONFIDENT.test(`${c.text} ${c.action ?? ''}`)) {
    out.push(issue('uyari', 'kesinlik-dil-uyumsuz', `${at}: "${c.certainty}" kesinlik ama metinde kesinlik bildiren sözcük var (sözcük taraması, yanlış alarm olabilir; bilimsel doğruluk denetlenmez)`));
  }
  if (c.kind === 'doz' && c.dose === undefined) {
    out.push(issue('uyari', 'doz-yapisal-yok', `${at}: doz iddiasında yapılandırılmış doz (dose) yok; tuz/elementel ayrımı kayıtlı değil. İlk onaylı pakette zorunlu olması önerilir (karar bekliyor)`));
  }
  if (c.dose !== undefined) {
    out.push(issue('bilgi', 'doz-metin-tutarliligi', `${at}: metindeki doz ile yapılandırılmış doz tutarlılığı araçla denetlenmez; eczacı karşılaştırmalıdır`));
  }
  if (c.autoCheck === 'kaynak-eslesti') {
    out.push(issue('bilgi', 'autocheck-iddia', `${at}: pakette autoCheck "kaynak-eslesti" kayıtlı; bu rapor onu DOĞRULAMAZ`));
  }
  if (c.autoCheck === 'itirazli') out.push(issue('uyari', 'autocheck-itirazli', `${at}: otomatik denetim "itirazli" işaretlenmiş`));
  return out;
}

function pharmacistOf(c: Claim, ctx: HashContext): { status: PharmacistStatus; note: string } {
  if (c.review === undefined) {
    return { status: 'verilmedi', note: 'Eczacı bilimsel onay kaydı yok.' };
  }
  const matches = c.review.contentHash === claimHash(c, ctx);
  return matches
    ? {
        status: 'kayit-var-ozet-eslesiyor',
        note: 'Onay kaydı var ve içerik özeti eşleşiyor. Kaydın gerçek bir eczacıdan geldiği bu araçla doğrulanamaz; bu bir onay imzası değildir.',
      }
    : {
        status: 'kayit-var-ozet-eslesmiyor',
        note: 'Onay kaydı var ama içerik onaydan sonra değişmiş (özet eşleşmiyor); yeniden inceleme gerekir.',
      };
}

interface ItemSource {
  kind: AuditLinkedItem['kind'];
  id: string;
  label: string;
  status: string;
  learningObjective: string | undefined;
  claimIds: string[];
  unsuitable: { text: string; claimIds: string[] | undefined }[];
}

function collectItems(pack: ContentPack): ItemSource[] {
  const out: ItemSource[] = [];
  const decisionOf = (
    kind: ItemSource['kind'],
    label: string,
    status: string,
    d: ContentPack['cases'][number]['decisions'][number],
  ): ItemSource => ({
    kind,
    id: label,
    label,
    status,
    learningObjective: d.learningObjective,
    claimIds: d.claimIds ?? [],
    unsuitable: d.options.filter((o) => o.rating === 'uygunDegil').map((o) => ({ text: o.text, claimIds: o.claimIds })),
  });
  for (const c of pack.cards) {
    out.push({ kind: 'kart', id: c.id, label: `kart ${c.id}`, status: c.status, learningObjective: c.learningObjective, claimIds: c.claimIds ?? [], unsuitable: [] });
  }
  for (const cs of pack.cases) {
    for (const d of cs.decisions) out.push(decisionOf('vaka-karari', `vaka ${cs.id}, karar ${d.id}`, cs.status, d));
    if (cs.followUp) out.push(decisionOf('geri-donus-karari', `geri dönüş (${cs.id})`, cs.followUp.status, cs.followUp.decision));
  }
  return out;
}

const EMPTY_SUMMARY = (claims: number, sources: number, items: number): AuditReport['summary'] => ({
  claims,
  sources,
  items,
  errors: 0,
  warnings: 0,
  infos: 0,
  textMatchVerified: 0,
  pharmacistRecordsPresent: 0,
});

/** Denetim raporu. Asla istisna fırlatmaz; şekil bozuksa yalnızca şekil hatalarını döndürür. */
export function buildAuditReport(pack: ContentPack): AuditReport {
  const shape = shapeProblems(pack);
  if (shape.length > 0) {
    return {
      reportVersion: 1,
      pack: null,
      disclaimer: AUDIT_DISCLAIMER,
      summary: { ...EMPTY_SUMMARY(0, 0, 0), errors: shape.length },
      shapeProblems: shape,
      generalIssues: [],
      claims: [],
      items: [],
      sources: [],
    };
  }
  try {
    return build(pack);
  } catch {
    const msg = 'denetim tamamlanamadı (beklenmeyen yapı); paketi doğrulayıcıyla kontrol edin';
    return {
      reportVersion: 1,
      pack: null,
      disclaimer: AUDIT_DISCLAIMER,
      summary: { ...EMPTY_SUMMARY(0, 0, 0), errors: 1 },
      shapeProblems: [msg],
      generalIssues: [],
      claims: [],
      items: [],
      sources: [],
    };
  }
}

function build(pack: ContentPack): AuditReport {
  const ctx = hashContext(pack);
  // Doğrulayıcı çıktıları: yapı/referans hataları, onay hataları, uyarılar. İddiaya/kaynağa dağıtılır.
  const hard = [...validatePack(pack), ...validateApprovals(pack)].map((m) => issue('hata', 'dogrulayici', m));
  // Denetimin kendi (daha açıklayıcı) kontrolleriyle aynı şeyi söyleyen doğrulayıcı uyarıları tekrarlanmaz.
  const COVERED =
    /kesinlik \(certainty\) belirtilmemiş|yapılandırılmış doz \(dose\) yok|ikinci bağımsız kaynak|hiçbir kart veya karar kullanmıyor|kesinlikte ama metinde kesinlik bildiren|öğrenme hedefi \(learningObjective\) yok|seçeneğini destekleyen/;
  const soft = packWarnings(pack)
    .filter((m) => !COVERED.test(m))
    .map((m) => issue('uyari', 'dogrulayici-uyari', m));
  const validatorIssues = [...hard, ...soft];
  const claimedIssues = new Set<AuditIssue>();
  const forId = (prefix: 'iddia' | 'kaynak', id: string): AuditIssue[] => {
    const list = validatorIssues.filter((i) => mentions(i.message, prefix, id));
    list.forEach((i) => claimedIssues.add(i));
    return list;
  };

  const itemSources = collectItems(pack);
  const dedupe = (list: AuditIssue[]): AuditIssue[] => {
    const seen = new Set<string>();
    return list.filter((i) => (seen.has(i.message) ? false : (seen.add(i.message), true)));
  };

  const claims: AuditClaim[] = pack.claims.map((c) => {
    const refs = c.sourceRefs.map((r) => refAudit(c, r, ctx.sources));
    const linked = itemSources
      .filter((it) => it.claimIds.includes(c.id))
      .map<AuditLinkedItem>((it) => ({
        kind: it.kind,
        id: it.id,
        label: it.label,
        status: it.status,
        learningObjective: it.learningObjective ?? null,
      }));
    const own = claimOwnIssues(c, ctx.sources);
    if (linked.length === 0) own.push(issue('uyari', 'iddia-kullanilmiyor', `iddia ${c.id}: hiçbir kart veya karar bu iddiaya bağlı değil`));
    const all = sortIssues(dedupe([...forId('iddia', c.id), ...own, ...refs.flatMap((r) => r.issues)]));
    const ph = pharmacistOf(c, ctx);
    return {
      id: c.id,
      kind: c.kind,
      text: c.text,
      evidence: c.evidence,
      risk: c.risk,
      severity: c.severity ?? null,
      action: c.action ?? null,
      certainty: c.certainty ?? null,
      certaintyRationale: c.certaintyRationale ?? null,
      dose: c.dose ?? null,
      autoCheckRecorded: c.autoCheck,
      sourceRefs: refs,
      linkedItems: linked,
      statuses: {
        record: all.some((i) => i.severity === 'hata') ? 'sorunlu' : 'uygun',
        textMatch: 'dogrulanmadi',
        textMatchNote: TEXT_MATCH_NOTE,
        pharmacist: ph.status,
        pharmacistNote: ph.note,
      },
      issues: all,
    };
  });

  const items: AuditItem[] = itemSources.map((it) => {
    const issues: AuditIssue[] = [];
    if (it.learningObjective === undefined) {
      issues.push(issue('uyari', 'ogrenme-hedefi-yok', `${it.label}: öğrenme hedefi (learningObjective) yok. İlk onaylı pakette zorunlu olması önerilir (karar bekliyor)`));
    }
    if (it.claimIds.length === 0) issues.push(issue('uyari', 'oge-iddia-yok', `${it.label}: hiçbir bilimsel iddiaya bağlı değil`));
    const linkedClaims = it.claimIds.map((id) => ctx.claims.get(id)).filter((c): c is Claim => c !== undefined);
    const unsuitableOptions = it.unsuitable.map<AuditUnsuitableOption>((o) => ({
      option: o.text,
      linkedClaimIds: o.claimIds ?? it.claimIds,
      note:
        o.claimIds === undefined
          ? 'Seçenek→iddia eşlemesi şemada yok: bağlı iddialar KARAR düzeyindedir. Bu seçeneğin hangi iddiaya dayandığını eczacı doğrulamalıdır (karar bekliyor).'
          : 'Seçenek kendi iddialarına bağlanmış (option.claimIds). Bağlantı üst veridir; iddianın bu seçeneği gerçekten desteklediğini eczacı doğrulamalıdır.',
    }));
    if (unsuitableOptions.length > 0) {
      const unmapped = it.unsuitable.filter((o) => o.claimIds === undefined);
      if (unmapped.length > 0) {
        issues.push(issue('bilgi', 'uygundegil-karar-duzeyi', `${it.label}: "uygunDegil" seçeneği karar düzeyindeki iddialara dayanıyor; seçenek bazlı eşleme araçla denetlenemez`));
      }
      if (!linkedClaims.some(supportsUnsuitableRating)) {
        issues.push(issue('uyari', 'uygundegil-zayif-dayanak', `${it.label}: "uygunDegil" seçeneği olan karara yerleşik kesinlikte ve etiket/kılavuz kanıtlı hiçbir iddia bağlı değil (onayda hata olur); seçeneğin dayanağını inceleyin`));
      }
      for (const o of it.unsuitable) {
        if (o.claimIds === undefined) continue;
        const own = o.claimIds.map((id) => ctx.claims.get(id)).filter((c): c is Claim => c !== undefined);
        if (!own.some(supportsUnsuitableRating)) {
          issues.push(issue('uyari', 'uygundegil-secenek-zayif-dayanak', `${it.label}: "uygunDegil" seçeneğinin kendi iddialarında yerleşik kesinlikte etiket/kılavuz kanıtlı iddia yok (onayda hata olur)`));
        }
      }
    }
    return {
      kind: it.kind,
      id: it.id,
      label: it.label,
      status: it.status,
      learningObjective: it.learningObjective ?? null,
      claimIds: it.claimIds,
      unsuitableOptions,
      issues: sortIssues(dedupe([...validatorIssues.filter((i) => i.message.startsWith(`${it.label}:`) || i.message.startsWith(`${it.label},`)).map((i) => (claimedIssues.add(i), i)), ...issues])),
    };
  });

  const usedBy = new Map<string, string[]>();
  for (const c of pack.claims) {
    for (const id of new Set(c.sourceRefs.map((r) => r.sourceId))) usedBy.set(id, [...(usedBy.get(id) ?? []), c.id]);
  }
  const sources: AuditSourceEntry[] = pack.sources.map((s) => {
    const own = sourceIssues(s);
    if ((usedBy.get(s.id) ?? []).length === 0) own.push(issue('bilgi', 'kaynak-kullanilmiyor', `kaynak ${s.id}: hiçbir iddia bu kaynağa bağlı değil`));
    return {
      id: s.id,
      type: s.type,
      title: s.title,
      publisher: s.publisher,
      year: s.year ?? null,
      url: s.url ?? null,
      urlStatus: urlStatusOf(s.url),
      accessedAt: s.accessedAt ?? null,
      usedByClaimIds: usedBy.get(s.id) ?? [],
      issues: sortIssues(dedupe([...forId('kaynak', s.id), ...own])),
    };
  });

  const generalIssues = sortIssues(validatorIssues.filter((i) => !claimedIssues.has(i)));
  const everyIssue = [
    ...generalIssues,
    ...claims.flatMap((c) => c.issues),
    ...items.flatMap((i) => i.issues),
    ...sources.flatMap((s) => s.issues),
  ];
  // Aynı mesaj birden fazla bölümde görünebilir (iddia + kaynak); özette bir kez sayılır.
  const unique = new Set(everyIssue.map((i) => `${i.severity}|${i.message}`));
  const count = (sev: IssueSeverity): number => [...unique].filter((k) => k.startsWith(`${sev}|`)).length;

  return {
    reportVersion: 1,
    pack: { id: pack.id, title: pack.title, topic: pack.topic, contentFingerprint: hashString(canonicalJson(pack)) },
    disclaimer: AUDIT_DISCLAIMER,
    summary: {
      claims: claims.length,
      sources: sources.length,
      items: items.length,
      errors: count('hata'),
      warnings: count('uyari'),
      infos: count('bilgi'),
      textMatchVerified: 0,
      pharmacistRecordsPresent: claims.filter((c) => c.statuses.pharmacist !== 'verilmedi').length,
    },
    shapeProblems: [],
    generalIssues,
    claims,
    items,
    sources,
  };
}

/** Kararlı (sıralı, girintili) JSON; aynı rapor her zaman aynı metni verir. */
export function renderAuditJson(report: AuditReport): string {
  return `${JSON.stringify(report, null, 2)}\n`;
}

// ---------------------------------------------------------------------------
// HTML (statik, betiksiz; her metin kaçışlıdır)
// ---------------------------------------------------------------------------

/** HTML metin ve öznitelik bağlamı için kaçış. Rapordaki TÜM dinamik metin buradan geçer. */
export function escapeHtml(value: unknown): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/`/g, '&#96;');
}

const e = escapeHtml;
const orMissing = (v: string | number | null): string =>
  v === null || v === '' ? '<span class="missing">belirtilmemiş</span>' : e(v);

const PHARMACIST_LABEL: Record<PharmacistStatus, string> = {
  verilmedi: 'Eczacı onayı: VERİLMEDİ',
  'kayit-var-ozet-eslesiyor': 'Eczacı onay kaydı var (özet eşleşiyor; imza değildir)',
  'kayit-var-ozet-eslesmiyor': 'Eczacı onay kaydı var ama içerik değişmiş',
};

function issuesHtml(list: AuditIssue[]): string {
  if (list.length === 0) return '<p class="none">Sorun listesi boş (bu, doğruluğun kanıtı değildir).</p>';
  return `<ul class="issues">${list
    .map((i) => `<li class="${e(i.severity)}"><strong>${e(i.severity.toUpperCase())}</strong> <code>${e(i.code)}</code> ${e(i.message)}</li>`)
    .join('')}</ul>`;
}

function urlHtml(url: string | null, status: UrlStatus): string {
  if (url === null) return '<span class="missing">adres yok</span>';
  const note = status === 'gecersiz' ? ' (adres geçersiz)' : ' (erişim doğrulanmadı)';
  // Bağlantı yalnızca doğrulanmış http(s) adresi için üretilir; metin her zaman kaçışlıdır.
  if (status === 'bicim-gecerli-erisilmedi' && validHttpUrl(url)) {
    return `<a href="${e(url)}" rel="noopener noreferrer nofollow">${e(url)}</a>${e(note)}`;
  }
  return `${e(url)}${e(note)}`;
}

function doseHtml(d: DoseSpec | null): string {
  if (d === null) return '<span class="missing">yapılandırılmış doz yok</span>';
  const parts = [`${d.amount} ${d.unit}`, `popülasyon: ${d.population}`, `dayanak: ${d.basis}`];
  if (d.substance) parts.push(`madde: ${d.substance}`);
  if (d.frequency) parts.push(`sıklık: ${d.frequency}`);
  return e(parts.join(' · '));
}

function claimHtml(c: AuditClaim): string {
  const refs = c.sourceRefs
    .map(
      (r) => `<tr><td>${e(r.sourceId)}${r.sourceFound ? '' : ' <span class="missing">(kayıt yok)</span>'}</td>
<td>${orMissing(r.title)}<br>${orMissing(r.publisher)} · ${e(r.sourceType ?? '—')} · ${orMissing(r.year)}</td>
<td>${urlHtml(r.url, r.urlStatus)}</td><td>${orMissing(r.accessedAt)}</td><td>${orMissing(r.locator)}</td>
<td>${r.quote === null ? orMissing(null) : `<q>${e(r.quote)}</q>`}</td></tr>`,
    )
    .join('');
  const linked = c.linkedItems.length
    ? `<ul>${c.linkedItems.map((l) => `<li>${e(l.label)} <small>(${e(l.status)})</small> — öğrenme hedefi: ${orMissing(l.learningObjective)}</li>`).join('')}</ul>`
    : '<p class="missing">Hiçbir kart veya karar bu iddiaya bağlı değil.</p>';
  return `<section class="claim" id="${e(`iddia-${c.id}`)}">
<h3>İddia <code>${e(c.id)}</code> <small>${e(c.kind)}</small></h3>
<p class="claimtext">${e(c.text)}</p>
<div class="status">
<span class="s-${e(c.statuses.record)}">1 · Kayıt: ${c.statuses.record === 'uygun' ? 'biçim uygun' : 'SORUNLU'}</span>
<span class="s-unverified">2 · Kaynak metni eşleşmesi: DOĞRULANMADI</span>
<span class="s-${e(c.statuses.pharmacist)}">3 · ${e(PHARMACIST_LABEL[c.statuses.pharmacist])}</span>
</div>
<p class="note">${e(c.statuses.textMatchNote)}</p>
<p class="note">${e(c.statuses.pharmacistNote)}</p>
<dl>
<dt>Risk</dt><dd>${e(c.risk)}${c.severity ? ` · şiddet: ${e(c.severity)}` : ''}</dd>
<dt>Kanıt düzeyi</dt><dd>${e(c.evidence)}</dd>
<dt>Kesinlik (certainty)</dt><dd>${orMissing(c.certainty)}</dd>
<dt>Kesinlik gerekçesi</dt><dd>${orMissing(c.certaintyRationale)}</dd>
<dt>Eylem</dt><dd>${orMissing(c.action)}</dd>
<dt>Doz</dt><dd>${doseHtml(c.dose)}</dd>
<dt>Kayıtlı autoCheck</dt><dd>${e(c.autoCheckRecorded)} <small>(iddiadır; bu rapor doğrulamaz)</small></dd>
</dl>
<h4>Kaynaklar</h4>
${c.sourceRefs.length ? `<table><thead><tr><th>Kimlik</th><th>Kaynak</th><th>Adres</th><th>Erişim</th><th>Konum</th><th>Alıntı</th></tr></thead><tbody>${refs}</tbody></table>` : '<p class="missing">Kaynak bağlantısı yok.</p>'}
<h4>İlişkili kart/kararlar</h4>${linked}
<h4>Sorunlar</h4>${issuesHtml(c.issues)}
</section>`;
}

const STYLE = `body{font:16px/1.5 system-ui,sans-serif;color:#1a1a1a;background:#fff;max-width:60rem;margin:2rem auto;padding:0 1rem}
h1{font-size:1.6rem;margin:0 0 .5rem}h2{font-size:1.25rem;border-top:2px solid #1a1a1a;padding-top:1rem;margin-top:2.5rem}
h3{font-size:1.1rem;margin:0}h4{font-size:.95rem;margin:1rem 0 .25rem}small{color:#555;font-weight:400}
.banner{border:2px solid #8a5a00;padding:.75rem 1rem;background:#fff8e6}.banner ul{margin:.25rem 0 0 1.2rem;padding:0}
.claim{border-top:1px solid #bbb;padding:1rem 0}.claimtext{font-weight:600}
.status span{display:inline-block;margin:0 .5rem .25rem 0;padding:.1rem .5rem;border:1px solid #888}
.s-sorunlu{border-color:#a11;color:#a11}.s-uygun{border-color:#1a6b3a;color:#1a6b3a}
.s-unverified,.s-verilmedi{border-color:#8a5a00;color:#8a5a00}
.note{color:#444;font-size:.9rem;margin:.25rem 0}.missing{color:#8a5a00;font-style:italic}
dl{display:grid;grid-template-columns:12rem 1fr;gap:.15rem .75rem;margin:.5rem 0}dt{color:#555}dd{margin:0}
table{border-collapse:collapse;width:100%;font-size:.85rem}th,td{border:1px solid #bbb;padding:.3rem;text-align:left;vertical-align:top}
.issues{margin:.25rem 0 0 1.2rem;padding:0}.issues .hata strong{color:#a11}.issues .uyari strong{color:#8a5a00}.issues .bilgi strong{color:#555}
.none{color:#555;font-size:.9rem}code{font-size:.85em}`;

/** Statik, betiksiz HTML. Dinamik her değer `escapeHtml` ile kaçışlanır; CSP betik ve dış kaynak yüklemeyi yasaklar. */
export function renderAuditHtml(report: AuditReport): string {
  const s = report.summary;
  const head = report.pack
    ? `<p>Paket: <code>${e(report.pack.id)}</code> — ${e(report.pack.title)} · konu: ${e(report.pack.topic)}<br>İçerik parmak izi: <code>${e(report.pack.contentFingerprint)}</code> <small>(kriptografik değildir; yalnızca "bu rapor hangi içerikten üretildi")</small></p>`
    : '<p class="missing">Paket şekli geçersiz; ayrıntılı denetim yapılamadı.</p>';
  const shape = report.shapeProblems.length ? `<h2>Paket şekil sorunları</h2><ul class="issues">${report.shapeProblems.map((m) => `<li class="hata">${e(m)}</li>`).join('')}</ul>` : '';
  const general = report.generalIssues.length ? `<h2>Genel sorunlar</h2>${issuesHtml(report.generalIssues)}` : '';
  const items = report.items
    .map(
      (i) => `<section class="claim"><h3>${e(i.label)} <small>(${e(i.status)})</small></h3>
<p>Öğrenme hedefi: ${orMissing(i.learningObjective)}<br>Bağlı iddialar: ${i.claimIds.length ? e(i.claimIds.join(', ')) : '<span class="missing">yok</span>'}</p>
${i.unsuitableOptions.map((u) => `<p class="note">"uygunDegil" seçeneği: <q>${e(u.option)}</q> — ${e(u.note)}</p>`).join('')}
${issuesHtml(i.issues)}</section>`,
    )
    .join('');
  const sources = report.sources
    .map(
      (r) => `<section class="claim"><h3><code>${e(r.id)}</code> <small>${e(r.type)}</small></h3>
<p>${e(r.title)} — ${e(r.publisher)} · ${orMissing(r.year)}<br>Adres: ${urlHtml(r.url, r.urlStatus)}<br>Erişim tarihi: ${orMissing(r.accessedAt)}<br>Kullanan iddialar: ${r.usedByClaimIds.length ? e(r.usedByClaimIds.join(', ')) : '<span class="missing">yok</span>'}</p>
${issuesHtml(r.issues)}</section>`,
    )
    .join('');
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kaynak denetimi — ${e(report.pack?.id ?? 'geçersiz paket')}</title>
<style>${STYLE}</style></head><body>
<h1>Kaynak denetimi ve eczacı inceleme raporu</h1>
${head}
<div class="banner"><strong>Bu rapor bilimsel onay değildir.</strong><ul>${report.disclaimer.map((d) => `<li>${e(d)}</li>`).join('')}</ul></div>
<p>Özet: ${e(s.claims)} iddia · ${e(s.sources)} kaynak · ${e(s.items)} kart/karar · ${e(s.errors)} hata · ${e(s.warnings)} uyarı · ${e(s.infos)} bilgi · kaynak metni doğrulanan: ${e(s.textMatchVerified)} · eczacı onay kaydı olan iddia: ${e(s.pharmacistRecordsPresent)}</p>
${shape}${general}
<h2>İddialar</h2>${report.claims.map(claimHtml).join('') || '<p class="none">İddia yok.</p>'}
<h2>Kartlar ve kararlar</h2>${items || '<p class="none">Kart/karar yok.</p>'}
<h2>Kaynaklar</h2>${sources || '<p class="none">Kaynak yok.</p>'}
</body></html>
`;
}
