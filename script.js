/* =========================================================
   temuyol — script.js
   1) Ayarlar            4) Şəkil mühərriki (real foto + AI)
   2) Kataloq məlumatı   5) Səbət, sifariş, axtarış, qeydiyyat
   3) Məhsul generatoru
   ========================================================= */

const CATALOG_SIZE = 2000;
const PAGE_SIZE = 25;

/* ---------- 1. ŞƏKİL AYARLARI ----------
   Açarları saytda "🖼️ Şəkil ayarları" düyməsindən daxil et.
   Onlar yalnız sənin brauzerində (localStorage) saxlanılır, koda yazılmır. */
const IMAGE_CONFIG = {
  pexelsCacheDays: 7,        // Pexels nəticələri neçə gün yadda qalsın
  pexelsPerType: 80,         // hər məhsul növü üçün neçə fərqli foto
  aiModel: "zimage",         // Pollinations modeli
  aiWidth: 768,
  aiHeight: 576,
  maxParallelLoads: 3        // eyni anda neçə foto yüklənsin (Wikimedia limitinə görə)
};

/* Öz şəklini qoymaq istəsən: məhsul kodu → şəkil ünvanı.
   Məs: "TMY-0001": "images/palto.jpg" */
const CUSTOM_PHOTOS = {};

const CATEGORIES = [
  { id: "all", name: "Hamısı", icon: "🛍️" },
  { id: "qadin", name: "Qadın", icon: "👗" },
  { id: "usaq", name: "Uşaq", icon: "🧸" },
  { id: "elektronika", name: "Elektronika", icon: "🎧" },
  { id: "gadget", name: "Gadget", icon: "⌚" },
  { id: "heyvan", name: "Ev Heyvanları", icon: "🐾" },
  { id: "ayaqqabi", name: "Ayaqqabı & Çanta", icon: "👠" },
  { id: "ev-metbex", name: "Ev & Mətbəx", icon: "🏠" },
  { id: "gozellik", name: "Gözəllik & Baxım", icon: "✨" },
  { id: "idman", name: "İdman & Outdoor", icon: "⚡" }
];

/* ---------- 2. KATALOQ ----------
   Hər məhsul növünün ÖZ fotoları var və hər fotonun yanında rəngi yazılıb.
   Məhsulun adı fotoya görə qurulur, ona görə ad və şəkil həmişə uyğundur.
     "pexels:ID"      → pexels.com fotosu
     "wiki:a/ab/Fayl" → Wikimedia Commons fotosu
   photos boşdursa, o növ yalnız Pexels açarı daxil ediləndə kataloqa düşür. */
