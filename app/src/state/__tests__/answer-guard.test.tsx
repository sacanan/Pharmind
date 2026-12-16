/**
 * `answer()` koruması: etkin ilgili oturum yoksa ya da kart sıradaki kart değilse history'ye hiçbir şey
 * yazılmaz. Gerçek ProgressProvider; yalnızca AsyncStorage ve içerik listesi sahte (sentetik kartlar yalnızca burada).
 */
import { createElement, useEffect } from 'react';
import { act, create, flush, type ReactTestRenderer } from '../../test-support/rtr';
import type { Card } from '../../core/types';
import { PROGRESS_KEY } from '../../core/storage';
import { temelPlayableCards } from '../../content';
import { ProgressProvider, useStore } from '../progress-context';

const mockStore = new Map<string, string>();
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: async (k: string) => (mockStore.has(k) ? (mockStore.get(k) as string) : null),
    setItem: async (k: string, v: string) => void mockStore.set(k, v),
    removeItem: async (k: string) => void mockStore.delete(k),
  },
}));

jest.mock('../../content', () => {
  const actual = jest.requireActual('../../content');
  const deep: unknown[] = [];
  return { ...actual, __esModule: true, derinlesPlayableCards: deep, derinlesMasteryCards: deep };
});
const mockDeep = (jest.requireMock('../../content') as { derinlesPlayableCards: unknown[] }).derinlesPlayableCards;

const deepCard = (i: number): Card => ({
  id: `g-${i}`,
  level: 'derinles',
  conceptIds: ['gx'],
  prompt: `q${i}`,
  options: ['A', 'B'],
  correctIndex: 0,
  explanation: '',
  source: 'test (sentetik)',
  reviewedAt: '2026-11-01',
  status: 'demo',
});

type Store = ReturnType<typeof useStore>;
let store: Store;
let renderer: ReactTestRenderer | null = null;
function Probe() {
  const s = useStore();
  useEffect(() => {
    store = s;
  });
  return null;
}
async function mount() {
  await act(async () => {
    renderer = create(createElement(ProgressProvider, null, createElement(Probe)));
  });
  await flush();
}
const saved = () => JSON.parse(mockStore.get(PROGRESS_KEY) ?? 'null');
const histLen = () => store.progress.history.length;
const run = async (fn: () => void) => {
  await act(async () => fn());
  await flush();
};

beforeEach(() => {
  mockDeep.length = 0;
  mockDeep.push(deepCard(0), deepCard(1), deepCard(2), deepCard(3));
});
afterEach(() => {
  act(() => renderer?.unmount());
  renderer = null;
  mockStore.clear();
});

describe('answer(): etkin ilgili oturum olmadan yazmaz', () => {
  it('Temel oturum yokken Temel cevabı yazılmaz', async () => {
    await mount();
    await run(() => store.answer(temelPlayableCards[0], true, 'none', 'temel'));
    expect(histLen()).toBe(0);
    expect(mockStore.get(PROGRESS_KEY)).toBeUndefined();
  });

  it('varsayılan tür (Temel) ile oturumsuz çağrı yazmaz', async () => {
    await mount();
    await run(() => store.answer(temelPlayableCards[0], true, 'none'));
    expect(histLen()).toBe(0);
  });

  it('Derinleş oturumu yokken Derinleş cevabı yazılmaz; yalnızca Temel oturumu açıkken de yazılmaz', async () => {
    await mount();
    await run(() => store.startSession());
    await run(() => store.answer(deepCard(0), true, 'none', 'derinles'));
    expect(histLen()).toBe(0);
  });

  it('yanlış oturum türü: Temel oturumu açıkken Derinleş kartı Temel olarak cevaplanamaz (ve tersi)', async () => {
    await mount();
    await run(() => store.startSession());
    await run(() => store.answer(deepCard(0), true, 'none', 'temel'));
    expect(histLen()).toBe(0);
    await run(() => void store.startDerinlesSession('gx'));
    const first = store.derinlesSession!.cardIds[0];
    const temelCard = store.session!.cardIds[0];
    const tCard = temelPlayableCards.find((c) => c.id === temelCard)!;
    await run(() => store.answer(tCard, true, 'none', 'derinles')); // Temel kartı Derinleş oturumuna
    expect(histLen()).toBe(0);
    expect(first).toMatch(/^g-/);
  });

  it('beklenmeyen cardId (sırası gelmemiş veya oturum dışı kart) yazmaz', async () => {
    await mount();
    await run(() => void store.startDerinlesSession('gx'));
    const ids = store.derinlesSession!.cardIds;
    const second = mockDeep.find((c) => (c as Card).id === ids[1]) as Card;
    await run(() => store.answer(second, true, 'none', 'derinles')); // sırası gelmedi
    await run(() => store.answer(temelPlayableCards[0], true, 'none', 'derinles')); // oturum dışı
    expect(histLen()).toBe(0);
    expect(store.derinlesSession!.results).toHaveLength(0);
  });

  it('çift dokunuş: aynı kartın ikinci cevabı yazılmaz', async () => {
    await mount();
    await run(() => void store.startDerinlesSession('gx'));
    const c = mockDeep.find((x) => (x as Card).id === store.derinlesSession!.cardIds[0]) as Card;
    await act(async () => {
      store.answer(c, true, 'none', 'derinles');
      store.answer(c, true, 'none', 'derinles');
    });
    await flush();
    expect(histLen()).toBe(1);
    expect(saved().history).toHaveLength(1);
  });

  it('tamamlanmış oturuma geç cevap yazılmaz ve günlük tamamlanma tekrarlanmaz', async () => {
    await mount();
    await run(() => void store.startDerinlesSession('gx'));
    const ids = [...store.derinlesSession!.cardIds];
    for (const id of ids) {
      const c = mockDeep.find((x) => (x as Card).id === id) as Card;
      await run(() => store.answer(c, true, 'none', 'derinles'));
    }
    expect(histLen()).toBe(ids.length);
    const days = [...store.progress.completedDays];
    const c0 = mockDeep.find((x) => (x as Card).id === ids[0]) as Card;
    await run(() => store.answer(c0, true, 'none', 'derinles'));
    expect(histLen()).toBe(ids.length);
    expect(store.progress.completedDays).toEqual(days);
  });
});

describe('answer(): günlük hedef eşiği (Derinleş ≥ 3 kart)', () => {
  it.each([
    [1, false],
    [2, false],
    [3, true],
    [4, true],
  ])('%i kartlık tam Derinleş oturumu: hedef tamamlanır mı → %s', async (n, goal) => {
    mockDeep.length = 0;
    for (let i = 0; i < n; i++) mockDeep.push(deepCard(i));
    await mount();
    await run(() => void store.startDerinlesSession('gx'));
    for (const id of [...store.derinlesSession!.cardIds]) {
      const c = mockDeep.find((x) => (x as Card).id === id) as Card;
      await run(() => store.answer(c, false, 'none', 'derinles')); // doğruluk şartı yok
    }
    expect(histLen()).toBe(n);
    expect(store.progress.completedDays.length).toBe(goal ? 1 : 0);
    expect(store.session).toBeNull(); // Temel oturum etkilenmez
  });

  it('0 kartta oturum açılmaz, hiçbir şey yazılmaz', async () => {
    mockDeep.length = 0;
    await mount();
    let opened = true;
    await run(() => {
      opened = store.startDerinlesSession('gx');
    });
    expect(opened).toBe(false);
    expect(store.derinlesSession).toBeNull();
    expect(histLen()).toBe(0);
    expect(store.progress.completedDays).toEqual([]);
  });
});
