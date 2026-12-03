import type { Movie, MovieCredit, Person } from '@cine-hub/core';

export const SEED_PEOPLE: Person[] = [
  {
    id: 'act-vikramaditya',
    name: 'Vikramaditya Raj',
    tamilName: 'விக்ரமாதித்யா ராஜ்',
    role: 'actor',
    avatarColor: '#F5B942',
    bio: 'Mass-action & rooted rural drama star known for 4AM FDFS openings.',
    famousFor: ['Vetri Mugam', 'Vaigai Puyal', 'Madurai Express'],
  },
  {
    id: 'act-harish',
    name: 'Harish Kavin',
    tamilName: 'ஹரிஷ் கவின்',
    role: 'actor',
    avatarColor: '#38BDF8',
    bio: 'Versatile thriller & neo-noir performer across Tamil cinema.',
    famousFor: ['Nilavum Neruppum', 'Dhanushkodi Signal', 'Midnight Metro'],
  },
  {
    id: 'act-nila',
    name: 'Nila Selvan',
    tamilName: 'நிலா செல்வன்',
    role: 'actor',
    avatarColor: '#F472B6',
    bio: 'Critically acclaimed lead actress balancing commercial & indie cinema.',
    famousFor: ['Vetri Mugam', 'Kaalai Vaasal', 'Kaveri Blues'],
  },
  {
    id: 'act-aravind',
    name: 'Aravind Swaminathan',
    tamilName: 'அரவிந்த் சுவாமிநாதன்',
    role: 'actor',
    avatarColor: '#FBBF24',
    bio: 'Beloved family & festival entertainer spanning three decades.',
    famousFor: ['Kaalai Vaasal', 'Pollachi Thiruvizha', '90s Raja'],
  },
  {
    id: 'act-kiran',
    name: 'Kiran Ashwin',
    tamilName: 'கிரண் அஷ்வின்',
    role: 'actor',
    avatarColor: '#A78BFA',
    bio: 'Youth icon for musical romances and experimental sci-fi.',
    famousFor: ['Idhayam 2099', 'Vinyl Mazhai'],
  },
  {
    id: 'act-siva',
    name: 'Sivakumar Balaji',
    tamilName: 'சிவகுமார் பாலாஜி',
    role: 'actor',
    avatarColor: '#34D399',
    bio: 'Comedy-action crowd-puller ruling Pongal family audiences.',
    famousFor: ['Pongal Parambarai', 'Catering Raja'],
  },
  {
    id: 'act-pasupathi',
    name: 'Pasupathi Vel',
    tamilName: 'பசுபதி வேல்',
    role: 'actor',
    avatarColor: '#FB7185',
    bio: 'Veteran character powerhouse across 1990s–2020s Tamil classics.',
    famousFor: ['Vetri Mugam', 'Marudham 1994', 'Theerpu'],
  },
  {
    id: 'dir-elango',
    name: 'K. Elango',
    tamilName: 'கே. இளங்கோ',
    role: 'director',
    avatarColor: '#EF4444',
    bio: 'Known for rooted Madurai epics and thunderous interval blocks.',
    famousFor: ['Vetri Mugam', 'Vaigai Puyal', 'Marudham 1994'],
  },
  {
    id: 'dir-meera',
    name: 'Meera Krishnan',
    tamilName: 'மீரா கிருஷ்ணன்',
    role: 'director',
    avatarColor: '#38BDF8',
    bio: 'Architect of tight Tamil thrillers and coastal mysteries.',
    famousFor: ['Nilavum Neruppum', 'Dhanushkodi Signal'],
  },
  {
    id: 'dir-praveen',
    name: 'Praveen Bharathi',
    tamilName: 'பிரவீன் பாரதி',
    role: 'director',
    avatarColor: '#A78BFA',
    bio: 'Visual storyteller blending Carnatic warmth with sci-fi worlds.',
    famousFor: ['Idhayam 2099', 'Vinyl Mazhai'],
  },
  {
    id: 'dir-senthil',
    name: 'Senthil Kumaravel',
    tamilName: 'செந்தில் குமாரவேல்',
    role: 'director',
    avatarColor: '#F59E0B',
    bio: 'Master of joint-family Pongal entertainers and folk drums.',
    famousFor: ['Kaalai Vaasal', 'Pollachi Thiruvizha'],
  },
  {
    id: 'dir-raghav',
    name: 'Raghavendra M.',
    tamilName: 'ராகவேந்திரா எம்.',
    role: 'director',
    avatarColor: '#10B981',
    bio: 'Fast-paced comedy-action specialist.',
    famousFor: ['Pongal Parambarai', 'Catering Raja'],
  },
  {
    id: 'mus-thamanathan',
    name: 'S. Thamanathan',
    tamilName: 'எஸ். தமநாதன்',
    role: 'music_director',
    avatarColor: '#F5B942',
    bio: 'High-voltage BGM composer behind Kollywood’s biggest FDFS roars.',
    famousFor: ['Vetri Mugam', 'Pongal Parambarai'],
  },
  {
    id: 'mus-aadhav',
    name: 'Aadhav R.',
    tamilName: 'ஆதவ் ஆர்.',
    role: 'music_director',
    avatarColor: '#38BDF8',
    bio: 'Atmospheric synth & acoustic folk fusion composer.',
    famousFor: ['Nilavum Neruppum', 'Midnight Metro'],
  },
  {
    id: 'mus-santhosh',
    name: 'Santhosh V.',
    tamilName: 'சந்தோஷ் வி.',
    role: 'music_director',
    avatarColor: '#F472B6',
    bio: 'Melody & neo-Carnatic score favorite.',
    famousFor: ['Idhayam 2099', 'Kaveri Blues'],
  },
  {
    id: 'mus-deva',
    name: 'Deva Charan',
    tamilName: 'தேவா சரண்',
    role: 'music_director',
    avatarColor: '#FBBF24',
    bio: 'Classic 90s-inspired kuthu & village percussion maestro.',
    famousFor: ['Kaalai Vaasal', 'Marudham 1994'],
  },
];

