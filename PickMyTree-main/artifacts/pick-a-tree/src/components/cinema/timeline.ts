export type Localized = readonly [english: string, tamil: string];

export type ChapterId = 'opening' | 'story' | 'choose' | 'growth' | 'care' | 'visit' | 'harvest' | 'delivery' | 'closing';

export type Cue = {
  frame: number;
  chapter: ChapterId;
  poster: string;
  title?: Localized;
  seconds: number;
  preserveGroup?: boolean;
  openingBeat?: 'landscape' | 'values';
  accent?: Localized;
  middle?: Localized;
  eyebrow?: Localized;
  body?: Localized;
  side?: 'right' | 'center' | 'lower';
  action?: ChapterId | 'identity';
};

export const chapters: { id: ChapterId; label: Localized }[] = [
  { id: 'opening', label: ['Discover', 'தொடக்கம்'] },
  { id: 'story', label: ['Our story', 'எங்கள் கதை'] },
  { id: 'choose', label: ['Pick your tree', 'மரத்தைத் தேர்வுசெய்க'] },
  { id: 'growth', label: ['Growth', 'வளர்ச்சி'] },
  { id: 'care', label: ['Care', 'பராமரிப்பு'] },
  { id: 'visit', label: ['Family', 'குடும்பம்'] },
  { id: 'harvest', label: ['Harvest', 'அறுவடை'] },
  { id: 'delivery', label: ['Delivery', 'விநியோகம்'] },
  { id: 'closing', label: ['Begin your journey', 'பயணத்தைத் தொடங்குங்கள்'] },
];

export const description: Localized = [
  'Choose a favourite fruit tree, follow its journey and share the happiness of your own harvest.',
  'உங்களுக்குப் பிடித்த பழமரத்தைத் தேர்ந்தெடுத்து, அதன் வளர்ச்சியைக் கண்டு, அறுவடையின் மகிழ்ச்சியைப் பகிருங்கள்.',
];

export const framesPerSecond = 24;
export const filmFrames = 1364;

