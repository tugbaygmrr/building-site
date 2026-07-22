export type Project = {
  id: string;
  index: number;
  name: string;
  location: string;
  city: string;
  year: string;
  type: string;
  description: string;
  units: string;
  image: string;
  accent: string;
};

/**
 * Imagery lives in `public/images` and is generated from the source
 * walkthrough clip by `scripts/make-images.sh`. When real photography is
 * delivered, drop it in at the same paths (or repoint `image` here) —
 * nothing else in the app needs to change.
 */
export const projects: Project[] = [
  {
    id: "eleva-one",
    index: 1,
    name: "Eleva One",
    location: "Kuruçeşme, İstanbul",
    city: "İstanbul",
    year: "2024",
    type: "Rezidans Kulesi",
    description:
      "Boğaz'a inen yamaçta tek kütle. Eleva One'ın salonları tam boy camla köprüye açılır; kat yükseklikleri manzaranın ufuk çizgisine göre belirlendi. Akşam gizli kornişten gelen ışık, iç mekânı suyun rengiyle aynı tona getirir.",
    units: "84 konut",
    image:
      "/images/project-eleva-one.jpg",
    accent: "#C4A27B",
  },
  {
    id: "vela-villa",
    index: 2,
    name: "Vela Villa",
    location: "Yalıkavak, Bodrum",
    city: "Bodrum",
    year: "2023",
    type: "Otantik Villa",
    description:
      "Ege'nin kireç sıvasını, kemerli nişini ve moloz taş duvarını çağdaş bir planla yeniden kuran altı villa. Salon tek hamlede terasa uzanır; kütle öğle güneşine kapanır, gün batımına açılır.",
    units: "6 villa",
    image:
      "/images/project-vela.jpg",
    accent: "#D8D2C8",
  },
  {
    id: "armon-villas",
    index: 3,
    name: "Armon Villas",
    location: "Gündoğan Koyu, Bodrum",
    city: "Bodrum",
    year: "2025",
    type: "Özel Villa",
    description:
      "Kayalık kıyıya inen dokuz teras, dokuz villa. Her biri kendi havuzunu ve zeytin gölgesini taşır. Taş istinat duvarları araziyi düzleştirmek yerine eğimi plana çevirir; hiçbir villa diğerinin denizini kesmez.",
    units: "9 villa",
    image:
      "/images/project-armon.jpg",
    accent: "#8A8781",
  },
  {
    id: "noma-living",
    index: 4,
    name: "Noma Living",
    location: "Bayraklı, İzmir",
    city: "İzmir",
    year: "2026",
    type: "Karma Yaşam",
    description:
      "Körfeze bakan yamaçta kademeli bir kütle. Noma'da her konutun toprağı var: teraslar zeytin ve defneyle ekilir, en alt kot atölyelere ve kamusal avluya ayrılır. Binaların arasındaki boşluk, binalar kadar önemli sayılır.",
    units: "160 konut · 12 atölye",
    image:
      "/images/project-noma.jpg",
    accent: "#A37F4E",
  },
];

export type GalleryItem = {
  id: string;
  src: string;
  orientation: "portrait" | "landscape";
  caption: string;
  meta: string;
  rotate: number;
};

export const galleryItems: GalleryItem[] = [
  {
    id: "g1",
    src: "/images/gallery-01.jpg",
    orientation: "portrait",
    caption: "Eleva One — Atrium",
    meta: "İstanbul / 2024",
    rotate: -1.5,
  },
  {
    id: "g2",
    src: "/images/gallery-02.jpg",
    orientation: "landscape",
    caption: "Vela — Deniz Terası",
    meta: "Bodrum / 2023",
    rotate: 1.2,
  },
  {
    id: "g3",
    src: "/images/gallery-03.jpg",
    orientation: "portrait",
    caption: "Armon — Zeytin Avlusu",
    meta: "Bodrum / 2025",
    rotate: 2,
  },
  {
    id: "g4",
    src: "/images/gallery-04.jpg",
    orientation: "landscape",
    caption: "Noma — Kamusal Zemin",
    meta: "İzmir / 2026",
    rotate: -1,
  },
  {
    id: "g5",
    src: "/images/gallery-05.jpg",
    orientation: "portrait",
    caption: "Eleva One — Işık Kuyusu",
    meta: "İstanbul / 2024",
    rotate: 1.6,
  },
  {
    id: "g6",
    src: "/images/gallery-06.jpg",
    orientation: "landscape",
    caption: "Vela — Taş Detayı",
    meta: "Bodrum / 2023",
    rotate: -2,
  },
  {
    id: "g7",
    src: "/images/gallery-07.jpg",
    orientation: "portrait",
    caption: "Armon — Gölge Çizgisi",
    meta: "Bodrum / 2025",
    rotate: 1,
  },
];