const CATALOG_TYPES = {
  "qadin": [
    {
      name: "Midi Don", query: "midi dress woman", adj: ["Zərif", "Yay", "Axşam"], price: [35, 145],
      photos: [
        ["pexels:18953353", "Narıncı"],
        ["pexels:9725049", "Sarı"],
        ["pexels:18335728", "Bordo"],
        ["pexels:31018995", "Çəhrayı"],
        ["pexels:17901631", "Naxışlı"],
        ["pexels:15238818", "Mərcan"],
        ["pexels:25945183", "Nöqtəli"]
      ]
    },
    {
      name: "Toxunma Kardiqan", query: "knitted cardigan", adj: ["Yumşaq", "Klassik", "Rahat"], price: [30, 95],
      photos: [
        ["pexels:9603624", "Bej"],
        ["pexels:6276043", "Boz"],
        ["pexels:9323857", "Krem"],
        ["pexels:5712104", "Yaşıl"],
        ["pexels:14641422", "Ağ"]
      ]
    },
    {
      name: "Şifon Bluz", query: "chiffon blouse", adj: ["Zərif", "Yüngül", "Şıq"], price: [18, 60],
      photos: [
        ["pexels:30416961", "Çəhrayı"],
        ["pexels:7716939", "Mavi"],
        ["pexels:14247257", "Yaşıl"],
        ["pexels:14196299", "Ağ"],
        ["pexels:26161212", "Qara"]
      ]
    },
    {
      name: "Palto", query: "woman coat", adj: ["Klassik", "Payız", "Uzun"], price: [70, 190],
      photos: [
        ["wiki:b/b5/Woman_wearing_trench_coat.jpg", "Bej"],
        ["wiki:d/da/Jokul_(Unsplash).jpg", "Göy"]
      ]
    },
    {
      name: "Yüksək Bel Şalvar", query: "high waisted pants", adj: ["Rahat", "Klassik", "Gündəlik"], price: [25, 75],
      photos: [
        ["pexels:13568592", "Qara"],
        ["pexels:7462348", "Ağ"],
        ["pexels:19821704", "Bej"],
        ["pexels:34216380", "Qara"],
        ["pexels:7861091", "Ağ"],
        ["pexels:20817030", "Qara"]
      ]
    },
    {
      name: "İpək Şərf", query: "silk scarf", adj: ["Zərif", "Naxışlı", "Hədiyyəlik"], price: [15, 55],
      photos: [
        ["pexels:36455711", "Sarı"],
        ["pexels:3204622", "Çəhrayı"],
        ["pexels:36455709", "Narıncı"],
        ["pexels:25524049", "Qara"],
        ["pexels:2120584", "Rəngarəng"]
      ]
    },
    {
      name: "Blazer Pencək", query: "woman blazer", adj: ["Klassik", "Oversize", "Ofis"], price: [45, 140],
      photos: [
        ["pexels:7691041", "Çəhrayı"],
        ["pexels:8367851", "Qırmızı"],
        ["pexels:4816596", "Qəhvəyi"],
        ["pexels:3609704", "Mavi"],
        ["pexels:8484005", "Yaşıl"],
        ["pexels:8483838", "Ağ"]
      ]
    },
    {
      name: "Plisse Ətək", query: "pleated skirt", adj: ["Zərif", "Uzun", "Dalğalı"], price: [25, 80],
      photos: [
        ["pexels:13214674", "Yaşıl"],
        ["pexels:15206532", "Qara"],
        ["pexels:32174990", "Çəhrayı"],
        ["pexels:19871704", "Göy"],
        ["pexels:28497012", "Gümüşü"]
      ]
    },
    {
      name: "Kətan Sarafan", query: "linen dress", adj: ["Yay", "Təbii", "Yüngül"], price: [30, 90],
      photos: [
        ["pexels:20661810", "Bej"],
        ["pexels:8198047", "Ağ"]
      ]
    },
    {
      name: "Triko Kostyum", query: "woman tracksuit", adj: ["Rahat", "İdman", "Gündəlik"], price: [35, 110],
      photos: []
    },
  ],
  "usaq": [
    {
      name: "Uşaq Arabası", query: "baby stroller", adj: ["Yüngül", "Qatlanan", "Səyahət"], price: [95, 260],
      photos: [
        ["wiki:2/22/Stroller&baby,japan.JPG", "Bənövşəyi"],
        ["wiki:0/0e/BabyCarriage_20210711_130332.jpg", "Qara"]
      ]
    },
    {
      name: "Taxta Konstruktor", query: "wooden toy blocks", adj: ["İnkişafetdirici", "Rəngarəng", "Təhlükəsiz"], price: [12, 45],
      photos: [
        ["wiki:4/41/Read'_Spelled_out_in_wooden_learning_blocks_with_stacked_blocks_in_the_background._-_51070730562.jpg", "Hərfli"],
        ["wiki:b/bc/A_pile_of_alphabet_wooden_blocks.jpg", "Əlifbalı"],
        ["wiki:0/0c/What_More_Do_You_Need_to_Play_With_than_Wooden_Blocks?_(4881765204).jpg", "Təbii"]
      ]
    },
    {
      name: "Yumşaq Ayı Oyuncaq", query: "teddy bear", adj: ["Sevimli", "Hədiyyəlik", "Klassik"], price: [12, 55],
      photos: [
        ["wiki:b/be/Teddy_Bear_-_9.jpg", "Qəhvəyi"],
        ["wiki:5/54/Teddy_bear_on_the_window_sill_01.jpg", "Ağ"],
        ["wiki:9/91/Teddy_bear_toys_collection.jpg", "Tünd Qəhvəyi"]
      ]
    },
    {
      name: "Körpə Geyimi", query: "baby clothes", adj: ["Pambıq", "Yumşaq", "Gündəlik"], price: [10, 40],
      photos: [
        ["wiki:e/eb/Ik_brul_voor_oranje_baby_bodysuit,_Oude_Pekela_(2019)_02.jpg", "Narıncı"],
        ["wiki:1/13/A_rainbow_baby_romper_-_geograph.org.uk_-_6455312.jpg", "Göy"]
      ]
    },
    {
      name: "Akvarel Rəsm Dəsti", query: "watercolor paint set", adj: ["Məktəbli", "Yaradıcı", "Parlaq"], price: [8, 35],
      photos: [
        ["wiki:1/1b/Set_of_watercolor_paints_-_Ariel_Waldman.jpg", "Rəngarəng"],
        ["wiki:6/6f/Prang_Watercolors.jpg", "Qara Qutulu"]
      ]
    },
    {
      name: "Məktəb Çantası", query: "school backpack kids", adj: ["Ortopedik", "Yüngül", "Geniş"], price: [20, 75],
      photos: [
        ["wiki:b/ba/A_school_Bag.jpg", "Boz"],
        ["wiki:8/89/QWSTION_BACKPACK_WASHED-BLACK_Front.jpg", "Qrafit"]
      ]
    },
    {
      name: "Pazl Dəsti", query: "jigsaw puzzle", adj: ["Məntiqi", "Ailəvi", "İnkişafetdirici"], price: [8, 35],
      photos: [
        ["wiki:c/c3/Red_jigsaw_puzzle_pieces_2.jpg", "Qırmızı"],
        ["wiki:0/0a/Red_jigsaw_puzzle_piece_on_green_pieces.jpg", "Yaşıl"],
        ["wiki:6/6b/Red_jigsaw_puzzle_pieces.jpg", "Qırmızı"]
      ]
    },
    {
      name: "Üçtəkərli Skuter", query: "kids scooter", adj: ["Yüngül", "Möhkəm", "Təhlükəsiz"], price: [30, 95],
      photos: [
        ["wiki:c/c9/Kick_scooter.JPG", "Qırmızı"]
      ]
    },
    {
      name: "Körpə Beşiyi", query: "baby crib", adj: ["Zərif", "Yumşaq", "Rahat"], price: [90, 260],
      photos: [
        ["wiki:e/e7/Basinet_and_teddy_bear_mobile_(Unsplash).jpg", "Boz"]
      ]
    },
    {
      name: "Robot Oyuncaq", query: "toy robot", adj: ["Retro", "Mexaniki", "Hədiyyəlik"], price: [15, 70],
      photos: [
        ["wiki:f/fd/Tin_toy_robot_(25405001885).jpg", "Firuzəyi"]
      ]
    },
  ],
  "elektronika": [
    {
      name: "Simsiz Qulaqlıq", query: "wireless headphones", adj: ["Stereo", "Hi-Fi", "Yüngül"], price: [35, 220],
      photos: [
        ["wiki:8/81/Headphones_(56330).jpg", "Qara"],
        ["wiki:a/a8/Headphones_on_a_loudspeaker_(Unsplash).jpg", "Qəhvəyi"],
        ["wiki:f/ff/OMNI_image4.png", "Mat Qara"]
      ]
    },
    {
      name: "Mexaniki Klaviatura", query: "mechanical keyboard", adj: ["RGB", "Oyun", "Pro"], price: [55, 190],
      photos: [
        ["wiki:6/68/Lingbao_JIGUANSHI_Mechanical_Gaming_Keyboard.jpg", "Qızılı"],
        ["wiki:7/7f/Beautiful_Mechanical_Keyboard.jpg", "Ağ-Qara"],
        ["wiki:d/df/Mechanical_keyboard_example.jpg", "Qara"]
      ]
    },
    {
      name: "Oyun Siçanı", query: "gaming mouse", adj: ["RGB", "Erqonomik", "Dəqiq"], price: [19, 85],
      photos: [
        ["wiki:c/c8/Razer_abyssus_gaming_mouse_.jpg", "Qara"],
        ["wiki:3/3c/Mouse_Trust_Gaming_GXT_105.jpg", "Yaşıl İşıqlı"],
        ["wiki:5/5a/Logitech_MX518_Gaming_Mouse_(4777334208).jpg", "Boz"]
      ]
    },
    {
      name: "Bluetooth Kalonka", query: "bluetooth speaker", adj: ["Portativ", "Güclü", "Səyahət"], price: [25, 160],
      photos: [
        ["wiki:e/e1/Bluetooth_speaker_NBY-18_P8041745.jpg", "Qara"],
        ["wiki:f/f9/JBL_Flip_bluetooth_speaker.jpg", "Mavi"]
      ]
    },
    {
      name: "Veb Kamera", query: "webcam", adj: ["Full HD", "Mikrofonlu", "Ofis"], price: [30, 150],
      photos: [
        ["wiki:5/55/Webcam_01.jpg", "Qara"],
        ["wiki:5/54/Logitech_Brio_301_webcam_HS1.jpg", "Qrafit"]
      ]
    },
    {
      name: "USB-C Hub Adapter", query: "usb c hub", adj: ["Kompakt", "Çoxportlu", "Səyahət"], price: [25, 110],
      photos: [
        ["wiki:5/5b/USB_C_Hub.png", "Qara"],
        ["wiki:c/cb/Anker_PowerExpand_8-in-1-2186.jpg", "Boz"]
      ]
    },
    {
      name: "Masa Lampası", query: "desk lamp", adj: ["Əyilən", "Klassik", "Ofis"], price: [19, 75],
      photos: [
        ["wiki:f/fa/A_desk_lamp.jpg", "Qara"]
      ]
    },
    {
      name: "Studiya Mikrofonu", query: "studio microphone", adj: ["Kondensator", "Pro", "Podkast"], price: [60, 250],
      photos: [
        ["wiki:e/e8/Silver_and_black_studio_microphone_condenser.jpg", "Gümüşü"],
        ["wiki:3/36/Microphone_in_Saarbrücken_(Unsplash).jpg", "Qara"]
      ]
    },
    {
      name: "TWS Qulaqcıq", query: "wireless earbuds", adj: ["Mini", "Yüngül", "Stereo"], price: [25, 160],
      photos: [
        ["wiki:9/90/ActiveSound_wireless_earbuds_by_Hykker_(POJM200483).jpg", "Ağ"]
      ]
    },
    {
      name: "Oyun Qulaqlığı", query: "gaming headset", adj: ["Mikrofonlu", "Pro", "Rahat"], price: [45, 210],
      photos: [
        ["wiki:6/6f/Sound_BlasterX_H5_Gaming_Headset.jpg", "Qara"]
      ]
    },
  ],
  "gadget": [
    {
      name: "Smart Saat", query: "smart watch", adj: ["Ağıllı", "Suya Davamlı", "Fitnes"], price: [45, 240],
      photos: [
        ["wiki:b/b0/Smartwatch-828786.jpg", "Gümüşü"],
        ["wiki:6/6c/PineTime_smartwatch.jpg", "Qara"],
        ["wiki:f/f4/Huawei_Smartwatch_Fit_2.jpg", "Boz"]
      ]
    },
    {
      name: "Powerbank", query: "power bank", adj: ["Sürətli", "20000mAh", "Kompakt"], price: [25, 95],
      photos: [
        ["wiki:7/75/Portable_power_bank.jpg", "Ağ"],
        ["wiki:e/ef/SAMSUNG_BATTERY_PACK_(POWER_BANK)_EB-PG850.jpg", "Gümüşü"]
      ]
    },
    {
      name: "Simsiz Şarj Stansiyası", query: "wireless charger phone", adj: ["Sürətli", "Nazik", "Stolüstü"], price: [19, 80],
      photos: [
        ["wiki:7/7c/Wireless_Charger_white_front.jpg", "Ağ"],
        ["wiki:7/77/Gigaset_Wireless_Fast_Charger,_Winschoten_(2020)_06.jpg", "Qara"]
      ]
    },
    {
      name: "Bədən Tərəzisi", query: "bathroom scale", adj: ["Dəqiq", "Nazik", "Rəqəmsal"], price: [20, 75],
      photos: [
        ["wiki:3/3d/Soehnle_bathroom_scales-1430.jpg", "Bej"],
        ["wiki:5/5d/Bathroom_Scale_(4517197776).jpg", "Krem"]
      ]
    },
    {
      name: "Mini Cib Proyektoru", query: "mini projector", adj: ["Portativ", "HD", "Səyahət"], price: [90, 240],
      photos: [
        ["wiki:b/bf/Seeser_front_view.jpg", "Gümüşü"],
        ["wiki:3/33/AAXATech_P1_Pico_Projector_2009.jpg", "Qara"]
      ]
    },
    {
      name: "Əşya İzləyici", query: "airtag tracker", adj: ["Mini", "Bluetooth", "Suya Davamlı"], price: [25, 70],
      photos: [
        ["wiki:b/b8/Airtag_-_8.jpg", "Ağ"],
        ["wiki:4/4c/Airtag_-_5.jpg", "Ağ-Gümüşü"]
      ]
    },
    {
      name: "Fitness Qolbaq", query: "fitness tracker band", adj: ["Yüngül", "Suya Davamlı", "Ağıllı"], price: [25, 110],
      photos: [
        ["wiki:4/4e/Huawei_Smartwatch_(Band_4).jpg", "Qara"],
        ["wiki:3/35/Google_Fitbit_Air_-_1.jpg", "Boz"]
      ]
    },
    {
      name: "Kamera Gimbal Stabilizator", query: "camera gimbal", adj: ["3 Oxlu", "Pro", "Kompakt"], price: [110, 240],
      photos: [
        ["wiki:5/5d/DJI_OSMO_camera_and_gimbal.jpg", "Qara"]
      ]
    },
    {
      name: "Telefon Tutacağı", query: "phone stand desk", adj: ["Stolüstü", "Dayanıqlı", "Mini"], price: [14, 40],
      photos: [
        ["wiki:f/ff/IPhone_in_a_wooden_phone_holder_(43636842001).jpg", "Taxta"],
        ["wiki:2/25/A_phone_holder.jpg", "Sarı"]
      ]
    },
  ],
  "heyvan": [
    {
      name: "İt Yatağı", query: "dog bed", adj: ["Yumşaq", "Ortopedik", "Yuyulan"], price: [30, 120],
      photos: [
        ["wiki:b/bd/Small_dog_in_doggy_bed.jpg", "Boz"],
        ["wiki:e/ee/Washable_Dog_Beds_(248152059).jpg", "Açıq Boz"]
      ]
    },
    {
      name: "Pişik Dırmanma Evciyi", query: "cat tree", adj: ["Çoxmərtəbəli", "Möhkəm", "Yumşaq"], price: [60, 135],
      photos: [
        ["wiki:e/e8/Homemade_cat_tree.jpg", "Bej"]
      ]
    },
    {
      name: "Ağıllı Yem Paylayıcı", query: "automatic pet feeder", adj: ["Avtomatik", "Səssiz", "Çipli"], price: [60, 135],
      photos: [
        ["wiki:a/a4/Futterautomat_mit_RFID_-_pet_feeder,_cat_feeder,_RFID_controlled.JPG", "Ağ"]
      ]
    },
    {
      name: "Yavaş Yemə Qabı", query: "dog bowl", adj: ["Sürüşməyən", "Asan Yuyulan", "Praktik"], price: [9, 30],
      photos: [
        ["wiki:7/7c/Green_Spiral_Slow_Feeder_Dog_Bowl.jpg", "Yaşıl"]
      ]
    },
    {
      name: "İt Oyuncaq Topu", query: "dog ball toy", adj: ["Davamlı", "İnteraktiv", "Yüngül"], price: [9, 25],
      photos: [
        ["wiki:d/db/Dog_ball_and_Chihuahua_2026-05-03.jpg", "Mavi-Yaşıl"],
        ["wiki:b/b0/Black_dog_with_yellow_ball_on_grass.jpg", "Sarı"],
        ["wiki:c/c4/Dog_and_Ball.jpg", "Sarı"]
      ]
    },
    {
      name: "Heyvan Daşıma Çantası", query: "pet carrier bag", adj: ["Səyahət", "Nəfəsalan", "Yüngül"], price: [30, 110],
      photos: [
        ["wiki:6/64/Cat_in_soft_side_cat_carrier.jpg", "Tünd Boz"],
        ["wiki:3/38/Ruffit_Dog_Carrier.jpg", "Qara"]
      ]
    },
    {
      name: "Tük Təmizləyən Daraq", query: "pet grooming brush", adj: ["Yumşaq", "Praktik", "Paslanmaz"], price: [9, 35],
      photos: [
        ["wiki:a/a8/Dog_brush.JPG", "Qara"]
      ]
    },
    {
      name: "Pişik Qum Qabı", query: "cat litter box", adj: ["Qapalı", "Qoxusuz", "Müasir"], price: [25, 110],
      photos: [
        ["wiki:4/48/Modkat_Cat_Litter_Box_White_by_Modko.jpg", "Ağ"]
      ]
    },
    {
      name: "Avtomatik Su Fontanı", query: "cat water fountain", adj: ["Səssiz", "Filtrli", "Elektrik"], price: [30, 95],
      photos: []
    },
    {
      name: "LED İşıqlı Xalta", query: "dog collar", adj: ["Tənzimlənən", "Davamlı", "Gecə"], price: [9, 35],
      photos: []
    },
  ],
  "ayaqqabi": [
    {
      name: "Dikdaban Ayaqqabı", query: "high heels", adj: ["Şıq", "Klassik", "Axşam"], price: [45, 165],
      photos: [
        ["pexels:26850888", "Bordo"],
        ["pexels:17826424", "Qara"],
        ["pexels:34294446", "Mavi"],
        ["pexels:41295572", "Qırmızı"],
        ["pexels:17739666", "Qara"]
      ]
    },
    {
      name: "Çapraz Çanta", query: "crossbody bag", adj: ["Gündəlik", "Kompakt", "Şıq"], price: [25, 110],
      photos: [
        ["pexels:6211599", "Qəhvəyi"],
        ["pexels:7159432", "Qara"],
        ["pexels:10605356", "Naxışlı"],
        ["pexels:8419164", "Qara"]
      ]
    },
    {
      name: "Krossovka", query: "sneakers", adj: ["Rahat", "Gündəlik", "Yüngül"], price: [45, 165],
      photos: [
        ["pexels:1027130", "Qırmızı"],
        ["pexels:15398044", "Ağ"],
        ["pexels:13450843", "Göy"],
        ["pexels:31064307", "Yaşıl"],
        ["pexels:11962269", "Qara"],
        ["pexels:29548615", "Boz-Sarı"],
        ["pexels:13560373", "Ağ"],
        ["pexels:28953577", "Tünd Göy"]
      ]
    },
    {
      name: "Klassik Lofer", query: "loafers", adj: ["Dəri", "Rahat", "Ofis"], price: [40, 140],
      photos: [
        ["pexels:35070982", "Qara"],
        ["pexels:27204303", "Qəhvəyi"],
        ["pexels:7413278", "Ağ"],
        ["pexels:31935097", "Zamşa"],
        ["pexels:27100543", "Qara"],
        ["pexels:34871894", "Qara"]
      ]
    },
    {
      name: "Şoppinq Çantası", query: "tote bag", adj: ["Böyük", "Yüngül", "Gündəlik"], price: [18, 85],
      photos: [
        ["pexels:35156156", "Çiçəkli"],
        ["pexels:14967410", "Qara"],
        ["pexels:30431969", "Bənövşəyi"],
        ["pexels:10409883", "Ağ"]
      ]
    },
    {
      name: "Yay Sandaleti", query: "women sandals", adj: ["Rahat", "Yüngül", "Şıq"], price: [25, 95],
      photos: [
        ["pexels:9267585", "Mavi"],
        ["pexels:27046150", "Ağ"],
        ["pexels:26965808", "Qəhvəyi"],
        ["pexels:27204307", "Çəhrayı"],
        ["pexels:17740578", "Qara"],
        ["pexels:26925254", "Gümüşü"]
      ]
    },
    {
      name: "Kürək Çantası", query: "leather backpack", adj: ["Səyahət", "Möhkəm", "Geniş"], price: [45, 165],
      photos: [
        ["pexels:9630186", "Boz"],
        ["pexels:14039946", "Göy"],
        ["pexels:17426948", "Tünd Yaşıl"],
        ["pexels:25860811", "Qəhvəyi"],
        ["pexels:38845858", "Qara"]
      ]
    },
    {
      name: "Klatç Çanta", query: "clutch bag", adj: ["Axşam", "Zərif", "Ziyafət"], price: [25, 110],
      photos: [
        ["pexels:20591024", "Göy"],
        ["pexels:4627902", "Qızılı"],
        ["pexels:35324419", "Qəhvəyi"],
        ["pexels:1358840", "Ağ"],
        ["pexels:28387111", "Qara-Qızılı"]
      ]
    },
    {
      name: "Dəri Pulqabı", query: "leather wallet", adj: ["Kompakt", "Əl İşi", "Hədiyyəlik"], price: [18, 70],
      photos: [
        ["pexels:37326652", "Qəhvəyi"],
        ["pexels:7952556", "Tünd Göy"],
        ["pexels:28028234", "Narıncı"],
        ["pexels:915917", "Boz-Qəhvəyi"],
        ["pexels:4452509", "Bordo"],
        ["pexels:4452393", "Tünd Qəhvəyi"]
      ]
    },
  ],
  "ev-metbex": [
    {
      name: "Əl Blenderi", query: "hand blender", adj: ["Güclü", "Çoxsürətli", "Praktik"], price: [30, 120],
      photos: [
        ["wiki:0/0d/Braun_control_plus_vario-8566.jpg", "Krem"],
        ["wiki:5/53/Stavmikser.jpg", "Ağ"]
      ]
    },
    {
      name: "Keramik Boşqab Dəsti", query: "ceramic plates", adj: ["Əl İşi", "Naxışlı", "Dekorativ"], price: [25, 140],
      photos: [
        ["wiki:c/c4/Ceramic_plates_for_sale_in_Nesebar.jpg", "Rəngarəng"]
      ]
    },
    {
      name: "Termos", query: "thermos flask", adj: ["Polad", "Sızdırmaz", "Səyahət"], price: [15, 60],
      photos: [
        ["wiki:a/aa/18oz_Thermos_hydration_bottle.jpg", "Mavi"]
      ]
    },
    {
      name: "Ədviyyat Rəfi", query: "spice rack", adj: ["Kompakt", "Mətbəx", "Praktik"], price: [15, 65],
      photos: [
        ["wiki:4/42/Spice_rack_with_letter_labels.jpg", "Taxta"],
        ["wiki:2/20/Spices_on_Spice_Rack.JPG", "Qəhvəyi"],
        ["wiki:0/0f/Spice_rack_(6194773009).jpg", "Metal"]
      ]
    },
    {
      name: "Aroma Diffuzor", query: "reed diffuser", adj: ["Zərif", "Təbii", "Hədiyyəlik"], price: [12, 50],
      photos: [
        ["wiki:9/93/Reed_diffuser.jpg", "Şəffaf"]
      ]
    },
    {
      name: "Mətbəx Tərəzisi", query: "kitchen scale", adj: ["Dəqiq", "Nazik", "Praktik"], price: [12, 45],
      photos: [
        ["wiki:7/7f/Kitchen_scale_20101110.jpg", "Ağ"],
        ["wiki:4/4f/Escali_digital_kitchen_scale.jpg", "Narıncı"]
      ]
    },
    {
      name: "Şüşə Saxlama Qabları", query: "glass food jars", adj: ["Qapaqlı", "Hermetik", "Praktik"], price: [12, 60],
      photos: [
        ["wiki:7/70/Sneath_Glass_jars_and_ashtray.jpg", "Şəffaf"]
      ]
    },
    {
      name: "Fransız Press", query: "french press coffee", adj: ["Klassik", "Şüşə", "Ev"], price: [18, 70],
      photos: [
        ["wiki:9/9b/French_press_cafetiere_with_coffee_on_Coffee_Right_in_Brno,_Brno-City_District.jpg", "Qara"]
      ]
    },
    {
      name: "Elektrik Çaydan", query: "electric kettle", adj: ["Sürətli", "Avtomatik", "Klassik"], price: [25, 95],
      photos: [
        ["wiki:c/c6/Electric_kettle_Petra.jpg", "Ağ-Polad"],
        ["wiki:e/ed/Electric_Kettle_by_MASA.jpg", "Ağ"]
      ]
    },
    {
      name: "Doğrama Taxtası", query: "wooden cutting board", adj: ["Təbii", "Qalın", "Möhkəm"], price: [8, 45],
      photos: [
        ["wiki:8/8e/Cutting_board.jpg", "Açıq Taxta"],
        ["wiki:2/26/End_grain_cutting_board.jpg", "Tünd Taxta"]
      ]
    },
  ],
  "gozellik": [
    {
      name: "Saç Fırçası", query: "hair brush", adj: ["Peşəkar", "Yumşaq", "Klassik"], price: [7, 30],
      photos: [
        ["wiki:3/39/Conair-brush.jpg", "Qara"]
      ]
    },
    {
      name: "SPF50 Günəş Kremi", query: "sunscreen bottle", adj: ["Nəmləndirici", "Yüngül", "Gündəlik"], price: [18, 60],
      photos: [
        ["wiki:b/bd/LRP_sunscreen_bottle.jpg", "Ağ"],
        ["wiki:e/eb/Japanese_sunscreen.jpg", "Qızılı"]
      ]
    },
    {
      name: "Dodaq Balzamı", query: "lip balm", adj: ["Qidalandırıcı", "Təbii", "Yumşaldıcı"], price: [7, 22],
      photos: [
        ["wiki:3/37/EOS_lip_balm_2.jpg", "Sarı-Çəhrayı"],
        ["wiki:3/34/EOS_lip_balm_9.jpg", "Çəhrayı-Sarı"]
      ]
    },
    {
      name: "Makiyaj Fırçaları Dəsti", query: "makeup brushes", adj: ["Peşəkar", "Yumşaq", "Səyahət"], price: [15, 70],
      photos: [
        ["wiki:0/02/Make-up_brushes_(Unsplash).jpg", "Taxta Saplı"],
        ["wiki:c/c1/Makeup_brush_set_(Unsplash).jpg", "Qara"]
      ]
    },
    {
      name: "Əl Kremi", query: "hand cream", adj: ["Qidalandırıcı", "Nəmləndirici", "Qoruyucu"], price: [7, 28],
      photos: [
        ["wiki:4/4c/Neutrogena_Norwegian_Formula_Hand_Cream.jpg", "Ağ-Göy"],
        ["wiki:3/37/Eucerin_hand_cream.jpg", "Ağ-Qırmızı"]
      ]
    },
    {
      name: "Efir Yağı Dəsti", query: "essential oil bottles", adj: ["Aromatik", "Təbii", "Hədiyyəlik"], price: [15, 80],
      photos: [
        ["wiki:6/62/Essential_oil_kit.jpg", "12-li"]
      ]
    },
    {
      name: "Üz Masaj Roliki", query: "jade roller", adj: ["Daş", "Sərinlədici", "İncə"], price: [12, 45],
      photos: [
        ["wiki:7/76/Jaderoller.png", "Qara"]
      ]
    },
    {
      name: "Hialuron Üz Serumu", query: "face serum bottle", adj: ["Nəmləndirici", "Vitaminli", "Yüngül"], price: [15, 70],
      photos: []
    },
    {
      name: "Gecə Kremi", query: "face cream jar", adj: ["Bərpaedici", "Qidalandırıcı", "Zəngin"], price: [15, 80],
      photos: []
    },
  ],
  "idman": [
    {
      name: "Yoqa Matı", query: "yoga mat", adj: ["Sürüşməyən", "Yumşaq", "Qalın"], price: [18, 80],
      photos: [
        ["wiki:6/6d/Yoga_mat.jpg", "Çəhrayı"],
        ["wiki:7/76/Yoga_mats.png", "Rəngarəng"],
        ["wiki:6/6e/Cotton_Yoga_Mats.png", "Pambıq"]
      ]
    },
    {
      name: "Müqavimət Lentləri Dəsti", query: "resistance bands", adj: ["Elastik", "Fitnes", "Davamlı"], price: [12, 50],
      photos: [
        ["wiki:0/02/Trenirovachni_lastici_set.JPG", "Rəngarəng"],
        ["wiki:c/ca/Red_resistance_tube.jpg", "Qırmızı"]
      ]
    },
    {
      name: "Su Butulkası", query: "sports water bottle", adj: ["Sızdırmaz", "Yüngül", "İdman"], price: [10, 40],
      photos: [
        ["wiki:a/a9/Water_bottle_3.jpg", "Qırmızı"]
      ]
    },
    {
      name: "Masaj Silindri", query: "foam roller", adj: ["Bərk", "Relyefli", "Fitnes"], price: [15, 60],
      photos: [
        ["wiki:3/31/Wałek_do_masażu3.jpg", "Qara"],
        ["wiki:c/c6/폼롤러.jpg", "Çəhrayı"]
      ]
    },
    {
      name: "Bel Çantası", query: "waist bag", adj: ["Dəri", "Kompakt", "Səyahət"], price: [14, 55],
      photos: [
        ["wiki:d/d7/Leather_Fanny_Pack.JPG", "Qara"]
      ]
    },
    {
      name: "Qantel Dəsti", query: "dumbbells", adj: ["Rezin", "Fitnes", "Davamlı"], price: [20, 140],
      photos: [
        ["wiki:f/f1/Colorful_dumbbells_of_various_sizes.jpg", "Rəngarəng"],
        ["wiki:a/a7/Purple_dumbbells_on_a_pile.jpg", "Bənövşəyi"],
        ["wiki:e/e3/TwoDumbbells.JPG", "Metal"]
      ]
    },
    {
      name: "İdman Biləkliyi", query: "wrist sweatband", adj: ["Elastik", "Tərçəkən", "Yumşaq"], price: [10, 22],
      photos: [
        ["wiki:2/2d/Black_wrist_sweatband_on_hand.jpg", "Qara"]
      ]
    },
    {
      name: "İdman Çantası", query: "gym duffel bag", adj: ["Suya Davamlı", "Böyük", "Möhkəm"], price: [30, 140],
      photos: [
        ["wiki:5/5f/The_North_Face_Base_Camp_duffel_bag_(48585042386).jpg", "Sarı"]
      ]
    },
    {
      name: "Velosiped Dəbilqəsi", query: "bicycle helmet", adj: ["Tənzimlənən", "Yüngül", "Nəfəsalan"], price: [30, 140],
      photos: [
        ["wiki:4/4b/Met_trenta_3k_carbon_mips_bicycle_helmet.jpg", "Ağ-Qara"],
        ["wiki:4/42/Bicycle_Helmet.JPG", "Gümüşü"]
      ]
    },
    {
      name: "Sayğaclı İp Atlama", query: "jump rope fitness", adj: ["Tənzimlənən", "Sürətli", "Yüngül"], price: [10, 30],
      photos: []
    },
  ]
};