export const cues: Cue[] = [
  { frame: 0, seconds: 4.5, chapter: 'opening', poster: 'opening', openingBeat: 'landscape' },
  { frame: 46, seconds: 3.4, chapter: 'opening', poster: 'opening', openingBeat: 'values' },
  { frame: 69, seconds: 5, chapter: 'opening', poster: 'opening',
    title: ['A Tree of Your Own.', 'உங்களுக்கென ஒரு மரம்.'],
    accent: ['A Beautiful Connection with Nature.', 'இயற்கையுடன் ஓர் அழகான உறவு.'], action: 'opening' },
  { frame: 84, seconds: 3.1, chapter: 'story', poster: 'story', side: 'right',
    title: ['Welcome to Pick My Tree.', 'Pick My Tree உங்களை வரவேற்கிறது.'] },
  { frame: 104, seconds: 3.6, chapter: 'story', poster: 'story', side: 'right',
    title: ['Imagine having a fruit tree of your own.', 'உங்களுக்கென ஒரு பழமரம் இருப்பதைக் கற்பனை செய்யுங்கள்.'] },
  { frame: 124, seconds: 2.8, chapter: 'story', poster: 'story', side: 'right',
    title: ['A tree you can visit.', 'நீங்கள் சென்று பார்க்கக்கூடிய ஒரு மரம்.'] },
  { frame: 144, seconds: 2.8, chapter: 'story', poster: 'story', side: 'right',
    title: ['A tree you can watch grow.', 'உங்கள் கண்முன்னே வளரும் ஒரு மரம்.'] },
  { frame: 164, seconds: 3.8, chapter: 'story', poster: 'story', side: 'right',
    title: ['A tree whose seasonal harvest reaches your family.', 'பருவ அறுவடையை உங்கள் குடும்பத்திற்குக் கொண்டுவரும் ஒரு மரம்.'] },
  { frame: 184, seconds: 3.2, chapter: 'story', poster: 'story', side: 'right',
    title: ['Choose your favourite fruit tree.', 'உங்களுக்குப் பிடித்த பழமரத்தைத் தேர்ந்தெடுங்கள்.'] },
  { frame: 204, seconds: 2.7, chapter: 'story', poster: 'story', side: 'right',
    title: ['Subscribe annually.', 'ஆண்டுச் சந்தா பெறுங்கள்.'] },
  { frame: 223, seconds: 3.5, chapter: 'story', poster: 'story', side: 'right',
    title: ['We professionally maintain your tree.', 'எங்கள் நிபுணர்கள் உங்கள் மரத்தைப் பராமரிக்கிறார்கள்.'] },
  { frame: 242, seconds: 4.5, chapter: 'story', poster: 'story', side: 'right',
    title: ['Follow its growth and enjoy its seasonal harvest.', 'மரத்தின் வளர்ச்சியைக் கண்டு பருவ அறுவடையை அனுபவியுங்கள்.'] },
  { frame: 263, seconds: 5, chapter: 'choose', poster: 'choose', title: ['It all begins with a tree.', 'அனைத்தும் ஒரு மரத்திலிருந்து தொடங்குகிறது.'],
    eyebrow: ['Choose. Subscribe. Connect.', 'தேர்வு. சந்தா. உறவு.'],
    body: ['Choose your favourite tree and explore its available plans. Each plan explains its term and how you receive its harvest.', 'விருப்பமான மரத்தைத் தேர்வுசெய்து, கிடைக்கும் திட்டங்களைப் பாருங்கள். திட்டக் காலமும் அறுவடையைப் பெறும் முறையும் ஒவ்வொரு திட்டத்திலும் உள்ளன.'], action: 'choose' },
  { frame: 330, seconds: 3.6, chapter: 'choose', poster: 'choose', title: ['Choose Your Tree.', 'உங்கள் மரத்தைத் தேர்வுசெய்க.'], accent: ['Subscribe Annually.', 'ஆண்டுச் சந்தா பெறுங்கள்.'], side: 'right', action: 'choose' },
  { frame: 407, seconds: 6, chapter: 'choose', poster: 'identity', title: ['One tree.', 'ஒரு மரம்.'],
    accent: ['One unique identity.', 'ஒரு தனி அடையாளம்.'],
    body: ['Each listed tree has its own code. Follow your subscribed tree’s care and harvest records in its digital Tree Passport.', 'பட்டியலிலுள்ள ஒவ்வொரு மரத்திற்கும் தனிக் குறியீடு உண்டு. உங்கள் மரத்தின் பராமரிப்பு, அறுவடைப் பதிவுகளை மின்னணு மரப் பதிவேட்டில் காணுங்கள்.'], side: 'right', action: 'identity' },
  { frame: 503, seconds: 6.2, chapter: 'growth', poster: 'growth', title: ['The beauty of growth.', 'வளர்ச்சியின் அழகு'],
    eyebrow: ['A tiny seed', 'விதை'], body: ['A tree takes years to mature. Your subscription covers the term stated in your plan.', 'ஒரு மரம் முழுமையாக வளர பல ஆண்டுகள் ஆகும். உங்கள் சந்தா திட்டத்தில் குறிப்பிட்ட காலத்திற்குப் பொருந்தும்.'] },
  { frame: 516, seconds: 2.2, chapter: 'growth', poster: 'growth-roots', title: ['The first roots.', 'வேர் உருவாகுதல்'] },
  { frame: 533, seconds: 2.2, chapter: 'growth', poster: 'growth-shoot', title: ['A new life.', 'இளம் தளிர்'] },
  { frame: 547, seconds: 2.2, chapter: 'growth', poster: 'growth', title: ['Reaching for the sun.', 'மரத்தின் வளர்ச்சி'] },
  { frame: 569, seconds: 2.2, chapter: 'growth', poster: 'growth', title: ['A beautiful tree.', 'முழுமையான மரம்'] },
  { frame: 593, seconds: 3.5, chapter: 'growth', poster: 'bloom', title: ['Nature in bloom.', 'பூக்கும் பருவம்'] },
  { frame: 654, seconds: 3, chapter: 'growth', poster: 'growth-fruit', title: ['The promise of fruit.', 'பழங்களின் வளர்ச்சி'] },
  { frame: 693, seconds: 7, chapter: 'care', poster: 'care', title: ['Your tree.', 'உங்கள் மரம்.'],
    accent: ['Our responsibility.', 'எங்கள் பொறுப்பு.'], eyebrow: ['Nurtured with care', 'அக்கறையுடன் பராமரிப்பு'],
    body: ['Our team tends the soil, irrigates as needed and records updates in your account.', 'மண்ணைப் பராமரித்து, தேவையானபோது நீர்ப்பாசனம் செய்து, தகவல்களை உங்கள் கணக்கில் பதிவு செய்கிறோம்.'], side: 'right', action: 'care' },
  { frame: 753, seconds: 4.7, chapter: 'care', poster: 'tracking', title: ['Follow its journey.', 'மரத்தின் பயணத்தைத் தொடருங்கள்.'],
    body: ['Open your account for recorded care, growth and harvest updates.', 'பதிவு செய்யப்பட்ட பராமரிப்பு, வளர்ச்சி மற்றும் அறுவடைத் தகவல்களைக் கணக்கில் காணுங்கள்.'], action: 'care' },
  { frame: 788, seconds: 6.5, chapter: 'visit', poster: 'visit', title: ['Memories that grow with you.', 'சில நினைவுகள் காலத்தோடு வளர்கின்றன.'],
    body: ['Walk the orchard together. Ask the team about available dates and farm access for your family.', 'குடும்பத்துடன் தோட்டத்தைச் சுற்றிப் பாருங்கள். வருகைக்கான நாட்களையும் அனுமதியையும் எங்கள் குழுவிடம் கேட்டறியுங்கள்.'], action: 'visit' },
  { frame: 835, seconds: 4.2, chapter: 'visit', poster: 'visit', title: ['A moment to remember.', 'நினைவில் நிற்கும் ஒரு தருணம்.'],
    side: 'right', action: 'visit' },
  { frame: 880, seconds: 4.4, chapter: 'harvest', poster: 'harvest', title: ['Nature’s beautiful reward.', 'அறுவடைத் திருவிழா'],
    eyebrow: ['Harvested with care', 'அக்கறையுடன் அறுவடை'], side: 'right' },
  { frame: 941, seconds: 6.4, chapter: 'harvest', poster: 'harvest', title: ['Your tree.', 'உங்கள் மரம்.'],
    accent: ['Your harvest.', 'உங்கள் அறுவடை.'],
    body: ['The seasonal harvest follows your plan. Timing and quantity depend on growing conditions.', 'பருவ அறுவடை உங்கள் திட்டத்தைப் பொறுத்தது. காலமும் அளவும் இயற்கையான வளர்ப்பு நிலைமைகளைப் பொறுத்தவை.'], side: 'right', action: 'harvest' },
  { frame: 1005, seconds: 4.2, chapter: 'delivery', poster: 'delivery', side: 'lower',
    title: ['From Our Orchard. To Your Home.', 'தோட்டத்திலிருந்து உங்கள் இல்லத்திற்கு'],
    accent: ['Nurtured with Care.', 'அன்புடன் பராமரித்து…'] },
  { frame: 1041, preserveGroup: true, seconds: 3.7, chapter: 'delivery', poster: 'delivery', side: 'lower',
    title: ['Packed with Care.', 'கவனமாகப் பொதிந்து…'] },
  { frame: 1076, seconds: 3, chapter: 'delivery', poster: 'delivery', side: 'lower',
    body: ['Available with plans that include delivery.', 'விநியோகம் உள்ள திட்டங்களுக்குக் கிடைக்கும்.'], action: 'delivery' },
  { frame: 1124, preserveGroup: true, seconds: 4.3, chapter: 'delivery', poster: 'doorstep', side: 'lower',
    title: ['Delivered with Love.', 'மகிழ்ச்சியுடன் உங்கள் இல்லத்திற்கு…'] },
  { frame: 1159, preserveGroup: true, seconds: 7, chapter: 'delivery', poster: 'family', side: 'lower',
    title: ['The Taste of Nature.', 'இயற்கையின் சுவை…'],
    accent: ['The Joy of Family.', 'குடும்பத்தின் மகிழ்ச்சி.'] },
  { frame: 1257, seconds: 5.5, chapter: 'closing', poster: 'growth-fruit', side: 'lower',
    title: ['More Than a Tree.', 'ஒரு மரத்திற்கும் மேலானது.'],
    middle: ['More Than a Harvest.', 'ஓர் அறுவடைக்கும் மேலானது.'],
    accent: ['A Beautiful Connection with Nature.', 'இயற்கையுடன் ஓர் அழகான உறவு.'] },
  { frame: 1305, seconds: 9, chapter: 'closing', poster: 'closing', title: ['Your Tree.', 'உங்கள் மரம்.'],
    middle: ['Your Harvest.', 'உங்கள் அறுவடை.'],
    accent: ['Your Happiness.', 'உங்கள் மகிழ்ச்சி.'],
    side: 'center', action: 'closing' },
];