export type ProcessStep = {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  body: string;
  image: string;
};

export const processSteps: ProcessStep[] = [
  {
    id: "vision",
    number: "01",
    title: "Vizyon",
    subtitle: "Araziyi okumak",
    body: "Her proje bir arsa etüdüyle değil, bir yer okumasıyla başlar. Rüzgârın yönü, gölgenin saati, komşu dokunun ölçeği. Yapı henüz çizilmeden önce nerede duracağına karar verilir.",
    image:
      "/images/process-vision.jpg",
  },
  {
    id: "design",
    number: "02",
    title: "Tasarım",
    subtitle: "Işığı planlamak",
    body: "Plan şeması, ışığın gün içindeki hareketine göre kurulur. Yaşam alanları güneşi takip eder, servis hacimleri gölgede kalır. Malzeme kararları bu aşamada verilir, sonradan değil.",
    image:
      "/images/process-design.jpg",
  },
  {
    id: "construction",
    number: "03",
    title: "İnşa",
    subtitle: "Detayı korumak",
    body: "Şantiye, tasarımın seyreltildiği yer değildir. Kendi ekibimizle, kendi tedarik zincirimizle çalışırız; çizimdeki derz aralığı sahada da aynı kalır.",
    image:
      "/images/process-construction.jpg",
  },
  {
    id: "life",
    number: "04",
    title: "Yaşam",
    subtitle: "Teslimden sonrası",
    body: "Teslim bir bitiş değil, başlangıç. Yapı yönetimi, peyzajın olgunlaşması ve on yıllık malzeme takibi ELEVA sorumluluğunda kalır.",
    image:
      "/images/process-life.jpg",
  },
];

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  project: string;
  year: string;
};

/**
 * Placeholder copy for a fictional brand. Each quote is tied to a real detail
 * from the project it references — the olive trees at Armon, the stone joints
 * at Vela, the workshops under the flats at Noma — so the section reads as
 * evidence rather than as praise. Swap wholesale when real quotes exist.
 */
export const testimonials: Testimonial[] = [
  {
    id: "t1",
    quote:
      "Üç yıldır buradayım ve hâlâ sabah ışığının salonda nereye düştüğüne bakıyorum. Bir daire seçtiğimi sanıyordum; meğer bir gün ritmi seçmişim.",
    name: "Deniz Aksoy",
    project: "Eleva One",
    year: "2024",
  },
  {
    id: "t2",
    quote:
      "Teslimden sonra kaybolmadılar. İkinci yaz, taş cephenin derzlerini kimse söylemeden gelip yenilediler.",
    name: "Mert Bilgin",
    project: "Vela Villa",
    year: "2023",
  },
  {
    id: "t3",
    quote:
      "Mimarla arazide üç kez yürüdük. Villanın nereye oturacağına sonunda zeytin ağaçları karar verdi.",
    name: "Elif Turan",
    project: "Armon Villas",
    year: "2025",
  },
  {
    id: "t4",
    quote:
      "Bu yıl taşındık. Atölyem evimin iki kat altında; Noma'da işe gitmek merdiven inmek demek.",
    name: "Can Erdoğan",
    project: "Noma Living",
    year: "2026",
  },
];

export const navLinks = [
  { label: "Projeler", href: "#projects" },
  { label: "Hakkımızda", href: "#about" },
  { label: "Felsefe", href: "#philosophy" },
  { label: "İletişim", href: "#contact" },
];