// Nümunə satıcılar: [ad, şəhər]
const BRAND_TAGS = [
  ["Xəzər", "Bakı"], ["Nova", "Sumqayıt"], ["Şəfəq", "Gəncə"], ["Aura", "Bakı"], ["Buta", "Şəki"],
  ["Luma", "Lənkəran"], ["Zirvə", "Quba"], ["Zenit", "Mingəçevir"], ["Sədəf", "Bakı"], ["Nərgiz", "Şirvan"]
];

/* ---------- KÖMƏKÇİ FUNKSİYALAR ---------- */
function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    return false; // yaddaş dolubsa sayt yenə işləyir
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Axtarış üçün sadələşdirmə: "Qulaqlığı", "qulaqlıq" və "qulaqliq" eyni cür oxunur
function foldText(value) {
  const map = { ə: "e", ı: "i", ö: "o", ü: "u", ğ: "g", ş: "s", ç: "c", q: "g" };
  return String(value)
    .replace(/İ/g, "i")
    .replace(/I/g, "i")
    .toLowerCase()
    .replace(/[əıöüğşçq]/g, (ch) => map[ch])
    .replace(/[\s-]+/g, " ");
}

function formatDate(date) {
  const months = ["Yan", "Fev", "Mar", "Apr", "May", "İyn", "İyl", "Avq", "Sen", "Okt", "Noy", "Dek"];
  return `${String(date.getDate()).padStart(2, "0")} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

const imageKeys = readStore("temuyol_image_keys", { pexels: "", ai: "" });

/* ---------- 3. MƏHSUL GENERATORU ---------- */
function generateProducts() {
  const catIds = Object.keys(CATALOG_TYPES);
  const usePexels = Boolean(imageKeys.pexels);
  const activeTypes = {};
  catIds.forEach((id) => {
    activeTypes[id] = CATALOG_TYPES[id].filter((type) => usePexels || type.photos.length > 0);
  });

  const products = [];
  for (let i = 1; i <= CATALOG_SIZE; i++) {
    const catId = catIds[(i - 1) % catIds.length];
    const types = activeTypes[catId];
    const step = Math.floor((i - 1) / catIds.length);
    const type = types[step % types.length];
    const round = Math.floor(step / types.length); // bu növdən neçənci məhsul

    const photo = type.photos.length ? type.photos[round % type.photos.length] : null;
    const adj = type.adj[(round + Math.floor(round / Math.max(1, type.photos.length))) % type.adj.length];
    const [brand, brandCity] = BRAND_TAGS[(i * 7 + round) % BRAND_TAGS.length];
    // Pexels rejimində fotonun rəngi əvvəlcədən bilinmir, ona görə ada rəng yazılmır
    const color = !usePexels && photo ? photo[1] : "";
    const title = [brand, color, adj, type.name].filter(Boolean).join(" ");

    const [minPrice, maxPrice] = type.price;
    const price = Number((minPrice + (((i * 17) % 100) / 100) * (maxPrice - minPrice)).toFixed(2));
    const discountPct = (i + step) % 3 === 0 ? 15 + ((i * 7) % 41) : i % 5 === 0 ? 10 : 0;
    const oldPrice = discountPct > 0 ? Number((price / (1 - discountPct / 100)).toFixed(2)) : null;
    const catObj = CATEGORIES.find((c) => c.id === catId);

    products.push({
      id: `TMY-${String(i).padStart(4, "0")}`,
      title,
      type,
      round,
      color,
      photo: photo ? photo[0] : null,
      category: catId,
      categoryName: catObj.name,
      categoryIcon: catObj.icon,
      price,
      oldPrice,
      discountPct,
      rating: Number((4.1 + ((i * 13) % 9) * 0.1).toFixed(1)),
      reviews: 18 + ((i * 29) % 480),
      stock: 6 + ((i * 11) % 55),
      seller: `${brand} Mağazası · ${brandCity}`,
      description: `${title} — yüksək keyfiyyətli material, sürətli poçt çatdırılması və 14 gün ərzində rahat qaytarma imkanı ilə temuyol kataloqunda.`,
      searchText: foldText(` ${title} ${catObj.name} TMY-${String(i).padStart(4, "0")}`)
    });
  }
  return products;
}

const ALL_PRODUCTS = generateProducts();
const PRODUCT_BY_ID = new Map(ALL_PRODUCTS.map((p) => [p.id, p]));

/* ---------- 4. ŞƏKİL MÜHƏRRİKİ ----------
   Sıra: öz şəklin → AI şəkli → Pexels canlı axtarışı → hazır seçilmiş fotolar → ikon */

// Foto kodundan: yüklənəcək ünvanlar (biri açılmasa növbətisi) və mənbə linki
function photoFromRef(ref) {
  if (ref.startsWith("pexels:")) {
    const id = ref.slice(7);
    return {
      urls: [`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600&h=450&fit=crop`],
      page: `https://www.pexels.com/photo/${id}/`,
      credit: "Pexels"
    };
  }
  const path = ref.slice(5);
  const file = path.slice(5);
  const enc = encodeURIComponent(file);
  const base = "https://upload.wikimedia.org/wikipedia/commons";
  return {
    urls: [
      `${base}/thumb/${path.slice(0, 5)}${enc}/500px-${enc}`,
      `${base}/thumb/${path.slice(0, 5)}${enc}/330px-${enc}`,
      `${base}/${path.slice(0, 5)}${enc}`
    ],
    page: `https://commons.wikimedia.org/wiki/File:${enc}`,
    credit: "Wikimedia Commons"
  };
}

function placeholderImage(icon) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f1f2f5"/>` +
    `<text x="200" y="172" font-size="72" text-anchor="middle" opacity="0.45">${icon}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/* --- Pexels canlı axtarışı --- */
const pexelsRequests = new Map();
let pexelsProblemShown = false;

async function searchPexels(query, count) {
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${count}`;
  const res = await fetch(url, { headers: { Authorization: imageKeys.pexels } });
  if (!res.ok) {
    throw new Error(
      res.status === 401
        ? "Pexels açarı yanlışdır."
        : res.status === 429
          ? "Pexels saatlıq limiti dolub, bir az sonra yoxla."
          : `Pexels xətası (${res.status}).`
    );
  }
  const data = await res.json();
  return data.photos.map((p) => ({ src: p.src.original, page: p.url, by: p.photographer }));
}

// Bir növ (məs. "leather wallet") üçün bir sorğu gedir və nəticə yadda saxlanılır
function pexelsPhotosForType(query) {
  if (pexelsRequests.has(query)) return pexelsRequests.get(query);

  const cacheKey = `temuyol_px_${query}`;
  const cached = readStore(cacheKey, null);
  const maxAge = IMAGE_CONFIG.pexelsCacheDays * 86400000;
  const request =
    cached && Date.now() - cached.at < maxAge
      ? Promise.resolve(cached.photos)
      : searchPexels(query, IMAGE_CONFIG.pexelsPerType).then((photos) => {
          writeStore(cacheKey, { at: Date.now(), photos });
          return photos;
        });

  const safe = request.catch((err) => {
    if (!pexelsProblemShown) {
      pexelsProblemShown = true;
      showToast(err.message || "Pexels ilə əlaqə yoxdur.");
    }
    return [];
  });
  pexelsRequests.set(query, safe);
  return safe;
}

function pexelsToPhoto(p) {
  return {
    urls: [`${p.src}?auto=compress&cs=tinysrgb&w=600&h=450&fit=crop`],
    page: p.page,
    credit: `${p.by} / Pexels`
  };
}

/* --- Süni intellekt --- */
// Açar: məhsul kodu + növ (Pexels açarı əlavə olunanda kodlar başqa məhsula keçə bilər)
const aiPhotoKey = (product) => `${product.id}|${product.type.name}`;
const aiPhotos = new Map(Object.entries(readStore("temuyol_ai_photos", {})));

// Azərbaycan mətnini ingiliscəyə çevirir: foto və AI servisləri ingiliscə daha dəqiq işləyir
async function translateToEnglish(text) {
  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?langpair=az|en&q=${encodeURIComponent(text)}`
    );
    const data = await res.json();
    const out = data && data.responseData && data.responseData.translatedText;
    return Number(data.responseStatus) === 200 && out ? out : text;
  } catch (err) {
    return text;
  }
}

async function generateAiImage(subject) {
  if (!imageKeys.ai) {
    throw new Error("AI üçün açar lazımdır: “Şəkil ayarları”na Pollinations açarını yaz.");
  }
  const prompt = `professional e-commerce product photo of ${subject}, single product, centered, plain light background, soft studio lighting, realistic, no text, no logo`;
  const params = new URLSearchParams({
    model: IMAGE_CONFIG.aiModel,
    width: IMAGE_CONFIG.aiWidth,
    height: IMAGE_CONFIG.aiHeight,
    seed: Math.floor(Math.random() * 1000000)
  });
  const res = await fetch(`https://gen.pollinations.ai/image/${encodeURIComponent(prompt)}?${params}`, {
    headers: { Authorization: `Bearer ${imageKeys.ai}` }
  });
  const blob = res.ok ? await res.blob() : null;
  if (!blob || !blob.type.startsWith("image/")) {
    throw new Error(
      res.status === 401
        ? "Pollinations açarı yanlışdır."
        : res.status === 402
          ? "Pollinations balansı bitib."
          : `AI hazırda cavab vermir (${res.status}).`
    );
  }
  return shrinkImage(blob);
}

// AI şəklini kiçildib mətnə çevirir ki, brauzerdə yadda qalsın
function shrinkImage(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 600;
      canvas.height = Math.round((600 * img.naturalHeight) / img.naturalWidth);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("AI şəkli açılmadı."));
    };
    img.src = url;
  });
}

function saveAiPhotos() {
  // yaddaş dolarsa ən köhnə AI şəkilləri silinir
  const entries = [...aiPhotos.entries()].slice(-40);
  while (entries.length && !writeStore("temuyol_ai_photos", Object.fromEntries(entries))) {
    entries.shift();
  }
}

/* --- Məhsul üçün uyğun fotoların siyahısı --- */
async function photosForProduct(product) {
  if (product.sellerId) return [{ urls: [product.image], page: "", credit: "Mağazanın şəkli" }];
  if (CUSTOM_PHOTOS[product.id]) {
    return [{ urls: [CUSTOM_PHOTOS[product.id]], page: "", credit: "" }];
  }
  if (aiPhotos.has(aiPhotoKey(product))) {
    return [{ urls: [aiPhotos.get(aiPhotoKey(product))], page: "", credit: "Süni intellekt" }];
  }

  const list = [];
  if (imageKeys.pexels) {
    const found = await pexelsPhotosForType(product.type.query);
    if (found.length) list.push(pexelsToPhoto(found[product.round % found.length]));
  }
  if (product.photo) list.push(photoFromRef(product.photo));
  return list;
}

/* --- Yükləmə növbəsi: yalnız ekrana yaxın olan şəkillər yüklənir --- */
const readyPhotos = new Map(); // məhsul kodu → açılan foto
const loadQueue = [];
let activeLoads = 0;

function tryLoad(url) {
  return new Promise((resolve) => {
    const probe = new Image();
    const timer = setTimeout(() => finish(false), 20000);
    function finish(ok) {
      clearTimeout(timer);
      probe.onload = probe.onerror = null;
      resolve(ok);
    }
    probe.onload = () => finish(true);
    probe.onerror = () => finish(false);
    probe.src = url;
  });
}

async function findWorkingPhoto(product) {
  const candidates = await photosForProduct(product);
  for (const photo of candidates) {
    for (const url of photo.urls) {
      if (await tryLoad(url)) return { url, page: photo.page, credit: photo.credit };
    }
  }
  return null;
}

function showPhoto(img, photo) {
  img.src = photo.url;
  img.classList.remove("photo-loading");
}

function runLoadQueue() {
  while (activeLoads < IMAGE_CONFIG.maxParallelLoads && loadQueue.length) {
    const img = loadQueue.shift();
    if (!img.isConnected) continue; // istifadəçi artıq başqa səhifəyə keçib
    const id = img.dataset.photo;
    if (readyPhotos.has(id)) {
      showPhoto(img, readyPhotos.get(id));
      continue;
    }
    activeLoads += 1;
    findWorkingPhoto(PRODUCT_BY_ID.get(id))
      .catch(() => null)
      .then((photo) => {
        if (photo) {
          readyPhotos.set(id, photo);
          document.querySelectorAll(`img[data-photo="${id}"]`).forEach((el) => showPhoto(el, photo));
          updatePhotoCredit(id);
        } else {
          img.classList.remove("photo-loading");
        }
        activeLoads -= 1;
        runLoadQueue();
      });
  }
}

const photoObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      photoObserver.unobserve(entry.target);
      loadQueue.push(entry.target);
    });
    runLoadQueue();
  },
  { rootMargin: "300px" }
);

// Kartlarda istifadə olunan <img>. Foto hazırdırsa dərhal, deyilsə növbə ilə gəlir.
function productImg(product, className = "") {
  const ready = readyPhotos.get(product.id);
  return `<img
    src="${ready ? escapeHtml(ready.url) : placeholderImage(product.categoryIcon)}"
    alt="${escapeHtml(product.title)}"
    data-photo="${product.id}"
    class="${className}${ready ? "" : " photo-loading"}"
  />`;
}

function watchPhotos(root) {
  root.querySelectorAll("img.photo-loading").forEach((img) => photoObserver.observe(img));
}

function updatePhotoCredit(productId) {
  const box = document.querySelector(`[data-credit-for="${productId}"]`);
  const photo = readyPhotos.get(productId);
  if (!box || !photo || !photo.credit) return;
  box.innerHTML = photo.page
    ? `Foto: <a href="${escapeHtml(photo.page)}" target="_blank" rel="noopener">${escapeHtml(photo.credit)}</a>`
    : `Foto: ${escapeHtml(photo.credit)}`;
}