interface MovieSeedSpec {
  id: string;
  title: string;
  tamilTitle: string;
  tanglishKeywords: string[];
  tagline: string;
  year: number;
  directorId: string;
  musicDirectorId: string;
  heroId: string;
  extraCastIds: string[];
  genres: string[];
  moodTags: Movie['moodTags'];
  runtimeMinutes: number;
  certification: Movie['certification'];
  releaseDate: string;
  category: Movie['category'];
  isPongalRelease?: boolean;
  isLiveFdfs?: boolean;
  isHiddenGem?: boolean;
  motif: Movie['posterTheme']['motif'];
  primary: string;
  secondary: string;
  accent: string;
  synopsis: string;
  ottPlatforms: string[];
  avgRating: number;
  ratingCount: number;
}

const RAW_MOVIE_SPECS: MovieSeedSpec[] = [
  // Live FDFS & Upcoming & Pongal Releases
  {
    id: 'vetri-mugam',
    title: 'Vetri Mugam',
    tamilTitle: 'வெற்றி முகம்',
    tanglishKeywords: ['vetri mugam', 'madurai', 'fdfs', 'mass'],
    tagline: 'One sunrise. One promise across Vaigai.',
    year: 2026,
    directorId: 'dir-elango',
    musicDirectorId: 'mus-thamanathan',
    heroId: 'act-vikramaditya',
    extraCastIds: ['act-nila', 'act-pasupathi'],
    genres: ['Action', 'Drama'],
    moodTags: ['Mass', 'Family'],
    runtimeMinutes: 158,
    certification: 'UA',
    releaseDate: '2026-12-03T04:00:00+05:30',
    category: 'now_releasing',
    isLiveFdfs: true,
    motif: 'crown',
    primary: '#7F1D1D',
    secondary: '#18181B',
    accent: '#F5B942',
    synopsis: 'A former Madurai stunt choreographer fights to save a century-old town theatre on festival eve.',
    ottPlatforms: ['Theatres Only (FDFS)'],
    avgRating: 4.6,
    ratingCount: 1420,
  },
  {
    id: 'nilavum-neruppum',
    title: 'Nilavum Neruppum',
    tamilTitle: 'நிலவும் நெருப்பும்',
    tanglishKeywords: ['nilavum neruppum', 'dhanushkodi', 'thriller', 'scifi'],
    tagline: 'Midnight tide hides the sharpest truth.',
    year: 2026,
    directorId: 'dir-meera',
    musicDirectorId: 'mus-aadhav',
    heroId: 'act-harish',
    extraCastIds: ['act-nila'],
    genres: ['Thriller', 'Sci-Fi'],
    moodTags: ['Thriller'],
    runtimeMinutes: 146,
    certification: 'UA',
    releaseDate: '2026-12-03T06:00:00+05:30',
    category: 'now_releasing',
    isLiveFdfs: true,
    motif: 'wave',
    primary: '#0F172A',
    secondary: '#1E1B4B',
    accent: '#38BDF8',
    synopsis: 'A marine acoustic engineer off Dhanushkodi intercepts a time-shifted radio signal from a 1998 heist.',
    ottPlatforms: ['Theatres Only (FDFS)'],
    avgRating: 4.1,
    ratingCount: 980,
  },
  {
    id: 'idhayam-2099',
    title: 'Idhayam 2099',
    tamilTitle: 'இதயம் 2099',
    tanglishKeywords: ['idhayam', '2099', 'cyberpunk', 'musical'],
    tagline: 'Even in Neo-Madras, love hums in Carnatic raaga.',
    year: 2026,
    directorId: 'dir-praveen',
    musicDirectorId: 'mus-santhosh',
    heroId: 'act-kiran',
    extraCastIds: ['act-nila'],
    genres: ['Musical', 'Romance', 'Sci-Fi'],
    moodTags: ['Feel-good', 'Musical'],
    runtimeMinutes: 139,
    certification: 'U',
    releaseDate: '2026-12-25T05:00:00+05:30',
    category: 'upcoming',
    motif: 'compass',
    primary: '#3B0764',
    secondary: '#090D16',
    accent: '#F472B6',
    synopsis: 'Two street-sound archivers in 2099 Chennai rediscover analog vinyl reels that spark a cultural wave.',
    ottPlatforms: ['Upcoming Theatrical'],
    avgRating: 4.4,
    ratingCount: 210,
  },
  {
    id: 'kaalai-vaasal',
    title: 'Kaalai Vaasal',
    tamilTitle: 'காலை வாசல்',
    tanglishKeywords: ['kaalai vaasal', 'pongal', 'jallikattu', 'family'],
    tagline: 'Jallikattu drums, family pride, Pongal glory.',
    year: 2027,
    directorId: 'dir-senthil',
    musicDirectorId: 'mus-deva',
    heroId: 'act-aravind',
    extraCastIds: ['act-nila', 'act-pasupathi'],
    genres: ['Drama', 'Family'],
    moodTags: ['Family', 'Feel-good'],
    runtimeMinutes: 162,
    certification: 'U',
    releaseDate: '2027-01-14T04:00:00+05:30',
    category: 'pongal_calendar',
    isPongalRelease: true,
    motif: 'drum',
    primary: '#78350F',
    secondary: '#1C1917',
    accent: '#FBBF24',
    synopsis: 'Three estranged brothers reunite in Pollachi to revive their village’s historic Pongal courtyard festival.',
    ottPlatforms: ['Pongal 2027 Theatrical'],
    avgRating: 4.5,
    ratingCount: 190,
  },
  {
    id: 'pongal-parambarai',
    title: 'Pongal Parambarai',
    tamilTitle: 'பொங்கல் பரம்பரை',
    tanglishKeywords: ['pongal parambarai', 'comedy', 'madurai'],
    tagline: 'Double comedy, triple action, Pongal kondattam!',
    year: 2027,
    directorId: 'dir-raghav',
    musicDirectorId: 'mus-thamanathan',
    heroId: 'act-siva',
    extraCastIds: ['act-pasupathi'],
    genres: ['Comedy', 'Action'],
    moodTags: ['Mass', 'Feel-good'],
    runtimeMinutes: 151,
    certification: 'UA',
    releaseDate: '2027-01-15T04:00:00+05:30',
    category: 'pongal_calendar',
    isPongalRelease: true,
    motif: 'flame',
    primary: '#064E3B',
    secondary: '#090D16',
    accent: '#34D399',
    synopsis: 'A wedding caterer swaps briefcases with a rival syndicate during Madurai Pongal festivities.',
    ottPlatforms: ['Pongal 2027 Theatrical'],
    avgRating: 4.2,
    ratingCount: 145,
  },
];

