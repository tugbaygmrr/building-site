# ELEVA — Yaşamı Yükselten Yapılar

Kurgusal bir lüks konut ve gayrimenkul geliştirme markası için tek sayfalık,
scroll odaklı bir deneyim. Arayüz tamamen Türkçedir. Next.js 15 App Router,
TypeScript, Tailwind CSS v4, GSAP + ScrollTrigger ve Lenis smooth scroll.

Açılışta loading/preloader ekranı **yoktur**; ziyaretçi doğrudan hero'ya iner
ve giriş animasyonu ilk karede başlar.

```bash
npm install
npm run dev -- -p 4000   # http://localhost:4000
npm run build && npm start
```

## Öne çıkan davranış: scroll ile sürülen hero videosu

`components/home/HeroScrollVideo.tsx` içindeki video **hiçbir zaman
oynatılmaz** — `autoplay` yoktur, `paused` her zaman `true` kalır. Bunun
yerine `currentTime` değeri her animasyon karesinde yazılır:

1. ScrollTrigger (`scrub: true`) bölümün ilerlemesini bir **hedef zamana**
   çevirir.
2. Bir `requestAnimationFrame` döngüsü, görüntülenen zamanı bu hedefe doğru
   `lerp` ile yumuşatır — ham scroll değerini videoya doğrudan yazmak
   kare atlamalarına yol açar.
3. Delta bir kareden (~1/30 sn) küçükse ya da decoder hâlâ `seeking`
   durumundaysa kare atlanır; bu, boştayken decoder'ın yorulmasını önler.

`duration` yalnızca `loadedmetadata` sonrasında güvenilir kabul edilir; o ana
kadar poster görseli bölümü taşır. `prefers-reduced-motion`, düşük çekirdekli
cihazlar ve `saveData` bağlantılarında video hiç mount edilmez — aynı düzen
poster ile render edilir, dolayısıyla layout shift oluşmaz.

### Gecikme: en kritik ayar

Sabit bir lerp katsayısı, **scroll hızıyla orantılı** bir gecikme üretir.
Ölçüldüğünde hızlı bir flick'te video ~3.4 saniye geride kalıyordu; sonuç
olarak videonun son %40'ı ancak hero ekrandan kayıp gittikten sonra
oynuyordu. Çözüm iki parçalı:

1. **Uyarlanabilir takip** — aradaki fark büyüdükçe daha sert yaklaşır
   (`ease = min(0.85, 0.28 + |fark| * 0.3)`). Küçük farklarda hâlâ yumuşak
   süzülür, büyük farklarda birkaç kare içinde kapanır.
2. **Video, pinlenen aralığın %60'ında biter** (`VIDEO_COMPLETE_AT`). Kalan
   %40, son kareyi ekranda tutar ve bir sonraki bölüme devreder.

Ayrıca `if (video.seeking) return;` koruması kaldırıldı: makul görünüyor ama
decoder meşgulken her kareyi atlayıp scrubber'ı aç bırakıyor. Seek sırasında
`currentTime` atamak bekleyen seek'i yeniden hedefler — scrubber'ın istediği
davranış tam olarak budur.

Doğrulanmış davranış (headless Chrome, CDP ile gerçek wheel olayları) —
**hero ekranı tam kaplarken ulaşılan en ileri kare**:

| scroll profili | önce | sonra |
| --- | --- | --- |
| yavaş (120px / 60ms) | %100 | %100 |
| hızlı (400px / 30ms) | %60 | **%99** |
| çok hızlı (800px / 16ms) | — | **%97** |

Yukarı scroll'da video geri sarar; `paused` her zaman `true` kalır.

## Yapı

```
app/            layout (fontlar, metadata, JSON-LD), page (kod bölmeli bölümler)
components/
  layout/       Header · Footer · SmoothScroll · RouteTransition
  home/         Hero · Manifesto · Philosophy · FeaturedProjects ·
                HorizontalGallery · Numbers · Process · Statement · ContactCTA
  ui/           MagneticButton · CustomCursor · SplitText · SectionLabel
lib/            gsap (plugin kaydı + settleStatic) · utils
data/           projects · gallery · process adımları
scripts/        make-images.sh
```

## Medya

Tüm görseller ve videolar yereldir; harici bir CDN'e bağımlılık yoktur.
Kaynak render'lar `source/` altındadır:

| dosya | içerik |
| --- | --- |
| `source/interior.mp4` | 1280×720 / 24fps — 10 sn kesintisiz iç mekân çekimi |
| `source/terrace.mp4` | 1280×720 / 24fps — teras ve havuz |

> **WhatsApp'tan geçmiş kopyayı kaynak olarak kullanmayın.** O sürüm
> 832×464'e düşürülmüş ve yeniden sıkıştırılmıştır; yukarıda kaybedilen
> çözünürlüğü hiçbir encode ayarı geri getiremez.

Hero videosu **her iki kaynağın birleşimidir**: önce iç mekân tek çekimi
(koridor → mutfak → şömine → merdiven → silüet), ardından teras ve havuz.
Scroll, dairenin tamamını dolaşıp suda biter. Yalnızca `interior.mp4`
kullanmak havuzu tamamen düşürür — settin en tanınır karesi odur.