// Məhsul pəncərəsindəki "✨ AI ilə şəkil çək" düyməsi
async function makeAiPhotoForProduct(product, button) {
  const oldLabel = button.textContent;
  button.disabled = true;
  button.textContent = "✨ AI çəkir...";
  try {
    const color = product.color ? await translateToEnglish(product.color) : "";
    const dataUrl = await generateAiImage(`${color} ${product.type.query}`.trim());
    aiPhotos.set(aiPhotoKey(product), dataUrl);
    saveAiPhotos();
    const photo = { url: dataUrl, page: "", credit: "Süni intellekt" };
    readyPhotos.set(product.id, photo);
    document.querySelectorAll(`img[data-photo="${product.id}"]`).forEach((el) => showPhoto(el, photo));
    updatePhotoCredit(product.id);
    showToast("AI şəkli hazırdır!");
  } catch (err) {
    showToast(err.message || "AI şəkli alınmadı.");
    if (!imageKeys.ai) openImageSettings();
  } finally {
    button.disabled = false;
    button.textContent = oldLabel;
  }
}

/* ---------- AĞILLI MƏHSUL AXTARIŞI ----------
   Adi söz → kataloqdakı məhsul növü. Rəng və büdcəni də anlayır:
   "qırmızı krossovka 100 manata qədər" */
const SEARCH_SYNONYMS = {
  "Midi Don": "paltar donu qadin geyimi libas",
  "Toxunma Kardiqan": "kofta sviter jaket jemper",
  "Şifon Bluz": "koynek kofta bluza",
  "Yüksək Bel Şalvar": "salvar cins bruk",
  "Blazer Pencək": "pencek pidjak jaket kostyum",
  "Plisse Ətək": "yubka etek",
  "Kətan Sarafan": "don paltar yay",
  "Uşaq Arabası": "kolyaska araba",
  "Taxta Konstruktor": "kubik lego oyuncag",
  "Yumşaq Ayı Oyuncaq": "ayi oyuncag kukla",
  "Körpə Geyimi": "usag paltari korpe",
  "Akvarel Rəsm Dəsti": "boya rengli resm",
  "Məktəb Çantası": "canta ranes portfel",
  "Üçtəkərli Skuter": "samokat skuter",
  "Körpə Beşiyi": "carpayi besik korpe",
  "Robot Oyuncaq": "oyuncag robot",
  "Simsiz Qulaqlıq": "nausnik gulaglig",
  "TWS Qulaqcıq": "nausnik gulaglig airpods gulagcig",
  "Oyun Qulaqlığı": "nausnik gulaglig gamer",
  "Mexaniki Klaviatura": "klaviatura",
  "Oyun Siçanı": "mis mouse sican maus",
  "Bluetooth Kalonka": "kolonka dinamik speaker",
  "Veb Kamera": "kamera vebkamera",
  "Masa Lampası": "isig lampa cirag",
  "Smart Saat": "saat gol saati",
  "Powerbank": "batareya enerji zaryadka",
  "Simsiz Şarj Stansiyası": "zaryadka adaptor sarj",
  "Əşya İzləyici": "airtag gps",
  "Fitness Qolbaq": "golbag bileklik saat",
  "İt Yatağı": "it yatagi",
  "Yavaş Yemə Qabı": "it gabi yemek",
  "Dikdaban Ayaqqabı": "tufli ayaggabi dabanli",
  "Krossovka": "keds idman ayaggabisi botas ayaggabi",
  "Klassik Lofer": "ayaggabi mokasin",
  "Yay Sandaleti": "sandal bosonojka ayaggabi",
  "Çapraz Çanta": "canta",
  "Kürək Çantası": "canta ryukzak bel cantasi",
  "Klatç Çanta": "canta",
  "Dəri Pulqabı": "pulgabi kasel portmone",
  "Əl Blenderi": "mikser blender",
  "Keramik Boşqab Dəsti": "bosgab gab tabag",
  "Termos": "termos",
  "Aroma Diffuzor": "etir goxu",
  "Mətbəx Tərəzisi": "terezi",
  "Bədən Tərəzisi": "terezi ceki",
  "Fransız Press": "gehve kofe demleyen",
  "Elektrik Çaydan": "caydan cay",
  "Doğrama Taxtası": "dograma taxtasi",
  "Saç Fırçası": "darag firca",
  "SPF50 Günəş Kremi": "krem gunes",
  "Makiyaj Fırçaları Dəsti": "kosmetika makiyaj",
  "Yoqa Matı": "kovrik xalca mat yoga",
  "Qantel Dəsti": "gantel agirlig",
  "Su Butulkası": "su gabi butulka",
  "Velosiped Dəbilqəsi": "kaska slem debilge"
};

// Təkbaşına məhsul bildirməyən sözlər (rəng, material, ümumi sözlər)
const WEAK_WORDS = new Set(
  ("deri taxta metal ipek ketan keramik suse klassik smart mini oyun el su ev yay bas dest desti stansiyasi elektrik simsiz " +
    "mexaniki bluetooth ag gara girmizi mavi goy yasil sari bej boz krem cehrayi narinci benovseyi gehveyi bordo gumusu gizili " +
    "ucun ve ile menim mene lazimdir isteyirem axtariram bir yaxsi ucuz baha keyfiyyetli yeni gozel gadin kisi usag " +
    "red black white blue green yellow pink brown grey gray gold silver leather wooden woman women kids set baby for with and the a sports phone water food glass electric hand high").split(" ")
);

const cleanWords = (text) => foldText(text).split(/[^a-z0-9]+/).filter((w) => w.length > 1);

// "çantası" ↔ "çanta": kök eyni olsa kifayətdir
function sameWord(a, b) {
  if (a === b) return true;
  const short = a.length < b.length ? a : b;
  const long = a.length < b.length ? b : a;
  return short.length >= 4 && long.startsWith(short) && long.length - short.length <= 5;
}

function readBudget(text) {
  const m = foldText(text).match(/(\d+)\s*(?:azn|manat|₼)/);
  return m ? Number(m[1]) : null;
}

function matchTypes(words, wordsOf) {
  const strong = words.filter((w) => !WEAK_WORDS.has(w) && !/^(\d+|manat\w*|azn|gader|geder)$/.test(w));
  const found = new Map();
  if (!strong.length) return found;
  Object.values(CATALOG_TYPES).flat().forEach((type) => {
    const own = wordsOf(type).filter((w) => !WEAK_WORDS.has(w));
    const hits = strong.filter((w) => own.some((o) => sameWord(w, o))).length;
    if (hits) found.set(type.name, hits / strong.length);
  });
  return found;
}

async function smartSearch(text) {
  const words = cleanWords(text);
  let types = matchTypes(words, (t) => cleanWords(`${t.name} ${SEARCH_SYNONYMS[t.name] || ""}`));
  // mağazaların özlərinin əlavə etdiyi məhsullar
  const strong = words.filter((w) => !WEAK_WORDS.has(w));
  const shopHits = new Set(
    ALL_PRODUCTS.filter((p) => p.sellerId && cleanWords(`${p.title} ${p.seller}`).some((t) => strong.some((w) => sameWord(w, t)))).map((p) => p.id)
  );

  let english = "";
  if (!types.size && !shopHits.size) {
    // Azərbaycanca tapılmadı: ingiliscəyə tərcümə edib məhsul növləri ilə tutuşdur
    english = await translateToEnglish(text);
    if (english !== text) types = matchTypes(cleanWords(english), (t) => cleanWords(t.query));
  }

  const budget = readBudget(text);
  const scored = [];
  ALL_PRODUCTS.forEach((p) => {
    let score = (types.get(p.type.name) || 0) * 10;
    if (shopHits.has(p.id)) score += 12;
    if (!score || (budget && p.price > budget)) return;
    cleanWords(p.color).forEach((c) => { if (words.some((w) => sameWord(w, c))) score += 4; });
    cleanWords(p.title).forEach((t) => { if (words.includes(t)) score += 1; });
    scored.push({ p, score });
  });
  scored.sort((a, b) => b.score - a.score);
  return { products: scored.map((s) => s.p), english };
}

/* --- "Nə axtarırsan?": kataloqdan MƏHSUL göstərir, təsadüfi foto yox --- */
let wishRequestNo = 0;

async function runWishSearch(text) {
  const wish = text.trim();
  if (!wish) {
    showToast("Əvvəlcə nə istədiyini yaz.");
    return;
  }
  const requestNo = ++wishRequestNo;
  els.wishInput.value = wish;
  els.wishResults.innerHTML = "";
  els.wishStatus.textContent = "Axtarılır...";

  const { products, english } = await smartSearch(wish);
  if (requestNo !== wishRequestNo) return; // bu arada yeni axtarış başlayıb

  if (products.length) {
    els.wishStatus.textContent = `“${wish}” üçün ${products.length} məhsul tapıldı. Ən uyğunları:`;
    els.wishResults.innerHTML = products.slice(0, 10).map(renderProductCard).join("");
    watchPhotos(els.wishResults);
    return;
  }

  els.wishStatus.textContent = `“${wish}” hələ heç bir mağazada yoxdur. İstəsən, “AI ilə çək” ilə nümunə şəklini düzəlt.`;
  if (!imageKeys.pexels) return;
  try {
    const photos = await searchPexels(english || (await translateToEnglish(wish)), 5);
    if (requestNo !== wishRequestNo || !photos.length) return;
    els.wishStatus.textContent = `“${wish}” hələ heç bir mağazada yoxdur. Bunlar nümunə fotolardır, satışda deyil:`;
    els.wishResults.innerHTML = photos
      .map(pexelsToPhoto)
      .map((p) => wishCard({ url: p.urls[0], page: p.page, credit: p.credit }, wish))
      .join("");
  } catch (err) {
    /* nümunə foto alınmasa, yuxarıdakı mesaj kifayətdir */
  }
}

function wishCard(photo, label) {
  const credit = photo.page
    ? `<a href="${escapeHtml(photo.page)}" target="_blank" rel="noopener">${escapeHtml(photo.credit)}</a>`
    : escapeHtml(photo.credit);
  return `
    <figure class="wish-card">
      <img src="${escapeHtml(photo.url)}" alt="${escapeHtml(label)}" loading="lazy" />
      <figcaption>${credit}</figcaption>
    </figure>
  `;
}

async function runWishAi() {
  const wish = els.wishInput.value.trim();
  if (!wish) {
    showToast("Əvvəlcə nə istədiyini yaz.");
    return;
  }
  els.wishAiBtn.disabled = true;
  els.wishStatus.textContent = "✨ AI çəkir, bir neçə saniyə gözlə...";
  try {
    const dataUrl = await generateAiImage(await translateToEnglish(wish));
    els.wishResults.insertAdjacentHTML(
      "afterbegin",
      wishCard({ url: dataUrl, page: "", credit: "✨ Süni intellekt" }, wish)
    );
    els.wishStatus.textContent = `“${wish}” üçün AI şəkli hazırdır.`;
  } catch (err) {
    els.wishStatus.textContent = err.message || "AI şəkli alınmadı.";
    if (!imageKeys.ai) openImageSettings();
  } finally {
    els.wishAiBtn.disabled = false;
  }
}

function openImageSettings() {
  els.pexelsKeyInput.value = imageKeys.pexels;
  els.aiKeyInput.value = imageKeys.ai;
  els.imageSettingsModal.classList.add("open");
}

/* ---------- ÇATDIRILMA ÜNVANLARI (yalnız Azərbaycan) ----------
   Bakı şöbələri: "nömrə|rayon|ünvan". Poçt indeksi nömrədən alınır: 138 → AZ1138.
   Canlıya çıxmazdan əvvəl siyahını azerpost.az ilə tutuşdur. */
const BAKU_DISTRICTS = [
  ["yasamal", "Yasamal"], ["nesimi", "Nəsimi"], ["nerimanov", "Nərimanov"], ["sebail", "Səbail"],
  ["xetai", "Xətai"], ["nizami", "Nizami"], ["bineqedi", "Binəqədi"], ["sabuncu", "Sabunçu"],
  ["suraxani", "Suraxanı"], ["qaradag", "Qaradağ"], ["xezer", "Xəzər"], ["pirallahi", "Pirallahı"]
];

const BAKU_POST_OFFICES = [
  "138|yasamal|Şərifzadə küç. 71", "73|yasamal|Hüseyn Cavid pr. 19", "141|yasamal|Hüseyn Cavid pr. 80",
  "143|yasamal|Hüseyn Cavid pr. 115", "100|yasamal|Mirəli Seyidov küç. 35", "136|yasamal|İnşaatçılar pr. 81",
  "17|yasamal|Yeni Yasamal 1", "12|yasamal|Xiyabani küç. 6", "102|yasamal|Asif Məhərrəmov küç. 37a",
  "134|yasamal|Asif Məhərrəmov küç. 68", "65|yasamal|Bəsti Bağırova küç. 11", "9|yasamal|Azərbaycan pr. 35",
  "1|sebail|İstiqlaliyyət küç. 35", "3|sebail|Aqil Quliyev küç. 6, Bayıl qəs.", "4|sebail|Badamdar şossesi 97",
  "21|sebail|Tofiq Məmmədov küç. 4, Badamdar qəs.", "66|sebail|Lermontov küç. 68", "152|sebail|Parlament pr. 1",
  "5|sebail|İslam Səfərli küç. 22", "23|sebail|Salyan şossesi 20",
  "1000|nesimi|Üzeyir Hacıbəyli küç. 72 (Baş poçt)", "7|nesimi|Azadlıq pr. 95", "10|nesimi|Dilarə Əliyeva küç. 241",
  "14|nesimi|Bülbül pr. 45", "22|nesimi|Səməd Vurğun küç. 85", "2|nesimi|Şirin Mirzəyev küç. 64",
  "110|nesimi|Həsən Əliyev küç. 198", "78|nesimi|Novruzov qardaşları küç. 10a",
  "69|nerimanov|Atatürk pr. 33", "108|nerimanov|Atatürk pr. 158", "41|nerimanov|Ağa Nemətulla küç. 8",
  "52|nerimanov|Ağa Nemətulla küç. 54", "72|nerimanov|Aşıq Ələsgər küç. 4a", "75|nerimanov|Aşıq Molla Cümə küç. 4a",
  "106|nerimanov|Ziya Bünyadov pr. 28", "31|nerimanov|Sabir küç. 56, Keşlə qəs.", "33|nerimanov|Heydər Əliyev pr. 72",
  "29|nerimanov|Rövşən Əliyev küç. 4", "6|nerimanov|Cənubi Nərimanov meydanı 31/33",
  "32|xetai|Şain Səmədov küç. 12, Əhmədli qəs.", "130|xetai|Cəfər Xəndan küç. 13/8", "25|xetai|Yusif Səfərov küç. 8",
  "26|xetai|İlqar Abbasov küç. 13", "27|xetai|Zığ şossesi 31", "131|xetai|2D yaşayış massivi, Günəşli qəs.",
  "133|xetai|39D yaşayış massivi, Günəşli qəs.", "147|xetai|Mir Cəlal küç. 119",
  "118|nizami|Qara Qarayev pr. 57", "121|nizami|Gəncə pr. 1", "126|nizami|Gəncə pr. 65", "129|nizami|Məhəmməd Hadi küç. 311",
  "96|nizami|Rüstəm Rüstəmov küç. 38", "74|nizami|Rəşid Bağırov küç. 34", "104|nizami|Babək pr. 27", "119|nizami|Bəhruz Nuriyev küç. 29",
  "114|bineqedi|İsrafil Həşimov küç., 6-cı mkr.", "115|bineqedi|Fərman Məlikov küç. 39, 7-ci mkr.",
  "116|bineqedi|Süleyman Sani Axundov küç. 11/35", "117|bineqedi|Vağzalyanı küç. 20, Biləcəri qəs.",
  "144|bineqedi|Yeni Yol, Xocəsən qəs.", "153|bineqedi|Çiçək yaşayış massivi, Sulutəpə qəs.", "145|bineqedi|28 May qəs.",
  "155|bineqedi|Şamaxı yolu, Müşfiqabad qəs.",
  "35|sabuncu|Mahir Əmirov küç. 3, Bakıxanov qəs.", "132|sabuncu|Ruhulla Axundov küç. 13, Bakıxanov qəs.",
  "38|sabuncu|Sabir küç. 1, Balaxanı qəs.", "37|sabuncu|Vəli Vəliyev küç. 5, Ramana qəs.", "128|sabuncu|Aeroport yolu, Ramana qəs.",
  "94|sabuncu|Bilgəh qəs.", "135|sabuncu|Əjdər Məlikov küç. 1, Pirşağı qəs.", "59|sabuncu|Kürdəxanı qəs.",
  "47|suraxani|Əlicanov küç. 14, Qaraçuxur qəs.", "67|suraxani|Yusif Eyvazov küç. 1, Qaraçuxur qəs.",
  "48|suraxani|Tərlan Şirinov küç. 2, Qaraçuxur qəs.", "50|suraxani|Kalinin küç. 12, Yeni Suraxanı qəs.", "89|suraxani|Hövsan qəs.",
  "139|qaradag|Nəbi İsgəndərov küç. 2, Lökbatan qəs.", "79|qaradag|Bilal Niftalıyev küç. 1, Lökbatan qəs.",
  "140|qaradag|Sahil qəs.", "82|qaradag|Sabir küç. 1, Səngəçal qəs.", "81|qaradag|Ələt qəs.", "71|qaradag|Qızıldaş qəs.", "137|qaradag|Çeyildağ qəs.",
  "90|xezer|Rasim İmanov küç. 22, Buzovna qəs.", "120|xezer|Cəlal Əliyev küç. 1, Zirə qəs.", "46|xezer|Qala qəs."
].map((row) => {
  const [no, district, address] = row.split("|");
  const main = no === "1000";
  return {
    code: main ? "AZ1000" : `AZ${1000 + Number(no)}`,
    district,
    name: main ? "Bakı Baş Poçtu" : `Poçt şöbəsi №${no}`,
    address: `Bakı, ${address}`
  };
});

