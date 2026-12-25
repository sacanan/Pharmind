import type { ReactTestInstance, ReactTestRenderer } from 'react-test-renderer';
import { LabFlow } from '../../prototype/ui/LabFlow';
import { act, create, has, press, texts } from '../../test-support/rtr';

const mockStorage = {
  getItem: jest.fn(async () => null),
  setItem: jest.fn(async () => undefined),
  removeItem: jest.fn(async () => undefined),
  multiGet: jest.fn(async () => []),
  multiSet: jest.fn(async () => undefined),
  getAllKeys: jest.fn(async () => []),
  clear: jest.fn(async () => undefined),
};
jest.mock('@react-native-async-storage/async-storage', () => ({ __esModule: true, default: mockStorage }));

const mount = (): ReactTestRenderer => {
  let r!: ReactTestRenderer;
  act(() => {
    r = create(<LabFlow />);
  });
  return r;
};
const all = (r: ReactTestRenderer): string => texts(r.root);
// Kısa görsel etiket yerine erişilebilir düğme adını sınar.
const pressByLabel = (r: ReactTestRenderer, label: string): void => {
  const button = r.root.findAll((n) => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0];
  if (!button) throw new Error(`Kutu düğmesi yok: ${label}`);
  act(() => void button.props.onPress());
};
const storageCalls = (): number => Object.values(mockStorage).reduce((n, f) => n + f.mock.calls.length, 0);