İki klip sert kesme yerine 0.6 sn'lik bir `xfade` ile birleştirilir: scrub
edilen bir videoda izleyici playhead'i kendisi kontrol ettiği için tam ek
yerinde durabilir, sert kesme orada bir hata gibi okunur.

- `public/videos/hero.mp4` — 1120×720, 19.4 sn, **24 fps native**, CRF 16,
  `veryslow`, `unsharp=3:3:1.0`, **8 karede bir keyframe** (~0.33 sn). 12.3 MB.
- `public/videos/hero-mobile.mp4` — aynı biçim, CRF 27. 3.8 MB.

### Kalite/akıcılık dengesi ölçümle bulundu

Scrub her seek'te decode ettiği için **decode maliyeti bitrate'i takip eder**;
dosya boyutu bunun vekili. Hero bölümünde ortalama kare süresi (3 tekrarın
medyanı, üretim derlemesi):

| dosya | boyut | kare süresi |
| --- | --- | --- |
| CRF 18, g6 | 12.0 MB | 17 ms (akıcı) |
| **CRF 16, g8, veryslow** | **12.3 MB** | **17 ms (akıcı)** |
| CRF 15, g6 | 17.0 MB | 34 ms (kasıyor) |
| CRF 13, g4 | 26.3 MB | 30 ms + yavaş buffer |

Bütçe ~12 MB. O bütçede kaliteyi maksimize etmenin üç yolu kullanıldı:

- **Kare interpolasyonu kaldırıldı.** Önceki sürüm `minterpolate` ile 48 fps'e
  çıkarılıyordu; bu, bit bütçesinin yarısını sentetik karelere harcıyordu.
  Bırakınca aynı boyutta CRF 17 → 16 inebildi ve tüm kareler gerçek.
- **`-preset veryslow` + `-g 8`** aynı dosya boyutunda ~2 CRF kademesi
  kazandırıyor (ölçüldü: CRF 16 @ 12.3 MB, CRF 18 @ 12.0 MB ile aynı akıcılık).
- Keyframe yine sık: seek en yakın keyframe'den ileri decode eder, varsayılan
  ~250 karelik GOP'ta scrub takılır.

> **Ölçüm tuzağı:** ilk denemelerde büyük dosyalar "hızlı" çıkıyordu çünkü
> ölçüm video daha inerken başlıyordu. `jank-test.mjs` artık `video.buffered`
> süreyi tamamen kapsayana kadar bekliyor. Tek koşu da yeterli değil —
> aynı dosya iki koşuda 34 ms ve 18 ms verebiliyor; dönüşümlü 3 tekrar şart.

Ayrıca `HeroScrollVideo` artık **seek hızını dosyanın kare hızıyla sınırlıyor**
(`MIN_SEEK_INTERVAL_MS`). rAF döngüsü 60 Hz çalışıyordu, yani 24 fps'lik bir
dosyadan saniyede ~60 seek isteniyordu; yeni kare üretmeyen bu isteklerin
yarısından fazlası boşa decode'du.

Render'lar sağ altta sabit konumlu bir jeneratör filigranı (✦) taşır —
kaynakta yaklaşık x 1135-1200, y 568-625. Her iki betik de sağdan 160px
kırparak (`crop=1120:720:0:0`) filigranı tamamen çıkarır. `delogo` denendi
ancak altındaki pikselleri tahmin ettiği için yumuşak bir iz bırakıyordu;
kırpma iz bırakmıyor ve `object-cover` zaten çoğu viewport oranında kenarları
kesiyordu. Bu yüzden `make-images.sh` içindeki yatay kare genişlikten sürülür
(`in_w:in_w*9/16`) — 1120px artık 1280 genişliğinde bir 16:9 veremez.

```bash
bash scripts/make-video.sh
```

- `public/images/*.jpg` — kaynak klipten üretilir:

```bash
bash scripts/make-images.sh
```

Betiğin başındaki kare haritası hangi saniyenin hangi mekâna denk geldiğini
belgeler; gerçek fotoğraflar geldiğinde aynı dosya adlarıyla değiştirin.

## Animasyon kuralları

- Her animasyon `gsap.context()` içinde kurulur ve unmount'ta `revert()` edilir.
- Lenis, GSAP'ın kendi ticker'ı tarafından sürülür (iki ayrı rAF döngüsü
  scrub'da bir kare gecikme yaratır); ScrollTrigger konumu Lenis'ten okur.
- **Reveal hedeflerine inline `transform` verilmez.** Başlangıç durumu
  yalnızca `opacity: 0` ile kurulur, transform'un tek sahibi GSAP'tır.
  Animasyonu atlayan her kod yolu (özellikle `prefers-reduced-motion`)
  `settleStatic()` çağırmak zorundadır, aksi hâlde içerik kalıcı olarak
  görünmez kalır.
- Hero girişi mount anında, kısa bir gecikmeyle çalışır; önünde perde
  olmadığı için animasyon ilk görülen şeydir.
- `prefers-reduced-motion` açıkken: pinlenen bölümler (projeler, süreç) düz
  listeye döner, yatay galeri dikey akar, sayaçlar son değerini gösterir.

## Erişilebilirlik

Semantik bölüm/başlık hiyerarşisi, "İçeriğe geç" bağlantısı, dekoratif
katmanlarda `aria-hidden`, split-text başlıklarda okunur `aria-label`,
klavye ile kapanan mobil menü ve `Organization` JSON-LD.