// Şəhər və rayonlar: "ad:mərkəzi poçt indeksi"
const REGIONS = [
  ...BAKU_DISTRICTS.map(([id, name]) => ({ id, name, group: "Bakı", code: "" })),
  ...("Abşeron (Xırdalan):0100,Sumqayıt:5000,Ağcabədi:0400,Ağdam:0200,Ağdaş:0300,Ağstafa:0500,Ağsu:0600,Astara:0700,Balakən:0800," +
    "Beyləqan:1200,Bərdə:0900,Biləsuvar:1300,Cəlilabad:1500,Daşkəsən:1600,Füzuli:1900,Gədəbəy:2100,Gəncə:2000,Goranboy:2200," +
    "Göyçay:2300,Göygöl:2500,Hacıqabul:2400,Xaçmaz:2700,Xankəndi:2600,İmişli:3000,İsmayıllı:3100,Kürdəmir:3300,Qax:3400,Qazax:3500," +
    "Qəbələ:3600,Qobustan:3700,Quba:4000,Qusar:3800,Laçın:4100,Lerik:4300,Lənkəran:4200,Masallı:4400,Mingəçevir:4500,Naftalan:4600," +
    "Naxçıvan:7000,Neftçala:4700,Oğuz:4800,Saatlı:4900,Sabirabad:5400,Salyan:5200,Samux:5100,Siyəzən:5300,Şabran:1700,Şamaxı:5600," +
    "Şəki:5500,Şəmkir:5700,Şirvan:1800,Şuşa:5800,Tərtər:5900,Tovuz:6000,Ucar:6100,Yardımlı:6500,Yevlax:6600,Zaqatala:6200,Zərdab:6400")
    .split(",")
    .map((row) => {
      const [name, code] = row.split(":");
      return { id: foldText(name).replace(/[^a-z]+/g, "-"), name, group: "Şəhər və rayonlar", code: `AZ${code}` };
    })
];

const regionById = (id) => REGIONS.find((r) => r.id === id) || REGIONS[0];

// Çatdırılma haqqı və müddəti bölgəyə görə
function deliveryInfo(regionId) {
  const region = regionById(regionId);
  if (region.group === "Bakı") {
    return { fee: 2.5, eta: "Bu gün və ya 1 iş günü", warehouse: "Bakı çeşidləmə mərkəzi" };
  }
  if (region.id === "sumgayit" || region.id.startsWith("abseron")) {
    return { fee: 3, eta: "1–2 iş günü", warehouse: "Bakı çeşidləmə mərkəzi" };
  }
  return { fee: 4, eta: "2–4 iş günü", warehouse: "Bölgə çeşidləmə mərkəzi" };
}

/* Ünvana uyğun poçtlar: əvvəl indeksi üst-üstə düşən, sonra eyni küçədəki,
   sonra həmin rayonun qalan şöbələri. */
function findPostOffices(regionId, street = "", postcode = "") {
  const region = regionById(regionId);
  if (region.group !== "Bakı") {
    return [{
      code: region.code,
      name: `${region.name} mərkəzi poçtu`,
      address: `${region.name}, mərkəz`,
      match: "Rayonun mərkəzi poçtu"
    }];
  }
  const code = `AZ${String(postcode).replace(/\D/g, "")}`;
  const streetWords = foldText(street).split(/[\s.,]+/).filter((w) => w.length > 3 && !/^(kucesi|prospekti|sossesi|bina|ev|menzil)$/.test(w));
  return BAKU_POST_OFFICES
    .map((office) => {
      const addressText = foldText(office.address);
      let score = 0;
      let match = `${region.name} rayonunda`;
      if (office.district === region.id) score += 1;
      if (streetWords.some((w) => addressText.includes(w))) { score += 5; match = "Sənin küçəndə"; }
      if (office.code === code) { score += 20; match = "Sənin indeksin"; }
      return { ...office, score, match };
    })
    .filter((office) => office.score > 0)
    .sort((a, b) => b.score - a.score);
}

function fillRegionSelect(select, selectedId) {
  const groups = [...new Set(REGIONS.map((r) => r.group))];
  select.innerHTML = groups
    .map((group) => `<optgroup label="${group}">${REGIONS.filter((r) => r.group === group)
      .map((r) => `<option value="${r.id}" ${r.id === selectedId ? "selected" : ""}>${r.name}</option>`).join("")}</optgroup>`)
    .join("");
}

function fillOfficeSelect(select, regionId, street, postcode, keepCode) {
  const offices = findPostOffices(regionId, street, postcode);
  select.innerHTML = offices.length
    ? offices.map((o) => `<option value="${o.code}">${o.code} · ${o.name} · ${o.address}</option>`).join("")
    : `<option value="AZ1000">AZ1000 · Bakı Baş Poçtu · Bakı, Üzeyir Hacıbəyli küç. 72</option>`;
  // indeks/küçə dəqiq tapılıbsa onu, yoxsa istifadəçinin əvvəlki seçimini saxla
  const exact = offices[0] && offices[0].score >= 5;
  if (!exact && keepCode && offices.some((o) => o.code === keepCode)) select.value = keepCode;
}

function officeByCode(code, regionId) {
  return BAKU_POST_OFFICES.find((o) => o.code === code) || findPostOffices(regionId)[0] || BAKU_POST_OFFICES[0];
}

const COURIERS = [
  { name: "Rəşad Məmmədov", phone: "+994 50 412 88 19", vehicle: "Moto Kuryer #TM-07" },
  { name: "Elvin Həsənov", phone: "+994 55 319 44 02", vehicle: "Van Kuryer #TM-19" },
  { name: "Nihad Quliyev", phone: "+994 70 602 51 77", vehicle: "Moto Kuryer #TM-24" }
];

const TRACKING_STAGES = [
  {
    key: "packed",
    title: "1. Anbarda Qablaşdırıldı",
    location: "temuyol Mərkəzi Anbarı",
    detail: "Məhsullar yoxlanılıb barkodlandı."
  },
  {
    key: "handed",
    title: "2. Kuryerə Təslim Edildi",
    location: "Çeşidləmə Mərkəzi → Poçt Xətti",
    detail: "Kuryer bağlamanı təhvil aldı və yola çıxdı."
  },
  {
    key: "post-hub",
    title: "3. Ünvana Yaxın Poçtda",
    location: "Seçilmiş Poçt Şöbəsi",
    detail: "Bağlama ünvanınıza ən yaxın poçta çatdırılıb."
  },
  {
    key: "delivered",
    title: "4. Təhvil Verildi",
    location: "Alıcıya / Poçt Pəncərəsində",
    detail: "Sifariş uğurla təhvil verildi."
  }
];

/* ---------- 5. VƏZİYYƏT (STATE) ---------- */
const savedReg = readStore("temuyol_reg_data", {});
if (savedReg.finCode || savedReg.serialNumber) {
  // əvvəlki versiya FİN və seriyanı açıq saxlayırdı: təmizlə
  delete savedReg.finCode;
  delete savedReg.serialNumber;
  writeStore("temuyol_reg_data", savedReg);
}

const state = {
  regData: savedReg,
  shop: readStore("temuyol_shop", null),
  shopProducts: readStore("temuyol_shop_products", []),
  selectedCategory: "all",
  searchQuery: "",
  sortBy: "featured",
  priceRange: "all",
  onlyDiscount: false,
  currentPage: 1,
  cart: [],
  favorites: [],
  promoCode: "",
  orders: [
    {
      id: "TMY-88412",
      createdAt: `${formatDate(new Date())}, 11:15`,
      handedToCourierAt: `${formatDate(new Date())}, 14:20`,
      customerName: savedReg.fullName || "Qeydiyyatsız Alıcı",
      customerPhone: savedReg.phone || "+994 50 555 01 99",
      city: "yasamal",
      address: savedReg.address || "Bakı, Yasamal, Şərifzadə küçəsi 118, mənzil 14",
      deliveryType: "nearest-post",
      postOffice: officeByCode("AZ1138").name,
      postAddress: officeByCode("AZ1138").address,
      currentLocation: "Kuryer AZ1138 poçt şöbəsinə aparır",
      courier: COURIERS[0],
      paymentLabel: "Bank Kartı (**** 4450)",
      stageIndex: 1,
      total: 84.5,
      items: [
        {
          id: ALL_PRODUCTS[2].id,
          title: ALL_PRODUCTS[2].title,
          price: ALL_PRODUCTS[2].price,
          qty: 1
        },
        {
          id: ALL_PRODUCTS[13].id,
          title: ALL_PRODUCTS[13].title,
          price: ALL_PRODUCTS[13].price,
          qty: 1
        }
      ]
    }
  ]
};

const els = {
  categoryPills: document.getElementById("categoryPills"),
  productsGrid: document.getElementById("productsGrid"),
  flashDealsGrid: document.getElementById("flashDealsGrid"),
  paginationBar: document.getElementById("paginationBar"),
  catalogTitle: document.getElementById("catalogTitle"),
  catalogSummaryText: document.getElementById("catalogSummaryText"),
  searchForm: document.getElementById("searchForm"),
  searchInput: document.getElementById("searchInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
  sortSelect: document.getElementById("sortSelect"),
  priceFilterSelect: document.getElementById("priceFilterSelect"),
  onlyDiscountCheck: document.getElementById("onlyDiscountCheck"),
  cartCountBadge: document.getElementById("cartCountBadge"),
  cartTotalHeader: document.getElementById("cartTotalHeader"),
  favCountBadge: document.getElementById("favCountBadge"),
  ordersCountBadge: document.getElementById("ordersCountBadge"),
  cartDrawer: document.getElementById("cartDrawer"),
  favoritesDrawer: document.getElementById("favoritesDrawer"),
  productModal: document.getElementById("productModal"),
  checkoutModal: document.getElementById("checkoutModal"),
  ordersModal: document.getElementById("ordersModal"),
  headerRegDisplay: document.getElementById("headerRegDisplay"),
  customerNameInput: document.getElementById("customerName"),
  customerPhoneInput: document.getElementById("customerPhone"),
  streetAddressInput: document.getElementById("streetAddress"),
  productDetailContent: document.getElementById("productDetailContent"),
  cartItemsContainer: document.getElementById("cartItemsContainer"),
  cartDrawerSubtitle: document.getElementById("cartDrawerSubtitle"),
  favoritesItemsContainer: document.getElementById("favoritesItemsContainer"),
  promoCodeInput: document.getElementById("promoCodeInput"),
  applyPromoBtn: document.getElementById("applyPromoBtn"),
  promoFeedback: document.getElementById("promoFeedback"),
  cartSubtotalText: document.getElementById("cartSubtotalText"),
  cartDiscountText: document.getElementById("cartDiscountText"),
  cartShippingText: document.getElementById("cartShippingText"),
  cartGrandTotalText: document.getElementById("cartGrandTotalText"),
  checkoutForm: document.getElementById("checkoutForm"),
  citySelect: document.getElementById("citySelect"),
  deliveryTypeSelect: document.getElementById("deliveryTypeSelect"),
  checkoutOffice: document.getElementById("checkoutOffice"),
  savedCardBox: document.getElementById("savedCardBox"),
  useSavedCard: document.getElementById("useSavedCard"),
  savedCardText: document.getElementById("savedCardText"),
  nearestPostName: document.getElementById("nearestPostName"),
  nearestPostAddress: document.getElementById("nearestPostAddress"),
  nearestPostEta: document.getElementById("nearestPostEta"),
  checkoutItemsList: document.getElementById("checkoutItemsList"),
  checkoutSubtotal: document.getElementById("checkoutSubtotal"),
  checkoutDiscount: document.getElementById("checkoutDiscount"),
  checkoutShipping: document.getElementById("checkoutShipping"),
  checkoutTotal: document.getElementById("checkoutTotal"),
  cardFieldsBox: document.getElementById("cardFieldsBox"),
  ordersListContainer: document.getElementById("ordersListContainer"),
  toastContainer: document.getElementById("toastContainer"),
  imageSettingsModal: document.getElementById("imageSettingsModal"),
  imageSettingsForm: document.getElementById("imageSettingsForm"),
  pexelsKeyInput: document.getElementById("pexelsKeyInput"),
  aiKeyInput: document.getElementById("aiKeyInput"),
  clearImageKeysBtn: document.getElementById("clearImageKeysBtn"),
  wishForm: document.getElementById("wishForm"),
  wishInput: document.getElementById("wishInput"),
  wishAiBtn: document.getElementById("wishAiBtn"),
  wishStatus: document.getElementById("wishStatus"),
  wishResults: document.getElementById("wishResults")
};

/* ---------- QEYDİYYAT: ALICI VƏ MAĞAZA ----------
   DİQQƏT: tam kart nömrəsi, CVV, FİN və IBAN heç yerdə saxlanılmır,
   yalnız sonu yadda qalır (məs. •••• 1111). Real ödəniş üçün server və
   bank/ödəniş şirkəti ilə müqavilə lazımdır. */
const $id = (id) => document.getElementById(id);
const maskTail = (value, n) => `${"•".repeat(Math.max(0, value.length - n))}${value.slice(-n)}`;
const safeText = (value) => value.replace(/[<>"`]/g, "").trim();
const onlyDigits = (value) => value.replace(/\D/g, "");

const FIN_REGEX = /^[A-Z0-9]{7}$/;

function setFieldError(inputEl, message) {
  let errEl = inputEl.parentElement.querySelector(".field-error");
  if (!errEl) {
    errEl = document.createElement("small");
    errEl.className = "field-error";
    inputEl.parentElement.appendChild(errEl);
  }
  inputEl.classList.toggle("input-error", Boolean(message));
  inputEl.setAttribute("aria-invalid", message ? "true" : "false");
  errEl.textContent = message;
  return !message;
}

/* --- Kart yoxlaması --- */
function luhnOk(number) {
  let sum = 0;
  [...number].reverse().forEach((ch, i) => {
    let d = Number(ch);
    if (i % 2) d = d * 2 > 9 ? d * 2 - 9 : d * 2;
    sum += d;
  });
  return sum % 10 === 0;
}

function cardBrand(number) {
  if (/^4/.test(number)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(number)) return "Mastercard";
  return "";
}

function cardNumberError(value) {
  const n = onlyDigits(value);
  if (n.length !== 16) return "Kart nömrəsi 16 rəqəm olmalıdır.";
  if (!cardBrand(n)) return "Yalnız Visa və Mastercard qəbul olunur.";
  return luhnOk(n) ? "" : "Kart nömrəsi səhvdir, rəqəmləri yoxla.";
}

function cardExpiryError(value) {
  const m = value.match(/^(\d{2})\/(\d{2})$/);
  if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return "Tarixi AY/İL kimi yaz, məs: 08/29.";
  return new Date(2000 + Number(m[2]), Number(m[1]), 1) > new Date() ? "" : "Kartın müddəti bitib.";
}

const cvvError = (value) => (/^\d{3}$/.test(value) ? "" : "CVV kartın arxasındakı 3 rəqəmdir.");

function formatCardInputs(numberEl, expiryEl, cvvEl) {
  numberEl.addEventListener("input", () => {
    numberEl.value = onlyDigits(numberEl.value).slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
  });
  expiryEl.addEventListener("input", () => {
    const d = onlyDigits(expiryEl.value).slice(0, 4);
    expiryEl.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
  });
  cvvEl.addEventListener("input", () => {
    cvvEl.value = onlyDigits(cvvEl.value).slice(0, 3);
  });
}

function ibanError(value) {
  const iban = value.replace(/\s/g, "").toUpperCase();
  if (!/^AZ\d{2}[A-Z]{4}[A-Z0-9]{20}$/.test(iban)) return "IBAN AZ ilə başlayır və 28 simvoldur.";
  const digits = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, (c) => c.charCodeAt(0) - 55);
  return BigInt(digits) % 97n === 1n ? "" : "IBAN səhvdir, bank tətbiqindən kopyala.";
}

/* --- Ortaq yoxlamalar --- */
const need = (min, message) => (v) => (v.trim().length >= min ? "" : message);
const phoneError = (v) => (onlyDigits(v).length === 7 ? "" : "Operator kodundan sonra 7 rəqəm yaz.");
const emailError = (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "E-poçt ünvanı düzgün deyil.");

function birthError(v) {
  if (!v) return "Doğum tarixini seç.";
  const limit = new Date();
  limit.setFullYear(limit.getFullYear() - 18);
  return new Date(v) <= limit ? "" : "Qeydiyyat 18 yaşdan yuxarıdır.";
}

const BUYER_CHECKS = {
  bFirst: need(2, "Adını yaz."),
  bLast: need(3, "Soyadını yaz."),
  bFather: need(3, "Ata adını yaz."),
  bBirth: birthError,
  bPhone: phoneError,
  bEmail: emailError,
  bSerial: (v) => {
    if (!v && state.regData.serialMasked) return "";
    const type = $id("bDocType").value;
    const ok = type === "AA" ? /^\d{7}$/.test(v) : /^\d{8}$/.test(v);
    return ok ? "" : `${type} seriyasında ${type === "AA" ? 7 : 8} rəqəm olmalıdır.`;
  },
  bFin: (v) => {
    if (!v && state.regData.finMasked) return "";
    return FIN_REGEX.test(v) ? "" : "FİN 7 simvoldur: hərf və rəqəm.";
  },
  bStreet: need(3, "Küçəni yaz."),
  bBuilding: need(1, "Bina və ya ev nömrəsini yaz."),
  bPostcode: (v) => (!v || /^\d{4}$/.test(v) ? "" : "İndeks 4 rəqəmdir, məs: 1138."),
  bCardNo: cardNumberError,
  bCardName: (v) => (/^[A-Za-z]{2,}( [A-Za-z]{2,})+$/.test(v.trim()) ? "" : "Kartın üstündəki kimi latın hərfləri ilə yaz."),
  bCardExp: cardExpiryError,
  bCardCvv: cvvError
};

const SELLER_CHECKS = {
  sName: need(2, "Mağazanın adını yaz."),
  sAbout: need(15, "Nə satdığını bir-iki cümlə ilə yaz."),
  sOwner: need(5, "Ad və soyadı yaz."),
  sVoen: (v) => (/^\d{10}$/.test(v) ? "" : "VÖEN 10 rəqəmdir."),
  sPhone: phoneError,
  sEmail: emailError,
  sStreet: need(5, "Ünvanı yaz."),
  sIban: (v) => (!v && state.shop ? "" : ibanError(v))
};

/* --- Addım-addım forma --- */
function setupWizard(form, checks, onFinish) {
  const steps = [...form.querySelectorAll("[data-step]")];
  const marks = [...document.querySelectorAll(`[data-steps-for="${form.id}"] li`)];
  let current = 0;

  function show(index) {
    current = index;
    steps.forEach((s, i) => (s.hidden = i !== index));
    marks.forEach((m, i) => {
      m.classList.toggle("current", i === index);
      m.classList.toggle("done", i < index);
    });
    form.querySelector("[data-back]").hidden = index === 0;
    form.querySelector("[data-next]").textContent =
      index === steps.length - 1 ? form.dataset.finish : "Davam et";
  }

  function stepValid(step) {
    const bad = [...step.querySelectorAll("input, textarea")].filter(
      (el) => checks[el.id] && !el.closest("[hidden]") && !setFieldError(el, checks[el.id](el.value))
    );
    if (bad.length) bad[0].focus();
    return !bad.length;
  }

  form.addEventListener("input", (e) => {
    // səhv düzələndə qırmızı işarə dərhal silinir
    if (e.target.classList.contains("input-error")) setFieldError(e.target, checks[e.target.id](e.target.value));
  });
  form.querySelector("[data-back]").addEventListener("click", () => show(current - 1));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!stepValid(steps[current])) return;
    if (current < steps.length - 1) {
      show(current + 1);
      return;
    }
    const agree = form.querySelector("[data-agree]");
    if (!agree.checked) {
      showToast("Davam etmək üçün şərtləri qəbul et.");
      return;
    }
    onFinish();
  });
  show(0);
  return { show };
}