describe('Kutuyu Çevir akışı', () => {
  beforeEach(() => Object.values(mockStorage).forEach((f) => f.mockClear()));

  it('Lab hub bütün yedi modülü erişilebilir adlarıyla sunar; mini oyun açıklaması korunur', () => {
    const r = mount();
    const sections = [
      ['Oyna', ['Magnezyum mini oyunları', 'Kutuyu Çevir', 'Ürün Düellosu']],
      ['Keşfet', ['Dermokozmetik Akademisi', 'Bonus Bilgiler']],
      ['Ustalaş', ['Eczane Tezgâhı', 'Satış Akademisi']],
    ] as const;
    for (const [tab, labels] of sections) {
      const target = r.root.findAll(n => n.props.accessibilityRole === 'tab' && n.props.accessibilityLabel === tab && typeof n.props.onPress === 'function')[0];
      expect(target).toBeDefined();
      act(() => void target.props.onPress());
      for (const label of labels) {
        expect(r.root.findAll(n => n.props.accessibilityRole === 'button' && n.props.accessibilityLabel === label && typeof n.props.onPress === 'function').length).toBeGreaterThan(0);
      }
    }
    const play = r.root.findAll(n => n.props.accessibilityRole === 'tab' && n.props.accessibilityLabel === 'Oyna' && typeof n.props.onPress === 'function')[0];
    act(() => void play.props.onPress());
    pressByLabel(r, 'Magnezyum mini oyunları');
    expect(has(r, 'Başla')).toBe(true);
    expect(all(r)).toContain('Beş kısa etkinlik');
  });

  it('kutuyu çevirince arka etiket görünür, geri çevirince ön yüz; demo ibaresi her zaman var', () => {
    const r = mount();
    pressByLabel(r, 'Kutuyu Çevir');
    expect(all(r)).toContain('KURGUSAL DEMO ETİKET');
    expect(all(r)).toContain('A · Gündüz + Gece · 600 TL');
    expect(all(r)).not.toContain('80 mg magnezyum (elementel)');
    pressByLabel(r, 'A kutusunu çevir');
    expect(all(r)).toContain('80 mg magnezyum (elementel), 2 mg B6');
    expect(all(r)).not.toContain('A · Gündüz + Gece · 600 TL');
    pressByLabel(r, 'A kutusunu ön yüze çevir');
    expect(all(r)).toContain('A · Gündüz + Gece · 600 TL');
    pressByLabel(r, 'B kutusunu çevir');
    expect(all(r)).toContain('B6 eklenmemiş');
  });

  it('ön yüzde kutu adedi görünür; sonraki turda etiketler açılıp kapanır ve çevrilmiş yüz korunur', () => {
    const r = mount();
    pressByLabel(r, 'Kutuyu Çevir');
    expect(all(r)).toMatch(/60\s+tablet/);
    expect(all(r)).toMatch(/30\s+tablet/);
    pressByLabel(r, 'A kutusunu çevir');
    press(r, 'İkisi eşit');
    press(r, 'Devam');
    expect(all(r)).not.toContain('80 mg magnezyum (elementel)');
    press(r, 'Etiketleri tekrar incele');
    expect(all(r)).toContain('80 mg magnezyum (elementel)');
    press(r, 'Etiketleri gizle');
    expect(all(r)).not.toContain('80 mg magnezyum (elementel)');
  });

  it('üç tur: doğru yanıtlar, geri bildirim, eksik B6 isteme ve toplam; depolama/gezinti yok', () => {
    const r = mount();
    pressByLabel(r, 'Kutuyu Çevir');
    press(r, 'İkisi eşit');
    expect(all(r)).toContain('80 + 120 = 200 mg');
    press(r, 'Devam');
    press(r, 'A günde 5 TL daha pahalı');
    expect(all(r)).toContain('600 TL / 30 gün = 20 TL');
    press(r, 'Devam');
    press(r, 'Henüz hesaplanamaz');
    press(r, 'Devam');
    expect(all(r)).toContain('Toplamı hesaplamak için iki bilgiyi de iste');
    expect(all(r)).not.toContain('= 7 mg');
    press(r, 'Evdeki ürünün etiketini sor');
    expect(all(r)).toContain('Bir tablette 4 mg B6 yazıyor.');
    expect(all(r)).not.toContain('= 7 mg');
    press(r, 'Günde kaç tane kullandığını sor');
    expect(all(r)).toContain('2 + 1 + 4 = 7 mg');
    expect(all(r)).toContain('Güvenlilik kararı');
    press(r, 'Sonucu gör');
    expect(all(r)).toContain('3 turun 3 tanesini doğru');
    expect(all(r)).toContain('Danışana söylenecek cümle');
    expect(storageCalls()).toBe(0);
  });

  it('yanlış yanıtlar açıklayıcı ipucu verir; cevaplandıktan sonra seçenekler kilitlenir', () => {
    const r = mount();
    pressByLabel(r, 'Kutuyu Çevir');
    press(r, 'B kutusu');
    expect(all(r)).toContain('Yanlış');
    expect(all(r)).toContain('yalnızca gece tabletiyle');
    expect(has(r, 'A kutusu')).toBe(false); // kilitli
    press(r, 'Devam');
    press(r, 'A günde 5 TL daha ucuz');
    expect(all(r)).toContain('Kutuda kaç günlük çift var?');
    press(r, 'Devam');
    press(r, '3 mg');
    expect(all(r)).toContain('Evdeki ürünün etiketi');
    press(r, 'Devam');
    press(r, 'Evdeki ürünün etiketini sor');
    press(r, 'Günde kaç tane kullandığını sor');
    press(r, 'Sonucu gör');
    expect(all(r)).toContain('3 turun 0 tanesini doğru');
  });

  it('"Tekrar oyna" sıfırlar; "Lab girişine dön" mevcut girişi açar ve beş etkinlik hâlâ oynanabilir', () => {
    const r = mount();
    pressByLabel(r, 'Kutuyu Çevir');
    press(r, 'İkisi eşit');
    press(r, 'Devam');
    press(r, 'A günde 5 TL daha pahalı');
    press(r, 'Devam');
    press(r, 'Henüz hesaplanamaz');
    press(r, 'Devam');
    press(r, 'Evdeki ürünün etiketini sor');
    press(r, 'Günde kaç tane kullandığını sor');
    press(r, 'Sonucu gör');
    press(r, 'Tekrar oyna');
    expect(all(r)).toContain('Tur 1 / 3');
    press(r, 'Kapat');
    expect(all(r)).toContain('Bugün ne öğrenelim?');
    pressByLabel(r, 'Magnezyum mini oyunları');
    press(r, 'Başla');
    expect(all(r)).toContain('Tüm magnezyum tuzları aynı oranda emilir.');
    expect(storageCalls()).toBe(0);
  });

  it('arayüz bileşenleri erişilebilir: düğmeler rol ve etiket taşır, dokunma hedefi azami değil', () => {
    const r = mount();
    pressByLabel(r, 'Kutuyu Çevir');
    const buttons = r.root.findAll((n: ReactTestInstance) => n.props.accessibilityRole === 'button' && typeof n.props.onPress === 'function');
    expect(buttons.length).toBeGreaterThan(4);
    for (const b of buttons) expect(typeof b.props.accessibilityLabel).toBe('string');
  });
});
