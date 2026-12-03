import type { AppLocale, ShowPhase } from './types';

export interface MobileTranslationPack {
  appName: string;
  tagline: string;
  tabs: {
    home: string;
    discover: string;
    log: string;
    play: string;
    profile: string;
  };
  home: {
    fdfsBannerTitle: string;
    fdfsBannerCta: string;
    forYouTitle: string;
    friendsFeedTitle: string;
    dailyQuestTitle: string;
  };
  discover: {
    searchPlaceholder: string;
    hiddenGems: string;
    trendingTn: string;
    movieNightPicker: string;
    editorialLists: string;
  };
  diary: {
    quickLogTitle: string;
    watchedBtn: string;
    watchlistBtn: string;
    ratePrompt: string;
    spoilerToggle: string;
    saveEntry: string;
    offlineQueued: string;
  };
  play: {
    title: string;
    streakLabel: string;
    dailyPuzzle: string;
    leaderboards: string;
  };
  phases: Record<ShowPhase, string>;
  disclaimer: string;
}

export const I18N: Record<AppLocale, MobileTranslationPack> = {
  en: {
    appName: 'Cine Hub',
    tagline: 'My Tamil cinema life, tracked, shared, and fun.',
    tabs: {
      home: 'Home',
      discover: 'Discover',
      log: 'Log',
      play: 'Play',
      profile: 'Profile',
    },
    home: {
      fdfsBannerTitle: 'FDFS Live Now',
      fdfsBannerCta: 'Enter Live Hub',
      forYouTitle: 'Picked For Your Taste',
      friendsFeedTitle: 'Friends & Kollywood Activity',
      dailyQuestTitle: 'Today’s Quests',
    },
    discover: {
      searchPlaceholder: 'Search Tamil movies, actors, directors (e.g. vikram / விக்ரம்)...',
      hiddenGems: 'Hidden Gems',
      trendingTn: 'Trending in Tamil Nadu',
      movieNightPicker: 'Movie Night Picker',
      editorialLists: 'Editorial Lists',
    },
    diary: {
      quickLogTitle: 'Quick Log Movie',
      watchedBtn: 'Watched',
      watchlistBtn: 'Watchlist',
      ratePrompt: 'Half-star rating',
      spoilerToggle: 'Contains Spoilers',
      saveEntry: 'Save to Diary',
      offlineQueued: 'Saved offline — will sync automatically.',
    },
    play: {
      title: 'Kollywood Arcade',
      streakLabel: 'Day Streak',
      dailyPuzzle: 'Daily Cine-dle',
      leaderboards: 'Fan Leaderboards',
    },
    phases: {
      before_show: 'Before Show',
      intro: 'Intro',
      interval: 'Interval',
      post_interval: 'Post-Interval',
      climax: 'Climax',
      after_show: 'After Show',
    },
    disclaimer: 'Early fan forecast, not an official result',
  },
  ta: {
    appName: 'சினி ஹப்',
    tagline: 'என் தமிழ் சினிமா உலகம் — பதிவு, பகிர்வு, விளையாட்டு.',
    tabs: {
      home: 'முகப்பு',
      discover: 'தேடல்',
      log: 'பதிவு',
      play: 'விளையாட்டு',
      profile: 'சுயவிவரம்',
    },
    home: {
      fdfsBannerTitle: 'FDFS நேரலை இப்போது',
      fdfsBannerCta: 'நேரலைக்குச் செல்',
      forYouTitle: 'உங்கள் ரசனைக்கான படங்கள்',
      friendsFeedTitle: 'நண்பர்கள் & ரசிகர் பதிவுகள்',
      dailyQuestTitle: 'இன்றைய இலக்குகள்',
    },
    discover: {
      searchPlaceholder: 'படங்கள், நடிகர்கள், இயக்குநர்கள் தேடுங்கள்...',
      hiddenGems: 'மறைந்திருக்கும் முத்துக்கள்',
      trendingTn: 'தமிழ்நாட்டில் டிரெண்டிங்',
      movieNightPicker: 'நண்பர்கள் திரைப்படத் தேர்வு',
      editorialLists: 'சிறப்புப் பட்டியல்கள்',
    },
    diary: {
      quickLogTitle: 'விரைவுப் பதிவு',
      watchedBtn: 'பார்த்தேன்',
      watchlistBtn: 'பட்டியல்',
      ratePrompt: 'மதிப்பீடு',
      spoilerToggle: 'ஸ்பாய்லர் உள்ளது',
      saveEntry: 'டைரியில் சேமி',
      offlineQueued: 'ஆஃப்லைனில் சேமிக்கப்பட்டது — தானாக ஒத்திசைக்கப்படும்.',
    },
    play: {
      title: 'சினிமா விளையாட்டுகள்',
      streakLabel: 'நாள் தொடர்ச்சி',
      dailyPuzzle: 'தினசரி சினி-டில்',
      leaderboards: 'முன்னணி ரசிகர்கள்',
    },
    phases: {
      before_show: 'காட்சிக்கு முன்',
      intro: 'அறிமுகம்',
      interval: 'இடைவேளை',
      post_interval: 'இரண்டாம் பாதி',
      climax: 'கிளைமாக்ஸ்',
      after_show: 'காட்சி முடிந்தபின்',
    },
    disclaimer: 'ஆரம்பகட்ட ரசிகர் கணிப்பு மட்டுமே; அதிகாரப்பூர்வ முடிவு அல்ல',
  },
  tanglish: {
    appName: 'Cine Hub',
    tagline: 'Unga Tamil cinema diary, daily games & FDFS vibe.',
    tabs: {
      home: 'Home',
      discover: 'Thedu',
      log: 'Log',
      play: 'Vilayaatu',
      profile: 'Profile',
    },
    home: {
      fdfsBannerTitle: 'FDFS Live Pogudhu',
      fdfsBannerCta: 'Live-la Join Pannu',
      forYouTitle: 'Unga Taste-ku Match',
      friendsFeedTitle: 'Friends & Fan Buzz',
      dailyQuestTitle: 'Innaiku Quests',
    },
    discover: {
      searchPlaceholder: 'Padam, hero, director search pannunga (vikram / விக்ரம்)...',
      hiddenGems: 'Hidden Gems',
      trendingTn: 'TN-la Trending',
      movieNightPicker: 'Friends Movie Picker',
      editorialLists: 'Special Lists',
    },
    diary: {
      quickLogTitle: '5-Sec Quick Log',
      watchedBtn: 'Paathuten',
      watchlistBtn: 'Watchlist',
      ratePrompt: 'Half-star rating',
      spoilerToggle: 'Spoiler Irukku',
      saveEntry: 'Diary-la Save Pannu',
      offlineQueued: 'Offline-la save aayiduchu — network vandha sync aagum.',
    },
    play: {
      title: 'Kollywood Arcade',
      streakLabel: 'Day Streak',
      dailyPuzzle: 'Daily Cine-dle',
      leaderboards: 'Top Fans',
    },
    phases: {
      before_show: 'Show Munnadi',
      intro: 'Intro',
      interval: 'Interval',
      post_interval: 'Second Half',
      climax: 'Climax',
      after_show: 'Show Mudinjadhu',
    },
    disclaimer: 'Early fan forecast, official result illa',
  },
};