let buyerWizard;
let sellerWizard;

function openRegistration(kind) {
  const r = state.regData;
  ["First", "Last", "Father", "Birth", "Email", "Settlement", "Street", "Building", "Flat", "Postcode"].forEach((k) => {
    $id(`b${k}`).value = r[k.toLowerCase()] || "";
  });
  if (r.gender) $id("bGender").value = r.gender;
  if (r.operator) $id("bOperator").value = r.operator;
  $id("bPhone").value = r.phoneLocal || "";
  $id("bSerial").placeholder = r.serialMasked || "1234567";
  $id("bFin").placeholder = r.finMasked || "7A8B9C1";
  $id("bRegion").value = r.region || "yasamal";
  refreshBuyerOffices();
  if (r.office) $id("bOffice").value = r.office;
  $id("bNoCard").checked = false;
  $id("bCardBox").hidden = false;

  if (state.shop) {
    const s = state.shop;
    $id("sName").value = s.name;
    $id("sAbout").value = s.about;
    $id("sKind").value = s.kind;
    $id("sCategory").value = s.category;
    $id("sOwner").value = s.owner;
    $id("sVoen").value = s.voen;
    $id("sOperator").value = s.operator;
    $id("sPhone").value = s.phoneLocal;
    $id("sEmail").value = s.email;
    $id("sRegion").value = s.region;
    $id("sStreet").value = s.street;
    $id("sIban").placeholder = s.ibanMasked;
  }
  buyerWizard.show(0);
  sellerWizard.show(0);
  switchRegKind(kind);
  $id("regModal").classList.add("open");
}

function switchRegKind(kind) {
  document.querySelectorAll("[data-reg-kind]").forEach((btn) => {
    const on = btn.dataset.regKind === kind;
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-selected", String(on));
  });
  document.querySelectorAll("[data-reg-panel]").forEach((el) => (el.hidden = el.dataset.regPanel !== kind));
}

function refreshBuyerOffices() {
  const region = $id("bRegion").value;
  fillOfficeSelect($id("bOffice"), region, $id("bStreet").value, $id("bPostcode").value, $id("bOffice").value);
  updateOfficeHint();
}

function updateOfficeHint() {
  const office = officeByCode($id("bOffice").value, $id("bRegion").value);
  const found = findPostOffices($id("bRegion").value, $id("bStreet").value, $id("bPostcode").value).find((o) => o.code === office.code);
  $id("bOfficeHint").innerHTML =
    `<span>${found ? found.match : "Seçilmiş poçt"}</span><strong>${office.name} · ${office.code}</strong>${office.address}`;
}

function updateCardPreview() {
  const n = onlyDigits($id("bCardNo").value);
  $id("cardPreviewNo").textContent = n.padEnd(16, "•").replace(/(.{4})(?=.)/g, "$1 ");
  $id("cardPreviewName").textContent = $id("bCardName").value.toUpperCase() || "AD SOYAD";
  $id("cardPreviewExp").textContent = $id("bCardExp").value || "AY/İL";
  $id("cardPreviewBrand").textContent = cardBrand(n) || "Kart";
}

function finishBuyer() {
  const v = (id) => safeText($id(id).value);
  const old = state.regData;
  const number = onlyDigits(v("bCardNo"));
  const region = regionById(v("bRegion"));
  const parts = [
    region.group === "Bakı" ? `Bakı, ${region.name}` : region.name,
    v("bSettlement"), v("bStreet"), `bina ${v("bBuilding")}`, v("bFlat") && `mənzil ${v("bFlat")}`
  ];

  state.regData = {
    first: v("bFirst"), last: v("bLast"), father: v("bFather"), birth: v("bBirth"), gender: v("bGender"),
    fullName: `${v("bFirst")} ${v("bLast")}`,
    operator: v("bOperator"), phoneLocal: v("bPhone"), phone: `+994 ${v("bOperator")} ${v("bPhone")}`,
    email: v("bEmail"),
    serialMasked: v("bSerial") ? `${v("bDocType")}${maskTail(v("bSerial"), 2)}` : old.serialMasked,
    finMasked: v("bFin") ? maskTail(v("bFin"), 2) : old.finMasked,
    region: region.id, settlement: v("bSettlement"), street: v("bStreet"), building: v("bBuilding"),
    flat: v("bFlat"), postcode: v("bPostcode"), office: v("bOffice"),
    address: parts.filter(Boolean).join(", "),
    card: $id("bNoCard").checked
      ? null
      : { brand: cardBrand(number), last4: number.slice(-4), exp: v("bCardExp") }
  };
  writeStore("temuyol_reg_data", state.regData);
  ["bCardNo", "bCardCvv", "bCardExp", "bCardName", "bFin", "bSerial"].forEach((id) => ($id(id).value = ""));
  updateCardPreview();
  syncRegUI();
  $id("regModal").classList.remove("open");
  showToast(`Xoş gəldin, ${state.regData.first}! Qeydiyyat tamamlandı.`);
}

function syncRegUI() {
  els.headerRegDisplay.textContent = state.regData.fullName || "Qeydiyyat";
  $id("shopHeaderLabel").textContent = state.shop ? state.shop.name : "Mağaza aç";
  document.querySelectorAll("[data-shop-label]").forEach((el) => {
    el.textContent = state.shop ? "Mağazamı idarə et" : "Mağaza aç";
  });
}

/* --- Mağaza --- */
function finishSeller() {
  const v = (id) => safeText($id(id).value);
  const iban = v("sIban").replace(/\s/g, "").toUpperCase();
  const old = state.shop;
  state.shop = {
    id: old ? old.id : `M-${Date.now().toString(36).toUpperCase()}`,
    name: v("sName"), about: v("sAbout"), kind: v("sKind"), category: v("sCategory"),
    owner: v("sOwner"), voen: v("sVoen"),
    operator: v("sOperator"), phoneLocal: v("sPhone"), email: v("sEmail"),
    region: v("sRegion"), street: v("sStreet"),
    ibanMasked: iban ? `AZ•• ${iban.slice(4, 8)} •••• ${iban.slice(-4)}` : old.ibanMasked
  };
  $id("sIban").value = "";
  writeStore("temuyol_shop", state.shop);
  rebuildShopProducts();
  syncRegUI();
  $id("regModal").classList.remove("open");
  showToast(`“${state.shop.name}” mağazası açıldı! İndi ilk məhsulunu əlavə et.`);
  openShop();
}

// Mağazanın məhsullarını kataloqun əvvəlinə qoyur
function rebuildShopProducts() {
  for (let i = ALL_PRODUCTS.length - 1; i >= 0; i--) {
    if (ALL_PRODUCTS[i].sellerId) PRODUCT_BY_ID.delete(ALL_PRODUCTS.splice(i, 1)[0].id);
  }
  if (!state.shop) return;
  const city = regionById(state.shop.region);
  const own = state.shopProducts.map((item) => {
    const cat = CATEGORIES.find((c) => c.id === item.category);
    return {
      ...item,
      type: { name: item.title, query: item.title, photos: [] },
      round: 0, color: "", photo: null,
      categoryName: cat.name, categoryIcon: cat.icon,
      discountPct: item.oldPrice ? Math.round((1 - item.price / item.oldPrice) * 100) : 0,
      rating: 0, reviews: 0,
      sellerId: state.shop.id,
      seller: `${state.shop.name} · ${city.group === "Bakı" ? "Bakı" : city.name}`,
      searchText: foldText(` ${item.title} ${cat.name} ${state.shop.name} ${item.id}`)
    };
  });
  ALL_PRODUCTS.unshift(...own);
  own.forEach((p) => {
    PRODUCT_BY_ID.set(p.id, p);
    readyPhotos.set(p.id, { url: p.image, page: "", credit: "Mağazanın şəkli" });
  });
  // silinmiş məhsul səbətdə və sevimlilərdə qalmasın
  state.cart = state.cart.filter((x) => PRODUCT_BY_ID.has(x.id));
  state.favorites = state.favorites.filter((x) => PRODUCT_BY_ID.has(x));
}

function openShop() {
  if (!state.shop) {
    openRegistration("seller");
    return;
  }
  renderShop();
  $id("shopModal").classList.add("open");
}

function renderShop() {
  const s = state.shop;
  const region = regionById(s.region);
  $id("shopTitle").textContent = s.name;
  $id("shopInfo").textContent = `${s.kind} · VÖEN ${s.voen} · ${region.group === "Bakı" ? `Bakı, ${region.name}` : region.name} · Ödənişlər: ${s.ibanMasked}`;
  $id("shopList").innerHTML = state.shopProducts.length
    ? state.shopProducts.map((p) => `
        <div class="cart-item-card">
          <img src="${p.image}" alt="${escapeHtml(p.title)}" />
          <div>
            <div class="cart-item-title">${escapeHtml(p.title)}</div>
            <div class="cart-item-meta">${p.id} · Stokda ${p.stock} ədəd</div>
            <div class="cart-item-price">${formatAZN(p.price)}</div>
          </div>
          <button type="button" class="remove-btn" data-shop-remove="${p.id}" aria-label="Məhsulu sil">✕</button>
        </div>`).join("")
    : `<p class="shop-empty">Hələ məhsul yoxdur. Soldakı formanı doldur, məhsul dərhal kataloqun əvvəlində görünəcək.</p>`;
}

const PRODUCT_CHECKS = {
  pTitle: need(4, "Məhsulun adını yaz."),
  pPrice: (v) => (Number(v) > 0 ? "" : "Qiyməti yaz."),
  pOldPrice: (v) => (!v || Number(v) > Number($id("pPrice").value) ? "" : "Köhnə qiymət yenisindən böyük olmalıdır."),
  pStock: (v) => (Number.isInteger(Number(v)) && Number(v) > 0 ? "" : "Say 1 və ya çox olmalıdır.")
};

async function addShopProduct(e) {
  e.preventDefault();
  const form = e.target;
  const ok = Object.entries(PRODUCT_CHECKS).map(([id, check]) => setFieldError($id(id), check($id(id).value))).every(Boolean);
  const file = $id("pImage").files[0];
  const imageOk = setFieldError($id("pImage"), !file ? "Məhsulun şəklini seç." : file.type.startsWith("image/") ? "" : "Yalnız şəkil faylı seç.");
  if (!ok || !imageOk) return;

  let image;
  try {
    image = await shrinkImage(file);
  } catch (err) {
    setFieldError($id("pImage"), "Bu şəkil açılmadı, JPG və ya PNG seç.");
    return;
  }
  const item = {
    id: `MGZ-${Date.now().toString(36).toUpperCase()}`,
    title: safeText($id("pTitle").value),
    category: $id("pCategory").value,
    price: Number(Number($id("pPrice").value).toFixed(2)),
    oldPrice: Number($id("pOldPrice").value) || null,
    stock: Number($id("pStock").value),
    description: safeText($id("pAbout").value) || safeText($id("pTitle").value),
    image
  };
  const next = [item, ...state.shopProducts];
  if (!writeStore("temuyol_shop_products", next)) {
    showToast("Brauzerin yaddaşı doldu. Köhnə məhsullardan birini sil.");
    return;
  }
  state.shopProducts = next;
  form.reset();
  afterShopChange();
  showToast(`“${item.title}” satışa çıxdı!`);
}

function afterShopChange() {
  rebuildShopProducts();
  renderShop();
  renderCatalog();
  renderCart();
  renderFavorites();
}

