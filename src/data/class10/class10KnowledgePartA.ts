export interface C10Fact {
  t: string;
  v: string;
  p: string;
  a: string;
  f?: string;
}

export interface C10ChapterKnowledge {
  domain: string;
  facts: C10Fact[];
}

export const C10_KNOWLEDGE_PART_A: Record<string, C10ChapterKnowledge> = {
  // ---- BANGLA (12) ----
  'c10-ban-ch1': {
    domain: 'bangla',
    facts: [
      { t: 'সুভা (রবীন্দ্রনাথ ঠাকুর)', v: 'বাকপ্রতিবন্ধী কিশোরী সুভাষিণীর নীরব প্রকৃতিপ্রেম ও পিতৃস্নেহ-সমাজভীতির গল্প', p: 'সুভার সঙ্গী ছিল গোয়ালের দুটি গাভী সর্বশী ও পাঙ্গুলি এবং বালক প্রতাপ', a: 'প্রতিবন্ধী মানুষের প্রতি মানবিক সহানুভূতি জাগ্রত করে' },
      { t: 'বই পড়া (প্রমথ চৌধুরী)', v: '‘বই পড়া’ প্রবন্ধে স্বশিক্ষা ও আনন্দময় সাহিত্যচর্চার গুরুত্ব বর্ণিত', p: 'প্রমথ চৌধুরীর মতে সুশিক্ষিত লোক মাত্রই স্বশিক্ষিত; লাইব্রেরি হাসপাতালের চেয়ে কম নয়', a: 'মুখস্থবিদ্যা বর্জন করে মুক্তবুদ্ধি চর্চায় উদ্বুদ্ধ করে' },
      { t: 'অভাগীর স্বর্গ (শরৎচন্দ্র)', v: 'অস্পৃশ্যতা ও দারিদ্র্যের বিরুদ্ধে কাঙালীর মা অভাগীর অন্তিম স্বপ্ন ও ট্র্যাজেডি', p: 'রথের মেলায় বেলগাছের কাঠ জোগাড় হলেও জমিদারের নায়েব তা কেড়ে নেয়', a: 'তৎকালীন সমাজের শ্রেণি-বৈষম্য ও মানবিক সংকট বোঝায়' },
      { t: 'গদ্যকার ও ছদ্মনাম', v: 'প্রমথ চৌধুরীর ছদ্মনাম বীরবল; শরৎচন্দ্র চট্টোপাধ্যায় অপরাজেয় কথাশিল্পী', p: 'সবুজপত্র পত্রিকার মাধ্যমে প্রমথ চৌধুরী বাংলা গদ্যে চলিত রীতির প্রচলন করেন', a: 'বাংলা সাহিত্যের আধুনিক চলিত গদ্যের বিকাশ বোঝায়' },
      { t: 'রবীন্দ্রনাথের গল্পগুচ্ছ', v: '‘সুভা’ গল্পটি রবীন্দ্রনাথের গল্পগুচ্ছ থেকে সংকলিত ও প্রকৃতি-মানবতার মেলবন্ধন', p: 'পিতামাতার সমাজচিন্তা সুভাকে শৈশবের আশ্রয় বাণীকণ্ঠের গ্রাম থেকে বিচ্ছিন্ন করে', a: 'বাংলা ছোটগল্পের মনস্তাত্ত্বিক গভীরতা বিশ্লেষণে সহায়ক' },
    ],
  },
  'c10-ban-ch2': {
    domain: 'bangla',
    facts: [
      { t: 'পল্লীসাহিত্য (ড. মুহম্মদ শহীদুল্লাহ্)', v: 'ভাটিয়ালি, বাউল, মারফতি ও রূপকথা হলো বাঙালির লৌকিক ঐতিহ্যের প্রাণ', p: 'পল্লীসাহিত্য সংরক্ষণে আধুনিক শিক্ষিত সমাজের উদ্যোগ নেওয়ার আহ্বান জানানো হয়েছে', a: 'লোকসংস্কৃতি ও গ্রামীণ ঐতিহ্যের মূল্য বুঝতে সাহায্য করে' },
      { t: 'আম-আঁটির ভেঁপু (বিভূতিভূষণ)', v: '‘পথের পাঁচালী’ উপন্যাসের অংশ — অপু ও দুর্গার শৈশবের অকৃত্রিম ভালোবাসা', p: 'সর্বজয়া ও হরিহরের অভাবী সংসারে অপু-দুর্গার প্রকৃতির মাঝে আনন্দ খুঁজে নেওয়া', a: 'গ্রামীণ শৈশব ও পারিবারিক বন্ধনের চিরন্তন চিত্র তুলে ধরে' },
      { t: 'মানুষ মুহম্মদ (সা.)', v: 'মোহাম্মদ ওয়াজেদ আলী রচিত মহানবী (সা.)-এর মানবীয় গুণাবলি বিষয়ক প্রবন্ধ', p: 'হজরত আবু বকর (রা.)-এর অমোঘ বাণী ও তায়েফে শত্রুদের প্রতি ক্ষমাশীলতা প্রধান দৃষ্টান্ত', a: 'সততা, বিনয়, ক্ষমা ও নেতৃত্বের আদর্শ শিক্ষা দেয়' },
      { t: 'বহুবিদ ড. শহীদুল্লাহ্', v: 'তিনি প্রাচ্য-পাশ্চাত্যের ১৮টি ভাষায় পাণ্ডিত্য অর্জন ও আঞ্চলিক অভিধান রচনা করেন', p: 'রোমাঁ রোলাঁর উদ্ধৃতি দিয়ে তিনি লোকগীতিকার মহিমা ব্যাখ্যা করেন', a: 'বাংলা ভাষাতত্ত্ব ও লোকগবেষণায় দিকনির্দেশনা দেয়' },
      { t: 'গ্রামীণ প্রকৃতি ও চরিত্র', v: 'দুর্গার টিনের বাক্সে ছিল পুতুল, আমড়া-কুচি ও রাঙা কাঁচের টুকরো', p: 'অপু বাবার সাথে পুঁথি শুনে এবং নদীর পাড়ে কাশবন দেখে কল্পনার জগৎ গড়ে', a: 'গল্পের প্রতীকী ও নান্দনিক দিক বিশ্লেষণে সহায়ক' },
    ],
  },
  'c10-ban-ch3': {
    domain: 'bangla',
    facts: [
      { t: 'নিমগাছ (বনফুল)', v: 'বলাইচাঁদ মুখোপাধ্যায় (বনফুল) রচিত অণুগল্প; নিমগাছ সংসারের গৃহবধূর প্রতীক', p: 'সবাই নিমগাছের ছাল-পাতা ব্যবহার করে কিন্তু কেউ তার যত্ন নেয় না', a: 'নারীর নীরব আত্মত্যাগ ও মূল্যায়নহীনতার বাস্তবতা বোঝায়' },
      { t: 'উপেক্ষিত শক্তির উদ্বোধন', v: 'কাজী নজরুল ইসলামের ‘যুগবাণী’ প্রবন্ধগ্রন্থের অন্তর্ভুক্ত সাম্যবাদী রচনা', p: 'তথাকথিত ‘ছোটলোক’ বা শ্রমজীবী মানুষের জাগরণ ছাড়া জাতির মুক্তি অসম্ভব', a: 'সমাজে শ্রেণি-ভেদাভেদ ভুলে সমতা প্রতিষ্ঠার প্রেরণা দেয়' },
      { t: 'শিক্ষা ও মনুষ্যত্ব', v: 'মোতাহের হোসেন চৌধুরীর ‘সংস্কৃতি কথা’ গ্রন্থের বিখ্যাত দার্শনিক প্রবন্ধ', p: 'জীবসত্তা (অন্ন-বস্ত্রের চিন্তা) থেকে মানবসত্তায় (মূল্যবোধ) উত্তরণই শিক্ষার আসল লক্ষ্য', a: 'মূল্যবোধ ও নৈতিক মুক্তির পথ নির্দেশ করে', f: 'শিক্ষার ২ ধাপ: জীবসত্তা (নিচের তলা) → মানবসত্তা (উপরের তলা)' },
      { t: 'বলাইচাঁদ মুখোপাধ্যায় (বনফুল)', v: 'তিনি পেশায় চিকিৎসক ছিলেন এবং বাংলা সাহিত্যে অণুগল্পের স্রষ্টা হিসেবে পরিচিত', p: 'একটি মাত্র অনুচ্ছেদে তিনি সমাজের গভীর সত্য ফুটিয়ে তুলতে পারতেন', a: 'প্রতীকী ছোটগল্পের সংক্ষিপ্ত গঠনশৈলী শেখায়' },
      { t: 'অন্নচিন্তা ও আত্মিক মুক্তি', v: 'অর্থচিন্তা মানুষের মনুষ্যত্ব বিকাশের পথে সবচেয়ে বড় অন্তরায় — মোতাহের হোসেন চৌধুরী', p: 'ক্ষুধা-পিপাসার পাশাপাশি মনের ক্ষুধা না মেটালে মানুষ পশুত্ব অতিক্রম করে না', a: 'সৃজনশীল ও নৈতিক জীবন গঠনে সাহায্য করে' },
    ],
  },
  'c10-ban-ch4': {
    domain: 'bangla',
    facts: [
      { t: 'প্রবাস বন্ধু (সৈয়দ মুজতবা আলী)', v: '‘দেশে বিদেশে’ ভ্রমণকাহিনীর অংশ — কাবুলের খাজা মোল্লা গ্রাম ও ভৃত্য আবদুর রহমান', p: 'পানশিরের বরফ-শীতল জল ও দানবাকৃতির সরলপ্রাণ আবদুর রহমানের আতিথেয়তা', a: 'ভিন্ন সংস্কৃতির প্রতি শ্রদ্ধা ও রম্যভ্রমণ সাহিত্যের স্বাদ দেয়' },
      { t: 'মমতাদি (মানিক বন্দ্যোপাধ্যায়)', v: '‘সরীসৃপ’ গ্রন্থের গল্প — গৃহকর্মী মমতাদির আত্মসম্মানবোধ ও কিশোর খোকার স্নেহ', p: 'স্বামী বেকার হওয়ায় মমতাদি আত্মমর্যাদা বজায় রেখে গৃহকর্মে নিয়োজিত হয়', a: 'শ্রমজীবী মানুষের প্রতি সম্মান ও সহানুভূতি শেখায়' },
      { t: 'পয়লা বৈশাখ (কবীর চৌধুরী)', v: 'বাঙালির সর্বজনীন অসাম্প্রদায়িক উৎসব নববর্ষ ও হালখাতা-বৈশাখী মেলার ইতিহাস', p: 'সম্রাট আকবরের বাংলা সন প্রবর্তনের সাথে কৃষি-অর্থনীতির গভীর সম্পর্ক রয়েছে', a: 'জাতীয় সাংস্কৃতিক ঐক্য ও ঐতিহ্যের গুরুত্ব অনুধাবন করায়' },
      { t: 'একাত্তরের দিনগুলি (জাহানারা ইমাম)', v: '১৯৭১-এর মুক্তিযুদ্ধের দিনলিপি; পুত্র শাফী ইমাম রুমী ও স্বামী শরীফ চরিত্র', p: 'মার্চ থেকে ১৬ ডিসেম্বর পর্যন্ত ঢাকার অবরুদ্ধ জীবনের মর্মস্পর্শী দলিল', a: 'মুক্তিযুদ্ধের চেতনা ও শহিদ জননীর ত্যাগ বুঝতে সহায়ক' },
      { t: 'শহিদ জননী জাহানারা ইমাম', v: 'রুমীর প্রাণভিক্ষার আবেদনে সাড়া না দিয়ে তিনি দেশের স্বাধীনতার আদর্শ অটুট রাখেন', p: 'কনসার্ট ফর বাংলাদেশ ও মুক্তিযোদ্ধাদের গেরিলা তৎপরতার বিবরণ এখানে পাওয়া যায়', a: 'বোর্ডের মুক্তিযুদ্ধভিত্তিক সৃজনশীল প্রশ্নের প্রধান আকর' },
    ],
  },
  'c10-ban-ch5': {
    domain: 'bangla',
    facts: [
      { t: 'বঙ্গবাণী (আবদুল হাকিম)', v: 'মধ্যযুগের কবি আবদুল হাকিমের ‘নূরনামা’ কাব্যগ্রন্থ থেকে সংকলিত মাতৃভাষা বিষয়ক কবিতা', p: '‘যে সবে বঙ্গেত জন্মি হিংসে বঙ্গবাণী / সে সব কাহার জন্ম নির্ণয় ন জানি’', a: 'মাতৃভাষা বাংলার প্রতি গভীর ভালোবাসা সৃষ্টি করে' },
      { t: 'কপোতাক্ষ নদ (মাইকেল মধুসূদন)', v: 'চতুর্দশপদী (সনেট) কবিতা; অষ্টক (৮ চরণ) ও ষটক (৬ চরণ), অমিত্রাক্ষর ছন্দের প্রভাব', p: 'ফ্রান্সের ভার্সাই নগরে প্রবাসে বসে যশোরের সাগরদাঁড়ি গ্রামের কপোতাক্ষ নদকে স্মরণ', a: 'সনেটের মিলবিন্যাস (কখকখ কখকখ) ও স্বদেশপ্রেম শেখায়', f: 'সনেট = ১৪ চরণ, প্রতি চরণে ১৪ মাত্রা (অষ্টক + ষটক)' },
      { t: 'জীবন-সংগীত (হেমচন্দ্র বন্দ্যোপাধ্যায়)', v: 'মার্কিন কবি লংফেলোর ‘A Psalm of Life’ অবলম্বনে কর্মময় জীবনের আহ্বান', p: 'সংসার-সমরাঙ্গনে যুদ্ধ করে অমরতা অর্জনের শিক্ষা, বৈরাগ্যে মুক্তি নয়', a: 'সময় নষ্ট না করে উদ্যমী ও কর্তব্যপরায়ণ হতে শেখায়' },
      { t: 'মধ্যযুগের বাংলা কাব্যভাষা', v: 'আরবি-ফার্সি প্রীতি বর্জন করে সাধারণের বোধগম্য দেশি ভাষায় কাব্য রচনার ঘোষণা', p: 'স্রষ্টা সকল ভাষা বোঝেন — এটাই আবদুল হাকিমের যুক্তির ভিত্তি', a: 'সাম্প্রদায়িক সংকীর্ণতার ঊর্ধ্বে ভাষা-সচেতনতা জাগায়' },
      { t: 'মধুসূদন দত্তের কাব্যকীর্তি', v: 'মেঘনাদবধ কাব্য, বীরাঙ্গনা ও চতুর্দশপদী কবিতাবলী বাংলা সাহিত্যে নবযুগ আনে', p: 'অন্ত্যমিলে ক-খ-ক-খ এবং গ-ঘ-ঙ-গ-ঘ-ঙ বিন্যাস সনেটের বিশেষ রূপ', a: 'ছন্দ ও অলংকার বিশ্লেষণে কাজে লাগে' },
    ],
  },
  'c10-ban-ch6': {
    domain: 'bangla',
    facts: [
      { t: 'জুতা-আবিষ্কার (রবীন্দ্রনাথ)', v: '‘কল্পনা’ কাব্যের ব্যঙ্গকবিতা; হবু রাজার পায়ে ধুলো লাগা ঠেকাতে পণ্ডিতদের ব্যর্থ চেষ্টা', p: 'সারা পৃথিবী চামড়ায় ঢাকতে গিয়ে অবশেষে চামার জুতা বানিয়ে রাজার পা ঢাকে', a: 'উদ্ভট চিন্তা বর্জন করে বাস্তব ও সহজ সমাধানের শিক্ষা দেয়' },
      { t: 'ঝর্ণার গান (সত্যেন্দ্রনাথ দত্ত)', v: 'ছন্দের জাদুকর সত্যেন্দ্রনাথ দত্তের প্রকৃতির সজীবতা ও গতিশীলতার কবিতা', p: 'পাহাড় ও ঝোপঝাড় পেরিয়ে চপল ঝর্ণা সাগরের দিকে ছুটে চলে', a: 'অনুপ্রাস ও মাত্রাবৃত্ত ছন্দের সুরেলা ব্যবহার বোঝায়' },
      { t: 'মানুষ (কাজী নজরুল ইসলাম)', v: '‘সাম্যবাদী’ কাব্যের কবিতা — মসজিদ-মন্দিরে পুরোহিত ও মোল্লার স্বার্থপরতাকে আঘাত', p: '‘মানুষের চেয়ে বড় কিছু নাই, নহে কিছু মহীয়ান’ — ক্ষুধার্ত পথিকের পাশে দাঁড়ানোই ধর্ম', a: 'অসাম্প্রদায়িক মানবতাবাদের চেতনা জাগ্রত করে' },
      { t: 'সেইদিন এই মাঠ (জীবনানন্দ দাশ)', v: '‘রূপসী বাংলা’ / ‘মহাপৃথিবী’ ধারার কবিতা — মানুষের ক্ষণস্থায়ী জীবন বনাম প্রকৃতির চিরন্তনতা', p: '‘পৃথিবীর এইসব গল্প বেঁচে রবে চিরকাল’ — শিশির, চালতা ফুল ও লক্ষ্মীপেঁচা থাকবে', a: 'জীবনানন্দের চিত্রকল্প ও প্রকৃতির অমরত্ব বোঝায়' },
      { t: 'ছন্দের বৈচিত্র্য', v: 'সত্যেন্দ্রনাথ দত্তের ঝর্ণার গানে শব্দের ঝংকার ও ধ্বন্যাত্মক অনুষঙ্গ অনন্য', p: 'নজরুলের কবিতায় কালাপাহাড় ও চেঙ্গিস খাঁ ইতিহাসের প্রতিবাদী প্রতীক', a: 'কবিতার ভাব ও শিল্পরূপ মূল্যায়নে সহায়ক' },
    ],
  },
  'c10-ban-ch7': {
    domain: 'bangla',
    facts: [
      { t: 'রানার (সুকান্ত ভট্টাচার্য)', v: '‘ছাড়পত্র’ কাব্যগ্রন্থের কবিতা — রাতের অন্ধকারে চিঠি বহনকারী দরিদ্র ডাকপিয়নের সংগ্রাম', p: 'অন্যের সুখ-দুঃখের খবর পৌঁছে দিলেও রানারের নিজের দুঃখের কথা কেউ জানে না', a: 'শ্রমজীবী মানুষের ত্যাগ ও সমাজ পরিবর্তনের প্রত্যাশা জাগায়' },
      { t: 'তোমাকে পাওয়ার জন্যে, হে স্বাধীনতা', v: 'শামসুর রাহমানের ‘বন্দী শিবির থেকে’ কাব্যের মুক্তিযুদ্ধ বিষয়ক অমর কবিতা', p: 'সাকিনা বিবি, হরিদাস, সগীর আলী, মতলব মিয়া ও রুস্তম শেখ সাধারণ মানুষের প্রতীক', a: 'স্বাধীনতা অর্জনে সর্বস্তরের বাঙালির আত্মত্যাগ তুলে ধরে' },
      { t: 'স্বাধীনতা, এই শব্দটি কীভাবে আমাদের হলো', v: 'নির্মলেন্দু গুণের কবিতা — ১৯৭১-এর ৭ই মার্চ রেসকোর্স ময়দানের ঐতিহাসিক ভাষণ', p: 'বঙ্গবন্ধু শেখ মুজিবুর রহমান অমর কবিতা শোনালেন: ‘এবারের সংগ্রাম আমাদের মুক্তির সংগ্রাম’', a: '৭ই মার্চের ভাষণের কাব্যিক ও ঐতিহাসিক গুরুত্ব অনুধাবন করায়' },
      { t: 'কিশোর কবি সুকান্ত', v: 'মাত্র ২১ বছর বয়সে প্রয়াত সুকান্ত ভট্টাচার্য গণমানুষের সংগ্রামকে কাব্যে রূপ দেন', p: '‘ক্ষুধার রাজ্যে পৃথিবী গদ্যময়’ ধারার বাস্তববাদী সমাজচেতনা তাঁর রচনায় স্পষ্ট', a: 'প্রতিবাদী কাব্যধারার বৈশিষ্ট্য বুঝতে সাহায্য করে' },
      { t: 'মুক্তিযুদ্ধের প্রতীকী চরিত্র', v: 'জলপাই রঙের ট্যাংক দানবের মতো চিৎকার করতে করতে শহরে ঢুকে পড়ল — ২৫ মার্চের ইঙ্গিত', p: 'শামসুর রাহমান ও নির্মলেন্দু গুণ উভয়েই মুক্তিযুদ্ধের প্রত্যক্ষ সাক্ষী কবি', a: '১৯৭১-ভিত্তিক সৃজনশীল তুলনামূলক প্রশ্নে ব্যবহৃত হয়' },
    ],
  },
  'c10-ban-ch8': {
    domain: 'bangla',
    facts: [
      { t: 'কাকতাড়ুয়া (সেলিনা হোসেন)', v: '১৯৭১-এর মুক্তিযুদ্ধভিত্তিক কিশোর উপন্যাস; কেন্দ্রীয় চরিত্র এতিম কিশোর বুধা', p: 'বুধা কাকতাড়ুয়া সেজে মাইন পুঁতে পাকিস্তানি ক্যাম্প ধ্বংস ও মুক্তিযোদ্ধাদের সাহায্য করে', a: 'কিশোর বয়সেও দেশপ্রেম ও সাহসের উজ্জ্বল দৃষ্টান্ত' },
      { t: 'কাকতাড়ুয়ার প্রধান চরিত্রসমূহ', v: 'বুধা, কুন্তি, মিঠু, আহাদ মুন্সী, ফজু চাচা, আলী ও শাহাবুদ্দিন (মুক্তিযোদ্ধা কমান্ডার)', p: 'কলেরায় বাবা-মা-ভাই-বোন মারা গেলে বুধা গ্রামের মানুষের স্নেহ ও নিজ সাহসে বড় হয়', a: 'উপন্যাসের চরিত্র-বিশ্লেষণ ও CQ লেখার ভিত্তি' },
      { t: 'বহিপীর নাটক (সৈয়দ ওয়ালীউল্লাহ্)', v: 'কুসংস্কারাচ্ছন্ন সমাজ ও প্রগতিশীল তারুণ্যের দ্বন্দ্ব নিয়ে রচিত নাটক', p: 'পীরের প্রাচীন বইয়ের ভাষায় কথা বলার অভ্যাসের জন্য নাম হয় ‘বহিপীর’', a: 'নারীমুক্তি, মানবিক মূল্যবোধ ও যুক্তিবাদের জয় দেখায়' },
      { t: 'বহিপীরের চরিত্র ও দ্বন্দ্ব', v: 'হাতেম আলী (জমিদার), খোদেজা, হাশেম (বিদ্রোহী যুবক) ও তাহেরা (সাহসী তরুণী)', p: 'তাহেরা বৃদ্ধ বহিপীরের সাথে বাল্যবিবাহ অস্বীকার করে হাশেমের সাথে নতুন জীবনের পথে পা বাড়ায়', a: 'নাটকের মূল বার্তা ও নাটকীয় সংলাপ বিশ্লেষণে কাজে লাগে' },
      { t: 'উপন্যাস ও নাটকের পার্থক্য', v: 'উপন্যাস পাঠযোগ্য আখ্যানধর্মী সাহিত্য; নাটক দৃশ্যকাব্য যা মঞ্চে অভিনয়ের উপযোগী', p: 'উভয় সহপাঠ থেকেই SSC বাংলা ১ম পত্রে বাধ্যতামূলক CQ আসে', a: 'SSC পরীক্ষা প্রস্তুতিতে পূর্ণ নম্বর পেতে সাহায্য করে' },
    ],
  },
  'c10-ban-ch9': {
    domain: 'bangla',
    facts: [
      { t: 'ধ্বনিতত্ত্ব: স্বর ও ব্যঞ্জন', v: 'মৌলিক স্বরধ্বনি ৭টি (ই, এ, অ্যা, আ, অ, ও, উ) ও স্পর্শ ব্যঞ্জন ২৫টি (ক–ম)', p: 'বর্গের ১ম ও ২য় ধ্বনি অঘোষ; ৩য়, ৪র্থ ও ৫ম ধ্বনি ঘোষ; ১ম ও ৩য় অল্পপ্রাণ; ২য় ও ৪র্থ মহাপ্রাণ', a: 'শুদ্ধ উচ্চারণ ও ধ্বনি শ্রেণিবিন্যাস নির্ণয়ে অপরিহার্য', f: 'স্পর্শ ব্যঞ্জন = ৫ বর্গ × ৫ ধ্বনি = ২৫টি' },
      { t: 'ধ্বনি পরিবর্তন', v: 'স্বরাগম (আদি: স্কুল > ইস্কুল), বিপ্রকর্ষ (রত্ন > রতন), অসমীকরণ, সমীভবন ও ধ্বনি বিপর্যয় (বাক্স > বাস্ক)', p: 'উচ্চারণের দ্রুততা ও সহজীকরণ ধ্বনি পরিবর্তনের অন্যতম কারণ', a: 'শব্দের ব্যুৎপত্তি ও রূপান্তর শনাক্ত করে' },
      { t: 'ণ-ত্ব ও ষ-ত্ব বিধান', v: 'তৎসম শব্দে ঋ, র, ষ-এর পর দন্ত্য ‘ন’ মূর্ধন্য ‘ণ’ হয়; ই-কার/উ-কার ও ক, র-এর পর ‘ষ’ হয়', p: 'খাঁটি বাংলা, দেশি ও বিদেশি শব্দে ণ-ত্ব ও ষ-ত্ব বিধান খাটে না (যেমন স্টেশন, কোরআন)', a: 'বাংলা বানান শুদ্ধিকরণে সরাসরি প্রয়োজন' },
      { t: 'স্বর ও ব্যঞ্জন সন্ধি', v: 'পাশাপাশি দুটি ধ্বনির মিলনকে সন্ধি বলে; স্বর+স্বর = স্বরসন্ধি (বিদ্যা+আলয় = বিদ্যালয়)', p: 'ব্যঞ্জনসন্ধিতে চ-ছ, জ-ঝ, ত-দ ধ্বনিগতভাবে সমীভূত হয় (উৎ+চারণ = উচ্চারণ)', a: 'সঠিক সন্ধি বিচ্ছেদ ও শব্দ গঠনে কাজে লাগে' },
      { t: 'বিসর্গ সন্ধি ও নিপাতনে সিদ্ধ সন্ধি', v: 'র-জাত ও স-জাত বিসর্গ সন্ধি (নির+আশা = নিরাশা, মনঃ+তাপ = মনস্তাপ)', p: 'কুলটা (কুল+অটা), গবাক্ষ (গো+অক্ষ), প্রৌঢ় (প্র+ঊঢ়) নিপাতনে সিদ্ধ সন্ধি', a: 'SSC ব্যাকরণের উচ্চতর MCQ প্রশ্নের উত্তর দেয়' },
    ],
  },
  'c10-ban-ch10': {
    domain: 'bangla',
    facts: [
      { t: 'উপসর্গ (Prefix)', v: 'অর্থহীন কিন্তু অর্থদ্যোতকতা সৃষ্টি করে এমন অব্যয় শব্দাংশ — বাংলা ২১, তৎসম ২০ ও বিদেশি উপসর্গ', p: 'আ, সু, বি, নি — এই ৪টি উপসর্গ খাঁটি বাংলা ও সংস্কৃত উভয় শ্রেণিতেই আছে', a: 'একই মূল শব্দ থেকে বহু নতুন অর্থবোধক শব্দ গঠন করে', f: 'খাঁটি বাংলা (২১) + তৎসম (২০) + বিদেশি (ফার্সি, আরবি, ইংরেজি)' },
      { t: 'প্রকৃতি ও প্রত্যয়', v: 'ক্রিয়ামূল বা ধাতুর সাথে কৃৎ প্রত্যয় এবং শব্দের (নামপ্রকৃতি) সাথে তদ্ধিত প্রত্যয় যুক্ত হয়', p: '√পঠ্ + অক = পাঠক (কৃৎ প্রত্যয়); ঢাকা + আই = ঢাকাই (তদ্ধিত প্রত্যয়)', a: 'নতুন বিশেষ্য ও বিশেষণ পদ তৈরির নিয়ম জানায়' },
      { t: 'সমাস ও ছয় প্রকারভেদ', v: 'অর্থসম্বন্ধযুক্ত একাধিক পদের একপদে পরিণত হওয়া: দ্বন্দ্ব, কর্মধারয়, তৎপুরুষ, বহুব্রীহি, দ্বিগু, অব্যয়ীভাব', p: 'দ্বন্দ্বে উভয় পদ প্রধান; তৎপুরুষ-কর্মধারয়-দ্বিগুতে পরপদ প্রধান; অব্যয়ীভাবে পূর্বপদ; বহুব্রীহিতে ভিন্ন পদ', a: 'সংক্ষিপ্ত ও শ্রুতিমধুর বাক্য গঠনে ব্যবহৃত হয়', f: 'ব্যাসবাক্যের সমস্যমান পদ মিলিত হয়ে সমস্তপদ গঠন করে' },
      { t: 'কর্মধারয় ও বহুব্রীহি পার্থক্য', v: 'উপমান কর্মধারয়ে বাস্তব তুলনা (ভ্রমরকৃষ্ণ), উপমিততে অবাস্তব/সম্ভাব্য (সিংহপুরুষ), রূপকে অভেদ কল্পনা (মনমাঝি)', p: 'দশানন (দশ আনন যার = রাবণ) বহুব্রীহি, কিন্তু ত্রিফলা (তিন ফলের সমাহার) দ্বিগু সমাস', a: 'সমাস নির্ণয়ের বিভ্রান্তি দূর করে' },
      { t: 'দ্বিরুক্ত শব্দ ও সংখ্যাবাচক শব্দ', v: 'একই শব্দ বা অনুকার শব্দ দুবার ব্যবহৃত হলে দ্বিরুক্তি হয় (হাতে হাতে, চিকচিক, জ্বর জ্বর)', p: 'চার প্রকার সংখ্যাবাচক শব্দ: অঙ্কবাচক, গণনাবাচক, পূরণবাচক (১ম) ও তারিখবাচক (পহেলা)', a: 'ভাষায় আধিক্য, সামান্যতা ও ধ্বন্যাত্মক ব্যঞ্জনা প্রকাশ করে' },
    ],
  },
  'c10-ban-ch11': {
    domain: 'bangla',
    facts: [
      { t: 'পদ প্রকরণ (৫ প্রকার)', v: 'বাক্যে ব্যবহৃত বিভক্তিযুক্ত শব্দই পদ: বিশেষ্য, বিশেষণ, সর্বনাম, অব্যয় ও ক্রিয়া', p: 'ভাব-বিশেষণ ক্রিয়া ও বিশেষণকে বিশেষিত করে; সমাপিকা ও অসমাপিকা ক্রিয়া বাক্য পূর্ণ বা অসম্পূর্ণ রাখে', a: 'বাক্যের প্রতিটি পদের শ্রেণি শনাক্ত করতে সাহায্য করে' },
      { t: 'কারক ও বিভক্তি', v: 'ক্রিয়াপদের সাথে নামপদের সম্পর্ক কারক: কর্তৃ, কর্ম, করণ, সম্প্রদান, অপাদান ও অধিকরণ', p: 'স্বত্ব ত্যাগ করে দান করলে সম্প্রদান (ভিক্ষুককে ভিক্ষা দাও); ভয়/চ্যুতি/বিরতি বোঝালে অপাদান কারক', a: 'ব্যাকরণ অংশের সর্বোচ্চ গুরুত্বপূর্ণ অনুশীলন বিষয়', f: 'বিভক্তি ৭টি: শূন্য(০), দ্বিতীয়া(কে/রে), তৃতীয়া(দ্বারা), চতুর্থী(কে/জন্য), পঞ্চমী(হতে/থেকে), ষষ্ঠী(র/এর), সপ্তমী(এ/য়/তে)' },
      { t: 'বাচ্য পরিবর্তন', v: 'কর্তৃবাচ্য (রহিম বই পড়ে), কর্মবাচ্য (রহিমের দ্বারা বই পঠিত হয়) ও ভাববাচ্য (আমার যাওয়া হলো না)', p: 'কর্মবাচ্যে কর্মের অনুসারী ক্রিয়া ও ভাববাচ্যে ক্রিয়ার অর্থই প্রধান থাকে', a: 'বাক্যের প্রকাশভঙ্গি পরিবর্তনে সহায়তা করে' },
      { t: 'উক্তি পরিবর্তন', v: 'প্রত্যক্ষ উক্তি থেকে পরোক্ষ উক্তিতে ক্রিয়ার কাল, সর্বনাম ও নৈকট্যবাচক শব্দ বদলায় (আজ → সেদিন)', p: 'চিরন্তন সত্য (সূর্য পূর্ব দিকে ওঠে) পরোক্ষ উক্তিতে কাল অপরিবর্তিত থাকে', a: 'প্রতিবেদন ও গল্প লেখায় নির্ভুল উদ্ধৃতি রূপান্তর শেখায়' },
      { t: 'শব্দের অর্থগত শ্রেণিবিভাগ', v: 'যৌগিক শব্দ (গায়ক, কর্তব্য), রূঢ়ি শব্দ (হস্তী, বাঁশি, সন্দেশ) ও যোগরূঢ় শব্দ (পঙ্কজ, রাজপুত, মহাযাত্রা)', p: 'বুৎপত্তিগত অর্থ ও প্রচলিত অর্থ এক হলে যৌগিক; ভিন্ন হলে রূঢ়ি; সমাসনিষ্পন্ন হয়ে বিশেষ অর্থ নিলে যোগরূঢ়', a: 'শব্দের ব্যুৎপত্তি ও প্রকৃত অর্থ শনাক্ত করে' },
    ],
  },
  'c10-ban-ch12': {
    domain: 'bangla',
    facts: [
      { t: 'অনুচ্ছেদ ও ভাবসম্প্রসারণ', v: 'অনুচ্ছেদে একটি মূলভাব সুসংবদ্ধভাবে থাকে; ভাবসম্প্রসারণে মূলভাব, সম্প্রসারিত ভাব ও মন্তব্য ৩ প্যারা', p: 'ভাবসম্প্রসারণে মূল পঙ্‌ক্তি বা কবির নাম উল্লেখ না করে যুক্তিসহ উদাহরণ দিতে হয়', a: 'SSC বাংলা ২য় পত্র নির্মিতি অংশে ১০/১০ পাওয়ার কৌশল' },
      { t: 'সারাংশ ও সারমর্ম', v: 'গদ্যের সংক্ষিপ্ত মূলভাব সারাংশ এবং কবিতার মূলভাব সারমর্ম (সর্বদা সরল ৩–৪ বাক্যে)', p: 'উদ্ধৃত অংশের মূল কথা নিজ ভাষায় পরোক্ষ উক্তিতে লেখা আবশ্যক; উপমা বা অলংকার বাদ দিতে হয়', a: 'বক্তব্যের সারবস্তু সংক্ষেপে প্রকাশের দক্ষতা গড়ে' },
      { t: 'ব্যক্তিগত ও আবেদনপত্র', v: 'পত্রের ৬টি অংশ: মঙ্গলসূচক/তারিখ ও স্থান, সম্ভাষণ, মূল বক্তব্য, ইতি ও স্বাক্ষর এবং শিরোনাম (খাম)', p: 'আবেদনপত্রে ‘বরাবর’ ও ‘বিষয়’ সুস্পষ্ট হতে হয়; খামের বামে প্রেরক ও ডানে প্রাপক থাকে', a: 'দাপ্তরিক ও একাডেমিক যোগাযোগের প্রমিত কাঠামো শেখায়' },
      { t: 'সংবাদপত্রে প্রকাশের জন্য চিঠি ও প্রতিবেদন', v: 'প্রতিবেদনে শিরোনাম, প্রতিবেদকের নাম, স্থান-তারিখ, সূচনা, বিবরণ ও সুপারিশ যুক্ত হয়', p: 'দাপ্তরিক প্রতিবেদন ও সংবাদ প্রতিবেদন তথ্যানির্ভর ও নিরপেক্ষ ভাষায় লিখতে হয়', a: 'সাংবাদিকতা ও প্রাতিষ্ঠানিক রিপোর্ট রচনায় সহায়ক' },
      { t: 'প্রবন্ধ-রচনা (২০ নম্বর)', v: 'ভূমিকা, সংজ্ঞা/পটভূমি, বিভিন্ন দিকের উপশিরোনাম, তথ্য-উদ্ধৃতি এবং উপসংহারসহ ৩৫০–৫০০ শব্দ', p: 'উপশিরোনাম (Points) স্পষ্ট ও প্রাসঙ্গিক হলে সর্বোচ্চ নম্বর নিশ্চিত হয়', a: 'গবেষণামূলক ও বিশ্লেষণধর্মী বাংলা লেখার চর্চা করায়' },
    ],
  },

  // ---- ENGLISH (12) ----
  'c10-eng-ch1': {
    domain: 'english',
    facts: [
      { t: 'Bangabandhu & The 1971 Historic Speech', v: 'UNESCO recognized the 7 March 1971 speech as World Documentary Heritage in 2017', p: 'The speech inspired unarmed Bengalis to prepare for liberation through unity and resolve', a: 'Builds reading comprehension & historical vocabulary in EFT Unit 1' },
      { t: 'Bangabandhu’s Homecoming & Vision', v: 'Returned to independent Bangladesh on 10 January 1972 from imprisonment', p: 'Emphasized rebuilding war-torn infrastructure, agriculture, and global diplomacy', a: 'Develops skimming, scanning, and MCQ inference skills' },
      { t: 'Pastimes in Transition (Unit 2)', v: 'Shift from outdoor rural pastimes (ha-du-du, kite flying, boat race) to digital screens', p: 'Active outdoor hobbies boost physical fitness, teamwork, and mental refreshment', a: 'Prepares students for compare-contrast short questions' },
      { t: 'Change in Leisure & Yoga Benefits', v: 'Yoga combines breathing (pranayama), posture, and mindfulness to lower stress', p: 'Balancing screen time with reading and sports prevents sedentary lifestyle diseases', a: 'Supports summary writing and vocabulary-in-context MCQs' },
      { t: 'Reading Comprehension Techniques', v: 'Identify main idea in topic sentences, infer unfamiliar words via context clues, answer in own words', p: 'Avoid copying full lines directly when answering 2-mark short open-ended questions', a: 'Maximizes accuracy across EFT Seen Passage 1 items' },
    ],
  },
  'c10-eng-ch2': {
    domain: 'english',
    facts: [
      { t: '21 February — International Mother Language Day', v: 'UNESCO proclaimed 21 Feb in November 1999; observed worldwide since 2000', p: 'Honors Salam, Barkat, Rafiq, Jabbar who laid down lives in 1952 to defend Bangla', a: 'High-frequency SSC Seen Passage for MCQ & Q/A' },
      { t: '26 March — Independence Day & May Day', v: '26 March celebrates national freedom; 1 May 1886 Chicago Haymarket workers demanded an 8-hour workday', p: 'Workers’ solidarity achieved fair hours and safer working conditions globally', a: 'Tests historical date precision and cause-effect understanding' },
      { t: 'Pahela Boishakh Cultural Unity', v: 'Celebrated on 14 April (1st day of Bangla year) with Mangal Shobhajatra, Chhayanaut, and Halkhata', p: 'Irrespective of religion or class, people celebrate Bengali heritage together', a: 'Prepares learners for cultural seen passages and paragraph prompts' },
      { t: 'Are We Aware? — Ferry Boat Tragedy', v: 'Overcrowded ferry capsizing due to disregard for warning and impatience across rivers', p: '“Too many people in a small boat” teaches civic safety and patience over haste', a: 'Connects moral lessons with narrative comprehension questions' },
      { t: 'Food Adulteration & Population Awareness', v: 'Excessive growth strains housing, arable land, clean water, and jobs', p: 'Family awareness, education, and safe food regulation safeguard national wellbeing', a: 'Supports unseen passage & information-transfer tables' },
    ],
  },
  'c10-eng-ch3': {
    domain: 'english',
    facts: [
      { t: 'The Greed of the Mighty Rivers (Meherjan)', v: 'Meherjan lost family, home, and farmland to Jamuna riverbank erosion in Sirajganj', p: 'Climate change accelerates monsoon flooding and riverbank displacement', a: 'Core Unit 5 passage tested for MCQ, short Q&A & summary' },
      { t: 'Environmental Pollution & Greenhouse Gases', v: 'CO₂, methane, and CFCs trap outgoing infrared radiation, warming Earth’s atmosphere', p: 'Planting trees (afforestation), 3Rs (Reduce, Reuse, Recycle) & renewable power cut emissions', a: 'Equips students for climate paragraphs and unseen passages' },
      { t: 'Nepal, Sri Lanka, Maldives & India Profiles', v: 'Nepal (Mt. Everest, Kathmandu valley); Maldives (1,199 coral islands, lowest elevation); Sri Lanka (Ayubowan, Ceylon tea)', p: 'Geographic diversity, tourism, and sea-level threat in low-lying Maldives', a: 'Frequently appears in Information Transfer & Matching tasks' },
      { t: 'Lake Baikal & World Wonders', v: 'Lake Baikal in Siberia is the deepest (1,642 m) and oldest freshwater lake holding ~20% of unfrozen freshwater', p: 'Extreme biodiversity and natural preservation lessons in EFT Unit 8', a: 'Trains exact numeric scanning in reading passages' },
      { t: 'Deforestation & Ecological Balance', v: 'Cutting forests triggers topsoil loss, wildlife extinction, and flash floods', p: 'Sustainable social forestry protects both coastal embankments and biodiversity', a: 'Key theme for dialogue and essay writing' },
    ],
  },
  'c10-eng-ch4': {
    domain: 'english',
    facts: [
      { t: 'Zainul Abedin — Shilpacharya', v: 'Founded Government Art Institute (1948) and Folk Art Museum at Sonargaon; painted 1943 Bengal Famine sketches', p: 'Famous 65-foot scroll ‘Nabanna’ (1969) and ‘Manpura’ (1970 cyclone) depicted human struggle', a: 'Top unseen & seen biography topic in SSC boards' },
      { t: 'Mother Teresa & Humanity', v: 'Born Agnes Gonxha Bojaxhiu (1910), founded Missionaries of Charity & Nirmal Hriday; Nobel Peace Prize 1979', p: 'Served the poorest, dying, and abandoned with selfless compassion', a: 'Trains biography timeline extraction for Information Transfer' },
      { t: 'Partha Pratim Majumder & Steve Jobs', v: 'Partha Pratim Majumder pioneered Bangladeshi mime art; Steve Jobs co-founded Apple and Pixar', p: 'Creativity, persistence through setbacks, and ‘Stay Hungry, Stay Foolish’ mindset', a: 'Builds inferential answering on personality traits' },
      { t: 'The Shat Gambuj Mosque (Bagerhat)', v: 'Built by Ulugh Khan Jahan Ali in mid-15th century; UNESCO World Heritage Site (1985); actually has 77 low domes', p: '77 domes + 4 tower domes = 81 domes total; terracotta floral arches and 60 stone pillars', a: 'Classic numerical detail trap tested in SSC MCQs!', f: '60 pillars · 77 roof domes + 4 corner tower domes' },
      { t: 'Somapura Mahavihara & Statue of Liberty', v: 'Paharpur (Naogaon) built by Pala King Dharmapala; Statue of Liberty gifted by France to USA (designed by Bartholdi)', p: 'Architectural heritage links ancient South Asia with world monuments', a: 'Prepares students for UNESCO heritage comparison questions' },
    ],
  },
  'c10-eng-ch5': {
    domain: 'english',
    facts: [
      { t: 'Unconventional Jobs — Floral & Agro Careers', v: 'Ikebana flower design, hydroponic farming, ecotourism guiding & graphic design', p: 'Modern vocational skills create self-employment beyond traditional desk jobs', a: 'Encourages analytical answers on youth entrepreneurship' },
      { t: 'Pritilata Waddedar & Surya Sen', v: 'Born 1911 in Chattogram, led Pahartali European Club raid (1932) sacrificing her life for anti-British freedom', p: 'Proved women could stand shoulder to shoulder in armed liberation struggle', a: 'Often appears in Seen/Unseen biography matching & MCQ' },
      { t: 'Zahir Raihan — Film & Liberation', v: 'Famous filmmaker (‘Jibon Theke Neya’) & writer (‘Hajar Bachhar Dhore’); documentary ‘Stop Genocide’ (1971)', p: 'Disappeared on 30 December 1971 while searching for his brother Shahidullah Kaiser', a: 'Connects cultural resistance with 1971 history' },
      { t: 'Renewable vs Non-Renewable Energy', v: 'Solar, wind, hydro, biomass, and geothermal replenish naturally with near-zero pollution', p: 'Fossil fuels (coal, oil, gas) are finite and major drivers of global warming', a: 'Core vocabulary and cause-effect grammar practice' },
      { t: 'Bangladesh Solar Home Systems', v: 'Rural off-grid solar panels supply clean lighting, irrigation pumps, and mobile charging', p: 'Decentralized clean energy lowers kerosene smoke and rural energy poverty', a: 'Frequently paired with scientific paragraphs' },
    ],
  },
  'c10-eng-ch6': {
    domain: 'english',
    facts: [
      { t: 'Roots & Eid Homecoming', v: 'Return to ancestral villages reflects deep human bonding with family and soil', p: 'Despite risky crowded transport, emotional pull of roots unites generations', a: 'Tests summary precision and emotional tone comprehension' },
      { t: 'Social Media & Digital Etiquette', v: 'Connects global learners rapidly, yet demands privacy caution, screen balance & fact verification', p: 'Never share personal passwords or unverified rumors on social networks', a: 'Common unseen/writing theme in recent SSC boards' },
      { t: 'Summary Writing Rules', v: 'Keep length roughly one-third of original passage; strictly use third person & indirect speech', p: 'No personal opinion, direct quotes, or line-by-line copying allowed', a: 'Ensures full 10 marks in Paper 1 Summary section', f: 'Target summary length = ~1/3 of passage (~70–90 words)' },
      { t: 'Column Matching Strategy (A + B + C)', v: 'Match grammatical subject-verb agreement first, then meaning and tense continuity', p: 'Singular subjects pair with singular verbs; infinitives/prepositions link predicates cleanly', a: 'Eliminates silly errors in Paper 1 Matching' },
      { t: 'Story Rearranging Logic', v: 'Locate opening birth/setting sentence → chronological actions → turning point → conclusion/death', p: 'Track pronouns (he, they, then, later, finally) to chain consecutive sentences accurately', a: 'Guarantees 8/8 in SSC Rearranging items' },
    ],
  },
  'c10-eng-ch7': {
    domain: 'english',
    facts: [
      { t: 'Definite & Indefinite Articles (a, an, the)', v: 'Use ‘an’ before vowel SOUNDS (an honest man, an hour, an M.A.); ‘a’ before consonant sounds (a university, a one-eyed man)', p: 'Use ‘the’ before unique objects, superlatives, holy books, rivers, seas & mountain ranges', a: 'Directly answers SSC Grammar Gap-Filling items', f: 'Sound matters, not letter: a European, an heir, a uniform' },
      { t: 'Zero Article (×) Rules', v: 'No article before abstract nouns (honesty), uncountable materials (gold, water), languages, meals, or most countries', p: 'Exceptions use ‘the’ when specified: ‘The water of this pond is pure’', a: 'Prevents over-using articles in general statements' },
      { t: 'Prepositions of Time & Place (at, in, on)', v: 'at (exact clock/night/small place), on (days/dates/surface), in (months/years/seasons/large areas/enclosed space)', p: 'Compare: arrive at a station vs arrive in a country; by bus vs on foot', a: 'Builds accuracy across Cloze Test with/without clues' },
      { t: 'Appropriate Fixed Prepositions', v: 'abide by, absent from, fond of, proud of, prefer X to Y, refrain from, depend on, look forward to', p: 'Memorize verb/adjective + preposition collocations in pairs', a: 'Critical for Paper 2 Q2 & Q3 cloze tests' },
      { t: 'Cloze Test Context Method', v: 'Read entire passage first to fix tense and topic, then analyze slot word class (noun/adj/verb/preposition)', p: 'Check words immediately before (determiner/auxiliary) and after (object/to) the blank', a: 'Systematically raises cloze test scores' },
    ],
  },
  'c10-eng-ch8': {
    domain: 'english',
    facts: [
      { t: 'Subject-Verb Agreement Rules', v: 'Collective nouns usually take singular verb; ‘One of the + plural noun + singular verb’; ‘Neither/Either...or’ agrees with nearest subject', p: 'Uncountable nouns (news, information, furniture, scenery, physics, mathematics) take singular verbs', a: 'Most tested rule in Right Form of Verbs', f: 'One of my friends IS (not are); 50 miles IS a long distance' },
      { t: 'Gerund & Infinitive Triggers', v: 'With a view to, look forward to, addicted to, cannot help, worth, mind → always take Verb+ing', p: 'Prepositions (except bare ‘to’ infinitive) take V-ing: ‘by working hard’, ‘without knowing’', a: 'Solves 30–40% of blanks in SSC Right Form of Verbs' },
      { t: 'Tense Time Markers', v: 'Daily/always → V1; now/at present → am/is/are+V-ing; yesterday/ago/1971 → V2; just/already/since/for → have/has+V3', p: '‘It is high time + Subject + V2’; ‘No sooner had + S + V3 ... than + S + V2’', a: 'Locks down tense accuracy under exam pressure' },
      { t: 'Passive Voice in Verbs Blanks', v: 'When subject cannot perform the action (rice sells/is grown, book was published, work is done), use be + V3', p: 'Ask ‘who does the verb?’ before deciding active vs passive form', a: 'Fixes the #1 mistake in SSC Right Form of Verbs' },
      { t: 'Conditionals (0, 1st, 2nd, 3rd)', v: 'If+V1 → will+V1; If+V2 (were) → would+V1; If+had+V3 → would have+V3', p: '‘Had I been there, I would have helped’ omits ‘if’ by inversion', a: 'Applies seamlessly to both Verbs & Completing Sentences' },
    ],
  },
  'c10-eng-ch9': {
    domain: 'english',
    facts: [
      { t: 'Simple ↔ Complex ↔ Compound', v: 'Inspite of + NP (Simple) ↔ Though/Although (Complex) ↔ But (Compound); Too...to ↔ So...that...cannot ↔ Very...and', p: 'By + V-ing ↔ If (affirmative) ↔ And; Without + V-ing ↔ Unless ↔ Or', a: 'Core transformation grid for Changing Sentences', f: 'Because of (Sim) ↔ Since/As (Cpx) ↔ And so (Cmp)' },
      { t: 'Affirmative ↔ Negative Transformation', v: 'Only/Alone → None but (person) / Nothing but (thing) / Not more than (number); Must → Cannot but + V1', p: 'Every + N → There is no + N + but; Both...and → Not only...but also', a: 'Preserves exact meaning while flipping polarity' },
      { t: 'Degrees of Comparison', v: 'Superlative (the best) ↔ Comparative (better than any other) ↔ Positive (No other...as good as)', p: 'With ‘one of the best’ → Comparative uses ‘than most other’ and Positive uses ‘Very few...plural verb’', a: 'Guarantees 100% accuracy in degree shifts' },
      { t: 'Active ↔ Passive Voice Edge Cases', v: 'Who → By whom; Whom → Who; Reflexive objects stay after by; Quasi-passive: Rose smells sweet → Rose is sweet when smelt', p: 'Verbs like know (to), surprise (at), seize/fill (with), contain (in) replace ‘by’', a: 'Handles tricky board voice items' },
      { t: 'Assertive ↔ Interrogative & Exclamatory', v: 'Assertive positive → Negative-Interrogative; Everybody/All → Who doesn’t; What a...! → It is a very...', p: 'Exclamatory ‘If I were a king!’ converts to ‘I wish I were a king.’', a: 'Completes the full SSC transformation repertoire' },
    ],
  },
  'c10-eng-ch10': {
    domain: 'english',
    facts: [
      { t: 'Direct ↔ Indirect Narration', v: 'Reporting verb past → shift present to corresponding past; past indefinite → past perfect; tomorrow → the next day', p: 'Interrogative takes ask/inquire + if/whether (yes-no) or wh-word in assertive order (no do/did)', a: 'Essential for 5-mark Passage Narration', f: 'Yes → replied in the affirmative; Sir → respectfully' },
      { t: 'Passage Narration Flow', v: 'Link successive sentences of same speaker with ‘added that’, ‘also said’, ‘further asked’', p: 'Optative (May/Long live) → wished/prayed that...might; Exclamatory → exclaimed with joy/sorrow', a: 'Maintains smooth narrative cohesion across paragraphs' },
      { t: 'Completing Sentences Structures', v: 'Lest + S + should + V1; As soon as + past → past; Hardly had...when; So that + S + can/could + V1', p: 'Proverbs like ‘Where there is a will, there is a way’ & ‘A stitch in time saves nine’ are common', a: 'Solves 5-mark Completing Sentences cleanly' },
      { t: 'Suffix-Prefix Word Building', v: 'Determiner + [Noun]; Determiner + [Adj] + Noun; Verb + [Adv]; Subject + [Verb] + Object', p: 'Common prefixes: un-, dis-, il-, im-, ir-, mis-, en-; suffixes: -tion, -ness, -ment, -ous, -ly', a: 'Turns root words into exact contextual parts of speech' },
      { t: 'Tag Questions & Punctuation', v: 'Statement positive → negative tag; Let’s → shall we; Let me/him → will you; Nothing/Nobody/Seldom → positive tag', p: 'Capitalize sentence starts, proper nouns, ‘I’, and punctuate dialogue inside quotation marks', a: 'Secures quick marks in Paper 2 Grammar' },
    ],
  },
  'c10-eng-ch11': {
    domain: 'english',
    facts: [
      { t: 'Academic Paragraph Structure', v: 'Topic sentence (1–2 lines) → Supporting details/causes/effects → Concluding solution sentence', p: 'High-priority SSC themes: Tree Plantation, Climate Change, Padma Bridge, Metro Rail, Deforestation', a: 'Delivers clear, well-organized 150–200 word paragraphs' },
      { t: 'Completing a Story', v: 'Give a crisp title → link seamlessly to the prompt → build conflict/moral → end with clear takeaway', p: 'Keep consistent past tense throughout narrative stories', a: 'Targets Paper 1 Writing fluency and creativity' },
      { t: 'Describing Graphs & Charts', v: 'Introduce the chart topic & time span → highlight highest/lowest & key trends → summarize overall pattern', p: 'Use data comparison phrases: ‘witnessed a sharp rise’, ‘remained static’, ‘dropped steadily’', a: 'Builds quantitative analytical writing skills' },
      { t: 'Dialogue Writing Essentials', v: 'Natural greetings → 6–8 balanced turns addressing problem, causes & practical steps → polite closing', p: 'Common topics: Importance of Learning English, Reading Newspaper, Uses/Abuses of Mobile Phone', a: 'Tests realistic conversational English' },
      { t: 'Connectors in Paragraph Coherence', v: 'Firstly, Furthermore, Moreover, In contrast, Consequently, To sum up bind ideas smoothly', p: 'Avoid repeating ‘and’ or ‘also’ consecutively in academic writing', a: 'Raises examiner impression and writing clarity' },
    ],
  },
  'c10-eng-ch12': {
    domain: 'english',
    facts: [
      { t: 'Formal Application Layout', v: 'Date → The Headmaster/Principal → School Name → Subject → Sir/Madam → Body → Yours obediently', p: 'Common SSC tasks: Testimonial, Transfer Certificate, Study Tour, Relief Fund, Canteen, Common Room', a: 'Guarantees clean formatting marks in Paper 2' },
      { t: 'Formal Email Formatting', v: 'From / To / Sent / Subject → Salutation → Concise 2-paragraph message → Closing name & contact', p: 'Keep subject line under 8 words and state request immediately in paragraph 1', a: 'Essential for both SSC Paper 1 & 2 Email tasks' },
      { t: 'CV with Cover Letter', v: 'Cover Letter (date, inside address, post applied for, enclosure) + CV (Personal Info, Education Table, Skills, References)', p: 'Education degrees must follow reverse-chronological or chronological order consistently', a: '15-mark flagship SSC Paper 2 writing task' },
      { t: 'Composition / Essay Writing', v: 'Introduction → History/Significance → Merits/Challenges → Role of Youth/Govt → Conclusion (250–300 words)', p: 'Topics: Wonders of Modern Science, Duties of a Student, Tree Plantation, Newspaper, Rivers of Bangladesh', a: 'Synthesizes strong grammar and rich vocabulary' },
      { t: 'Tone & Register Accuracy', v: 'Avoid contractions (don’t, can’t) and colloquial slang in formal letters, CVs & essays', p: 'Proofread subject-verb agreement, articles, and spelling before submission', a: 'Reduces grammar penalties in high-mark writing tasks' },
    ],
  },

  // ---- GENERAL MATH (17) ----
  'c10-math-ch1': {
    domain: 'math',
    facts: [
      { t: 'বাস্তব সংখ্যার শ্রেণিবিন্যাস', v: 'মূলদ সংখ্যা (পূর্ণসংখ্যা ও ভগ্নাংশ যা p/q আকারে লেখা যায়) এবং অমূলদ সংখ্যা (√2, √3, π)', p: 'সকল মূলদ ও অমূলদ সংখ্যার সংযোগ সেটই বাস্তব সংখ্যা (R)', a: 'সংখ্যার প্রকৃতি ও ভগ্নাংশ রূপ নির্ণয়ে ব্যবহৃত হয়', f: 'N ⊂ W ⊂ Z ⊂ Q ⊂ R' },
      { t: 'আবৃত্ত দশমিক ভগ্নাংশ', v: 'যেমন 0.3̇ = 3/9 = 1/3 এবং 0.16̇ = (16−1)/90 = 1/6', p: 'আবৃত্ত দশমিক সংখ্যা সর্বদা একটি মূলদ সংখ্যা কিন্তু অসীম অনাবৃত্ত দশমিক অমূলদ', a: 'দশমিক থেকে সাধারণ ভগ্নাংশে রূপান্তর করে', f: '0.aḃ = (ab − a) / 90' },
      { t: 'অমূলদ সংখ্যা প্রমাণ (√2, √3)', v: 'বিপরীত ধরে (√2 = p/q যেখানে সহমৌলিক) প্রমাণ করা হয় কোনো পূর্ণসংখ্যা নয়', p: 'একটি মূলদ ও অমূলদ সংখ্যার যোগফল বা গুণফল (অশূন্য) সর্বদা অমূলদ', a: 'গাণিতিক যুক্তি ও প্রমাণ দক্ষতা গড়ে তোলে' },
      { t: 'স্বাভাবিক সংখ্যার গুণন ও বর্গ ধর্ম', v: 'যেমন পরপর দুটি জোড় সংখ্যার গুণফল ৮ দ্বারা বিভাজ্য; বিজোড় সংখ্যার বর্গকে ৮ দিয়ে ভাগ করলে ১ অবশিষ্ট থাকে', p: 'মৌলিক সংখ্যা কেবল ১ ও সেই সংখ্যা দ্বারা বিভাজ্য (২ একমাত্র জোড় মৌলিক)', a: 'সংখ্যাতত্ত্বের MCQ দ্রুত সমাধান করে' },
      { t: 'দশমিক আসন্ন মান', v: 'দশমিকের পর নির্দিষ্ট ঘর পর্যন্ত আসন্ন মান নির্ণয়ে পরবর্তী অঙ্ক ≥ ৫ হলে ১ যোগ হয়', p: 'দুটি সংখ্যার মধ্যবর্তী মূলদ ও অমূলদ সংখ্যা অসংখ্য', a: 'ব্যবহারিক পরিমাপে সঠিক আসন্ন মান নির্ণয় করে' },
    ],
  },
  'c10-math-ch2': {
    domain: 'math',
    facts: [
      { t: 'সেট প্রকাশ ও উপসেট', v: 'তালিকা পদ্ধতি {1,2,3} ও সেট গঠন পদ্ধতি {x ∈ N : x < 4}; ফাঁকা সেট ∅', p: 'উপাদান n হলে মোট উপসেট 2ⁿ এবং প্রকৃত উপসেট 2ⁿ − 1', a: 'সেটের আকার ও শক্তি সেট P(A) নির্ণয় করে', f: 'n(P(A)) = 2ⁿ; প্রকৃত উপসেট = 2ⁿ − 1' },
      { t: 'সেট প্রক্রিয়া ও ডি-মরগ্যান', v: 'সংযোগ A ∪ B, ছেদ A ∩ B, পূরক A’ = U − A, অন্তর A \\ B', p: '(A ∪ B)’ = A’ ∩ B’ এবং (A ∩ B)’ = A’ ∪ B’', a: 'ভেনচিত্র ও জরিপের অঙ্ক সমাধানে ব্যবহৃত হয়', f: 'n(A ∪ B) = n(A) + n(B) − n(A ∩ B)' },
      { t: 'কার্তেসীয় গুণজ ও অন্বয়', v: 'A × B = {(a, b) : a ∈ A, b ∈ B}; n(A)=p, n(B)=q হলে n(A×B)=pq', p: 'কার্তেসীয় গুণজের যেকোনো উপসেটকে অন্বয় (Relation) বলে', a: 'ক্রমজোড় সমীকরণ (x+y, x−y) সমাধান করে' },
      { t: 'ফাংশন, ডোমেন ও রেঞ্জ', v: 'প্রথম উপাদান ভিন্ন হলে অন্বয়টি ফাংশন; প্রথম উপাদানের সেট ডোমেন ও দ্বিতীয় উপাদানের সেট রেঞ্জ', p: 'f(x) = √(x−a) সংজ্ঞায়িত হলে x ≥ a হতে হবে', a: 'বীজগাণিতিক ফাংশনের মান ও লেখচিত্র বোঝায়' },
      { t: 'নিশ্ছেদ ও সার্বিক সেট', v: 'A ∩ B = ∅ হলে A ও B পরস্পর নিশ্ছেদ সেট; আলোচনাধীন সকল সেটের উপসেটধারী সেট সার্বিক সেট U', p: 'প্রত্যেক সেট নিজের উপসেট এবং ফাঁকা সেট যেকোনো সেটের উপসেট', a: 'সেট যুক্তির মৌলিক প্রশ্ন সমাধান করে' },
    ],
  },
  'c10-math-ch3': {
    domain: 'math',
    facts: [
      { t: 'বর্গের সূত্র ও অনুসিদ্ধান্ত', v: '(a+b)² = a²+2ab+b²; a²+b² = (a+b)² − 2ab = (a−b)² + 2ab', p: '(a+b)² − (a−b)² = 4ab এবং 2(a²+b²) = (a+b)² + (a−b)²', a: 'x + 1/x দেওয়া থাকলে x² + 1/x² ও x⁴ + 1/x⁴ বের করে', f: 'ab = {(a+b)/2}² − {(a−b)/2}²' },
      { t: 'ঘনের সূত্র ও অনুসিদ্ধান্ত', v: 'a³+b³ = (a+b)³ − 3ab(a+b); a³−b³ = (a−b)³ + 3ab(a−b)', p: 'a + b + c = 0 হলে a³ + b³ + c³ = 3abc', a: 'তৃতীয় ঘাতের মান নির্ণয়ের বোর্ড প্রশ্নে অপরিহার্য' },
      { t: 'উৎপাদকে বিশ্লেষণ ও মধ্যপদ বিভাজন', v: 'ax² + bx + c কে ac-এর গুণনীয়কের যোগ/বিয়োগে ভেঙে উৎপাদক নির্ণয়', p: 'a² − b² = (a+b)(a−b) এবং a⁴ + a²b² + b⁴ = (a²+ab+b²)(a²−ab+b²)', a: 'বীজগাণিতিক ভগ্নাংশ লঘিষ্ঠ ও সমীকরণ সমাধানে ব্যবহৃত হয়' },
      { t: 'ভাগশেষ ও উৎপাদক উপপাদ্য', v: 'বহুপদী f(x)-কে (x − a) দ্বারা ভাগ করলে ভাগশেষ হয় f(a); f(a) = 0 হলে (x − a) উৎপাদক', p: '(ax − b) উৎপাদক হবে যদি f(b/a) = 0 হয়', a: 'ত্রিঘাত ও চতুর্ঘাত রাশির উৎপাদক নির্ণয় করে' },
      { t: 'বাস্তব সমস্যা: মুনাফা ও গতিবেগ', v: 'সরল মুনাফা I = Pnr এবং চক্রবৃদ্ধি সবৃদ্ধিমূল C = P(1+r)ⁿ; নৌকা-স্রোতের আপেক্ষিক বেগ', p: 'ভগ্নাংশের শতকরা ও অনুপাতের সমস্যাসমূহ অজানা চলক x ধরে সমীকরণে নেওয়া হয়', a: 'অনুশীলনী ৩.৫-এর কথার অঙ্ক ও CQ সমাধানে ব্যবহৃত হয়' },
    ],
  },
  'c10-math-ch4': {
    domain: 'math',
    facts: [
      { t: 'সূচকের মৌলিক নিয়মাবলি', v: 'aᵐ · aⁿ = aᵐ⁺ⁿ, aᵐ / aⁿ = aᵐ⁻ⁿ, (aᵐ)ⁿ = aᵐⁿ, a⁰ = 1 (a ≠ 0)', p: 'a⁻ⁿ = 1/aⁿ এবং ⁿ√a = a^(1/n); ভিত্তি সমান ও ≠ 0,1 হলে ঘাত সমান', a: 'সূচকীয় সমীকরণ 2ˣ = 32 বা aˣ = bʸ সমাধান করে', f: 'aˣ = aʸ ⇒ x = y (a > 0, a ≠ 1)' },
      { t: 'লগারিদমের সংজ্ঞা ও সূত্র', v: 'aˣ = N হলে x = log_a(N) (a > 0, a ≠ 1, N > 0); log_a(1) = 0 ও log_a(a) = 1', p: 'log_a(MN) = log_a M + log_a N; log_a(M/N) = log_a M − log_a N; log_a(Mʳ) = r log_a M', a: 'বড় গুণ-ভাগকে যোগ-বিয়োগে সহজ করে', f: 'log_a b × log_b a = 1' },
      { t: 'ভিত্তি পরিবর্তন সূত্র', v: 'log_a b = log_c b / log_c a', p: 'প্রাকৃতিক লগারিদমের ভিত্তি e (≈ 2.718) এবং সাধারণ লগারিদমের ভিত্তি ১০', a: 'ক্যালকুলেটর ও ভিন্ন ভিত্তির লগ সমীকরণে কাজে লাগে' },
      { t: 'বৈজ্ঞানিক রূপ ও পূর্ণক-অংশক', v: 'বৈজ্ঞানিক রূপ a × 10ⁿ যেখানে 1 ≤ a < 10 এবং n ∈ Z', p: 'সাধারণ লগারিদমের পূর্ণাংশ পূর্ণক (Characteristic) ও ধনাত্মক দশমাংশ অংশক (Mantissa, সর্বদা ধনাত্মক)', a: 'বিশাল বা ক্ষুদ্র সংখ্যা (যেমন ৪৫৬০০ = 4.56 × 10⁴) প্রকাশে ব্যবহৃত হয়', f: 'অঙ্ক সংখ্যা m (≥1) হলে পূর্ণক = m − 1' },
      { t: 'লগ-সূচক রূপান্তর সতর্কতা', v: 'শূন্য ও ঋণাত্মক সংখ্যার লগারিদম বাস্তব সংখ্যায় সংজ্ঞায়িত নয়', p: 'log₁₀ 0.001 = log₁₀(10⁻³) = −3 (পূর্ণক 3̄)', a: 'অবজেক্টিভ প্রশ্নের সূক্ষ্ম শর্ত যাচাই করে' },
    ],
  },
  'c10-math-ch5': {
    domain: 'math',
    facts: [
      { t: 'চলক, সমীকরণ ও অভেদ', v: 'সমীকরণ কেবল চলকের নির্দিষ্ট মানের জন্য সত্য; অভেদ চলকের সকল মানের জন্য সত্য', p: '(x+1)² = x²+2x+1 একটি অভেদ, কিন্তু x+2 = 5 একটি সমীকরণ', a: 'সমীকরণ ও অভেদের মৌলিক পার্থক্য শনাক্ত করে' },
      { t: 'এক চলকের সরল ও ভগ্নাংশ সমীকরণ', v: 'ax + b = 0 এর একক মূল x = −b/a; উভয় পক্ষের অজানা উৎপাদক বাতিল না করে কমন নিতে হয়', p: 'ভগ্নাংশ সমীকরণে প্রাপ্ত মূল হরকে শূন্য করলে সেটি অগ্রহণযোগ্য (অবান্তর মূল)', a: 'অবান্তর মূল বর্জন করে প্রকৃত সমাধান সেট নির্ণয় করে' },
      { t: 'এক চলকের দ্বিঘাত সমীকরণ', v: 'ax² + bx + c = 0 (a ≠ 0)-এর দুটি মূল x = {−b ± √(b² − 4ac)} / (2a)', p: 'নিশ্চায়ক D = b² − 4ac ≥ 0 হলে মূলদ্বয় বাস্তব; D < 0 হলে কাল্পনিক', a: 'উৎপাদক বা সূত্র দিয়ে ক্ষেত্রফল ও সংখ্যার অঙ্ক সমাধান করে', f: 'x = (−b ± √(b² − 4ac)) / 2a' },
      { t: 'অবান্তর মূল (Extraneous Root)', v: 'বর্গ বা বর্গমূল যুক্ত সমীকরণে বর্গ করলে অতিরিক্ত ভুল মূল আসতে পারে, তাই শুদ্ধি পরীক্ষা আবশ্যক', p: 'উদাহরণ: x − 1 = √(x+1) সমাধান করলে প্রাপ্ত উভয় মান বসিয়ে যাচাই করতে হয়', a: 'বোর্ড পরীক্ষার জটিল সমীকরণ প্রশ্নে ভুল এড়ায়' },
      { t: 'বাস্তবভিত্তিক গাণিতিক মডেলিং', v: 'দুই অঙ্কের সংখ্যা = 10x + y; ক্রমিক বিজোড় সংখ্যা 2n+1, 2n+3; আয়তক্ষেত্রের কর্ণ √(a²+b²)', p: 'ভগ্নাংশের লব-হর, নৌকা-স্রোত ও আয়তকার মাঠের রাস্তা সম্পর্কিত সমস্যা গঠন', a: 'CQ (খ ও গ) অঙ্ক সমাধানে পূর্ণ নম্বর নিশ্চিত করে' },
    ],
  },
  'c10-math-ch6': {
    domain: 'math',
    facts: [
      { t: 'ইউক্লিডের স্বীকার্য ও স্বতঃসিদ্ধ', v: 'বিন্দু, রেখা ও তল মৌলিক সংজ্ঞাহীন পদ; দুটি বিন্দু দিয়ে একটিই সরলরেখা আঁকা যায়', p: 'বিপ্রতীপ কোণদ্বয় পরস্পর সমান; এক সরলরেখার ওপর রশ্মি দণ্ডায়মান হলে সন্নিহিত কোণের যোগফল ১৮০°', a: 'জ্যামিতিক প্রমাণের যৌক্তিক ভিত্তি গড়ে' },
      { t: 'সমান্তরাল রেখা ও ছেদক', v: 'দুটি সমান্তরাল রেখাকে ছেদক কাটলে অনুরূপ ও একান্তর কোণ সমান হয়; একই পাশের অন্তঃস্থ কোণের সমষ্টি ১৮০°', p: 'ত্রিভুজের তিন কোণের সমষ্টি ১৮০° এবং বহিঃস্থ কোণ বিপরীত অন্তঃস্থ কোণদ্বয়ের সমষ্টির সমান', a: 'অজানা কোণের মান নির্ণয়ে সরাসরি ব্যবহৃত হয়', f: 'অন্তঃস্থ কোণ যোগফল = ১৮০°; চতুর্ভুজ = ৩৬০°' },
      { t: 'ত্রিভুজের বাহু-কোণ অসমতা', v: 'ত্রিভুজের যেকোনো দুই বাহুর সমষ্টি তৃতীয় বাহু অপেক্ষা বৃহত্তর ও অন্তর ক্ষুদ্রতর', p: 'বৃহত্তর বাহুর বিপরীত কোণ বৃহত্তর; ক্ষুদ্রতর বাহুর বিপরীত কোণ ক্ষুদ্রতর', a: 'কোন তিনটি বাহু দিয়ে ত্রিভুজ আঁকা সম্ভব তা যাচাই করে' },
      { t: 'ত্রিভুজের সর্বসমতা ও মধ্যমা', v: 'বাহু-কোণ-বাহু (SAS), কোণ-বাহু-কোণ (ASA), বাহু-বাহু-বাহু (SSS) ও সমকোণী অতিভুজ-বাহু (RHS)', p: 'সমদ্বিবাহু ত্রিভুজের সমান বাহুদ্বয়ের বিপরীত কোণ সমান; সূক্ষ্মকোণী ত্রিভুজের লম্ববিন্দু অভ্যন্তরে', a: 'জ্যামিতিক উপপাদ্য ও অনুশীলনীর প্রমাণ সহজ করে' },
      { t: 'ত্রিভুজের বিশেষ বিন্দু', v: 'ভরকেন্দ্র (মধ্যমার ছেদবিন্দু, ২:১ অনুপাত), পরিকেন্দ্র (লম্বসমদ্বিখণ্ডক), অন্তঃকেন্দ্র (কোণসমদ্বিখণ্ডক), লম্ববিন্দু (উচ্চতা)', p: 'সমবাহু ত্রিভুজে এই চারটি বিন্দুই একই অবস্থানে থাকে', a: 'SSC জ্যামিতি MCQ-এর অতি প্রচলিত প্রশ্ন' },
    ],
  },
  'c10-math-ch7': {
    domain: 'math',
    facts: [
      { t: 'ত্রিভুজ অঙ্কনের মৌলিক উপাত্ত', v: 'একটি অনন্য ত্রিভুজ আঁকতে কমপক্ষে ৩টি স্বাধীন উপাত্ত লাগে (যেমন ভূমি, ভূমি সংলগ্ন কোণ ও দুই বাহুর সমষ্টি/অন্তর)', p: 'পরিসীমা ও ভূমি সংলগ্ন দুটি কোণ দেওয়া থাকলে পরিসীমার দুপ্রান্তে কোণের অর্ধেক আঁকা হয়', a: 'সম্পাদ্য ১, ২, ৩ অঙ্কনের সঠিক ধাপ মনে রাখে' },
      { t: 'চতুর্ভুজ অঙ্কনের উপাত্ত', v: 'সাধারণ চতুর্ভুজ আঁকতে ৫টি অনন্য উপাত্ত প্রয়োজন (যেমন ৪ বাহু ১ কোণ, বা ৩ বাহু ২ কর্ণ)', p: 'বর্গ আঁকতে ১ বাহু বা ১ কর্ণ; রম্বস আঁকতে ২ কর্ণ বা ১ বাহু ১ কোণ যথেষ্ট', a: 'সামান্তরিক-ট্রাপিজিয়াম সম্পাদ্যের ধাপ নির্ভুল করে' },
      { t: 'অন্তর্বৃত্ত ও বহির্বৃত্ত অঙ্কন', v: 'অন্তঃকেন্দ্র নির্ণয়ে ত্রিভুজের দুটি কোণের সমদ্বিখণ্ডক এবং কেন্দ্র থেকে বাহুর ওপর লম্ব আঁকতে হয়', p: 'বহির্বৃত্ত আঁকতে একটি অন্তঃস্থ ও দুটি বহিঃস্থ কোণের সমদ্বিখণ্ডক ছেদ করানো হয়', a: 'জ্যামিতির ব্যবহারিক খাতা ও CQ অঙ্কনে কাজে লাগে' },
      { t: 'নির্দিষ্ট কোণ অঙ্কন', v: 'কম্পাস ও স্কেল দিয়ে ৬০°, ১২০°, ৩০°, ৯০°, ৪৫°, ১৫°, ৭৫°, ১০৫° ও ১৩৫° আঁকা যায়', p: 'চাপ সমান রেখে ব্যাসার্ধ কাটলে কেন্দ্র থেকে ৬০° কোণ উৎপন্ন হয়', a: 'চাঁদা ছাড়া নিখুঁত সম্পাদ্য অঙ্কনে দক্ষ করে' },
      { t: 'সম্পাদ্যের বিবরণ ও প্রমাণ', v: 'অঙ্কনের চিহ্ন স্পষ্ট রাখা এবং প্রতিটি ধাপ (যেমন সমান ব্যাসার্ধে বৃত্তচাপ কাটা) যুক্তিসহ উল্লেখ করা জরুরি', p: 'রম্বসের কর্ণদ্বয় পরস্পরকে সমকোণে সমদ্বিখণ্ডিত করে — এ ধর্ম দিয়ে রম্বস আঁকা যায়', a: 'সম্পাদ্য CQ-তে পূর্ণ ৪/৪ নম্বর পেতে সাহায্য করে' },
    ],
  },
  'c10-math-ch8': {
    domain: 'math',
    facts: [
      { t: 'জ্যা ও কেন্দ্রের লম্ব সম্পর্ক', v: 'কেন্দ্র থেকে ব্যাস ভিন্ন কোনো জ্যা-এর ওপর অঙ্কিত লম্ব ওই জ্যা-কে সমদ্বিখণ্ডিত করে', p: 'কেন্দ্র থেকে সমদূরবর্তী সকল জ্যা পরস্পর সমান; বৃহত্তম জ্যা হলো ব্যাস (2r)', a: 'জ্যা-এর দৈর্ঘ্য ও কেন্দ্র থেকে দূরত্ব পিথাগোরাসে বের করে', f: 'r² = d² + (L/2)²' },
      { t: 'কেন্দ্রস্থ ও বৃত্তস্থ কোণ', v: 'একই চাপের ওপর দণ্ডায়মান কেন্দ্রস্থ কোণ বৃত্তস্থ কোণের দ্বিগুণ; অর্ধবৃত্তস্থ কোণ এক সমকোণ (৯০°)', p: 'একই বৃত্তাংশস্থ সকল কোণ পরস্পর সমান', a: 'বৃত্তের অজানা কোণ বের করার প্রধান উপপাদ্য', f: '∠কেন্দ্রস্থ = ২ × ∠বৃত্তস্থ' },
      { t: 'বৃত্তস্থ চতুর্ভুজ', v: 'বৃত্তে অন্তর্লিখিত চতুর্ভুজের বিপরীত কোণদ্বয়ের সমষ্টি দুই সমকোণ (১৮০°)', p: 'বৃত্তস্থ সামান্তরিক একটি আয়তক্ষেত্র এবং বৃত্তস্থ রম্বস একটি বর্গক্ষেত্র', a: 'বৃত্তস্থ চতুর্ভুজের কোণ নির্ণয় করে' },
      { t: 'বৃত্তের স্পর্শক', v: 'স্পর্শবিন্দুগামী ব্যাসার্ধ স্পর্শকের ওপর লম্ব; বহিঃস্থ বিন্দু থেকে বৃত্তে ২টি সমান স্পর্শক আঁকা যায়', p: 'দুটি বৃত্ত পরস্পরকে বহিঃস্পর্শ করলে কেন্দ্রদ্বয়ের দূরত্ব R+r; অন্তঃস্পর্শ করলে |R−r|', a: 'বৃত্ত ও স্পর্শকের স্পর্শবিন্দু সংক্রান্ত সমস্যা সমাধান করে' },
      { t: 'পরিবৃত্ত ও নববিন্দু ধারণা', v: 'সমকোণী ত্রিভুজের পরিবৃত্তের কেন্দ্র অতিভুজের মধ্যবিন্দু; পরিব্যাসার্ধ = অতিভুজ / ২', p: 'অপ্রতিসম ৩টি বিন্দু দিয়ে কেবল একটিই বৃত্ত আঁকা সম্ভব', a: 'বৃত্ত বিষয়ক সৃজনশীল উপপাদ্য প্রমাণে সহায়ক' },
    ],
  },
  'c10-math-ch9': {
    domain: 'math',
    facts: [
      { t: 'মৌলিক ত্রিকোণমিতিক অনুপাত', v: 'sinθ = লম্ব/অতিভুজ, cosθ = ভূমি/অতিভুজ, tanθ = লম্ব/ভূমি = sinθ/cosθ', p: 'cosecθ = 1/sinθ, secθ = 1/cosθ, cotθ = 1/tanθ', a: 'সমকোণী ত্রিভুজের একটি অনুপাত থেকে বাকি ৫টি বের করে', f: 'sin²θ + cos²θ = 1' },
      { t: 'ত্রিকোণমিতিক অভেদাবলি', v: 'sin²θ+cos²θ = 1; sec²θ − tan²θ = 1; cosec²θ − cot²θ = 1', p: 'secθ + tanθ = p হলে secθ − tanθ = 1/p', a: 'জটিল ভগ্নাংশ অভেদ প্রমাণের শর্টকাট সূত্র', f: 'cosec²θ − cot²θ = 1 ⇒ (cosecθ+cotθ)(cosecθ−cotθ)=1' },
      { t: 'আদর্শ কোণের মান (০°–৯০°)', v: 'sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2; tan 30° = 1/√3, tan 45° = 1, tan 60° = √3', p: '০° থেকে ৯০°-এ θ বাড়লে sin ও tan বাড়ে কিন্তু cos ও cot কমে', a: 'মান নির্ণয় ও কোণ সমাধান দ্রুত করে' },
      { t: 'পূরক কোণের সম্পর্ক', v: 'sin(90°−θ) = cosθ, tan(90°−θ) = cotθ, sec(90°−θ) = cosecθ', p: 'tan 15° · tan 75° = tan 15° · cot 15° = 1', a: 'বিভিন্ন কোণের গুণফল বা যোগফল সহজে বের করে' },
      { t: 'ত্রিকোণমিতিক সমীকরণ (সূক্ষ্মকোণ)', v: 'যেমন 2sin²θ + 3cosθ − 3 = 0 কে cosθ-এ রূপান্তর করে দ্বিঘাত সমীকরণের মাধ্যমে কোণ নির্ণয়', p: 'θ সূক্ষ্মকোণ (0° < θ < 90°) হলে অনুপাতের মান ঋণাত্মক হতে পারবে না', a: 'অধ্যায় ৯-এর সৃজনশীল (গ) সমাধানের প্রধান ধাপ' },
    ],
  },
  'c10-math-ch10': {
    domain: 'math',
    facts: [
      { t: 'উন্নতি কোণ ও অবনতি কোণ', v: 'অনুভূমিক রেখার উপরের বিন্দুর সাথে উন্নতি কোণ ও নিচের বিন্দুর সাথে অবনতি কোণ', p: 'ভূরেখা, ঊর্ধ্বরেখা ও উল্লম্ব তল একই সমতলে অবস্থিত; অবনতি কোণ = একান্তর উন্নতি কোণ', a: 'প্রকৃত জ্যামিতিক চিত্র সঠিকভাবে আঁকতে শেখায়' },
      { t: '৩০°, ৪৫°, ৬০° কোণের সম্পর্ক', v: 'উন্নতি কোণ ৪৫° হলে উচ্চতা ও ভূমি/ছায়া সমান; ৩০° হলে ভূমি > উচ্চতা; ৬০° হলে উচ্চতা > ভূমি', p: 'tan 30° = h/x ⇒ x = h√3; tan 60° = h/x ⇒ h = x√3', a: 'গাছ, টাওয়ার ও খুঁটির উচ্চতা দ্রুত বের করে', f: '45° কোণে উচ্চতা = ছায়া; 30° কোণে ছায়া = √3 × উচ্চতা' },
      { t: 'ভাঙা গাছ বা খুঁটির সমস্যা', v: 'হেলানো দণ্ডায়মান অংশ h, ভাঙা অংশ l হলে মোট দৈর্ঘ্য = h + l; sinθ = h/l বা tanθ = h/x', p: 'মই দেয়ালের সাথে 60° কোণ করলে ভূমি থেকে উচ্চতা ও দৈর্ঘ্যের অনুপাত sin 60°', a: 'SSC বোর্ডের সবচেয়ে বেশি আসা CQ মডেল' },
      { t: 'নদীর প্রস্থ ও মিনারের উচ্চতা', v: 'পাড় বরাবর x মিটার সরে গেলে দুটি সমকোণী ত্রিভুজ থেকে h এবং নদীর প্রস্থ d বের করা যায়', p: 'h(cot θ₁ − cot θ₂) = d সূত্র দিয়ে সরে যাওয়া দূরত্বের অঙ্ক সহজে মেলে', a: 'দুই অবস্থানের পর্যবেক্ষণমূলক সমস্যা সমাধান করে' },
      { t: 'চিত্রাঙ্কন ও আনুমানিক অনুপাত', v: '৩০° কোণ আঁকার সময় ভূমি লম্বের চেয়ে বড় এবং ৬০° আঁকার সময় লম্ব ভূমির চেয়ে বড় রাখলে অঙ্ক নির্ভুল হয়', p: 'একক (মিটার/কিমি) ও আসন্ন দশমিক মান সঠিকভাবে লেখা বাঞ্ছনীয়', a: 'পরীক্ষায় পরিপূর্ণ নম্বর অর্জনে সহায়ক' },
    ],
  },
  'c10-math-ch11': {
    domain: 'math',
    facts: [
      { t: 'অনুপাত ও সমানুপাত', v: 'a : b = c : d হলে a/b = c/d; a ও d প্রান্তীয় রাশি এবং b ও c মধ্যরাশি (ad = bc)', p: 'অন্তত সমজাতীয় দুটি রাশির তুলনাই অনুপাত; অনুপাতের কোনো একক নেই', a: 'দুটি অনুপাতকে একক অনুপাতে রূপান্তর করে' },
      { t: 'ব্যস্তকরণ, একান্তরকরণ ও যোজন-বিয়োজন', v: 'a/b = c/d ⇒ (a+b)/(a−b) = (c+d)/(c−d) হলো যোজন-বিয়োজন', p: 'b/a = d/c ব্যস্তকরণ এবং a/c = b/d একান্তরকরণ', a: 'জটিল ভগ্নাংশ সমীকরণ এক ধাপে সরল করে', f: '(a+b)/(a−b) = (c+d)/(c−d)' },
      { t: 'ক্রমিক সমানুপাত', v: 'a, b, c ক্রমিক সমানুপাতি হলে a/b = b/c বা b² = ac; b হলো মধ্যসমানুপাতি', p: 'একইভাবে a/b = b/c = c/d = k হলে c = dk, b = dk², a = dk³ ধরে প্রমাণ করা যায়', a: 'SSC বীজগণিতের k-পদ্ধতি প্রমাণের ভিত্তি', f: 'b² = ac (মধ্যসমানুপাতি b = √(ac))' },
      { t: 'ধারাবাহিক অনুপাত ও বণ্টন', v: 'ক : খ = ২ : ৩ এবং খ : গ = ৪ : ৫ হলে ক : খ : গ = ৮ : ১২ : ১৫', p: 'কোনো পরিমাণকে অনুপাতে ভাগ করতে আনুপাতিক যোগফল দিয়ে ভাগ করতে হয়', a: 'অংশীদারি ব্যবসা ও মিশ্রণের অঙ্ক দ্রুত মেলায়' },
      { t: 'সমানুপাতভিত্তিক বাস্তব সমস্যা', v: 'ছাত্র-ছাত্রী সংখ্যা, বয়স, মুনাফা বণ্টন ও বাহুর অনুপাতের সাহায্যে ক্ষেত্রফল শতকরা পরিবর্তন', p: 'কোনো বর্গ বা ত্রিভুজের বাহু r% বাড়লে ক্ষেত্রফল (2r + r²/100)% বাড়ে', a: 'প্রতিযোগিতামূলক ও বোর্ড MCQ দ্রুত সমাধান করে' },
    ],
  },
  'c10-math-ch12': {
    domain: 'math',
    facts: [
      { t: 'সমীকরণ জোটের সামঞ্জস্যতা', v: 'a₁x+b₁y=c₁ ও a₂x+b₂y=c₂ জোটে a₁/a₂ ≠ b₁/b₂ হলে অনন্য (একটি) সমাধান', p: 'a₁/a₂ = b₁/b₂ = c₁/c₂ হলে অসংখ্য সমাধান (সঙ্গতিপূর্ণ ও নির্ভরশীল); = ≠ হলে কোনো সমাধান নেই', a: 'সমাধান না করেই রেখাদ্বয়ের প্রকৃতি (ছেদ/সমান্তরাল/সমাপতিত) বলে দেয়', f: 'a₁/a₂ ≠ b₁/b₂ ⇒ অনন্য সমাধান; সমান্তরাল ⇒ সমাধান নেই' },
      { t: 'প্রতিস্থাপন ও অপনয়ন পদ্ধতি', v: 'এক চলকের মান অন্য সমীকরণে বসিয়ে প্রতিস্থাপন; সহগ সমান করে যোগ-বিয়োগে অপনয়ন', p: 'দুটি সরল সমীকরণের ছেদবিন্দুই জ্যামিতিকভাবে জোটের সমাধান', a: '২×২ রৈখিক সমীকরণ দ্রুত নির্ভুল সমাধান করে' },
      { t: 'আড়গুণন (Cross-Multiplication) পদ্ধতি', v: 'a₁x+b₁y+c₁=0 এবং a₂x+b₂y+c₂=0 হলে x/(b₁c₂−b₂c₁) = y/(c₁a₂−c₂a₁) = 1/(a₁b₂−a₂b₁)', p: 'সূত্র প্রয়োগের আগে ডানপক্ষকে অবশ্যই ০ (শূন্য) করে নিতে হয়', a: 'ভগ্নাংশ ও আক্ষরিক সমীকরণ সমাধানের দ্রুত পদ্ধতি' },
      { t: 'লেখচিত্রের সাহায্যে সমাধান', v: 'প্রতিটি সমীকরণের জন্য ৩টি বিন্দু নিয়ে ছক কাগজে সরলরেখা এঁকে ছেদবিন্দু (x, y) নির্ণয়', p: 'মূলবিন্দু (0,0)-এর সাপেক্ষে অক্ষদ্বয়ে ছেদবিন্দু বের করলে অঙ্কন সহজ হয়', a: 'দৃশ্যমানভাবে জোটের সমাধান যাচাই করে' },
      { t: 'দুই চলকের কথার সমস্যা', v: 'ভগ্নাংশ x/y, দুই অঙ্কের সংখ্যা 10x+y, পিতা-পুত্রের বয়স ও নৌকা-স্রোতের গতিবেগ', p: 'স্রোতের অনুকূলে কার্যকর বেগ (u+v) ও প্রতিকূলে (u−v)', a: 'সৃজনশীল প্রশ্নের বাস্তবভিত্তিক অংশ সমাধান করে' },
    ],
  },
  'c10-math-ch13': {
    domain: 'math',
    facts: [
      { t: 'সমান্তর ধারার n-তম পদ ও সমষ্টি', v: 'সাধারণ অন্তর d = পরবর্তী পদ − পূর্ববর্তী পদ; n-তম পদ = a + (n − 1)d', p: 'n সংখ্যক পদের সমষ্টি Sₙ = (n/2){2a + (n − 1)d}', a: 'ধারার নির্দিষ্ট পদ ও যোগফল নির্ণয়ে অপরিহার্য', f: 'Sₙ = (n/2){2a + (n−1)d}' },
      { t: 'স্বাভাবিক সংখ্যার বিশেষ সমষ্টি সূত্র', v: '∑n = n(n+1)/2; ∑n² = n(n+1)(2n+1)/6; ∑n³ = {n(n+1)/2}²', p: 'প্রথম n সংখ্যক বিজোড় সংখ্যার সমষ্টি n² এবং জোড় সংখ্যার সমষ্টি n(n+1)', a: 'সরাসরি গণনা ছাড়াই বড় ধারার যোগফল দেয়', f: '1³+2³+...+n³ = (1+2+...+n)²' },
      { t: 'গুণোত্তর ধারার n-তম পদ', v: 'সাধারণ অনুপাত r = যেকোনো পদ / পূর্ববর্তী পদ; n-তম পদ = arⁿ⁻¹', p: 'গুণোত্তর ধারার মধ্যপদ² = প্রথম পদ × তৃতীয় পদ', a: 'চক্রবৃদ্ধি বৃদ্ধি ও গুণিতক ধারার পদ বের করে' },
      { t: 'গুণোত্তর ধারার সমষ্টি', v: 'r > 1 হলে Sₙ = a(rⁿ − 1)/(r − 1); r < 1 হলে Sₙ = a(1 − rⁿ)/(1 − r)', p: 'r = 1 হলে প্রতিটি পদ a সমান হওয়ায় Sₙ = na', a: 'সীমিত গুণোত্তর ধারার সমষ্টি ও পদসংখ্যা নির্ণয় করে', f: 'Sₙ = a(rⁿ − 1)/(r − 1) (r ≠ 1)' },
      { t: 'অনুক্রম বনাম ধারা', v: 'কমা দিয়ে সাজানো রাশি অনুক্রম (1, 3, 5,...); যোগ (+) চিহ্ন যুক্ত অনুক্রম ধারা (1+3+5+...)', p: 'সমান্তর ধারার নির্দিষ্ট দুটি পদের মান দেওয়া থাকলে সহসমীকরণ দিয়ে a ও d বের হয়', a: 'অনুশীলনী ১৩.১ ও ১৩.২-এর সকল CQ সমাধানে কাজে লাগে' },
    ],
  },
  'c10-math-ch14': {
    domain: 'math',
    facts: [
      { t: 'থ্যালেসের উপপাদ্য ও ত্রিভুজ অনুপাত', v: 'ত্রিভুজের কোনো বাহুর সমান্তরাল সরলরেখা অপর দুই বাহুকে সমান অনুপাতে বিভক্ত করে', p: 'সমান উচ্চতাবিশিষ্ট ত্রিভুজগুলোর ক্ষেত্রফল তাদের ভূমির অনুপাতের সমান', a: 'রেখাংশের আনুপাতিক বিভক্তি প্রমাণে ব্যবহৃত হয়' },
      { t: 'সদৃশকোণী ও সদৃশ ত্রিভুজ', v: 'দুটি ত্রিভুজের তিন কোণ সমান হলে অনুরূপ বাহুগুলো সমানুপাতিক (AAA সদৃশতা)', p: 'দুটি সদৃশ ত্রিভুজের ক্ষেত্রফলের অনুপাত তাদের অনুরূপ বাহুদ্বয়ের বর্গের অনুপাতের সমান', a: 'উচ্চতা, ছায়া ও জ্যামিতিক অনুপাতের মান নির্ণয় করে', f: 'Area(ΔABC) / Area(ΔDEF) = (AB / DE)²' },
      { t: 'সমদ্বিখণ্ডক উপপাদ্য', v: 'ত্রিভুজের যেকোনো কোণের অন্তর্দ্বিখণ্ডক বিপরীত বাহুকে সন্নিহিত বাহুদ্বয়ের অনুপাতে অন্তর্বিভক্ত করে', p: 'একইভাবে বহিঃসমদ্বিখণ্ডক বিপরীত বাহুকে বহির্বিভক্ত করে', a: 'জ্যামিতিক প্রমাণ ও বাহু নির্ণয়ে কাজে লাগে' },
      { t: 'প্রতিসাম্য (Symmetry)', v: 'সমবাহু ত্রিভুজের ৩টি, সমদ্বিবাহু ত্রিভুজের ১টি, বর্গের ৪টি ও বৃত্তের অসংখ্য প্রতিসাম্য রেখা রয়েছে', p: 'বিষমবাহু ত্রিভুজ ও সাধারণ সামান্তরিকের কোনো রৈখিক প্রতিসাম্য রেখা নেই', a: 'বহুভুজের ঘূর্ণন প্রতিসাম্য কোণ 360°/n বের করে', f: 'ঘূর্ণন কোণ = 360° / প্রতিসাম্য মাত্রা' },
      { t: 'সুষম বহুভুজের প্রতিসাম্য', v: 'n-বাহুবিশিষ্ট সুষম বহুভুজের nটি প্রতিসাম্য রেখা ও n মাত্রার ঘূর্ণন প্রতিসাম্য থাকে', p: 'অন্তঃস্থ কোণ = {(n−2)×180°}/n এবং বহিঃস্থ কোণ = 360°/n', a: 'নকশা, টাইলিং ও জ্যামিতি MCQ সমাধান করে' },
    ],
  },
  'c10-math-ch15': {
    domain: 'math',
    facts: [
      { t: 'সমান ক্ষেত্রফলবিশিষ্ট জ্যামিতিক ক্ষেত্র', v: 'একই ভূমির ওপর ও একই সমান্তরাল যুগলের মধ্যে অবস্থিত সকল ত্রিভুজের ক্ষেত্রফল সমান', p: 'একই ভূমির ওপর অবস্থিত সামান্তরিকের ক্ষেত্রফল ত্রিভুজের ক্ষেত্রফলের দ্বিগুণ', a: 'চতুর্ভুজ বা পঞ্চভুজকে সমান ক্ষেত্রফলের ত্রিভুজে রূপান্তর করে' },
      { t: 'পিথাগোরাসের উপপাদ্য ও বিপরীত', v: 'সমকোণী ত্রিভুজে অতিভুজ² = লম্ব² + ভূমি² (c² = a² + b²)', p: 'পিথাগোরিয়ান ত্রয়ী: (3,4,5), (5,12,13), (8,15,17), (7,24,25)', a: 'কর্ণ ও সমকোণী ত্রিভুজ চিহ্নিতকরণ দ্রুত করে', f: 'c² = a² + b²' },
      { t: 'মধ্যমা ও ত্রিভুজ ক্ষেত্রফল', v: 'ত্রিভুজের প্রতিটি মধ্যমা ত্রিভুজকে সমান ক্ষেত্রফলবিশিষ্ট দুটি ত্রিভুজে বিভক্ত করে', p: 'তিনটি মধ্যমা ত্রিভুজকে সমান ক্ষেত্রফলের ৬টি ক্ষুদ্র ত্রিভুজে ভাগ করে', a: 'অনুশীলনীর উপপাদ্য প্রমাণে ব্যবহৃত হয়' },
      { t: 'সমান ক্ষেত্রফলের বর্গ/আয়ত নির্মাণ', v: 'আয়তের বাহু a ও b হলে মধ্যসমানুপাতি √(ab) বের করে সমান ক্ষেত্রফলের বর্গ আঁকা যায়', p: 'সামান্তরিকের বাহু ও কোণ নির্দিষ্ট করে সমান ক্ষেত্রফল বজায় রাখা যায়', a: 'অধ্যায় ১৫-এর সম্পাদ্য অঙ্কনের মূল কৌশল' },
      { t: 'সামান্তরিক ও কর্ণ সম্পর্ক', v: 'সামান্তরিকের কর্ণ একে দুটি সর্বসম ত্রিভুজে ভাগ করে; কর্ণদ্বয় সামান্তরিককে ৪টি সমান ক্ষেত্রের ত্রিভুজে ভাগ করে', p: 'বর্গের ক্ষেত্রফল = (কর্ণ)² / ২ এবং রম্বসের ক্ষেত্রফল = ½ × d₁ × d₂', a: 'কর্ণভিত্তিক ক্ষেত্রফলের অঙ্ক দ্রুত সমাধান করে' },
    ],
  },
  'c10-math-ch16': {
    domain: 'math',
    facts: [
      { t: 'ত্রিভুজের ক্ষেত্রফল সূত্রাবলি', v: 'সমকোণী ½ab; সাধারণ ½ab sinθ; সমবাহু (√3/4)a²; বিষমবাহু √{s(s−a)(s−b)(s−c)} যেখানে s=(a+b+c)/2', p: 'সমদ্বিবাহু ত্রিভুজের (সমান বাহু a, ভূমি b) ক্ষেত্রফল (b/4)√(4a²−b²)', a: 'যেকোনো ধরনের ত্রিভুজাকার জমির ক্ষেত্রফল বের করে', f: 'সমবাহু Δ ক্ষেত্রফল = (√3/4)a²; উচ্চতা = (√3/2)a' },
      { t: 'চতুর্ভুজ ও ট্রাপিজিয়াম পরিমিতি', v: 'আয়ত ab, কর্ণ √(a²+b²); বর্গ a², কর্ণ a√2; রম্বস ½d₁d₂; ট্রাপিজিয়াম ½(a+b)h', p: 'বাগানের বাইরে বা ভেতরে চওড়া রাস্তা থাকলে দৈর্ঘ্য-প্রস্থ ± ২×রাস্তা করতে হয়', a: 'বাগান, পুকুর পাড় ও মেঝের টাইলস হিসাব সমাধান করে' },
      { t: 'বৃত্ত, বৃত্তচাপ ও বৃত্তকলা', v: 'পরিধি 2πr, ক্ষেত্রফল πr²; বৃত্তচাপের দৈর্ঘ্য s = (πrθ)/180°; বৃত্তকলার ক্ষেত্রফল = (θ/360°)πr²', p: 'চাকার পরিধি = 2πr; মোট দূরত্ব = ঘূর্ণন সংখ্যা × পরিধি', a: 'চাকার ঘূর্ণন ও বৃত্তাংশের ক্ষেত্রফল নির্ণয়ে অপরিহার্য', f: 'বৃত্তকলা = (θ/360°) × πr²' },
      { t: 'আয়তাকার ঘনবস্তু ও ঘনক', v: 'আয়তন abc; সমগ্র পৃষ্ঠতল 2(ab+bc+ca); কর্ণ √(a²+b²+c²)', p: 'ঘনকের ক্ষেত্রে আয়তন a³, পৃষ্ঠতল 6a², কর্ণ a√3', a: 'ইট, বাক্স, ট্যাংকের ধারণক্ষমতা ও রঙের খরচ বের করে' },
      { t: 'সমবৃত্তভূমিক বেলন (Cylinder)', v: 'বক্রতলের ক্ষেত্রফল 2πrh; সমগ্রতল 2πr(r+h); আয়তন πr²h', p: 'ফাঁপা পাইপের লোহার আয়তন = π(R² − r²)h', a: 'ড্রাম, কুয়া ও লোহার পাইপ সংক্রান্ত SSC CQ সমাধান করে', f: 'বেলন আয়তন = πr²h; সমগ্রতল = 2πr(r+h)' },
    ],
  },
  'c10-math-ch17': {
    domain: 'math',
    facts: [
      { t: 'উপাত্ত ও গণসংখ্যা নিবেশন সারণি', v: 'পরিসর = (সর্বোচ্চ মান − সর্বনিম্ন মান) + ১; শ্রেণিসংখ্যা = পরিসর / শ্রেণিব্যাপ্তি (পূর্ণসংখ্যায় ঊর্ধ্বমান)', p: 'অবিন্যস্ত উপাত্তের চেয়ে বিন্যস্ত সারণি থেকে গড়-মধ্যক বের করা দ্রুত ও নির্ভরযোগ্য', a: 'শুরুতেই সঠিকভাবে শ্রেণি ব্যবধান ও ট্যালি তৈরি শেখায়', f: 'পরিসর = (Max − Min) + 1' },
      { t: 'গাণিতিক গড় ও সংক্ষিপ্ত পদ্ধতি', v: 'সাধারণ গড় x̄ = ∑fᵢxᵢ / n; সংক্ষিপ্ত গড় x̄ = a + (∑fᵢuᵢ / n) × h যেখানে uᵢ = (xᵢ − a)/h', p: 'সর্বোচ্চ গণসংখ্যাবিশিষ্ট শ্রেণির মধ্যমানকে অনুমিত গড় (a) ধরলে হিসাব ছোট হয়', a: 'SSC পরিসংখ্যান CQ-এর প্রথম নিয়মিত প্রশ্ন', f: 'x̄ = a + (∑fᵢuᵢ / n) × h' },
      { t: 'মধ্যক (Median) নির্ণয়', v: 'বিন্যস্ত উপাত্তে মধ্যক = L + (n/2 − F_c) × (h / f_m); L হলো মধ্যক শ্রেণির নিম্নসীমা', p: 'ক্রমযোজিত গণসংখ্যার সারণিতে n/2 তম মান যেখানে পড়ে সেটাই মধ্যক শ্রেণি', a: 'তথ্যসারির ঠিক মাঝখানের প্রবণতা নির্দেশ করে', f: 'Median = L + (n/2 − F_c) × h / f_m' },
      { t: 'প্রচুরক (Mode) নির্ণয়', v: 'প্রচুরক = L + {f₁ / (f₁ + f₂)} × h; যেখানে f₁ = f_m − f_prev এবং f₂ = f_m − f_next', p: 'সর্বাধিক গণসংখ্যাবিশিষ্ট শ্রেণিই প্রচুরক শ্রেণি; কখনো একের অধিক প্রচুরক হতে পারে', a: 'বিপণন ও পরীক্ষায় সর্বাধিক পুনরাবৃত্ত প্রবণতা বের করে', f: 'Mode = L + (f₁ / (f₁ + f₂)) × h' },
      { t: 'আয়তলেখ, বহুভুজ ও অজিভ রেখা', v: 'আয়তলেখ অঙ্কনে X-অক্ষে অবিচ্ছিন্ন শ্রেণিসীমা ও Y-অক্ষে গণসংখ্যা; বহুভুজে শ্রেণিমধ্যমান ব্যবহার হয়', p: 'অজিভ রেখায় X-অক্ষে শ্রেণির উচ্চসীমা ও Y-অক্ষে ক্রমযোজিত গণসংখ্যা বসানো হয়', a: 'লেখচিত্রভিত্তিক পরিসংখ্যান CQ-তে পূর্ণ নম্বর নিশ্চিত করে' },
    ],
  },

  // ---- HIGHER MATH (14) ----
  'c10-hmath-ch1': {
    domain: 'math',
    facts: [
      { t: 'ডি-মরগান ও সংযোগ-ছেদ গণনা', v: 'n(A∪B∪C) = n(A)+n(B)+n(C)−n(A∩B)−n(B∩C)−n(C∩A)+n(A∩B∩C)', p: 'সমগ্র সেটে প্রতিটি শিক্ষার্থীর পছন্দ বিভাজনে ভেনচিত্র নির্ভুল সমাধান দেয়', a: 'তিন বিষয়ের জরিপ অঙ্ক সমাধান করে' },
      { t: 'অন্বয়, ফাংশন ও লেখচিত্র পরীক্ষা', v: 'উল্লম্ব রেখা লেখচিত্রকে সর্বোচ্চ ১টি বিন্দুতে কাটলে ফাংশন; অনুভূমিক রেখা সর্বোচ্চ ১ বিন্দুতে কাটলে এক-এক', p: 'বৃত্তের সমীকরণ x²+y²=r² ফাংশন নয়, কিন্তু অর্ধবৃত্ত y=√(r²−x²) ফাংশন', a: 'গ্রাফ দেখে ফাংশনের ধরন শনাক্ত করে' },
      { t: 'এক-এক ও সার্বিক (Bijective) ফাংশন', v: 'f(x₁)=f(x₂) ⇒ x₁=x₂ হলে এক-এক; কো-ডোমেন = রেঞ্জ হলে সার্বিক (Onto)', p: 'এক-এক ও সার্বিক হলেই বিপরীত ফাংশন f⁻¹ পাওয়া যায়', a: 'বিপরীত ফাংশনের অস্তিত্ব যাচাই করে', f: 'f(x) = (ax+b)/(cx+d) ⇒ f⁻¹(x) = (dx−b)/(−cx+a)' },
      { t: 'ডোমেন ও রেঞ্জ নির্ণয়', v: 'ভগ্নাংশ 1/g(x) হলে g(x) ≠ 0; বর্গমূল √g(x) হলে g(x) ≥ 0', p: 'f(x) = (ax+b)/(cx+d)-এর রেঞ্জ হলো R \\ {a/c}', a: 'যেসব বাস্তব মানের জন্য ফাংশন সংজ্ঞায়িত তা বের করে' },
      { t: 'বৃত্তের সমীকরণ ও সরলরেখার ঢাল', v: '(x−h)²+(y−k)²=r² বৃত্তের কেন্দ্র (h,k) ও ব্যাসার্ধ r; y=mx+c রেখার ঢাল m', p: 'একঘাত ফাংশন f(x)=mx+c সর্বদা এক-এক ও সার্বিক (m ≠ 0)', a: 'অধ্যায় ১-এর জ্যামিতিক ও বীজগাণিতিক অংশ যুক্ত করে' },
    ],
  },
  'c10-hmath-ch2': {
    domain: 'math',
    facts: [
      { t: 'বহুপদীর মাত্রা ও মুখ্য সহগ', v: 'বহুপদীতে চলকের ঘাত সর্বদা অঋণাত্মক পূর্ণসংখ্যা; সর্বোচ্চ ঘাত মাত্রা ও তার সহগ মুখ্য সহগ', p: 'P(x, y)-এর প্রতিটি পদের ঘাতের সমষ্টি সমান হলে তা সমমাত্রিক (Homogeneous) বহুপদী', a: 'বহুপদী চিনতে ও প্রতিসম রাশি যাচাইয়ে সাহায্য করে' },
      { t: 'প্রতিসম ও চক্রক্রমিক রাশি', v: 'যেকোনো দুটি চলক বদলালে অপরিবর্তিত থাকলে প্রতিসম (a+b+c, ab+bc+ca); চক্রাকারে বদলালে চক্রক্রমিক', p: 'প্রতিটি প্রতিসম রাশি চক্রক্রমিক, কিন্তু সব চক্রক্রমিক রাশি প্রতিসম নয়', a: 'a³+b³+c³−3abc ও (a−b)³+(b−c)³+(c−a)³ উৎপাদকে ভাঙে' },
      { t: 'ভাগশেষ ও উৎপাদক উপপাদ্য (হায়ার)', v: 'P(x) বহুপদীকে (ax − b) দিয়ে ভাগ করলে ভাগশেষ P(b/a); P(b/a)=0 হলে উৎপাদক', p: 'সহগগুলোর সমষ্টি ০ হলে (x−1) একটি উৎপাদক; জোড়-বিজোড় স্থানের সহগের সমষ্টি সমান হলে (x+1) উৎপাদক', a: 'দ্রুত উৎপাদক নির্ণয়ের শর্টকাট দেয়' },
      { t: 'আংশিক ভগ্নাংশ (Partial Fractions)', v: 'প্রকৃত মূলদ ভগ্নাংশ P(x)/Q(x)-কে সরল ভগ্নাংশের যোগফলে প্রকাশ', p: 'অপ্রকৃত হলে (লবের মাত্রা ≥ হরের মাত্রা) আগে ভাগ করে প্রকৃত রূপে আনতে হয়', a: 'দ্বিঘাত ও পুনরাবৃত্ত উৎপাদকের আংশিক ভগ্নাংশ নির্ণয় করে', f: 'P(x)/{(x−a)(x−b)} = A/(x−a) + B/(x−b)' },
      { t: 'মৌলিক বিভাজ্যতা ও অভেদ', v: 'একই বহুপদী অভেদ হলে উভয় পক্ষের x-এর সমঘাতী সহগ পরস্পর সমান হয়', p: 'অজ্ঞাত ধ্রুবক A, B, C বের করতে x = a বা সহগ সমীকৃত করা হয়', a: 'আংশিক ভগ্নাংশ CQ-এর পূর্ণ সমাধান নিশ্চিত করে' },
    ],
  },
  'c10-hmath-ch3': {
    domain: 'math',
    facts: [
      { t: 'লম্ব অভিক্ষেপ ও পিথাগোরাসের সাধারণ রূপ', v: 'স্থূলকোণী ত্রিভুজে স্থূলকোণের বিপরীত বাহু² = অপর দুই বাহু² + ২×ভূমি×লম্ব অভিক্ষেপ', p: 'সূক্ষ্মকোণের বিপরীত বাহু² = অপর দুই বাহু² − ২×ভূমি×লম্ব অভিক্ষেপ', a: 'উপপাদ্য ৩ ও ৪ প্রমাণ ও বাহুর মান বের করে' },
      { t: 'অ্যাপোলোনিয়াসের উপপাদ্য', v: 'ΔABC-এ AD মধ্যমা হলে AB² + AC² = 2(AD² + BD²)', p: 'এর সাহায্যে ত্রিভুজের ৩ বাহু জানা থাকলে ৩টি মধ্যমার দৈর্ঘ্য নির্ণয় করা যায়', a: 'বোর্ডের শীর্ষ উপপাদ্য প্রশ্ন সমাধান করে', f: 'AB² + AC² = 2(AD² + BD²)' },
      { t: 'টলেমির উপপাদ্য ও ব্রহ্মগুপ্ত', v: 'বৃত্তস্থ চতুর্ভুজের কর্ণদ্বয়ের গুণফল = বিপরীত বাহুদ্বয়ের গুণফলের সমষ্টি (AC·BD = AB·CD + BC·AD)', p: 'কর্ণদ্বয় লম্বভাবে ছেদ করলে কর্ণছেদ বিন্দু থেকে বিপরীত বাহুর ওপর লম্ব বাহুটিকে সমদ্বিখণ্ডিত করে', a: 'বৃত্ত ও চতুর্ভুজের উচ্চতর প্রমাণ সহজ করে' },
      { t: 'পরিকেন্দ্র, ভরকেন্দ্র ও লম্ববিন্দু', v: 'সমরেখ অয়লার রেখায় ভরকেন্দ্র G, পরিকেন্দ্র O ও লম্ববিন্দু H থাকে এবং HG : GO = 2 : 1', p: 'পরিব্যাসার্ধ R ও লম্ববিন্দু থেকে শীর্ষের দূরত্ব পরস্পরের সাথে দ্বিগুণ সম্পর্কে আবদ্ধ', a: 'নববিন্দু বৃত্তের (Nine-Point Circle) ব্যাসার্ধ R/2 প্রমাণে ব্যবহৃত হয়', f: 'নববিন্দু বৃত্তের ব্যাসার্ধ = পরিব্যাসার্ধ / ২' },
      { t: 'লম্ববিন্দু ও পরিব্যাসার্ধ সম্পর্ক', v: 'ΔABC-এ পরিকেন্দ্র O থেকে BC-এর ওপর লম্ব OD হলে শীর্ষ A থেকে লম্ববিন্দু H-এর দূরত্ব AH = 2OD', p: 'তিন বাহুর মধ্যবিন্দু, ৩ উচ্চতার পাদবিন্দু ও ৩ শীর্ষ-লম্ববিন্দু মধ্যবিন্দু — এই ৯টি বিন্দু সমবৃত্তীয়', a: 'জ্যামিতিক তত্ত্বের পরিপূর্ণ ধারণা দেয়' },
    ],
  },
  'c10-hmath-ch4': {
    domain: 'math',
    facts: [
      { t: 'ভূমি, শিরঃকোণ ও বাহুদ্বয়ের সমষ্টি', v: 'ভূমি সংলগ্ন কোণ নয়, শিরঃকোণ দেওয়া থাকলে ৯০° ± ১/২ শিরঃকোণ সূত্র কাজে লাগানো হয়', p: 'কোনো চাপের ওপর নির্দিষ্ট কোণ ধারণকারী বৃত্তাংশ এঁকে বিন্দুর সঞ্চারপথ পাওয়া যায়', a: 'জটিল ত্রিভুজ সম্পাদ্য নির্ভুলভাবে আঁকে' },
      { t: 'ভূমি, উচ্চতা ও অপর বাহুর সমষ্টি/কোণ', v: 'ভূমির সমান্তরাল উচ্চতা রেখা টেনে সমান বাহু বা নির্দিষ্ট কোণ ছেদ করানো হয়', p: 'কম্পাসের সাহায্যে সমান্তরাল রেখা আঁকা অত্যন্ত নিখুঁত রাখতে হয়', a: 'অধ্যায় ৪-এর ব্যবহারিক সম্পাদ্যে কাজে লাগে' },
      { t: 'নির্দিষ্ট বৃত্তে স্পর্শক ও জ্যা অঙ্কন', v: 'দুটি নির্দিষ্ট বিন্দু দিয়ে অতিক্রম করে এমন বৃত্ত যা প্রদত্ত রেখা বা বৃত্তকে স্পর্শ করে', p: 'জ্যা-এর লম্বসমদ্বিখণ্ডক সর্বদা কেন্দ্রগামী', a: 'বৃত্ত-সংক্রান্ত অঙ্কন সমস্যার ভিত্তি' },
      { t: 'ত্রিভুজের তিনটি মধ্যমা থেকে অঙ্কন', v: '৩টি মধ্যমা m₁, m₂, m₃ জানা থাকলে ভরকেন্দ্র ২:১ বিভাজনে মূল ত্রিভুজটি আঁকা যায়', p: 'সকল অঙ্কন পেনসিলে পরিষ্কার বৃত্তচাপ রেখে সম্পাদন করতে হয়', a: 'উচ্চতর গণিতের সম্পাদ্য সৃজনশীল অংশে সহায়ক' },
      { t: 'পরিমাপ ও কোণ অঙ্কন যাচাই', v: 'অঙ্কিত ত্রিভুজের শীর্ষ বিন্দু ও প্রদত্ত কোণের মান স্কেল-চাঁদা দিয়ে মিলিয়ে দেখা উচিত', p: 'অঙ্কনের বিবরণ সংক্ষিপ্ত কিন্তু প্রতিটি জ্যামিতিক যুক্তিসম্পন্ন হওয়া আবশ্যক', a: 'পরীক্ষায় নির্ভুল অঙ্কন নিশ্চিত করে' },
    ],
  },
  'c10-hmath-ch5': {
    domain: 'math',
    facts: [
      { t: 'দ্বিঘাত সমীকরণের মূল ও নিশ্চায়ক', v: 'ax²+bx+c=0-এ D = b²−4ac > 0 ও পূর্ণবর্গ হলে মূলদ্বয় বাস্তব, অসমান ও মূলদ', p: 'D = 0 হলে মূলদ্বয় বাস্তব ও সমান (−b/2a); D < 0 হলে কাল্পনিক', a: 'সমাধান না করেই মূলের প্রকৃতি শনাক্ত করে', f: 'D = b² − 4ac' },
      { t: 'অমূলদ (বর্গমূলযুক্ত) সমীকরণ', v: 'যেমন √(2x+1) + √(x−3) = 4 হলে পদ বিন্যাস করে উভয় পক্ষে বর্গ করে সমাধান', p: 'বর্গ করলে অবান্তর মূল তৈরি হতে পারে, তাই প্রদত্ত সমীকরণে মান বসিয়ে পরীক্ষা বাধ্যতামূলক', a: 'অধ্যায় ৫.২-এর সকল প্রশ্ন নির্ভুল রাখে' },
      { t: 'সূচকীয় ও সহসমীকরণ (দ্বিঘাত)', v: '3^(2x+1) − 10·3ˣ + 3 = 0-তে y = 3ˣ ধরে দ্বিঘাত সমীকরণ গঠন করে সমাধান', p: 'যেহেতু aˣ > 0, সূচকের মান ঋণাত্মক হলে ওই অংশ বর্জনীয়', a: 'সূচক ও দ্বিঘাত সমীকরণের মেলবন্ধন ঘটায়' },
      { t: 'বাস্তব সমস্যার দ্বিঘাত সমাধান', v: 'দুই অঙ্কের সংখ্যা, খেলার দল, নৌকা-স্রোত ও ভগ্নাংশ-সংক্রান্ত শর্ত থেকে ax²+bx+c=0 গঠন', p: 'দৈর্ঘ্য, সময় বা লোকসংখ্যা ঋণাত্মক হতে পারে না', a: 'অনুশীলনী ৫.৬ ও ৫.৭-এর CQ সমাধান করে' },
      { t: 'লেখচিত্রের সাহায্যে দ্বিঘাত সমাধান', v: 'y = ax²+bx+c পরাবৃত্তটি X-অক্ষকে যেসব বিন্দুতে ছেদ করে সেগুলোর ভুজই সমীকরণের মূল', p: 'X-অক্ষকে স্পর্শ করলে দুটি সমান মূল; স্পর্শ না করলে কোনো বাস্তব মূল নেই', a: 'সমীকরণের জ্যামিতিক তাৎপর্য বোঝায়' },
    ],
  },
  'c10-hmath-ch6': {
    domain: 'math',
    facts: [
      { t: 'অসমতার মৌলিক বিধি', v: 'উভয় পক্ষকে ঋণাত্মক সংখ্যা দিয়ে গুণ বা ভাগ করলে অসমতার চিহ্ন (< ও >) উল্টে যায়', p: 'a > b হলে −a < −b এবং 1/a < 1/b (যদি a ও b একই চিহ্নবিশিষ্ট অশূন্য সংখ্যা হয়)', a: 'অসমতা সমাধানের সবচেয়ে সাধারণ ভুল প্রতিরোধ করে' },
      { t: 'এক চলকের অসমতা সমাধান সেট', v: 'ax + b > c ⇒ x > (c−b)/a (a>0); সংখ্যারেখায় খোলা বৃত্ত (<, >) ও ভরাট বৃত্ত (≤, ≥)', p: 'পরমমান |x − a| < b অর্থ a − b < x < a + b', a: 'অসমতার ব্যবধি ও সংখ্যারেখা চিত্র আঁকে', f: '|x| < a ⇔ −a < x < a' },
      { t: 'দুই চলকের রৈখিক অসমতা ও অর্ধতল', v: 'ax + by ≤ c রেখার যে পাশে (0,0) সিদ্ধ হয় সে পাশ বা বিপরীত পাশ ছায়াযুক্ত সমাধান অঞ্চল', p: 'রেখাটি (0,0) দিয়ে গেলে অন্য পরীক্ষা বিন্দু যেমন (1,0) বা (0,1) বসাতে হয়', a: 'দ্বিমাত্রিক সমাধান ক্ষেত্র গ্রাফ পেপারে দেখায়' },
      { t: 'শর্তসাপেক্ষ কথার অসমতা', v: '‘অনূর্ধ্ব’, ‘অন্তত’, ‘কমপক্ষে’ (≥) ও ‘সর্বোচ্চ’, ‘অনধিক’ (≤) শব্দগুলো অসমতায় রূপান্তর', p: 'নিরবচ্ছিন্ন বস্তুর সংখ্যা/দৈর্ঘ্য ধনাত্মক পূর্ণসংখ্যা বা অঋণাত্মক হলে শর্ত যুক্ত করতে হয়', a: 'অনুশীলনী ৬.১–৬.৩-এর বাস্তব সমস্যা সমাধান করে' },
      { t: 'দ্বিঘাত অসমতা ধারণা', v: '(x−a)(x−b) < 0 (a<b) হলে a < x < b এবং > 0 হলে x < a অথবা x > b', p: 'চিহ্ন সারণি বা সংখ্যারেখার মাধ্যমে দ্রুত ব্যবধি বের করা যায়', a: 'কলেজ ও প্রতিযোগিতামূলক গণিতের ভিত্তি' },
    ],
  },
  'c10-hmath-ch7': {
    domain: 'math',
    facts: [
      { t: 'অসীম গুণোত্তর ধারার শর্ত', v: 'প্রথম পদ a ও অনুপাত r হলে অসীমতক সমষ্টি থাকে কেবল যদি |r| < 1 (অর্থাৎ −1 < r < 1) হয়', p: 'r ≥ 1 বা r ≤ −1 হলে ধারাটি অপসারী (সমষ্টি নেই)', a: 'অসীম ধারার অস্তিত্ব শর্ত যাচাই করে', f: 'S_∞ = a / (1 − r) যখন |r| < 1' },
      { t: 'অসীম ধারা থেকে x-এর শর্ত নির্ণয়', v: '1/(x+1) অনুপাত হলে |1/(x+1)| < 1 ⇒ |x+1| > 1 ⇒ x > 0 অথবা x < −2', p: 'বোর্ড সৃজনশীল (গ) প্রশ্নে x-এর ব্যবধি নির্ণয় অত্যন্ত কমন', a: 'অসমতা ও অসীম ধারার যৌথ অঙ্ক মেলায়' },
      { t: 'আবৃত্ত দশমিক ভগ্নাংশে অসীম ধারা', v: '0.23̇ = 0.2 + 0.03 + 0.003 + ... যেখানে প্রথম পদ ০.০৩ এবং r = 0.1', p: 'অসীমতক সমষ্টি সূত্র ব্যবহার করে আবৃত্ত দশমিককে মূলদ ভগ্নাংশ p/q-তে রূপান্তর করা যায়', a: 'সংখ্যা পদ্ধতির সাথে ধারার সম্পর্ক স্থাপন করে' },
      { t: 'অনুক্রমের সীমা (Limit)', v: 'n → ∞ হলে (1/n) → 0 এবং rⁿ → 0 যখন |r| < 1', p: 'কোনো অসীম ধারার n তম আংশিক সমষ্টি নির্দিষ্ট সংখ্যা S-এ অভিসারী হলে S-ই অসীমতক সমষ্টি', a: 'ক্যালকুলাস সীমার প্রাথমিক ধারণা গড়ে' },
      { t: 'ধারা-সংক্রান্ত জটিল সমষ্টি', v: 'যেমন 5 + 55 + 555 + ... ধারার n পদের সমষ্টি বের করতে (5/9)(9 + 99 + 999 + ...) রূপান্তর', p: '9 = 10 − 1, 99 = 10² − 1 লিখে দুটি সহজ ধারায় ভেঙে নেওয়া হয়', a: 'বোর্ডের উচ্চতর সমষ্টি সমস্যা সমাধান করে' },
    ],
  },
  'c10-hmath-ch8': {
    domain: 'math',
    facts: [
      { t: 'রেডিয়ান ও ডিগ্রির সম্পর্ক', v: 'π রেডিয়ান = ১৮০°; ১ রেডিয়ান = 180°/π ≈ 57°17′44.8″; ১° = π/180 রেডিয়ান', p: 'বৃত্তচাপ s = rθ যেখানে θ অবশ্যই রেডিয়ানে নিতে হবে', a: 'ঘড়ির কাঁটার মধ্যবর্তী কোণ ও পৃথিবী-বৃত্তচাপের অঙ্ক মেলায়', f: 's = rθ (θ রেডিয়ানে); D/180 = R/π' },
      { t: 'চতুর্ভাগ ও ASTC চিহ্ন বিধি', v: '১ম: সব +, ২য়: sin/cosec +, ৩য়: tan/cot +, ৪র্থ: cos/sec +', p: 'n·(π/2) ± θ-এ n বিজোড় হলে sin↔cos, tan↔cot, sec↔cosec বদলায়; জোড় হলে অনুপাত ঠিক থাকে', a: 'যেকোনো কোণের যেমন sin(7π/6) বা cos(−150°) মান বের করে' },
      { t: 'ত্রিকোণমিতিক সমীকরণ (০ ≤ θ ≤ 2π)', v: 'চার চতুর্ভাগের শর্ত যাচাই করে সকল প্রাসঙ্গিক কোণ (যেমন θ = π/6 ও 5π/6) বের করা', p: 'sin(−θ) = −sinθ এবং cos(−θ) = cosθ (জোড় ফাংশন)', a: 'সকল সম্ভাব্য সমাধান নিশ্চিত করে' },
      { t: 'সরল ও ঘড়ির কাঁটার কোণ', v: 'ঘড়ির মিনিটের কাঁটা প্রতি মিনিটে ৬° ও ঘণ্টার কাঁটা প্রতি মিনিটে ০.৫° ঘোরে', p: 'কোণ θ = |30H − 5.5M| ডিগ্রি; পৃথিবীর পৃষ্ঠে দুই শহরের মধ্যবর্তী দূরত্ব s = Rθ', a: 'অনুশীলনী ৮.১-এর ঘড়ি ও ভৌগোলিক কোণ অঙ্ক সমাধান করে' },
      { t: 'অভেদ প্রমাণ (চতুর্ভাগ ভিত্তিক)', v: 'secθ + tanθ = x হলে (secθ − tanθ) = 1/x এবং চতুর্ভাগ অনুসারে চিহ্ন নির্ণয়', p: 'বর্গ করার পর সীমা [0, 2π] অনুযায়ী অবান্তর কোণ বাদ দিতে হয়', a: 'SSC উচ্চতর গণিত MCQ ও CQ-তে পূর্ণ দক্ষতা দেয়' },
    ],
  },
  'c10-hmath-ch9': {
    domain: 'math',
    facts: [
      { t: 'সূচকীয় ফাংশন f(x) = aˣ', v: 'a > 0, a ≠ 1 হলে ডোমেন R এবং রেঞ্জ (0, ∞); সর্বদা (0, 1) বিন্দু দিয়ে যায়', p: 'a > 1 হলে ক্রমবর্ধমান এবং 0 < a < 1 হলে ক্রমহ্রাসমান লেখচিত্র', a: 'সূচকীয় বৃদ্ধির মডেল ও ডোমেন-রেঞ্জ যাচাই করে', f: 'Domain(aˣ) = R, Range(aˣ) = (0, ∞)' },
      { t: 'লগারিদমীয় ফাংশন f(x) = log_a x', v: 'ডোমেন (0, ∞) এবং রেঞ্জ R; সর্বদা (1, 0) বিন্দু দিয়ে যায়', p: 'aˣ এবং log_a x পরস্পরের বিপরীত ফাংশন ও y = x রেখার সাপেক্ষে প্রতিসম', a: 'ডোমেন নির্ণয় যেমন log(5−x) ⇒ 5−x > 0 ⇒ x < 5 সমাধান করে' },
      { t: 'লগারিদমিক সমীকরণ', v: 'x^y = y^x বা log_x(81) = 4 ধরলে x⁴ = 81 ⇒ x = 3 (কারণ ভিত্তি > 0 ও ≠ 1)', p: 'সূচকের কঠিন সমীকরণ উভয় পক্ষে লগ নিয়ে সমাধান করা সহজ হয়', a: 'অধ্যায় ৯-এর বীজগাণিতিক অংশ সমাধান করে' },
      { t: 'বাস্তব সংখ্যা ও ঘনমূল', v: 'x = 2^(1/3) + 2^(-1/3) দেওয়া থাকলে উভয় পক্ষে ঘন করে x³ − 3x প্রমাণ করা হয়', p: '(a+b)³ = a³+b³+3ab(a+b) সূত্র এখানে সরাসরি কাজে লাগে', a: 'বোর্ডের অতি প্রিয় মান-প্রমাণ CQ সমাধান করে' },
      { t: 'পরিবর্তনশীল ভিত্তি ও শর্ত', v: 'f(x) = ln((1+x)/(1−x))-এর ডোমেন (−1, 1)', p: 'log এর ভেতরের রাশি ধনাত্মক করার জন্য অসমতা ব্যবহার আবশ্যক', a: 'ডোমেন বিষয়ক MCQ নিখুঁত রাখে' },
    ],
  },
  'c10-hmath-ch10': {
    domain: 'math',
    facts: [
      { t: 'প্যাসকেলের ত্রিভুজ ও দ্বিপদী উপপাদ্য', v: '(a+x)ⁿ বিস্তৃতিতে পদসংখ্যা (n+1); সহগ ⁿC₀, ⁿC₁, ..., ⁿCₙ', p: 'ⁿC_r = n! / {r!(n−r)!} এবং ⁿC_r = ⁿC_(n−r)', a: 'কম্পিউটিং ছাড়াই দ্বিপদী বিস্তৃতির যেকোনো পদ বের করে', f: 'T_(r+1) = ⁿC_r aⁿ⁻ʳ xʳ' },
      { t: 'নির্দিষ্ট x-বর্জিত পদ ও সহগ', v: 'সাধারণ পদ T_(r+1) লিখে x-এর ঘাতকে কাঙ্ক্ষিত ঘাত (যেমন ০ বা ৩)-এর সমান ধরতে হয়', p: 'r অঋণাত্মক পূর্ণসংখ্যা না হলে ওই নির্দিষ্ট পদটি বিস্তৃতিতে নেই', a: 'SSC হায়ার ম্যাথ অধ্যায় ১০-এর নিশ্চিত প্রশ্ন' },
      { t: 'মধ্যপদ (Middle Term)', v: 'n জোড় হলে মধ্যপদ ১টি: (n/2 + 1) তম পদ; n বিজোড় হলে মধ্যপদ ২টি: (n+1)/2 ও (n+3)/2 তম পদ', p: 'পদসংখ্যা জোড় না বিজোড় তা n-এর বিপরীত হয় (মোট পদ = n+1)', a: 'মধ্যপদ ও তার সহগ দ্রুত নির্ণয় করে' },
      { t: '(1 + x)ⁿ ও সহগের সমষ্টি', v: 'x = 1 বসালে সকল দ্বিপদী সহগের সমষ্টি = 2ⁿ; x = −1 বসালে জোড় ও বিজোড় স্থানের সহগের সমষ্টি সমান (2ⁿ⁻¹)', p: 'অজানা মান n বের করতে T₂ ও T₃ বা প্রদত্ত সহগ ব্যবহার করা হয়', a: 'আক্ষরিক দ্বিপদী সমীকরণ সমাধান করে' },
      { t: 'আসন্ন মান নির্ণয়', v: '(1.01)⁵ = (1 + 0.01)⁵-কে দ্বিপদী বিস্তৃতির প্রথম ৩–৪ পদ নিয়ে দশমিকের ৪ ঘর পর্যন্ত মান', p: 'প্রথম কয়েক পদ নিলেই উচ্চ নির্ভুলতার আসন্ন মান পাওয়া যায়', a: 'প্রায়োগিক গাণিতিক গণনা সহজ করে' },
    ],
  },
  'c10-hmath-ch11': {
    domain: 'math',
    facts: [
      { t: 'দূরত্ব ও ত্রিভুজ/চতুর্ভুজ শনাক্তকরণ', v: 'দুই বিন্দুর দূরত্ব d = √{(x₂−x₁)² + (y₂−y₁)²}', p: 'তিন বিন্দুর দূরত্ব দিয়ে সমবাহু/সমদ্বিবাহু/সমকোণী ত্রিভুজ এবং ৪ বিন্দুতে আয়ত/বর্গ/রম্বস পরীক্ষা করা যায়', a: 'জ্যামিতিক আকৃতি প্রমাণের ভিত্তি', f: 'd = √{(x₂−x₁)² + (y₂−y₁)²}' },
      { t: 'বহুভুজের ক্ষেত্রফল (ঘড়ির বিপরীতে)', v: 'শীর্ষবিন্দু ঘড়ির কাঁটার বিপরীত ক্রমে (Shoelace) সাজালে ক্ষেত্রফল = ½ |(x₁y₂−x₂y₁)+...|', p: 'ক্ষেত্রফল ০ (শূন্য) হলে বিন্দুত্রয় সমরেখ হয়', a: 'ত্রিভুজ, চতুর্ভুজ ও বহুভুজের ক্ষেত্রফল মুহূর্তেই বের করে' },
      { t: 'সরলরেখার ঢাল ও সমীকরণ', v: 'ঢাল m = tanθ = (y₂−y₁)/(x₂−x₁); সরলরেখা y = mx + c বা (y−y₁) = m(x−x₁)', p: 'দুটি রেখা সমান্তরাল হলে m₁ = m₂; লম্ব হলে m₁·m₂ = −1', a: 'রেখার সমীকরণ ও ছেদবিন্দু নির্ণয় করে', f: 'y − y₁ = {(y₂−y₁)/(x₂−x₁)}(x − x₁)' },
      { t: 'অক্ষদ্বয়ে ছেদক ও সমরেখ শর্ত', v: 'x/a + y/b = 1 রেখা X-অক্ষকে (a,0) ও Y-অক্ষকে (0,b) বিন্দুতে ছেদ করে', p: 'তিন বিন্দু সমরেখ হলে যেকোনো দুই জোড়ার ঢাল সমান হবে', a: 'রেখা ও অক্ষদ্বয়ের দ্বারা গঠিত ত্রিভুজের ক্ষেত্রফল ½|ab| বের করে' },
      { t: 'সমীকরণ সমাধান ও ছেদবিন্দু', v: 'দুটি সরলরেখার সমীকরণ সমাধান করে প্রদত্ত চতুর্ভুজ বা ত্রিভুজের শীর্ষ ও ক্ষেত্রফল নির্ণয়', p: 'x = 0 বসালে Y-ছেদ ও y = 0 বসালে X-ছেদ পাওয়া যায়', a: 'স্থানাঙ্ক জ্যামিতির সমন্বিত সমস্যা সমাধান করে' },
    ],
  },
  'c10-hmath-ch12': {
    domain: 'math',
    facts: [
      { t: 'স্কেলার ও ভেক্টর রাশি', v: 'ভেক্টরের মান ও দিক উভয়ই আছে; শূন্য ভেক্টরের মান ০ এবং দিক অনির্দিষ্ট', p: 'দুটি সমান ভেক্টরের মান সমান ও ধারক রেখা সমান্তরাল বা একই ও দিক অভিন্ন', a: 'ভেক্টর বীজগণিতের প্রাথমিক নিয়ম বোঝায়' },
      { t: 'ভেক্টর যোগের ত্রিভুজ ও সামান্তরিক সূত্র', v: 'AB⃗ + BC⃗ = AC⃗ এবং অবস্থান ভেক্টরে AB⃗ = OB⃗ − OA⃗', p: 'ভেক্টর যোগ বিনিময় (u+v = v+u) ও সংযোগ বিধি মেনে চলে', a: 'জ্যামিতিক বাহুগুলোকে ভেক্টরের মাধ্যমে প্রকাশ করে', f: 'AB⃗ = b⃗ − a⃗ (অবস্থান ভেক্টরের অন্তর)' },
      { t: 'মধ্যবিন্দু ও ভরকেন্দ্র ভেক্টর', v: 'AB-এর মধ্যবিন্দু M হলে OM⃗ = ½(a⃗ + b⃗); ত্রিভুজ ABC-এর ভরকেন্দ্র G হলে OG⃗ = (a⃗+b⃗+c⃗)/3', p: 'ভেক্টর সাহায্যে প্রমাণ: ত্রিভুজের দুই বাহুর মধ্যবিন্দুর সংযোজক তৃতীয় বাহুর অর্ধেক ও সমান্তরাল', a: 'উপপাদ্যের সরল ভেক্টর প্রমাণ সহজ করে' },
      { t: 'ট্রাপিজিয়াম ও সামান্তরিক ভেক্টর প্রমাণ', v: 'ভেক্টর ব্যবহার করে প্রমাণ: সামান্তরিকের কর্ণদ্বয় পরস্পরকে সমদ্বিখণ্ডিত করে', p: 'ট্রাপিজিয়ামের অসমান্তরাল বাহুদ্বয়ের মধ্যবিন্দুর সংযোজক = ½(সমান্তরাল বাহুদ্বয়ের যোগফল)', a: 'অধ্যায় ১২-এর নিয়মিত CQ প্রমাণ সম্পন্ন করে' },
      { t: 'একক ভেক্টর ও দিক ভেক্টর', v: 'a⃗ ভেক্টরের দিকে একক ভেক্টর â = a⃗ / |a⃗|; স্থানাঙ্ক (x, y)-এ ভেক্টরের মান √(x²+y²)', p: 'কোনো ভেক্টরকে স্কেলার m দিয়ে গুণ করলে দৈর্ঘ্য |m| গুণ হয়', a: 'উচ্চ মাধ্যমিক পদার্থ-গণিতের সরাসরি ভিত্তি গড়ে' },
    ],
  },
  'c10-hmath-ch13': {
    domain: 'math',
    facts: [
      { t: 'আয়তাকার ঘনবস্তু ও প্রিজম', v: 'সুষম প্রিজমের পার্শ্বতল = ভূমির পরিসীমা × উচ্চতা; আয়তন = ভূমির ক্ষেত্রফল × উচ্চতা', p: 'সমগ্রতলের ক্ষেত্রফল = পার্শ্বতল + ২ × ভূমির ক্ষেত্রফল', a: 'ত্রিভুজাকার বা ষড়ভুজাকার প্রিজম পরিমাপ করে', f: 'প্রিজম আয়তন = ভূমি ক্ষেত্রফল × উচ্চতা' },
      { t: 'সমবৃত্তভূমিক কোণক (Cone)', v: 'হেলানো উচ্চতা l = √(r²+h²); বক্রতল πrl; সমগ্রতল πr(r+l); আয়তন (1/3)πr²h', p: 'একই ভূমি ও উচ্চতার বেলনের আয়তন কোণকের আয়তনের ৩ গুণ', a: 'তাঁবু ও শঙ্কু আকৃতির বস্তুর ক্ষেত্রফল-আয়তন বের করে', f: 'কোণক আয়তন = (1/3)πr²h; l = √(r²+h²)' },
      { t: 'গোলক (Sphere)', v: 'পৃষ্ঠতলের ক্ষেত্রফল 4πr² এবং আয়তন (4/3)πr³', p: 'গোলকের ব্যাসার্ধ দ্বিগুণ করলে পৃষ্ঠতল ৪ গুণ ও আয়তন ৮ গুণ হয়', a: 'গোলীয় ট্যাংক ও নিরেট লোহার বল গলিয়ে নতুন গোলক তৈরির অঙ্ক মেলায়', f: 'গোলক পৃষ্ঠতল = 4πr²; আয়তন = (4/3)πr³' },
      { t: 'পিরামিড (Pyramid)', v: 'পার্শ্বতলের ক্ষেত্রফল = ½ × ভূমির পরিসীমা × হেলানো উচ্চতা; আয়তন = (1/3) × ভূমি ক্ষেত্রফল × উচ্চতা', p: 'হেলানো উচ্চতা, মূল উচ্চতা ও ভূমির কেন্দ্র থেকে ধারের দূরত্ব সমকোণী ত্রিভুজ গড়ে', a: 'বর্গাকার বা ত্রিভুজাকার ভূমির পিরামিড সমাধান করে' },
      { t: 'ক্যাপসুল ও যৌগিক ঘনবস্তু', v: 'বেলন + দুই প্রান্তে দুটি অর্ধগোলক = বেলন + ১টি পূর্ণ গোলক', p: 'যৌগিক বস্তুর বহিঃতল নির্ণয়ে অদৃশ্য সংযোগ তল বাদ দিয়ে কেবল দৃশ্যমান বক্রতল যোগ করতে হয়', a: 'SSC হায়ার ম্যাথের বাস্তব ঘনবস্তু CQ সমাধান করে' },
    ],
  },
  'c10-hmath-ch14': {
    domain: 'math',
    facts: [
      { t: 'সম্ভাবনার সংজ্ঞা ও সীমা', v: 'P(A) = অনুকূল ফলাফল / সমগ্র সম্ভাব্য ফলাফল; সর্বদা 0 ≤ P(A) ≤ 1', p: 'নিশ্চিত ঘটনার সম্ভাবনা ১ এবং অসম্ভব ঘটনার সম্ভাবনা ০; P(A) + P(not A) = 1', a: 'সম্ভাবনার মৌলিক সীমা ও পূরক ঘটনা নির্ণয় করে', f: '0 ≤ P(E) ≤ 1; P(Ē) = 1 − P(E)' },
      { t: 'মুদ্রা ও ছক্কা নিক্ষেপ', v: 'nটি মুদ্রা একসাথে নিক্ষেপে সমগ্র ফলাফল 2ⁿ; একটি ছক্কায় ৬টি ও দুটি ছক্কায় ৩৬টি ফলাফল', p: 'Probability Tree ব্যবহার করে মুদ্রা ও ছক্কার যুগপৎ নিক্ষেপ নির্ভুল করা যায়', a: 'কমপক্ষে একটি হেড বা সমষ্টি ৭ হওয়ার সম্ভাবনা বের করে' },
      { t: 'লটারি ও বল তোলা সমস্যা', v: 'nটি বল থেকে ১টি বল দৈবভাবে তোলার সময় মোট সংখ্যা দিয়ে ভাগ করতে হয়', p: 'সংখ্যা (১–৫০) থেকে মৌলিক সংখ্যা বা ৫-এর গুণিতক পাওয়ার সম্ভাবনা সরাসরি অনুপাত দিয়ে হয়', a: 'বাস্তব নমুনা ক্ষেত্রের সম্ভাবনা সমস্যা সমাধান করে' },
      { t: 'সংযোগ ও পরস্পর বর্জনশীল ঘটনা', v: 'পরস্পর বর্জনশীল হলে P(A অথবা B) = P(A) + P(B); অন্যথায় P(A)+P(B)−P(A∩B)', p: 'দুটি স্বাধীন ঘটনার একসাথে ঘটার সম্ভাবনা P(A ∩ B) = P(A) × P(B)', a: 'একাধিক শর্তযুক্ত সম্ভাবনা গণনা সহজ করে' },
      { t: 'দৈব পরীক্ষা ও নমুনা ক্ষেত্র', v: 'দৈব পরীক্ষার সকল সম্ভাব্য ফলাফলের সেটই নমুনা ক্ষেত্র (S); প্রতিটি ফলাফল নমুনা বিন্দু', p: 'আবহাওয়া বা মৌলিক সংখ্যা-সংক্রান্ত প্রশ্নে নমুনা ক্ষেত্র তালিকাভুক্ত করলে ভুল কমে', a: 'CQ প্রশ্নে ধাপে ধাপে নির্ভুল উপস্থাপনা শেখায়' },
    ],
  },

  // ---- ICT (6) ----
  'c10-ict-ch1': {
    domain: 'ict',
    facts: [
      { t: 'একুশ শতক ও তথ্যপ্রযুক্তির ব্যক্তিত্ব', v: 'চার্লস ব্যাবেজ (অ্যানালিটিক্যাল ইঞ্জিন, আধুনিক কম্পিউটারের জনক), অ্যাডা লাভলেস (প্রথম প্রোগ্রামার), টিম বার্নার্স-লি (WWW)', p: 'স্টিভ জবস (Apple), বিল গেটস (Microsoft), মার্ক জাকারবার্গ (Facebook) ও জগদীশ চন্দ্র বসু পথিকৃৎ', a: 'তথ্যপ্রযুক্তির ঐতিহাসিক বিকাশ ও অবদান স্মরণ রাখে' },
      { t: 'ই-লার্নিং ও ডিজিটাল বাংলাদেশ', v: 'ইন্টারনেট ও মাল্টিমিডিয়া ব্যবহার করে দূরশিক্ষণ ই-লার্নিং; মুক্তপাঠ ও কিশোর বাতায়ন দেশীয় প্ল্যাটফর্ম', p: 'দক্ষতা অর্জনে সময় ও স্থানের বাধা দূর করে ই-লার্নিং', a: 'শিক্ষাখাতে ডিজিটাল রূপান্তরের সুফল বোঝায়' },
      { t: 'ই-গভর্ন্যান্স ও নাগরিক সেবা', v: 'সরকারি কাজে স্বচ্ছতা, জবাবদিহিতা ও দ্রুত সেবা (ই-পুর্জি, ই-পর্চা, অনলাইন জন্মনিবন্ধন, MTTS)', p: 'নাগরিকদের অফিসে না গিয়েই ডিজিটাল সেন্টার থেকে সেবা প্রাপ্তি', a: 'প্রশাসনিক হয়রানি ও সময় সাশ্রয়ের ধারণা দেয়' },
      { t: 'ই-কমার্স ও যোগাযোগ', v: 'ইলেকট্রনিক মাধ্যমে পণ্য কেনাবেচা (COD, মোবাইল ব্যাংকিং ও কার্ড পেমেন্ট)', p: 'সামাজিক যোগাযোগ মাধ্যম ও ভিডিও কনফারেন্সিং বিশ্বকে গ্লোবাল ভিলেজে পরিণত করেছে', a: 'ডিজিটাল ব্যবসা ও কর্মসংস্থানের সুযোগ তুলে ধরে' },
      { t: 'ডিজিটাল কর্মক্ষেত্র ও ভবিষ্যৎ', v: 'ফ্রিল্যান্সিং, আউটসোর্সিং ও তথ্যপ্রযুক্তি-নির্ভর শিল্প বাংলাদেশের বৈদেশিক মুদ্রা অর্জনে অবদান রাখছে', p: 'প্রোগ্রামিং, গ্রাফিক্স ও ডাটা সায়েন্স দক্ষতা ২১শ শতকের প্রধান সম্পদ', a: 'শিক্ষার্থীদের ভবিষ্যৎ প্রযুক্তিনির্ভর ক্যারিয়ারে উদ্বুদ্ধ করে' },
    ],
  },
  'c10-ict-ch2': {
    domain: 'ict',
    facts: [
      { t: 'সফটওয়্যার রক্ষণাবেক্ষণ ও কুকিজ', v: 'টেম্পোরারি ফাইল ও কুকিজ জমলে কম্পিউটারের গতি কমে; Disk Cleanup ও Defragmenter গতি বাড়ায়', p: 'রেজিস্ট্রি ক্লিনআপ ও অপ্রয়োজনীয় সফটওয়্যার আনইনস্টল সিস্টেম সুস্থ রাখে', a: 'ব্যবহারকারীর নিজের কম্পিউটার দ্রুত রাখার ব্যবহারিক জ্ঞান দেয়' },
      { t: 'সফটওয়্যার ইনস্টল ও আনইনস্টল', v: 'ইনস্টলের আগে হার্ডওয়্যার কনফিগারেশন, অপারেটিং সিস্টেম ভার্সন ও এডমিন অনুমতি যাচাই জরুরি', p: 'সঠিকভাবে আনইনস্টল করতে Control Panel বা Settings থেকে Remove করতে হয় (শুধু আইকন ডিলিট নয়)', a: 'সফটওয়্যার সংঘর্ষ ও ডিস্ক ত্রুটি এড়াতে সাহায্য করে' },
      { t: 'ম্যালওয়্যার, ভাইরাস ও অ্যান্টিভাইরাস', v: 'ভাইরাস (নিজে কপি ছড়ায়), ওয়ার্ম (নেটওয়ার্কে ছড়ায়) ও ট্রোজান হর্স (ভালো সফটওয়্যারের ছদ্মবেশ)', p: 'নিয়মিত আপডেটকৃত অ্যান্টিভাইরাস (Avast, Norton, Defender) ও ফায়ারওয়াল নিরাপত্তা দেয়', a: 'ডেটা ক্ষতি ও হ্যাকিং থেকে কম্পিউটারকে রক্ষা করে' },
      { t: 'মৌলিক পাসওয়ার্ড নিরাপত্তা', v: 'বড় ও ছোট হাতের অক্ষর, সংখ্যা ও বিশেষ চিহ্নসহ জটিল পাসওয়ার্ড এবং টু-ফ্যাক্টর অথেনটিকেশন (2FA)', p: 'কখনো জন্মতারিখ, ফোন নম্বর বা একই পাসওয়ার্ড সব অ্যাকাউন্টে ব্যবহার করা উচিত নয়', a: 'অ্যাকাউন্ট ও ব্যক্তিগত তথ্য সুরক্ষিত রাখে' },
      { t: 'কম্পিউটার ট্রাবলশুটিং', v: 'সিস্টেম চালু না হলে পাওয়ার ক্যাবল/SMPS, ৩টি বিপ শব্দ বা Hang হলে RAM, তারিখ রিসেট হলে CMOS ব্যাটারি', p: 'Monitor-এ ছবি না এলে VGA/HDMI ক্যাবল ও RAM রিমুভ করে পরিষ্কার করা হয়', a: 'সাধারণ হার্ডওয়্যার সমস্যা নিজে নির্ণয় করতে শেখায়', f: 'তারিখ/সময় ভুলে যাওয়া ⇒ CMOS Battery দুর্বল' },
    ],
  },
  'c10-ict-ch3': {
    domain: 'ict',
    facts: [
      { t: 'ডিজিটাল কনটেন্ট ও ৪ প্রকারভেদ', v: 'ডিজিটাল মাধ্যমে প্রকাশিত তথ্যই ডিজিটাল কনটেন্ট: টেক্সট/লিখিত, ছবি, ভিডিও/এনিমেশন ও শব্দ/অডিও', p: 'ইনফোগ্রাফিক ও ই-বুকও জনপ্রিয় লিখিত ও চিত্রভিত্তিক কনটেন্ট', a: 'আধুনিক শিক্ষা উপকরণের ধরন চিনতে শেখায়' },
      { t: 'ই-বুক (E-Book) ব্যবহার', v: 'মুদ্রিত বইয়ের ইলেকট্রনিক রূপ (PDF, EPUB, HTML); NCTB ওয়েবসাইটে সকল পাঠ্যবই বিনামূল্যে পাওয়া যায়', p: 'সার্চ সুবিধা, বহনে সুবিধা ও নষ্ট না হওয়া ই-বুকের বড় সুবিধা', a: 'মোবাইল-ট্যাবে পড়াশোনার ডিজিটাল অভ্যাস গড়ে' },
      { t: 'শিক্ষায় ইন্টারনেট ও সার্চ ইঞ্জিন', v: 'Google, Bing সার্চ ইঞ্জিন ও Khan Academy, Coursera, Shikkhok.com অনলাইন লার্নিং পোর্টাল', p: 'ডোমেইন নেম (.edu শিক্ষা, .gov সরকারি, .org অলাভজনক) দেখে তথ্যের নির্ভরযোগ্যতা বোঝা যায়', a: 'সঠিক ও প্রামাণ্য শিক্ষা তথ্য দ্রুত খুঁজে দেয়' },
      { t: 'আইসিটি-ভিত্তিক ক্যারিয়ার', v: 'ওয়েব ডিজাইন, সফটওয়্যার ইঞ্জিনিয়ারিং, মোবাইল অ্যাপ, সাইবার সিকিউরিটি ও ডাটাবেজ এডমিনিস্ট্রেশন', p: 'বিশ্বব্যাপী আইটি দক্ষতার চাহিদা দ্রুত বাড়ছে', a: 'দক্ষতা উন্নয়ন ও কারিগরি শিক্ষায় উৎসাহিত করে' },
      { t: 'ডিজিটাল আসক্তি ও সাইবার শিষ্টাচার', v: 'কম্পিউটার গেম ও সোশ্যাল মিডিয়ার অতি ব্যবহারে শারীরিক-মানসিক ক্ষতি হতে পারে', p: 'কপিরাইট মেনে চলা ও প্লেজারিজম (নকল) এড়িয়ে চলা ডিজিটাল নৈতিকতা', a: 'সুস্থ ও নিরাপদ ইন্টারনেট ব্যবহার শেখায়' },
    ],
  },
  'c10-ict-ch4': {
    domain: 'ict',
    facts: [
      { t: 'ওয়ার্ড প্রসেসিং ও ফরম্যাটিং', v: 'MS Word / LibreOffice Writer-এ ফন্ট, অ্যালাইনমেন্ট, টেবিল, হেডার-ফুটার, পৃষ্ঠা নম্বর ও ওয়াটারমার্ক', p: 'Home, Insert ও Page Layout ট্যাবের মাধ্যমে নথি সাজানো হয়', a: 'নির্ভুল অ্যাসাইনমেন্ট ও অফিসিয়াল ডকুমেন্ট তৈরি করায়' },
      { t: 'গুরুত্বপূর্ণ কিবোর্ড শর্টকাট', v: 'Ctrl+S (Save), Ctrl+C (Copy), Ctrl+V (Paste), Ctrl+X (Cut), Ctrl+Z (Undo), Ctrl+P (Print)', p: 'Ctrl+B (Bold), Ctrl+I (Italic), Ctrl+U (Underline), Ctrl+F (Find)', a: 'কম্পিউটারে লেখালেখির গতি বহু গুণ বাড়ায়', f: 'Ctrl+Z = Undo; Ctrl+Y = Redo; Ctrl+S = Save' },
      { t: 'স্প্রেডশিট (Excel) পরিচয়', v: 'কলাম (A, B, C) ও সারি (1, 2, 3)-এর ছেদবিন্দু হলো সেল (যেমন B5); ওয়ার্কবুকে একাধিক ওয়ার্কশিট থাকে', p: 'Formula Bar-এ প্রতিটি সূত্র অবশ্যই সমান চিহ্ন (=) দিয়ে শুরু করতে হয়', a: 'হিসাবনিকাশ ও মার্কশিট তৈরির মৌলিক কাঠামো দেয়', f: 'প্রতিটি এক্সেল ফর্মুলা শুরু হয় "=" দিয়ে' },
      { t: 'এক্সেলের প্রধান ফাংশন', v: '=SUM(A1:A5), =AVERAGE(A1:A5), =MAX(...), =MIN(...), =IF(A1>=33, "Pass", "Fail")', p: 'গুণ করতে * এবং ভাগ করতে / চিহ্ন ব্যবহৃত হয়; $A$1 হলো অ্যাবসোলিউট রেফারেন্স', a: 'শতাংশ, বেতন বিল ও পরীক্ষার ফলাফল তৈরি করে' },
      { t: 'চার্ট ও গ্রাফ তৈরি', v: 'সারির ডাটা নির্বাচন করে Insert ট্যাব থেকে Bar, Column, Line বা Pie চার্ট তৈরি', p: 'তথ্যের তুলনামূলক পরিবর্তন দৃশ্যমানভাবে উপস্থাপন করা সহজ হয়', a: 'ব্যবসায় ও শিক্ষা পরিসংখ্যান বিশ্লেষণে কাজে লাগে' },
    ],
  },
  'c10-ict-ch5': {
    domain: 'ict',
    facts: [
      { t: 'মাল্টিমিডিয়ার মাধ্যমসমূহ', v: 'টেক্সট (বর্ণ), গ্রাফিক্স/চিত্র ও সাউন্ড/অডিও-ভিডিও ও অ্যানিমেশনের সমন্বিত ডিজিটাল মাধ্যম', p: 'মাল্টিমিডিয়া ইন্টারেক্টিভ হওয়ায় ব্যবহারকারীর সাথে সংযোগ ঘটাতে পারে', a: 'শিক্ষা, বিজ্ঞাপন ও বিনোদনে মাল্টিমিডিয়ার ভূমিকা বোঝায়' },
      { t: 'প্রেজেন্টেশন সফটওয়্যার (PowerPoint)', v: 'নতুন স্লাইড নিতে Ctrl+M এবং স্লাইড শো শুরু করতে F5 কী চাপা হয়', p: 'স্লাইড পরিবর্তনের ইফেক্টকে Transition এবং লেখা/বস্তুর গতিশীলতাকে Animation বলে', a: 'আকর্ষণীয় শ্রেণিকক্ষ প্রেজেন্টেশন তৈরি শেখায়', f: 'Ctrl+M = নতুন স্লাইড; F5 = Slide Show' },
      { t: 'Adobe Photoshop (রাস্টার গ্রাফিক্স)', v: 'পিক্সেলভিত্তিক ইমেজ এডিটিং সফটওয়্যার; Layer, Selection (Marquee, Lasso, Magic Wand), Crop ও Brush টুল', p: 'পিক্সেলের ঘনত্বকে রেজুলেশন (DPI/PPI) বলে; বেশি জুম করলে রাস্টার ছবি ফেটে যায়', a: 'ফটো রিটাচিং ও পোস্টার ডিজাইনের দক্ষতা গড়ে' },
      { t: 'Adobe Illustrator (ভেক্টর গ্রাফিক্স)', v: 'গাণিতিক পাথ ও অ্যাঙ্কর পয়েন্ট ভিত্তিক গ্রাফিক্স — যত বড়ই করা হোক ছবি ফাটে না', p: 'Pen Tool, Type Tool, Direct Selection ও Pathfinder লোগো ও টাইপোগ্রাফির প্রধান হাতিয়ার', a: 'লোগো, ব্যানার ও প্রিন্ট ডিজাইনে পার্থক্য স্পষ্ট করে', f: 'Photoshop (Pixel/Raster) vs Illustrator (Path/Vector)' },
      { t: 'অডিও-ভিডিও ফরম্যাট', v: 'MP3/WAV (অডিও), MP4/AVI (ভিডিও), PNG/JPEG/GIF (ইমেজ), PSD (Photoshop) ও AI (Illustrator)', p: 'স্লাইড বা পেজে ছোট পরিসরের স্বচ্ছ ব্যাকগ্রাউন্ড ছবির জন্য PNG আদর্শ', a: 'সঠিক ফাইল এক্সটেনশন নির্বাচন নিশ্চিত করে' },
    ],
  },
  'c10-ict-ch6': {
    domain: 'ict',
    facts: [
      { t: 'ডেটাবেজের উপাদান (টেবিল, রেকর্ড, ফিল্ড)', v: 'ডেটার ক্ষুদ্রতম একক ফিল্ড (কলাম), সম্পর্কযুক্ত কয়েকটি ফিল্ড মিলে রেকর্ড (সারি) এবং অনেক রেকর্ডে টেবিল', p: 'RDBMS (Relational Database Management System)-এ MS Access, MySQL, Oracle উল্লেখযোগ্য', a: 'বড় প্রতিষ্ঠানের তথ্য সুশৃঙ্খলভাবে সংরক্ষণ বোঝায়', f: 'Character/Bit → Field (Column) → Record (Row) → Table → Database' },
      { t: 'ডেটা টাইপ ও প্রাইমারি কী', v: 'Text, Number, Currency, Date/Time, Yes/No, AutoNumber; প্রতিটি রেকর্ড অদ্বিতীয়ভাবে চেনার ফিল্ড হলো Primary Key', p: 'প্রাইমারি কী কখনো খালি (Null) বা ডুপ্লিকেট হতে পারে না (যেমন Student Roll / NID)', a: 'ডেটা পুনরাবৃত্তি রোধ ও দ্রুত অনুসন্ধান নিশ্চিত করে' },
      { t: 'ডেটাবেজ সর্টিং ও ফিল্টারিং', v: 'Sorting অর্থ বর্ণানুক্রমে বা সংখ্যাক্রমে সাজানো — Ascending (A–Z / ছোট-বড়) ও Descending (Z–A / বড়-ছোট)', p: 'একই সাথে একাধিক টেবিলের মধ্যে সম্পর্ক (Relationship) স্থাপনে Common Field লাগে', a: 'লক্ষ তথ্যের ভেতর থেকে সঠিক তালিকা তৈরি করে' },
      { t: 'Query (কুইরি) ও SQL ধারণা', v: 'শর্তসাপেক্ষে ডাটাবেজ থেকে নির্দিষ্ট তথ্য খুঁজে বের করার প্রক্রিয়া (Select, Action, Crosstab Query)', p: 'যেমন: GPA >= 4.50 শর্তে সকল মেধাবী শিক্ষার্থীর তালিকা তাৎক্ষণিক পৃথক করা যায়', a: 'প্রতিষ্ঠানিক ডাটা বিশ্লেষণ দ্রুততর করে' },
      { t: 'ফর্ম ও রিপোর্ট তৈরি', v: 'ফর্ম ব্যবহার করে সহজে ডেটা ইনপুট/এডিট এবং রিপোর্টের মাধ্যমে প্রিন্টযোগ্য চূড়ান্ত প্রতিবেদন তৈরি করা হয়', p: 'ভুল ইনপুট ঠেকাতে Validation Rule এবং Input Mask ব্যবহৃত হয়', a: 'স্কুল-ব্যাংকের সফটওয়্যারে ডেটা এন্ট্রির বাস্তব প্রক্রিয়া শেখায়' },
    ],
  },

  // ---- RELIGION (5) ----
  'c10-rel-ch1': {
    domain: 'religion',
    facts: [
      { t: 'ইমান ও ইসলামের মৌলিক সম্পর্ক', v: 'অন্তরে বিশ্বাস, মুখে স্বীকৃতি ও আমলে পরিণত করার নাম ইমান; ৭টি মৌলিক বিষয়ের ওপর ইমান আনতে হয়', p: 'তাওহিদ (আল্লাহর একত্ববাদ), রিসালাত, আসমানি কিতাব, ফেরেশতা, আখিরাত, তাকদির ও পুনরুত্থান', a: 'বিশুদ্ধ বিশ্বাস ও আত্মিক প্রশান্তি অর্জন শেখায়' },
      { t: 'তাওহিদ বনাম শিরক', v: 'আল্লাহকে সত্তা, গুণাবলি ও ইবাদতে একক বলে বিশ্বাস তাওহিদ; তাঁর সাথে অংশীদার সাব্যস্ত করা শিরক', p: 'শিরক সবচেয়ে বড় জুলুম ও অমার্জনীয় গুনাহ (তওবা ছাড়া)', a: 'কুসংস্কার ও ভ্রান্ত বিশ্বাস বর্জনে সচেতন করে' },
      { t: 'কুফর ও নিফাক', v: 'সত্যকে অস্বীকার বা গোপন করা কুফর; অন্তরে কুফর রেখে মুখে ইসলাম প্রকাশ করা নিফাক (মুনাফিকি)', p: 'হাদিস অনুসারে মুনাফিকের আলামত ৩টি: মিথ্যা বলা, ওয়াদা ভঙ্গ করা ও আমানতের খিয়ানত করা', a: 'সততা ও কপটতাহীন চরিত্র গঠনে প্রেরণা দেয়' },
      { t: 'রিসালাত ও খতমে নবুয়ত', v: 'হজরত মুহাম্মদ (সা.) সর্বশেষ ও সর্বশ্রেষ্ঠ নবি (খাতামুন নাবিয়্যিন); তাঁর পর আর কোনো নবি আসবেন না', p: 'সকল নবি-রাসুলের মূল দাওয়াত ছিল তাওহিদ ও মানবতার কল্যাণ', a: 'সুন্নাহ অনুসরণের তাৎপর্য অনুধাবন করায়' },
      { t: 'আখিরাত ও জবাবদিহিতা', v: 'মৃত্যুর পরবর্তী অনন্ত জীবন — কবর, কিয়ামত, হাশর, মিজান, সিরাত ও জান্নাত-জাহান্নাম', p: 'পরকালে প্রতিটি কাজের জবাবদিহিতার বিশ্বাস মানুষকে অন্যায় ও দুর্নীতি থেকে বিরত রাখে', a: 'ব্যক্তিগত ও সামাজিক নৈতিক দায়িত্ববোধ জাগায়' },
    ],
  },
  'c10-rel-ch2': {
    domain: 'religion',
    facts: [
      { t: 'শরিয়তের ৪টি প্রধান উৎস', v: '১. আল-কুরআন, ২. সুন্নাহ (হাদিস), ৩. ইজমা (ঐকমত্য) এবং ৪. কিয়াস (সাদৃশ্যমূলক বিচার)', p: 'কুরআন-সুন্নাহ হলো মূল উৎস এবং ইজমা-কিয়াস হলো উক্ত উৎসের আলোকে গবেষণালব্ধ উৎস', a: 'ইসলামি বিধানের প্রামাণ্য কাঠামো শেখায়' },
      { t: 'আল-কুরআন সংকলন ও অবতরণ', v: 'লাওহে মাহফুজ থেকে ২৩ বছরে নাজিল; আবু বকর (রা.)-এর আমলে সংকলন ও উসমান (রা.)-এর আমলে প্রমিত অনুলিপি', p: '১১৪টি সূরা, ৩০ পারা ও মক্কি-মাদানি সূরার বৈশিষ্ট্য কুরআনের অনন্যতা', a: 'কুরআনের বিশুদ্ধ সংরক্ষণের ইতিহাস জানায়' },
      { t: 'হাদিসের প্রকারভেদ ও সিহাহ সিত্তাহ', v: 'কাওলি (বাণী), ফেলি (কর্ম) ও তাকরিরি (মৌন সম্মতি); ছয়টি বিশুদ্ধ গ্রন্থকে সিহাহ সিত্তাহ বলে', p: 'সহিহ বুখারি, সহিহ মুসলিম, সুনানে নাসায়ি, আবু দাউদ, তিরমিজি ও ইবনে মাজাহ', a: 'হাদিস যাচাই ও গ্রহণের পদ্ধতি বোঝায়' },
      { t: 'ইজমা ও কিয়াস (ইজতিহাদ)', v: 'নতুন সমস্যায় কুরআন-হাদিসের আলোকে মুজতাহিদদের ঐকমত্য ইজমা ও যুক্তিভিত্তিক অনুমান কিয়াস', p: 'যুগোপযোগী সমস্যার শরয়ি সমাধান দিতে কিয়াস অত্যন্ত গুরুত্বপূর্ণ', a: 'ইসলামি আইনের গতিশীলতা অনুধাবন করায়' },
      { t: 'ফরজ, ওয়াজিব, সুন্নত ও হালাল-হারাম', v: 'অবশ্যপালনীয় (ফরজ), প্রায় সমতুল্য (ওয়াজিব), মহানবি (সা.)-এর রীতি (সুন্নত) এবং বৈধ (হালাল) বনাম নিষিদ্ধ (হারাম)', p: 'হালাল উপার্জন ও মাদক-জুয়া-সুদ বর্জন প্রতিটি মুসলিমের আবশ্যক কর্তব্য', a: 'দৈনন্দিন জীবনে সঠিক বিধান অনুসরণ শেখায়' },
    ],
  },
  'c10-rel-ch3': {
    domain: 'religion',
    facts: [
      { t: 'ইবাদতের ব্যাপক ও মৌলিক অর্থ', v: 'কেবল সালাত-সাওম নয়, আল্লাহর নির্দেশিত সকল সৎকাজ ও হালাল উপার্জন ইবাদতের অন্তর্ভুক্ত', p: 'ইবাদত কবুলে দুটি শর্ত: ইখলাস (বিশুদ্ধ নিয়ত) ও সুন্নাহ অনুসরণ', a: 'জীবনব্যাপী সৎকর্মের মানসিকতা গড়ে' },
      { t: 'সালাত, সাওম ও হজের শিক্ষা', v: 'সালাত সময়ানুবর্তিতা ও শালীনতা, সাওম আত্মসংযম (তাকওয়া) ও হজ বিশ্বভ্রাতৃত্ব শেখায়', p: 'ইসলামের পাঁচ স্তম্ভ: কালিমা, সালাত, সাওম, যাকাত ও হজ', a: 'ব্যক্তিগত শৃঙ্খলা ও সামাজিক সাম্য প্রতিষ্ঠা করে' },
      { t: 'যাকাতের আর্থ-সামাজিক গুরুত্ব', v: 'নিসাব পরিমাণ (৭.৫ ভরি স্বর্ণ বা ৫২.৫ ভরি রৌপ্য) সম্পদ ১ বছর স্থায়ী থাকলে ২.৫% (১/৪০ অংশ) যাকাত ফরজ', p: 'কুরআনে উল্লেখিত ৮টি নির্ধারিত খাতে (ফকির, মিসকিন প্রভৃতি) যাকাত ব্যয় করতে হয়', a: 'সমাজ থেকে দারিদ্র্য ও ধনবৈষম্য দূর করে', f: 'যাকাত = ২.৫% (চল্লিশ ভাগের এক ভাগ); সাড়ে ৭ ভরি স্বর্ণ / সাড়ে ৫২ ভরি রৌপ্য' },
      { t: 'ইসলামে শ্রমের মর্যাদা ও শিক্ষা', v: 'নিজ হাতে উপার্জিত খাদ্য সর্বশ্রেষ্ঠ; জ্ঞানার্জন প্রত্যেক নর-নারীর ওপর ফরজ', p: 'শ্রমিকের ঘাম শুকানোর আগেই মজুরি পরিশোধ করার নির্দেশ রয়েছে', a: 'কর্মবিমুখতা দূর করে শ্রম ও মেধার মূল্যায়ন শেখায়' },
      { t: 'জিহাদ ও সন্ত্রাসবাদের পার্থক্য', v: 'জিহাদ অর্থ সত্য ও ন্যায়ের পথে সর্বাত্মক প্রচেষ্টা (সর্ববৃহৎ জিহাদ প্রবৃত্তির বিরুদ্ধে সংগ্রাম)', p: 'নিরপরাধ মানুষ হত্যা, ফ্যাসাদ ও সন্ত্রাস ইসলাম সম্পূর্ণ হারাম ও জঘন্য অপরাধ ঘোষণা করেছে', a: 'শান্তিপূর্ণ, সহনশীল ও মানবিক সমাজ গঠন শেখায়' },
    ],
  },
  'c10-rel-ch4': {
    domain: 'religion',
    facts: [
      { t: 'আখলাকে হামিদাহ (প্রশংসনীয় চরিত্র)', v: 'তাকওয়া, ওয়াদা পালন, সত্যবাদিতা, শালীনতা, আমানতদারিতা, ক্ষমা ও সহনশীলতা', p: '‘তোমাদের মধ্যে উত্তম ব্যক্তি সে, যার চরিত্র সর্বাধিক সুন্দর’ — মহানবি (সা.)', a: 'ব্যক্তিগত ও নাগরিক চরিত্রের উৎকর্ষ সাধন করে' },
      { t: 'মানবসেবা, ভ্রাতৃত্ব ও দেশপ্রেম', v: 'জাতি-ধর্ম নির্বিশেষে প্রতিবেশী, অসহায় ও রুগীর সেবা; নিজ মাতৃভূমিকে ভালোবাসা ইমানের অংশ', p: 'পরিবেশ সুরক্ষা ও বৃক্ষরোপণ সদকায়ে জারিয়া (চলমান পুণ্য)', a: 'সাম্প্রদায়িক সম্প্রীতি ও দেশপ্রেম জাগ্রত করে' },
      { t: 'আখলাকে জামিমাহ (নিন্দনীয় স্বভাব)', v: 'প্রতারণা, গিবত (পরনিন্দা), হিংসা, অহংকার, সুদ-ঘুষ, রাহাজানি ও দুর্নীতি', p: 'গিবত হলো অন্যের অনুপস্থিতিতে তার এমন দোষ বলা যা শুনলে সে কষ্ট পায় (মৃত ভাইয়ের গোশত ভক্ষণতুল্য)', a: 'সামাজিক অশান্তি ও পারস্পরিক বিদ্বেষ দূর করে' },
      { t: 'নারীর মর্যাদা ও অধিকার', v: 'ইসলাম কন্যাশিশু হত্যা নিষিদ্ধ করে শিক্ষা, মোহরানা, উত্তরাধিকার ও সম্মানের অধিকার দিয়েছে', p: 'মায়ের পদতলে সন্তানের জান্নাত এবং স্ত্রী-সন্তানের সাথে সদাচরণ শ্রেষ্ঠত্বের মাপকাঠি', a: 'নারীর প্রতি শ্রদ্ধাশীল ও বৈষম্যহীন দৃষ্টিভঙ্গি গড়ে' },
      { t: 'মাদক, এইডস ও সামাজিক ব্যাধি প্রতিরোধ', v: 'সকল নেশাজাতীয় দ্রব্য হারাম কারণ তা বুদ্ধি ও স্বাস্থ্য ধ্বংস করে', p: 'আত্মনিয়ন্ত্রণ ও পারিবারিক-সামাজিক সচেতনতা এইডসসহ সকল নৈতিক অবক্ষয় প্রতিরোধ করে', a: 'সুস্থ তরুণ প্রজন্ম গড়ে তুলতে সাহায্য করে' },
    ],
  },
  'c10-rel-ch5': {
    domain: 'religion',
    facts: [
      { t: 'মহানবি (সা.)-এর মদিনা সনদ ও বিদায় হজ', v: 'মদিনা সনদ (৬২২ খ্রি.) বিশ্বের প্রথম লিখিত অসাম্প্রদায়িক সাংবিধানিক সনদ', p: 'বিদায় হজের ভাষণে বর্ণ-গোত্রের ভেদাভেদ বিলোপ, নারী-শ্রমিক অধিকার ও মানবাধিকার ঘোষিত হয়', a: 'আদর্শ রাষ্ট্রনীতি ও মানবাধিকারের চিরন্তন দৃষ্টান্ত' },
      { t: 'হজরত আবু বকর (রা.) ও উমর (রা.)', v: 'আবু বকর (রা.) সিদ্দিক উপাধিপ্রাপ্ত প্রথম খলিফা; উমর (রা.) ন্যায়বিচার, বায়তুল মাল ও হিজরি সনের প্রবর্তক', p: 'রাতে ছদ্মবেশে প্রজাদের খোঁজ নেওয়া শাসকের জবাবদিহিতার অনন্য দৃষ্টান্ত', a: 'সাহসিকতা, সততা ও জনকল্যাণমূলক শাসনের শিক্ষা দেয়' },
      { t: 'হজরত উসমান (রা.) ও আলি (রা.)', v: 'উসমান (রা.) জুলনুরাইন ও কুরআনের প্রমিত সংকলক; আলি (রা.) অসীম বীরত্ব ও জ্ঞানসাধক (বাবুল ইলম)', p: 'দুর্দিনে ব্যক্তিগত সম্পদ জনকল্যাণে দান করা উসমান (রা.)-এর অন্যতম বৈশিষ্ট্য', a: 'দানশীলতা, প্রজ্ঞা ও নৈতিক দৃঢ়তা শেখায়' },
      { t: 'মুসলিম মনীষী: চিকিৎসাবিজ্ঞান ও গণিত', v: 'ইবনে সিনা (আল-কানুন ফিত-তিব), আল-বিরুনি, জাবির ইবনে হাইয়ান (রসায়নের জনক) ও আল-খাওয়ারিজমি (বীজগণিত)', p: 'ইবনে সিনার আল-কানুন শতাব্দী ধরে ইউরোপের চিকিৎসাশাস্ত্রের প্রধান পাঠ্যবই ছিল', a: 'জ্ঞান-বিজ্ঞানে মুসলিম মনীষীদের ঐতিহাসিক অবদান তুলে ধরে' },
      { t: 'ইমাম বুখারি (রহ.) ও ইমাম গাজ্জালি (রহ.)', v: 'ইমাম বুখারি বিশুদ্ধ হাদিস সংকলন ও ইমাম গাজ্জালি (‘ইহইয়াউ উলুমিদ্দিন’) দর্শন-নৈতিকতায় যুগান্তকারী', p: 'অধ্যবসায়, স্মৃতিশক্তি ও সত্য যাচাইয়ের কঠোর মানদণ্ড তাদের সাফল্যের চাবিকাঠি', a: 'শিক্ষার্থীদের গবেষণামনস্ক ও অধ্যবসায়ী হতে অনুপ্রাণিত করে' },
    ],
  },
};