// Generate 37 more catalog Tamil films across 1980s-2025 for 42 total movies!
const CATALOG_TITLES: Array<{
  title: string;
  tamilTitle: string;
  year: number;
  genres: string[];
  mood: Movie['moodTags'];
  dir: string;
  mus: string;
  hero: string;
  gem?: boolean;
  avg: number;
}> = [
  { title: 'Vaigai Puyal', tamilTitle: 'வைகை புயல்', year: 2024, genres: ['Action', 'Drama'], mood: ['Mass'], dir: 'dir-elango', mus: 'mus-thamanathan', hero: 'act-vikramaditya', avg: 4.5 },
  { title: 'Dhanushkodi Signal', tamilTitle: 'தனுஷ்கோடி சிக்னல்', year: 2023, genres: ['Thriller', 'Mystery'], mood: ['Thriller', 'Underrated'], dir: 'dir-meera', mus: 'mus-aadhav', hero: 'act-harish', gem: true, avg: 4.4 },
  { title: 'Vinyl Mazhai', tamilTitle: 'வினைல் மழை', year: 2022, genres: ['Musical', 'Romance'], mood: ['Feel-good', 'Musical'], dir: 'dir-praveen', mus: 'mus-santhosh', hero: 'act-kiran', gem: true, avg: 4.3 },
  { title: 'Pollachi Thiruvizha', tamilTitle: 'பொள்ளாச்சி திருவிழா', year: 2021, genres: ['Family', 'Drama'], mood: ['Family', 'Feel-good'], dir: 'dir-senthil', mus: 'mus-deva', hero: 'act-aravind', avg: 4.2 },
  { title: 'Catering Raja', tamilTitle: 'கேட்டரிங் ராஜா', year: 2023, genres: ['Comedy', 'Action'], mood: ['Feel-good'], dir: 'dir-raghav', mus: 'mus-thamanathan', hero: 'act-siva', avg: 3.9 },
  { title: 'Marudham 1994', tamilTitle: 'மருதம் 1994', year: 1994, genres: ['Drama', 'Action'], mood: ['Mass', 'Underrated'], dir: 'dir-elango', mus: 'mus-deva', hero: 'act-pasupathi', gem: true, avg: 4.7 },
  { title: 'Midnight Metro', tamilTitle: 'நள்ளிரவு மெட்ரோ', year: 2020, genres: ['Thriller', 'Crime'], mood: ['Thriller'], dir: 'dir-meera', mus: 'mus-aadhav', hero: 'act-harish', avg: 4.1 },
  { title: 'Kaveri Blues', tamilTitle: 'காவிரி ப்ளூஸ்', year: 2018, genres: ['Drama', 'Musical'], mood: ['Feel-good', 'Underrated'], dir: 'dir-praveen', mus: 'mus-santhosh', hero: 'act-nila', gem: true, avg: 4.5 },
  { title: 'Vikramadithan', tamilTitle: 'விக்ரமாதித்தன்', year: 2022, genres: ['Action', 'Thriller'], mood: ['Mass'], dir: 'dir-elango', mus: 'mus-thamanathan', hero: 'act-vikramaditya', avg: 4.6 },
  { title: 'Theerpu 1988', tamilTitle: 'தீர்ப்பு 1988', year: 1988, genres: ['Drama', 'Crime'], mood: ['Thriller'], dir: 'dir-senthil', mus: 'mus-deva', hero: 'act-pasupathi', avg: 4.4 },
  { title: '90s Raja', tamilTitle: '90ஸ் ராஜா', year: 1996, genres: ['Action', 'Comedy'], mood: ['Mass', 'Feel-good'], dir: 'dir-raghav', mus: 'mus-deva', hero: 'act-aravind', avg: 4.3 },
  { title: 'Madurai Express', tamilTitle: 'மதுரை எக்ஸ்பிரஸ்', year: 2019, genres: ['Action', 'Thriller'], mood: ['Mass'], dir: 'dir-elango', mus: 'mus-thamanathan', hero: 'act-vikramaditya', avg: 4.2 },
  { title: 'Marina Lights', tamilTitle: 'மெரினா விளக்குகள்', year: 2016, genres: ['Romance', 'Drama'], mood: ['Feel-good', 'Underrated'], dir: 'dir-praveen', mus: 'mus-santhosh', hero: 'act-kiran', gem: true, avg: 4.1 },
  { title: 'Kovai Kaathu', tamilTitle: 'கோவை காத்து', year: 2014, genres: ['Comedy', 'Family'], mood: ['Feel-good'], dir: 'dir-senthil', mus: 'mus-deva', hero: 'act-siva', avg: 4.0 },
  { title: 'Sivakasi Fire', tamilTitle: 'சிவகாசி நெருப்பு', year: 2005, genres: ['Action', 'Drama'], mood: ['Mass'], dir: 'dir-elango', mus: 'mus-thamanathan', hero: 'act-vikramaditya', avg: 4.3 },
  { title: 'Mylapore Raaga', tamilTitle: 'மயிலாப்பூர் ராகம்', year: 1999, genres: ['Musical', 'Drama'], mood: ['Musical', 'Underrated'], dir: 'dir-praveen', mus: 'mus-santhosh', hero: 'act-aravind', gem: true, avg: 4.6 },
  { title: 'Trichy Junction', tamilTitle: 'திருச்சி சந்திப்பு', year: 2011, genres: ['Thriller', 'Drama'], mood: ['Thriller'], dir: 'dir-meera', mus: 'mus-aadhav', hero: 'act-harish', avg: 4.0 },
  { title: 'Pamban Bridge', tamilTitle: 'பாம்பன் பாலம்', year: 2017, genres: ['Drama', 'Thriller'], mood: ['Thriller', 'Underrated'], dir: 'dir-meera', mus: 'mus-aadhav', hero: 'act-pasupathi', gem: true, avg: 4.4 },
  { title: 'Chepauk Sixer', tamilTitle: 'சேப்பாக்கம் சிக்ஸர்', year: 2013, genres: ['Sports', 'Drama'], mood: ['Feel-good', 'Mass'], dir: 'dir-raghav', mus: 'mus-thamanathan', hero: 'act-siva', avg: 4.2 },
  { title: 'Ooty Mist', tamilTitle: 'ஊட்டி பனி', year: 2002, genres: ['Romance', 'Thriller'], mood: ['Thriller'], dir: 'dir-meera', mus: 'mus-santhosh', hero: 'act-aravind', avg: 4.1 },
  { title: 'Kanchipuram Silk', tamilTitle: 'காஞ்சிபுரம் பட்டு', year: 1992, genres: ['Family', 'Drama'], mood: ['Family'], dir: 'dir-senthil', mus: 'mus-deva', hero: 'act-pasupathi', avg: 4.5 },
  { title: 'Velachery Nights', tamilTitle: 'வேளச்சேரி இரவு', year: 2025, genres: ['Comedy', 'Romance'], mood: ['Feel-good'], dir: 'dir-raghav', mus: 'mus-santhosh', hero: 'act-kiran', avg: 3.8 },
  { title: 'Salem Steel', tamilTitle: 'சேலம் எஃகு', year: 2008, genres: ['Action', 'Crime'], mood: ['Mass'], dir: 'dir-elango', mus: 'mus-thamanathan', hero: 'act-vikramaditya', avg: 4.0 },
  { title: 'Kumbakonam Coffee', tamilTitle: 'கும்பகோணம் காபி', year: 2015, genres: ['Comedy', 'Feel-good'], mood: ['Feel-good', 'Underrated'], dir: 'dir-senthil', mus: 'mus-santhosh', hero: 'act-siva', gem: true, avg: 4.2 },
  { title: 'Tuticorin Salt', tamilTitle: 'தூத்துக்குடி உப்பு', year: 2021, genres: ['Crime', 'Drama'], mood: ['Thriller'], dir: 'dir-meera', mus: 'mus-aadhav', hero: 'act-pasupathi', avg: 4.3 },
  { title: 'Nellai Halwa', tamilTitle: 'நெல்லை அல்வா', year: 2004, genres: ['Comedy', 'Family'], mood: ['Feel-good'], dir: 'dir-raghav', mus: 'mus-deva', hero: 'act-aravind', avg: 4.0 },
  { title: 'Yercaud Echo', tamilTitle: 'ஏற்காடு எதிரொலி', year: 2012, genres: ['Mystery', 'Thriller'], mood: ['Thriller', 'Underrated'], dir: 'dir-meera', mus: 'mus-aadhav', hero: 'act-harish', gem: true, avg: 4.2 },
  { title: 'Royapettah Beat', tamilTitle: 'ராயப்பேட்டை பீட்', year: 2019, genres: ['Musical', 'Action'], mood: ['Mass', 'Musical'], dir: 'dir-praveen', mus: 'mus-thamanathan', hero: 'act-kiran', avg: 4.1 },
  { title: 'Erode Market', tamilTitle: 'ஈரோடு சந்தை', year: 1997, genres: ['Drama', 'Family'], mood: ['Family'], dir: 'dir-senthil', mus: 'mus-deva', hero: 'act-pasupathi', avg: 4.3 },
  { title: 'Thanjai Kovil', tamilTitle: 'தஞ்சை கோவில்', year: 1985, genres: ['Drama', 'Musical'], mood: ['Musical'], dir: 'dir-senthil', mus: 'mus-deva', hero: 'act-aravind', avg: 4.5 },
  { title: 'Adyar Rain', tamilTitle: 'அடையாறு மழை', year: 2009, genres: ['Romance', 'Drama'], mood: ['Feel-good'], dir: 'dir-praveen', mus: 'mus-santhosh', hero: 'act-kiran', avg: 4.0 },
  { title: 'Vellore Fort', tamilTitle: 'வேலூர் கோட்டை', year: 2006, genres: ['Action', 'Historical'], mood: ['Mass'], dir: 'dir-elango', mus: 'mus-thamanathan', hero: 'act-vikramaditya', avg: 4.1 },
  { title: 'Karaikudi Mansion', tamilTitle: 'காரைக்குடி பங்களா', year: 2018, genres: ['Comedy', 'Mystery'], mood: ['Feel-good', 'Underrated'], dir: 'dir-raghav', mus: 'mus-aadhav', hero: 'act-siva', gem: true, avg: 4.2 },
  { title: 'Ennore Harbour', tamilTitle: 'எண்ணூர் துறைமுகம்', year: 2024, genres: ['Crime', 'Action'], mood: ['Mass', 'Thriller'], dir: 'dir-elango', mus: 'mus-aadhav', hero: 'act-harish', avg: 4.3 },
  { title: 'Pallavaram Fossil', tamilTitle: 'பல்லாவரம் புதைபடிவம்', year: 2023, genres: ['Sci-Fi', 'Thriller'], mood: ['Thriller', 'Underrated'], dir: 'dir-praveen', mus: 'mus-aadhav', hero: 'act-harish', gem: true, avg: 4.1 },
  { title: 'Kanyakumari Sunrise', tamilTitle: 'கன்னியாகுமரி உதயம்', year: 2001, genres: ['Romance', 'Musical'], mood: ['Feel-good', 'Musical'], dir: 'dir-praveen', mus: 'mus-santhosh', hero: 'act-aravind', avg: 4.4 },
  { title: 'Nagercoil Nawab', tamilTitle: 'நாகர்கோவில் நவாப்', year: 2010, genres: ['Comedy', 'Action'], mood: ['Mass'], dir: 'dir-raghav', mus: 'mus-deva', hero: 'act-siva', avg: 3.9 },
];