function setupRegistration() {
  ["bRegion", "sRegion"].forEach((id) => fillRegionSelect($id(id), "yasamal"));
  const catOptions = CATEGORIES.filter((c) => c.id !== "all").map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
  $id("sCategory").innerHTML = catOptions;
  $id("pCategory").innerHTML = catOptions;

  buyerWizard = setupWizard($id("buyerForm"), BUYER_CHECKS, finishBuyer);
  sellerWizard = setupWizard($id("sellerForm"), SELLER_CHECKS, finishSeller);

  ["bPhone", "sPhone"].forEach((id) =>
    $id(id).addEventListener("input", (e) => {
      const d = onlyDigits(e.target.value).slice(0, 7);
      e.target.value = [d.slice(0, 3), d.slice(3, 5), d.slice(5)].filter(Boolean).join(" ");
    })
  );
  $id("bFin").addEventListener("input", (e) => (e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")));
  ["bSerial", "bPostcode", "sVoen"].forEach((id) =>
    $id(id).addEventListener("input", (e) => (e.target.value = onlyDigits(e.target.value)))
  );

  $id("bRegion").addEventListener("change", refreshBuyerOffices);
  $id("bStreet").addEventListener("change", refreshBuyerOffices);
  $id("bPostcode").addEventListener("input", refreshBuyerOffices);
  $id("bOffice").addEventListener("change", updateOfficeHint);

  formatCardInputs($id("bCardNo"), $id("bCardExp"), $id("bCardCvv"));
  ["bCardNo", "bCardName", "bCardExp"].forEach((id) => $id(id).addEventListener("input", updateCardPreview));
  $id("bNoCard").addEventListener("change", (e) => ($id("bCardBox").hidden = e.target.checked));

  document.querySelectorAll("[data-reg-kind]").forEach((btn) =>
    btn.addEventListener("click", () => switchRegKind(btn.dataset.regKind))
  );
  $id("productForm").addEventListener("submit", addShopProduct);
  $id("shopList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-shop-remove]");
    if (!btn) return;
    state.shopProducts = state.shopProducts.filter((p) => p.id !== btn.dataset.shopRemove);
    writeStore("temuyol_shop_products", state.shopProducts);
    afterShopChange();
  });
  $id("editShopBtn").addEventListener("click", () => {
    $id("shopModal").classList.remove("open");
    openRegistration("seller");
  });
}

/* --- Giriş hissəsindəki məhsul vitrini --- */
function renderHero() {
  const picks = [["Dikdaban Ayaqqabı", "pexels:26850888"], ["Krossovka", "pexels:1027130"], ["İpək Şərf", "pexels:36455709"],
    ["Çapraz Çanta", "pexels:6211599"], ["Simsiz Qulaqlıq", null]];
  const tiles = picks.map(([type, photo]) =>
    ALL_PRODUCTS.find((p) => p.type.name === type && (!photo || p.photo === photo)) || ALL_PRODUCTS.find((p) => p.type.name === type)
  );
  $id("heroShowcase").innerHTML = tiles
    .map((p, i) => `
      <button type="button" class="hero-tile hero-tile-${i + 1}" data-open-detail="${p.id}" aria-label="${escapeHtml(p.title)}">
        ${productImg(p)}
        <span>${formatAZN(p.price)}</span>
      </button>`)
    .join("");
  watchPhotos($id("heroShowcase"));
}

function formatAZN(num) {
  return `${Number(num).toFixed(2)} ₼`;
}

function showToast(message) {
  const div = document.createElement("div");
  div.className = "toast-msg";
  div.textContent = message;
  els.toastContainer.appendChild(div);
  setTimeout(() => div.remove(), 3000);
}

function getFilteredProducts() {
  let list = [...ALL_PRODUCTS];

  if (state.selectedCategory !== "all") {
    list = list.filter((p) => p.category === state.selectedCategory);
  }

  if (state.searchQuery.trim() !== "") {
    const words = foldText(state.searchQuery).split(" ").filter(Boolean);
    list = list.filter((p) => words.every((word) => p.searchText.includes(` ${word}`)));
  }

  if (state.priceRange !== "all") {
    const [minStr, maxStr] = state.priceRange.split("-");
    const minVal = Number(minStr);
    const maxVal = Number(maxStr);
    list = list.filter((p) => p.price >= minVal && p.price <= maxVal);
  }

  if (state.onlyDiscount) {
    list = list.filter((p) => p.discountPct > 0);
  }

  switch (state.sortBy) {
    case "discount-desc":
      list.sort((a, b) => b.discountPct - a.discountPct);
      break;
    case "price-asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price-desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "rating-desc":
      list.sort((a, b) => b.rating - a.rating);
      break;
    default:
      break;
  }

  return list;
}

function getCartTotals() {
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  let discount = 0;

  if (state.promoCode === "TEMUYOL50" && subtotal >= 60) {
    discount = 50;
  } else if (state.promoCode === "TEMUYOL15") {
    discount = subtotal * 0.15;
  }

  if (discount > subtotal) {
    discount = subtotal;
  }

  const delivery = deliveryInfo(els.citySelect.value);
  const deliveryType = els.deliveryTypeSelect ? els.deliveryTypeSelect.value : "nearest-post";

  let shipping = 0;
  if (state.cart.length > 0) {
    if (subtotal >= 120 && deliveryType === "nearest-post") {
      shipping = 0;
    } else {
      shipping = deliveryType === "courier-door" ? delivery.fee + 2 : delivery.fee;
    }
  }

  const grandTotal = Math.max(0, subtotal - discount + shipping);
  return { subtotal, discount, shipping, grandTotal };
}

function renderCategories() {
  els.categoryPills.innerHTML = CATEGORIES.map(
    (cat) => `
      <button
        type="button"
        class="cat-pill ${state.selectedCategory === cat.id ? "active" : ""}"
        data-cat="${cat.id}"
      >
        <span>${cat.icon}</span>
        <span>${cat.name}</span>
      </button>
    `
  ).join("");
}

function renderProductCard(product) {
  const isFav = state.favorites.includes(product.id);
  return `
    <article class="product-card">
      <div class="product-thumb" data-open-detail="${product.id}">
        ${productImg(product)}
        ${product.discountPct > 0 ? `<span class="discount-badge">-${product.discountPct}%</span>` : ""}
        ${product.sellerId ? `<span class="local-badge">${product.seller}</span>` : ""}
        <button
          type="button"
          class="fav-toggle-btn ${isFav ? "active" : ""}"
          data-fav-id="${product.id}"
          title="Sevimlilərə əlavə et"
        >
          ${isFav ? "♥" : "♡"}
        </button>
      </div>
      <div class="product-body">
        <div class="product-cat-row">
          <span>${product.categoryName}</span>
          <span>${product.id}</span>
        </div>
        <h3 class="product-title" data-open-detail="${product.id}">${product.title}</h3>
        <div class="product-rating-row">
          <span class="stars">★ ${product.rating || "Yeni"}</span>
          <span>(${product.reviews} rəy)</span>
        </div>
        <div class="product-price-row">
          <span class="price-now">${formatAZN(product.price)}</span>
          ${product.oldPrice ? `<span class="price-old">${formatAZN(product.oldPrice)}</span>` : ""}
        </div>
        <button type="button" class="add-cart-btn" data-add-cart="${product.id}">
          Səbətə əlavə et
        </button>
      </div>
    </article>
  `;
}

function renderFlashDeals() {
  // hər kateqoriyadan ən çoxu 1 təklif ki, fotolar müxtəlif olsun
  const usedCategories = new Set();
  const flashItems = ALL_PRODUCTS.filter((p) => {
    if (p.discountPct < 30 || usedCategories.has(p.category)) return false;
    usedCategories.add(p.category);
    return true;
  }).slice(0, 5);
  els.flashDealsGrid.innerHTML = flashItems.map(renderProductCard).join("");
  watchPhotos(els.flashDealsGrid);
}

function renderCatalog() {
  const filtered = getFilteredProducts();
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  if (state.currentPage > totalPages) {
    state.currentPage = 1;
  }

  const startIdx = (state.currentPage - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

  const activeCatObj = CATEGORIES.find((c) => c.id === state.selectedCategory);
  els.catalogTitle.textContent = activeCatObj ? activeCatObj.name : "Məhsullar";

  els.catalogSummaryText.innerHTML = `
    Kataloqda <strong>${ALL_PRODUCTS.length} məhsul</strong> · Uyğun nəticə: <strong>${filtered.length}</strong> (Səhifə ${state.currentPage}/${totalPages})
  `;

  if (pageItems.length === 0) {
    els.productsGrid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 36px 16px;">
        <h3>Axtarışa uyğun məhsul tapılmadı</h3>
        <p style="color: var(--ink-muted); margin-top: 6px;">Başqa açar söz yoxlayın və ya kateqoriya filtrini sıfırlayın.</p>
        ${
          state.searchQuery.trim()
            ? `<button type="button" class="btn btn-primary" style="margin-top: 14px;" id="wishFromSearchBtn">“${escapeHtml(state.searchQuery.trim())}” sözünə yaxın məhsulları göstər</button>`
            : ""
        }
      </div>
    `;
  } else {
    els.productsGrid.innerHTML = pageItems.map(renderProductCard).join("");
    watchPhotos(els.productsGrid);
  }

  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  if (totalPages <= 1) {
    els.paginationBar.innerHTML = "";
    return;
  }

  let html = `
    <button type="button" class="page-btn" data-page="${state.currentPage - 1}" ${
    state.currentPage === 1 ? "disabled" : ""
  }>◀</button>
  `;

  const maxVisible = 7;
  let start = Math.max(1, state.currentPage - 3);
  let end = Math.min(totalPages, start + maxVisible - 1);
  if (end - start < maxVisible - 1) {
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let p = start; p <= end; p++) {
    html += `
      <button type="button" class="page-btn ${p === state.currentPage ? "active" : ""}" data-page="${p}">
        ${p}
      </button>
    `;
  }

  if (end < totalPages) {
    html += `<span style="padding: 0 4px;">...</span>
      <button type="button" class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
  }

  html += `
    <button type="button" class="page-btn" data-page="${state.currentPage + 1}" ${
    state.currentPage === totalPages ? "disabled" : ""
  }>▶</button>
  `;

  els.paginationBar.innerHTML = html;
}

function updateHeaderBadges() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const { grandTotal } = getCartTotals();

  els.cartCountBadge.textContent = totalQty;
  els.cartTotalHeader.textContent = grandTotal.toFixed(2);
  els.favCountBadge.textContent = state.favorites.length;
  els.ordersCountBadge.textContent = state.orders.length;
}

function renderCart() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  els.cartDrawerSubtitle.textContent = `${totalQty} məhsul səbətdədir`;

  if (state.cart.length === 0) {
    els.cartItemsContainer.innerHTML = `
      <div style="text-align: center; padding: 40px 12px; color: var(--ink-muted);">
        <p style="font-size: 2rem; margin-bottom: 8px;">🛒</p>
        <strong>Səbətiniz hələ boşdur</strong>
        <p style="font-size: 0.84rem; margin-top: 4px;">Bəyəndiyin məhsulu səbətə at.</p>
      </div>
    `;
  } else {
    els.cartItemsContainer.innerHTML = state.cart
      .map(
        (item) => `
          <div class="cart-item-card">
            ${productImg(PRODUCT_BY_ID.get(item.id))}
            <div>
              <div class="cart-item-title">${item.title}</div>
              <div class="cart-item-meta">${formatAZN(item.price)} / ədəd</div>
              <div class="cart-item-price">${formatAZN(item.price * item.qty)}</div>
              <div class="qty-box">
                <button type="button" class="qty-btn" data-qty-change="${item.id}" data-delta="-1">−</button>
                <span style="font-weight: 700; font-size: 0.85rem;">${item.qty}</span>
                <button type="button" class="qty-btn" data-qty-change="${item.id}" data-delta="1">+</button>
              </div>
            </div>
            <button type="button" class="remove-btn" data-remove-cart="${item.id}" title="Sil">✕</button>
          </div>
        `
      )
      .join("");
    watchPhotos(els.cartItemsContainer);
  }

  const { subtotal, discount, shipping, grandTotal } = getCartTotals();
  els.cartSubtotalText.textContent = formatAZN(subtotal);
  els.cartDiscountText.textContent = `-${formatAZN(discount)}`;
  els.cartShippingText.textContent = shipping === 0 && state.cart.length > 0 ? "PULSUZ" : formatAZN(shipping);
  els.cartGrandTotalText.textContent = formatAZN(grandTotal);
  updateHeaderBadges();
}

function renderFavorites() {
  const favProducts = ALL_PRODUCTS.filter((p) => state.favorites.includes(p.id));
  if (favProducts.length === 0) {
    els.favoritesItemsContainer.innerHTML = `
      <div style="text-align: center; padding: 40px 12px; color: var(--ink-muted);">
        <p>Sevimli məhsul siyahısı boşdur.</p>
      </div>
    `;
    return;
  }

  els.favoritesItemsContainer.innerHTML = favProducts
    .map(
      (p) => `
        <div class="cart-item-card">
          ${productImg(p)}
          <div>
            <div class="cart-item-title">${p.title}</div>
            <div class="cart-item-price">${formatAZN(p.price)}</div>
            <button type="button" class="btn btn-primary btn-sm" style="margin-top: 8px;" data-add-cart="${p.id}">
              Səbətə at
            </button>
          </div>
          <button type="button" class="remove-btn" data-fav-id="${p.id}">✕</button>
        </div>
      `
    )
    .join("");
  watchPhotos(els.favoritesItemsContainer);
}

function updateNearestPostCard() {
  const region = els.citySelect.value;
  const info = deliveryInfo(region);
  fillOfficeSelect(els.checkoutOffice, region, els.streetAddressInput.value, state.regData.postcode, els.checkoutOffice.value);
  updateCheckoutOffice();
  els.nearestPostEta.textContent = `Çatdırılma: ${info.eta} · ${info.warehouse}`;

  const { subtotal, discount, shipping, grandTotal } = getCartTotals();
  els.checkoutSubtotal.textContent = formatAZN(subtotal);
  els.checkoutDiscount.textContent = `-${formatAZN(discount)}`;
  els.checkoutShipping.textContent = shipping === 0 && state.cart.length > 0 ? "PULSUZ" : formatAZN(shipping);
  els.checkoutTotal.textContent = formatAZN(grandTotal);
  updateHeaderBadges();
}

function updateCheckoutOffice() {
  const office = officeByCode(els.checkoutOffice.value, els.citySelect.value);
  els.nearestPostName.textContent = `${office.name} · ${office.code}`;
  els.nearestPostAddress.textContent = office.address;
}

function syncCardFields() {
  const byCard = document.querySelector('input[name="paymentMethod"]:checked').value === "card";
  const saved = state.regData.card;
  els.savedCardBox.hidden = !byCard || !saved;
  if (saved) els.savedCardText.textContent = `${saved.brand} •••• ${saved.last4} (${saved.exp}) ilə ödə`;
  els.cardFieldsBox.classList.toggle("hidden", !byCard || (Boolean(saved) && els.useSavedCard.checked));
}

function openCheckoutModal() {
  if (state.cart.length === 0) {
    showToast("Əvvəlcə səbətə ən azı 1 məhsul əlavə edin.");
    return;
  }

  if (state.regData.fullName) els.customerNameInput.value = state.regData.fullName;
  if (state.regData.phone) els.customerPhoneInput.value = state.regData.phone;
  if (state.regData.address) els.streetAddressInput.value = state.regData.address;
  if (state.regData.region) els.citySelect.value = state.regData.region;

  els.checkoutItemsList.innerHTML = state.cart
    .map(
      (item) => `
        <div class="checkout-mini-item">
          <span><strong>${item.qty}x</strong> ${item.title}</span>
          <strong>${formatAZN(item.price * item.qty)}</strong>
        </div>
      `
    )
    .join("");

  updateNearestPostCard();
  if (state.regData.office) {
    els.checkoutOffice.value = state.regData.office;
    if (!els.checkoutOffice.value) els.checkoutOffice.selectedIndex = 0;
    updateCheckoutOffice();
  }
  syncCardFields();
  els.cartDrawer.classList.remove("open");
  els.checkoutModal.classList.add("open");
}

