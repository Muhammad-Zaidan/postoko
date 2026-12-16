// Category knowledge base. Each category carries Indonesian copy fragments
// tuned to how sellers in that niche actually talk on Instagram. Detection
// scores every category, so the order only breaks ties (specific first).

export const CATEGORIES = [
  {
    id: 'muslim',
    label: 'Fashion Muslim',
    emoji: '🧕',
    re: /\b(hijab|jilbab|kerudung|pashmina|khimar|bergo|gamis|abaya|mukena|koko|sarung|peci|tunik|syar'?i|ciput|bergo)\b/i,
    tags: ['hijabstyle', 'hijabmurah', 'gamismurah', 'muslimfashion', 'hijabers', 'outfithijab', 'modestfashion'],
    benefits: ['Jatuh dan flowy, nyaman dipakai seharian', 'Adem dan tidak menerawang', 'Mudah dibentuk, nggak perlu banyak jarum', 'Cocok buat kerja, kuliah, sampai kondangan'],
    audience: 'Kak',
    hooks: ['Hijab andalan buat tampil rapi tanpa ribet ✨', "Outfit syar'i yang tetap stylish? Bisa banget!", 'Sudah punya yang ini belum, Kak?'],
    site: { headline: 'Tampil anggun, tetap nyaman', about: 'koleksi busana muslim yang nyaman dipakai dan tetap stylish untuk setiap momen' },
  },
  {
    id: 'sepatu',
    label: 'Sepatu & Sandal',
    emoji: '👟',
    re: /\b(sepatu|sneakers?|sandal|sendal|slip ?on|loafers?|heels|flat ?shoes|boots?|wedges|pantofel|selop)\b/i,
    tags: ['sepatumurah', 'sneakerslokal', 'sepatuwanita', 'sepatupria', 'ootdshoes', 'localbrand'],
    benefits: ['Sol empuk, kaki nggak gampang pegal', 'Ringan dipakai jalan seharian', 'Desain gampang di-mix and match', 'Jahitan rapi dan kuat'],
    audience: 'Kak',
    hooks: ['Langkah makin pede pakai ini 👟', 'Sepatu yang nyaman itu investasi, setuju?', 'Satu pasang, cocok buat banyak outfit!'],
    site: { headline: 'Melangkah lebih nyaman, setiap hari', about: 'alas kaki yang nyaman, awet, dan gampang dipadukan dengan gaya apa pun' },
  },
  {
    id: 'tas',
    label: 'Tas & Dompet',
    emoji: '👜',
    re: /\b(tas|totebag|tote ?bag|ransel|backpack|sling ?bag|handbag|dompet|wallet|pouch|clutch|waist ?bag|selempang)\b/i,
    tags: ['tasmurah', 'taswanita', 'tasselempang', 'totebag', 'bagaddict', 'taslokal'],
    benefits: ['Muat banyak tapi tetap ringkas', 'Banyak sekat, barang rapi nggak berantakan', 'Bahan kokoh dan awet', 'Model timeless, nggak lekang tren'],
    audience: 'Kak',
    hooks: ['Tas yang muat semua kebutuhanmu 👜', 'Bawa barang banyak tapi tetap kece? Ini jawabannya', 'Upgrade gaya cuma modal satu tas!'],
    site: { headline: 'Bawa semuanya, tetap bergaya', about: 'tas dan dompet fungsional dengan desain yang tak lekang waktu' },
  },
  {
    id: 'hpaksesoris',
    label: 'Aksesoris HP',
    emoji: '📱',
    re: /\b(case|casing|softcase|hardcase|tempered|anti ?gores|screen ?guard|charger|kabel data|cable|powerbank|power ?bank|holder hp|tripod|ring ?light|adaptor)\b/i,
    tags: ['aksesorishp', 'casinghp', 'casehp', 'chargerhp', 'gadgetmurah', 'aksesorisgadget'],
    benefits: ['Presisi, pas di perangkat', 'Melindungi HP dari benturan dan goresan', 'Kualitas awet, nggak gampang rusak', 'Desain simpel yang bikin HP makin cakep'],
    audience: 'Kak',
    hooks: ['HP kesayangan juga butuh perlindungan 📱', 'Small upgrade, big difference!', 'Biar HP makin awet dan makin keren'],
    site: { headline: 'Lindungi & lengkapi gadget kamu', about: 'aksesoris HP berkualitas yang presisi, awet, dan bikin gadget makin nyaman dipakai' },
  },
  {
    id: 'elektronik',
    label: 'Elektronik & Gadget',
    emoji: '🔌',
    re: /\b(headset|earphone|earbuds?|tws|headphone|speaker|bluetooth|smartwatch|mouse|keyboard|laptop|monitor|kamera|camera|cctv|router|flashdisk|ssd|hdd|lampu led|kipas|blender|rice cooker|setrika|vacuum|dispenser|smart ?tv|proyektor|printer)\b/i,
    tags: ['elektronikmurah', 'gadget', 'gadgetmurah', 'techreview', 'elektronik', 'alatelektronik'],
    benefits: ['Performa stabil untuk pemakaian harian', 'Hemat daya dan awet', 'Mudah dipakai, langsung plug and play', 'Desain ringkas dan praktis'],
    audience: 'Kak',
    hooks: ['Teknologi yang bikin hidup lebih praktis ⚡', 'Spek oke, harga bersahabat 🔥', 'Gadget yang wajib ada di meja kamu'],
    site: { headline: 'Teknologi praktis untuk hidup lebih mudah', about: 'elektronik dan gadget pilihan dengan performa andal dan harga bersahabat' },
  },
  {
    id: 'beauty',
    label: 'Kecantikan & Skincare',
    emoji: '💄',
    re: /\b(serum|toner|moisturi[sz]er|sunscreen|sunblock|facial ?wash|cleanser|masker wajah|sheet mask|lipstick|lip ?(cream|tint|matte|balm)|cushion|foundation|bedak|loose powder|eyeliner|mascara|blush ?on|skincare|bodycare|body ?(lotion|wash|scrub|serum)|parfum|perfume|eau de|edp|edt|shampoo|sampo|conditioner|hair ?(oil|serum|tonic|mask)|sabun|whitening|glowing|niacinamide|retinol|kosmetik|make ?up|kutek|nail polish)\b/i,
    tags: ['skincare', 'skincareroutine', 'skincaremurah', 'makeupmurah', 'beautyhacks', 'glowingskin', 'racunskincare'],
    benefits: ['Tekstur ringan dan cepat meresap', 'Nyaman untuk pemakaian rutin', 'Hasil makin terasa dengan pemakaian teratur', 'Kemasan praktis, mudah dipakai'],
    audience: 'Beauties',
    hooks: ['Rahasia glowing yang nggak perlu mahal ✨', 'Self-care time! Kamu pantas dapat yang terbaik 💖', 'Racun cantik minggu ini, siap-siap checkout!'],
    site: { headline: 'Rawat dirimu, rayakan cantikmu', about: 'produk kecantikan dan perawatan diri pilihan untuk rutinitas self-care kamu' },
  },
  {
    id: 'makanan',
    label: 'Makanan & Minuman',
    emoji: '🍪',
    re: /\b(keripik|kripik|snack|cemilan|camilan|kue|cookies|brownies|cake|roti|sambal|bumbu|frozen ?food|nugget|sosis|bakso|dimsum|madu|cokelat|coklat|makaroni|basreng|seblak|mie|bakmi|rendang|abon|dendeng|kurma|granola|keju|kacang|permen|jelly|puding|pudding)\b/i,
    tags: ['kuliner', 'cemilanmurah', 'jajanan', 'makananenak', 'kulinerindonesia', 'snackenak', 'camilan', 'foodie'],
    benefits: ['Rasa nagih, sekali coba pasti repeat order', 'Dibuat dari bahan pilihan', 'Cocok untuk teman ngemil atau oleh-oleh', 'Dikemas rapat biar tetap higienis'],
    audience: 'Kak',
    hooks: ['Awas nagih! 🤤', 'Teman ngemil paling setia sudah datang 🍪', 'Laper mata? Laper beneran? Ini solusinya!'],
    site: { headline: 'Rasa juara, bikin nagih', about: 'makanan dan camilan dari bahan pilihan, dibuat dengan resep yang bikin kamu repeat order' },
  },
  {
    id: 'ibubayi',
    label: 'Ibu & Bayi',
    emoji: '🍼',
    re: /\b(bayi|baby|balita|newborn|popok|diapers?|stroller|gendongan|botol susu|dot bayi|empeng|mpasi|perlengkapan bayi|jumper|bedong|baju anak)\b/i,
    tags: ['perlengkapanbayi', 'babyshop', 'momlife', 'ibuanak', 'mpasi', 'bajubayi', 'babyessentials'],
    benefits: ['Bahan lembut dan aman untuk kulit si kecil', 'Praktis, bikin urusan Bunda lebih ringan', 'Sudah dipercaya banyak Bunda', 'Mudah dicuci dan cepat kering'],
    audience: 'Bunda',
    hooks: ['Untuk si kecil, cuma yang terbaik 💕', 'Bunda, ini dia barang wajib di rumah!', 'Bikin si kecil nyaman, Bunda pun tenang'],
    site: { headline: 'Nyaman untuk si kecil, tenang untuk Bunda', about: 'perlengkapan ibu dan bayi yang lembut, aman, dan praktis' },
  },
  {
    id: 'dapur',
    label: 'Rumah & Dapur',
    emoji: '🏠',
    re: /\b(panci|wajan|teflon|pisau|talenan|spatula|sendok|garpu|piring|mangkok|mangkuk|gelas|mug|tumbler|botol minum|lunch ?box|kotak makan|toples|rak|organizer|keranjang|gantungan|sprei|seprai|bed ?cover|bantal|guling|selimut|handuk|karpet|keset|gorden|tirai|lampu tidur|vas|dekorasi|hiasan|jam dinding|cermin|alat masak|alat dapur|kitchen|storage box)\b/i,
    tags: ['perabotrumah', 'alatdapur', 'homedecor', 'dekorasirumah', 'kitchenware', 'rumahminimalis', 'organizerrumah'],
    benefits: ['Bikin rumah lebih rapi dan estetik', 'Material kuat untuk pemakaian lama', 'Mudah dibersihkan', 'Hemat tempat, cocok untuk rumah minimalis'],
    audience: 'Kak',
    hooks: ['Rumah rapi, hati happy 🏠', 'Upgrade rumah jadi lebih estetik tanpa renovasi!', 'Barang kecil yang bikin urusan rumah jauh lebih gampang'],
    site: { headline: 'Rumah rapi, hidup lebih nyaman', about: 'perlengkapan rumah dan dapur yang fungsional, awet, dan estetik' },
  },
  {
    id: 'minuman',
    label: 'Minuman & Kopi',
    emoji: '☕',
    re: /\b(kopi|coffee|espresso|arabika|arabica|robusta|cold ?brew|drip ?bag|teh|tea|matcha|susu|milk|minuman|sirup|syrup|jus|juice|boba|cokelat bubuk|coklat bubuk|bubuk minuman|gula aren cair)\b/i,
    tags: ['kopi', 'ngopi', 'coffeelover', 'kopilokal', 'kopiindonesia', 'minumankekinian', 'coffeetime', 'ngopidirumah'],
    benefits: ['Rasa seimbang, nikmat diminum kapan saja', 'Bisa dinikmati panas atau dingin', 'Dari bahan pilihan', 'Praktis untuk stok di rumah atau kantor'],
    audience: 'Kak',
    hooks: ['Ngopi dulu biar makin semangat ☕', 'Teman kerja dan begadang terbaik!', 'Sruput nikmatnya, rasakan bedanya'],
    site: { headline: 'Seduh nikmatnya setiap hari', about: 'kopi dan minuman pilihan dengan rasa yang konsisten, dari bahan berkualitas' },
  },
  {
    id: 'kesehatan',
    label: 'Kesehatan',
    emoji: '🌿',
    re: /\b(vitamin|suplemen|supplement|herbal|jamu|minyak (kayu putih|telon|zaitun|but)|masker medis|termometer|tensimeter|kolagen|collagen|probiotik|habbatussauda|spirulina|whey|protein)\b/i,
    tags: ['hidupsehat', 'kesehatan', 'herbal', 'suplemen', 'healthylifestyle', 'jagaimun'],
    benefits: ['Bantu dukung rutinitas sehatmu', 'Bahan pilihan', 'Praktis dikonsumsi setiap hari', 'Kemasan rapi dan higienis'],
    audience: 'Kak',
    hooks: ['Sehat itu investasi paling berharga 🌿', 'Jaga tubuh tetap fit di tengah kesibukan!', 'Rutinitas sehat dimulai dari sini'],
    site: { headline: 'Sehat dimulai dari pilihan kecil', about: 'produk kesehatan pilihan untuk mendukung gaya hidup sehat setiap hari' },
  },
  {
    id: 'olahraga',
    label: 'Olahraga & Outdoor',
    emoji: '🏃',
    re: /\b(gym|fitness|yoga|matras|dumbbell|barbel|raket|badminton|bola|futsal|jersey|sepeda|camping|tenda|carrier|hiking|outdoor|renang|kacamata renang|skipping|resistance band|treadmill)\b/i,
    tags: ['olahraga', 'fitnessindonesia', 'workout', 'sportwear', 'hidupaktif', 'outdoorindonesia'],
    benefits: ['Bikin latihan lebih maksimal', 'Kuat dan stabil dipakai intens', 'Nyaman, menyerap keringat', 'Ringan dan mudah dibawa'],
    audience: 'Kak',
    hooks: ['No excuse, waktunya gerak! 💪', 'Gear tepat, latihan makin semangat', 'Sehat dan aktif dimulai hari ini'],
    site: { headline: 'Gear tepat, performa maksimal', about: 'perlengkapan olahraga dan outdoor yang kuat, nyaman, dan siap menemani aktivitasmu' },
  },
  {
    id: 'otomotif',
    label: 'Otomotif',
    emoji: '🏍️',
    re: /\b(motor|mobil|helm|spion|knalpot|oli|ban|velg|jok|cover (motor|mobil)|aki|wiper|sarung jok|dashboard|parfum mobil|kampas)\b/i,
    tags: ['otomotif', 'aksesorismotor', 'aksesorismobil', 'modifikasimotor', 'sparepartmotor', 'otomotifindonesia'],
    benefits: ['Presisi dan mudah dipasang', 'Material tahan panas dan cuaca', 'Bikin kendaraan makin kece', 'Kualitas terjaga'],
    audience: 'Gan',
    hooks: ['Kendaraan kesayangan wajib tampil maksimal 🏍️', 'Upgrade tunggangan tanpa bikin kantong bolong!', 'Riders, ini dia yang kalian cari'],
    site: { headline: 'Tunggangan kece, perjalanan aman', about: 'aksesoris dan sparepart otomotif yang presisi dan tahan lama' },
  },
  {
    id: 'aksesoris',
    label: 'Perhiasan & Aksesoris',
    emoji: '💍',
    re: /\b(kalung|gelang|cincin|anting|giwang|bros|jam tangan|kacamata|sunglasses|ikat pinggang|belt|jepit rambut|bando|scrunchie|perhiasan)\b/i,
    tags: ['aksesoriswanita', 'perhiasan', 'aksesorismurah', 'jewelry', 'ootdaccessories'],
    benefits: ['Detail cantik yang bikin outfit naik level', 'Cocok jadi hadiah spesial', 'Ringan dan nyaman dipakai', 'Finishing rapi dan berkilau'],
    audience: 'Kak',
    hooks: ['Detail kecil yang bikin beda ✨', 'Sentuhan akhir sempurna untuk outfit kamu', 'Hadiah manis untuk diri sendiri atau orang tersayang 💝'],
    site: { headline: 'Detail kecil, kesan besar', about: 'aksesoris dan perhiasan dengan detail cantik untuk melengkapi gayamu' },
  },
  {
    id: 'fashion',
    label: 'Fashion',
    emoji: '👕',
    re: /\b(kaos|t-?shirt|tshirt|kemeja|blouse|atasan|dress|rok|skirt|celana|jeans|jogger|chino|cargo|hoodie|sweater|jaket|jacket|cardigan|outer|blazer|piyama|daster|setelan|one ?set|kulot|legging|tank ?top|crop ?top|polo|kebaya|batik|baju|pakaian|kaos kaki)\b/i,
    tags: ['ootd', 'ootdindo', 'fashionwanita', 'fashionpria', 'bajumurah', 'localbrand', 'outfitideas', 'racunfashion'],
    benefits: ['Bahan adem, nyaman dipakai seharian', 'Jahitan rapi, nggak gampang melar', 'Model simpel, gampang dipadupadankan', 'Cutting pas di badan'],
    audience: 'Kak',
    hooks: ['Outfit andalan buat segala suasana ✨', 'Tampil kece nggak harus mahal!', 'Siap jadi favorit di lemari kamu'],
    site: { headline: 'Tampil kece setiap hari', about: 'pakaian dengan bahan nyaman dan model yang gampang dipadupadankan' },
  },
  {
    id: 'hobi',
    label: 'Hobi & Mainan',
    emoji: '🧸',
    re: /\b(mainan|toys?|lego|puzzle|boneka|figure|figurine|action figure|diecast|drone|board ?game|rubik|slime|alat lukis|cat air|kanvas lukis|benang rajut|crochet|origami|model kit|gundam)\b/i,
    tags: ['mainananak', 'toys', 'hobi', 'collector', 'mainanedukasi', 'diy'],
    benefits: ['Seru dan bikin betah berjam-jam', 'Bahan aman dan tidak mudah rusak', 'Cocok buat kado', 'Asah kreativitas dan fokus'],
    audience: 'Kak',
    hooks: ['Waktunya main dan berkreasi! 🎨', 'Hobi jalan, happy dapet 🧸', 'Kado paling seru ada di sini'],
    site: { headline: 'Main, berkreasi, bahagia', about: 'mainan dan perlengkapan hobi yang seru, aman, dan cocok jadi hadiah' },
  },
  {
    id: 'atk',
    label: 'Buku & Alat Tulis',
    emoji: '📚',
    re: /\b(buku|novel|komik|notebook|planner|jurnal|journal|pulpen|pena|pensil|stabilo|highlighter|sticker|stiker|binder|kertas|alat tulis|stationery|washi tape)\b/i,
    tags: ['alattulis', 'stationery', 'bukumurah', 'studygram', 'journaling', 'bookstagram'],
    benefits: ['Bikin belajar dan kerja makin semangat', 'Kualitas kertas dan tinta oke', 'Desain lucu dan aesthetic', 'Pas buat pelajar dan pekerja'],
    audience: 'Kak',
    hooks: ['Produktif itu lebih seru kalau alatnya lucu ✏️', 'Teman belajar paling setia!', 'Racun stationery minggu ini 📚'],
    site: { headline: 'Produktif jadi lebih menyenangkan', about: 'buku dan alat tulis pilihan untuk belajar, bekerja, dan berkarya' },
  },
  {
    id: 'pet',
    label: 'Perlengkapan Hewan',
    emoji: '🐾',
    re: /\b(kucing|cat food|anjing|dog food|pasir kucing|whiskas|royal canin|kandang|hewan|pet|ikan hias|aquarium|akuarium|burung)\b/i,
    tags: ['catlovers', 'kucinglucu', 'petshop', 'petlovers', 'pecintakucing', 'makanankucing'],
    benefits: ['Disukai anabul', 'Praktis dan higienis', 'Bikin anabul betah dan happy', 'Kualitas terjamin'],
    audience: 'Kak',
    hooks: ['Anabul happy, kamu pun happy 🐾', 'Hadiah kecil buat si gemoy di rumah!', 'Pecinta anabul wajib punya ini'],
    site: { headline: 'Semua untuk anabul kesayangan', about: 'perlengkapan hewan peliharaan yang disukai anabul dan bikin kamu tenang' },
  },
];

export const GENERAL = {
  id: 'umum',
  label: 'Produk Pilihan',
  emoji: '🛍️',
  tags: ['jualanonline', 'belanjaonline', 'onlineshop', 'olshopindonesia', 'produklokal'],
  benefits: ['Kualitas terjaga, sesuai foto', 'Harga bersahabat', 'Dikemas aman dan rapi', 'Cocok dipakai sendiri atau jadi hadiah'],
  audience: 'Kak',
  hooks: ['Produk favorit pelanggan kami ✨', 'Yang ini lagi banyak dicari!', 'Kualitas oke, harga bikin senyum 😍'],
  site: { headline: 'Produk pilihan, harga bersahabat', about: 'produk pilihan dengan kualitas terjaga dan pelayanan yang ramah' },
};

const byId = Object.fromEntries([...CATEGORIES, GENERAL].map((c) => [c.id, c]));
export const getCategory = (id) => byId[id] || GENERAL;

/** Score every category against marketplace category + name (strong) and description (weak). */
export function detectCategory(product) {
  const strong = `${product.category || ''} ${product.name || ''}`;
  const weak = (product.description || '').slice(0, 400);
  let best = GENERAL;
  let bestScore = 0;
  for (const c of CATEGORIES) {
    const re = new RegExp(c.re.source, 'gi');
    const score = (strong.match(re) || []).length * 3 + (weak.match(re) || []).length;
    if (score > bestScore) {
      best = c;
      bestScore = score;
    }
  }
  return best;
}

/** Dominant category of a whole store — used for site copy and catalog posts. */
export function detectStoreCategory(products) {
  const count = {};
  for (const p of products) {
    const c = detectCategory(p);
    count[c.id] = (count[c.id] || 0) + 1;
  }
  const [top] = Object.entries(count).sort((a, b) => b[1] - a[1]);
  return getCategory(top?.[0]);
}