const PALETTES: Array<{ primary: string; secondary: string; accent: string; motif: Movie['posterTheme']['motif'] }> = [
  { primary: '#7F1D1D', secondary: '#18181B', accent: '#F5B942', motif: 'crown' },
  { primary: '#0F172A', secondary: '#1E1B4B', accent: '#38BDF8', motif: 'wave' },
  { primary: '#3B0764', secondary: '#090D16', accent: '#F472B6', motif: 'compass' },
  { primary: '#78350F', secondary: '#1C1917', accent: '#FBBF24', motif: 'drum' },
  { primary: '#064E3B', secondary: '#090D16', accent: '#34D399', motif: 'flame' },
  { primary: '#312E81', secondary: '#090D16', accent: '#FBBF24', motif: 'reel' },
];

const PEOPLE_MAP = new Map(SEED_PEOPLE.map((p) => [p.id, p]));

function buildAllMovies(): Movie[] {
  const fromSpecs: Movie[] = RAW_MOVIE_SPECS.map((s) => {
    const dir = PEOPLE_MAP.get(s.directorId)!;
    const mus = PEOPLE_MAP.get(s.musicDirectorId)!;
    const hero = PEOPLE_MAP.get(s.heroId)!;
    const castIds = [s.heroId, ...s.extraCastIds];
    return {
      id: s.id,
      slug: s.id,
      title: s.title,
      tamilTitle: s.tamilTitle,
      tanglishKeywords: s.tanglishKeywords,
      tagline: s.tagline,
      year: s.year,
      decade: `${Math.floor(s.year / 10) * 10}s`,
      directorId: s.directorId,
      directorName: dir.name,
      musicDirectorId: s.musicDirectorId,
      musicDirectorName: mus.name,
      heroId: s.heroId,
      heroName: hero.name,
      castIds,
      castNames: castIds.map((id) => PEOPLE_MAP.get(id)?.name ?? id),
      genres: s.genres,
      moodTags: s.moodTags,
      runtimeMinutes: s.runtimeMinutes,
      certification: s.certification,
      releaseDate: s.releaseDate,
      category: s.category,
      isPongalRelease: Boolean(s.isPongalRelease),
      isLiveFdfs: Boolean(s.isLiveFdfs),
      isHiddenGem: Boolean(s.isHiddenGem),
      posterTheme: { primary: s.primary, secondary: s.secondary, accent: s.accent, motif: s.motif },
      synopsis: s.synopsis,
      whereToWatch: {
        inTheatres: Boolean(s.isLiveFdfs),
        ottPlatforms: s.ottPlatforms,
      },
      avgRating: s.avgRating,
      ratingCount: s.ratingCount,
    };
  });

  const ottPool = [['Sun NXT', 'Netflix'], ['Prime Video'], ['Disney+ Hotstar'], ['Aha Tamil', 'Tentkotta']];

  const catalog: Movie[] = CATALOG_TITLES.map((c, idx) => {
    const slug = c.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const dir = PEOPLE_MAP.get(c.dir)!;
    const mus = PEOPLE_MAP.get(c.mus)!;
    const hero = PEOPLE_MAP.get(c.hero)!;
    const coStar = idx % 2 === 0 ? 'act-nila' : 'act-pasupathi';
    const castIds = Array.from(new Set([c.hero, coStar]));
    const pal = PALETTES[idx % PALETTES.length];
    return {
      id: slug,
      slug,
      title: c.title,
      tamilTitle: c.tamilTitle,
      tanglishKeywords: [c.title.toLowerCase(), ...c.title.toLowerCase().split(' '), c.genres[0].toLowerCase()],
      tagline: `A ${Math.floor(c.year / 10) * 10}s Tamil ${c.genres[0].toLowerCase()} favorite.`,
      year: c.year,
      decade: `${Math.floor(c.year / 10) * 10}s`,
      directorId: c.dir,
      directorName: dir.name,
      musicDirectorId: c.mus,
      musicDirectorName: mus.name,
      heroId: c.hero,
      heroName: hero.name,
      castIds,
      castNames: castIds.map((id) => PEOPLE_MAP.get(id)?.name ?? id),
      genres: c.genres,
      moodTags: c.mood,
      runtimeMinutes: 132 + (idx % 6) * 7,
      certification: idx % 3 === 0 ? 'U' : 'UA',
      releaseDate: `${c.year}-04-14T05:00:00+05:30`,
      category: 'catalog',
      isPongalRelease: false,
      isLiveFdfs: false,
      isHiddenGem: Boolean(c.gem),
      posterTheme: pal,
      synopsis: `${c.title} (${c.year}) blends ${c.genres.join(' & ')} storytelling by ${dir.name} with memorable music by ${mus.name}.`,
      whereToWatch: {
        inTheatres: false,
        ottPlatforms: ottPool[idx % ottPool.length],
      },
      avgRating: c.avg,
      ratingCount: 80 + idx * 27,
    };
  });

  return [...fromSpecs, ...catalog];
}

export const SEED_MOVIES: Movie[] = buildAllMovies();

export const SEED_CREDITS: MovieCredit[] = SEED_MOVIES.flatMap((m) => {
  const list: MovieCredit[] = [
    { movieId: m.id, personId: m.directorId, role: 'director' },
    { movieId: m.id, personId: m.musicDirectorId, role: 'music_director' },
    { movieId: m.id, personId: m.heroId, role: 'hero' },
  ];
  for (const cid of m.castIds) {
    if (cid !== m.heroId) {
      list.push({ movieId: m.id, personId: cid, role: 'supporting' });
    }
  }
  return list;
});