function openProductDetail(productId) {
  const product = ALL_PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  els.productDetailContent.innerHTML = `
    <div>
      ${productImg(product, "product-detail-img")}
      <p class="photo-credit" data-credit-for="${product.id}"></p>
      ${product.sellerId ? "" : `<button type="button" class="btn btn-secondary btn-sm" data-ai-photo="${product.id}">✨ AI ilə şəkil çək</button>`}
    </div>
    <div>
      <div class="detail-badges">
        <span class="chip chip-orange">${product.categoryName}</span>
        <span class="chip">Kod: ${product.id}</span>
        <span class="chip">Stokda: ${product.stock} ədəd</span>
      </div>
      <h2 style="font-size: 1.4rem; margin-bottom: 8px;">${product.title}</h2>
      <p style="color: var(--ink-muted); font-size: 0.88rem; margin-bottom: 12px;">
        Satıcı: <strong>${product.seller}</strong> · ★ <strong>${product.rating || "Yeni"}</strong> (${product.reviews} rəy)
      </p>
      <div class="product-price-row" style="margin-bottom: 14px;">
        <span class="price-now" style="font-size: 1.45rem;">${formatAZN(product.price)}</span>
        ${product.oldPrice ? `<span class="price-old" style="font-size: 0.95rem;">${formatAZN(product.oldPrice)}</span>` : ""}
      </div>
      <p style="font-size: 0.9rem; color: var(--ink-main); margin-bottom: 18px;">${product.description}</p>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        <button type="button" class="btn btn-primary" data-add-cart="${product.id}">Səbətə əlavə et</button>
        <button type="button" class="btn btn-secondary" data-fav-id="${product.id}">Sevimlilərə əlavə et</button>
      </div>
    </div>
  `;

  els.productModal.classList.add("open");
  watchPhotos(els.productDetailContent);
  updatePhotoCredit(product.id);
}

function renderOrders() {
  if (state.orders.length === 0) {
    els.ordersListContainer.innerHTML = `<p>Hələ sifariş yoxdur.</p>`;
    return;
  }

  els.ordersListContainer.innerHTML = state.orders
    .map((order) => {
      const currentStage = TRACKING_STAGES[order.stageIndex] || TRACKING_STAGES[1];
      const canAdvance = order.stageIndex < TRACKING_STAGES.length - 1;

      return `
        <div class="order-card">
          <div class="order-top">
            <div>
              <span class="eyebrow">SİFARİŞ KODU: #${order.id}</span>
              <h3>${currentStage.title}</h3>
              <p style="font-size: 0.84rem; color: var(--ink-muted);">
                Alıcı: <strong>${escapeHtml(order.customerName)}</strong> (${escapeHtml(order.customerPhone)}) · Ödəniş: <strong>${order.paymentLabel}</strong>
              </p>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span class="order-status-pill">${formatAZN(order.total)}</span>
              ${
                canAdvance
                  ? `<button type="button" class="btn btn-primary btn-sm" data-advance-order="${order.id}">
                      Statusu İrəlilət (Simulyasiya)
                    </button>`
                  : `<span class="chip chip-orange">Çatdırılma tamamlandı</span>`
              }
            </div>
          </div>

          <div class="courier-info-grid">
            <div class="courier-box">
              <small>Kuryerə Təslim Vaxtı</small>
              <strong>${order.handedToCourierAt}</strong>
              <p style="font-size: 0.78rem; color: var(--ink-muted); margin-top: 2px;">
                Kuryer: ${order.courier.name} (${order.courier.vehicle})
              </p>
            </div>

            <div class="courier-box">
              <small>Hazırkı Yer / Lokasiya</small>
              <strong>${escapeHtml(order.currentLocation)}</strong>
              <p style="font-size: 0.78rem; color: var(--ink-muted); margin-top: 2px;">
                Ünvan: ${escapeHtml(order.address)}
              </p>
            </div>

            <div class="courier-box">
              <small>Ünvana Ən Yaxın Poçt</small>
              <strong>${order.postOffice}</strong>
              <p style="font-size: 0.78rem; color: var(--ink-muted); margin-top: 2px;">
                ${order.postAddress}
              </p>
            </div>
          </div>

          <div class="timeline-steps">
            ${TRACKING_STAGES.map((st, idx) => {
              let cls = "timeline-step";
              if (idx < order.stageIndex) cls += " done";
              else if (idx === order.stageIndex) cls += " current";
              return `
                <div class="${cls}">
                  <strong>${st.title}</strong>
                  <span>${st.detail}</span>
                </div>
              `;
            }).join("")}
          </div>

          <div class="order-items-strip">
            ${order.items
              .map(
                (it) => `
                  <span class="order-chip-item">${it.qty}x ${it.title} (${formatAZN(it.price * it.qty)})</span>
                `
              )
              .join("")}
          </div>
        </div>
      `;
    })
    .join("");
}

function bindEvents() {
  els.wishForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runWishSearch(els.wishInput.value);
  });

  els.wishAiBtn.addEventListener("click", runWishAi);

  // Açarlar dəyişəndə kataloq yenidən qurulsun deyə səhifə təzələnir
  els.imageSettingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    writeStore("temuyol_image_keys", {
      pexels: els.pexelsKeyInput.value.trim(),
      ai: els.aiKeyInput.value.trim()
    });
    location.reload();
  });

  els.clearImageKeysBtn.addEventListener("click", () => {
    writeStore("temuyol_image_keys", { pexels: "", ai: "" });
    location.reload();
  });

  els.categoryPills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    state.selectedCategory = btn.dataset.cat;
    state.currentPage = 1;
    renderCategories();
    renderCatalog();
  });

  els.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.searchQuery = els.searchInput.value;
    state.currentPage = 1;
    els.clearSearchBtn.classList.toggle("visible", state.searchQuery.length > 0);
    renderCatalog();
    document.getElementById("catalogSection").scrollIntoView({ behavior: "smooth" });
  });

  els.searchInput.addEventListener("input", () => {
    els.clearSearchBtn.classList.toggle("visible", els.searchInput.value.length > 0);
  });

  els.clearSearchBtn.addEventListener("click", () => {
    els.searchInput.value = "";
    state.searchQuery = "";
    state.currentPage = 1;
    els.clearSearchBtn.classList.remove("visible");
    renderCatalog();
  });

  els.sortSelect.addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderCatalog();
  });

  els.priceFilterSelect.addEventListener("change", (e) => {
    state.priceRange = e.target.value;
    state.currentPage = 1;
    renderCatalog();
  });

  els.onlyDiscountCheck.addEventListener("change", (e) => {
    state.onlyDiscount = e.target.checked;
    state.currentPage = 1;
    renderCatalog();
  });

  els.paginationBar.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-page]");
    if (!btn || btn.disabled) return;
    state.currentPage = Number(btn.dataset.page);
    renderCatalog();
    document.getElementById("catalogSection").scrollIntoView({ behavior: "smooth" });
  });

  document.addEventListener("click", (e) => {
    const regBtn = e.target.closest("[data-open-reg]");
    if (regBtn) {
      openRegistration(regBtn.dataset.openReg);
      return;
    }

    if (e.target.closest("[data-open-shop]")) {
      openShop();
      return;
    }

    if (e.target.closest("#openImageSettingsBtn")) {
      openImageSettings();
      return;
    }

    if (e.target.closest("#wishFromSearchBtn")) {
      document.getElementById("wishSection").scrollIntoView({ behavior: "smooth" });
      runWishSearch(state.searchQuery);
      return;
    }

    const aiBtn = e.target.closest("[data-ai-photo]");
    if (aiBtn) {
      makeAiPhotoForProduct(PRODUCT_BY_ID.get(aiBtn.dataset.aiPhoto), aiBtn);
      return;
    }

    const addBtn = e.target.closest("[data-add-cart]");
    if (addBtn) {
      const prod = ALL_PRODUCTS.find((p) => p.id === addBtn.dataset.addCart);
      if (!prod) return;
      const existing = state.cart.find((item) => item.id === prod.id);
      if (existing) {
        existing.qty += 1;
      } else {
        state.cart.push({
          id: prod.id,
          title: prod.title,
          price: prod.price,
          qty: 1
        });
      }
      renderCart();
      showToast(`"${prod.title}" səbətə əlavə edildi`);
      return;
    }

    const favBtn = e.target.closest("[data-fav-id]");
    if (favBtn) {
      const id = favBtn.dataset.favId;
      if (state.favorites.includes(id)) {
        state.favorites = state.favorites.filter((x) => x !== id);
        showToast("Sevimlilərdən çıxarıldı");
      } else {
        state.favorites.push(id);
        showToast("Sevimlilərə əlavə edildi");
      }
      renderCatalog();
      renderFlashDeals();
      renderFavorites();
      updateHeaderBadges();
      return;
    }

    const detailEl = e.target.closest("[data-open-detail]");
    if (detailEl) {
      openProductDetail(detailEl.dataset.openDetail);
      return;
    }

    const qtyBtn = e.target.closest("[data-qty-change]");
    if (qtyBtn) {
      const id = qtyBtn.dataset.qtyChange;
      const delta = Number(qtyBtn.dataset.delta);
      const item = state.cart.find((x) => x.id === id);
      if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
          state.cart = state.cart.filter((x) => x.id !== id);
        }
        renderCart();
      }
      return;
    }

    const removeBtn = e.target.closest("[data-remove-cart]");
    if (removeBtn) {
      state.cart = state.cart.filter((x) => x.id !== removeBtn.dataset.removeCart);
      renderCart();
      return;
    }

    const advanceBtn = e.target.closest("[data-advance-order]");
    if (advanceBtn) {
      const order = state.orders.find((o) => o.id === advanceBtn.dataset.advanceOrder);
      if (order && order.stageIndex < TRACKING_STAGES.length - 1) {
        order.stageIndex += 1;
        if (order.stageIndex === 2) {
          order.currentLocation = `${order.postOffice} məntəqəsinə çatdırıldı`;
        } else if (order.stageIndex === 3) {
          order.currentLocation = "Alıcıya təhvil verildi";
        }
        renderOrders();
        showToast(`#${order.id} sifarişinin statusu yeniləndi`);
      }
      return;
    }

    if (e.target.closest("#openCartBtn")) {
      renderCart();
      els.cartDrawer.classList.add("open");
    }
    if (e.target.closest("#openFavoritesBtn")) {
      renderFavorites();
      els.favoritesDrawer.classList.add("open");
    }
    if (
      e.target.closest("#openOrdersBtn") ||
      e.target.closest("#openOrdersTopBtn") ||
      e.target.closest("#openOrdersHeroBtn") ||
      e.target.closest("#openOrdersSideBtn")
    ) {
      renderOrders();
      els.ordersModal.classList.add("open");
    }
    if (e.target.closest("#proceedToCheckoutBtn") || e.target.closest("#quickCheckoutBtn")) {
      openCheckoutModal();
    }
    if (e.target.closest("#jumpCatalogBtn")) {
      document.getElementById("catalogSection").scrollIntoView({ behavior: "smooth" });
    }

    const closeDrawerBtn = e.target.closest("[data-close-drawer]");
    if (closeDrawerBtn) {
      document.getElementById(closeDrawerBtn.dataset.closeDrawer).classList.remove("open");
    }

    const closeModalBtn = e.target.closest("[data-close-modal]");
    if (closeModalBtn) {
      document.getElementById(closeModalBtn.dataset.closeModal).classList.remove("open");
    }

    if (e.target.classList.contains("drawer-backdrop") || e.target.classList.contains("modal-backdrop")) {
      e.target.classList.remove("open");
    }
  });

  els.applyPromoBtn.addEventListener("click", () => {
    const code = els.promoCodeInput.value.trim().toUpperCase();
    if (code === "TEMUYOL50") {
      state.promoCode = "TEMUYOL50";
      els.promoFeedback.textContent = "TEMUYOL50 tətbiq olundu (60 ₼+ səbətdə 50 ₼ endirim)!";
    } else if (code === "TEMUYOL15") {
      state.promoCode = "TEMUYOL15";
      els.promoFeedback.textContent = "TEMUYOL15 tətbiq olundu (15% endirim)!";
    } else {
      state.promoCode = "";
      els.promoFeedback.style.color = "#dc2626";
      els.promoFeedback.textContent = "Kod yanlışdır. TEMUYOL50 və ya TEMUYOL15 yoxlayın.";
      renderCart();
      return;
    }
    els.promoFeedback.style.color = "var(--success)";
    renderCart();
  });

  els.citySelect.addEventListener("change", updateNearestPostCard);
  els.deliveryTypeSelect.addEventListener("change", updateNearestPostCard);
  els.streetAddressInput.addEventListener("change", updateNearestPostCard);
  els.checkoutOffice.addEventListener("change", updateCheckoutOffice);
  els.useSavedCard.addEventListener("change", syncCardFields);
  formatCardInputs($id("cardNumber"), $id("cardExpiry"), $id("cardCvv"));

  document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
    radio.addEventListener("change", (e) => {
      document.querySelectorAll(".payment-option").forEach((lbl) => lbl.classList.remove("active"));
      e.target.closest(".payment-option").classList.add("active");
      syncCardFields();
    });
  });

  els.checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.cart.length === 0) return;

    // yeni kart yazılıbsa yoxla
    const newCard = !els.cardFieldsBox.classList.contains("hidden");
    if (newCard) {
      const checks = [["cardNumber", cardNumberError], ["cardExpiry", cardExpiryError], ["cardCvv", cvvError]];
      if (!checks.map(([id, check]) => setFieldError($id(id), check($id(id).value))).every(Boolean)) return;
    }

    const name = document.getElementById("customerName").value.trim();
    const phone = document.getElementById("customerPhone").value.trim();
    const address = document.getElementById("streetAddress").value.trim();
    const cityKey = els.citySelect.value;
    const office = officeByCode(els.checkoutOffice.value, cityKey);
    const methodVal = document.querySelector('input[name="paymentMethod"]:checked').value;
    const courier = COURIERS[state.orders.length % COURIERS.length];
    const { grandTotal } = getCartTotals();

    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const orderCode = `TMY-${Math.floor(10000 + Math.random() * 89999)}`;

    const newOrder = {
      id: orderCode,
      createdAt: `${formatDate(now)}, ${timeStr}`,
      handedToCourierAt: `${formatDate(now)}, ${timeStr} (İndi təslim edildi)`,
      customerName: name,
      customerPhone: phone,
      city: cityKey,
      address,
      deliveryType: els.deliveryTypeSelect.value,
      postOffice: `${office.name} (${office.code})`,
      postAddress: office.address,
      currentLocation: els.deliveryTypeSelect.value === "courier-door"
        ? `${deliveryInfo(cityKey).warehouse} → ${address}`
        : `${deliveryInfo(cityKey).warehouse} → ${office.name}`,
      courier,
      paymentLabel: methodVal === "card" ? `Kart •••• ${newCard ? onlyDigits($id("cardNumber").value).slice(-4) : state.regData.card.last4}` : "Poçtda / Kuryerdə Ödəniş",
      stageIndex: 1,
      total: grandTotal,
      items: state.cart.map((item) => ({ ...item }))
    };

    state.orders.unshift(newOrder);
    state.cart = [];
    state.promoCode = "";
    els.promoCodeInput.value = "";
    els.promoFeedback.textContent = "";

    renderCart();
    updateHeaderBadges();
    els.checkoutModal.classList.remove("open");
    els.checkoutForm.reset();
    document.querySelectorAll(".payment-option").forEach((lbl, i) => lbl.classList.toggle("active", i === 0));
    updateNearestPostCard();

    renderOrders();
    els.ordersModal.classList.add("open");
    showToast(`#${orderCode} sifarişi təsdiqləndi və kuryer ${courier.name}-ə verildi!`);
  });
}

function startFlashTimer() {
  let remainingSeconds = 3 * 3600 + 42 * 60 + 19;
  const flashBox = document.getElementById("flashCountdownBox");
  const topBox = document.getElementById("topFlashTimer");

  setInterval(() => {
    if (remainingSeconds <= 0) {
      remainingSeconds = 3 * 3600 + 59 * 60 + 59;
    }
    remainingSeconds -= 1;
    const h = String(Math.floor(remainingSeconds / 3600)).padStart(2, "0");
    const m = String(Math.floor((remainingSeconds % 3600) / 60)).padStart(2, "0");
    const s = String(remainingSeconds % 60).padStart(2, "0");
    const formatted = `${h}:${m}:${s}`;
    if (flashBox) flashBox.textContent = formatted;
    if (topBox) topBox.textContent = `Şok endirim bitir: ${formatted}`;
  }, 1000);
}

function init() {
  fillRegionSelect(els.citySelect, state.regData.region || "yasamal");
  setupRegistration();
  rebuildShopProducts();
  syncRegUI();
  renderHero();
  renderCategories();
  renderFlashDeals();
  renderCatalog();
  renderCart();
  renderFavorites();
  bindEvents();
  startFlashTimer();
}

init();