export type Localized = readonly [english: string, tamil: string];

export type ChapterId = 'opening' | 'story' | 'choose' | 'growth' | 'care' | 'visit' | 'harvest' | 'delivery' | 'closing';

export type Cue = {
  frame: number;
  chapter: ChapterId;
  poster: string;
  title: Localized;
  accent?: Localized;
  middle?: Localized;
  eyebrow?: Localized;
  body?: Localized;
  side?: 'right' | 'center';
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
  { frame: 0, chapter: 'opening', poster: 'opening', title: ['A tree of your own.', 'உங்களுக்கென ஒரு மரம்…'],
    accent: ['A connection with nature.', 'இயற்கையுடன் ஓர் அழகான உறவு!'], eyebrow: ['A beautiful journey begins', 'ஓர் அழகான பயணம் தொடங்குகிறது'], action: 'opening' },
  { frame: 84, chapter: 'story', poster: 'story', title: ['Connecting people with nature.', 'இயற்கை நம்மை நெருக்கமாக்குகிறது.'],
    eyebrow: ['We believe', 'எங்கள் நம்பிக்கை'], side: 'right' },
  { frame: 166, chapter: 'story', poster: 'story', title: ['What if you had a tree of your own?', 'உங்களுக்கென ஒரு மரம் இருந்தால் எப்படி இருக்கும்?'],
    eyebrow: ['Welcome to Pick My Tree', 'Pick My Tree உங்களை வரவேற்கிறது'],
    body: ['Choose your fruit tree and subscribe annually. We nurture it while you follow its growth and share its seasonal harvest.', 'உங்கள் பழமரத்தைத் தேர்ந்தெடுத்து ஆண்டுச் சந்தா பெறுங்கள். நாங்கள் மரத்தைப் பராமரிக்கிறோம்; அதன் வளர்ச்சியைக் கண்டு பருவ அறுவடையைப் பகிருங்கள்.'], side: 'right' },
  { frame: 263, chapter: 'choose', poster: 'choose', title: ['It all begins with a tree.', 'அனைத்தும் ஒரு மரத்திலிருந்து தொடங்குகிறது.'],
    eyebrow: ['Choose. Subscribe. Connect.', 'தேர்வு. சந்தா. உறவு.'],
    body: ['Choose your favourite tree and explore its available plans. Each plan explains its term and how you receive its harvest.', 'விருப்பமான மரத்தைத் தேர்வுசெய்து, கிடைக்கும் திட்டங்களைப் பாருங்கள். திட்டக் காலமும் அறுவடையைப் பெறும் முறையும் ஒவ்வொரு திட்டத்திலும் உள்ளன.'], action: 'choose' },
  { frame: 330, chapter: 'choose', poster: 'choose', title: ['Your tree. Your choice.', 'உங்கள் மரம். உங்கள் தேர்வு.'], side: 'right', action: 'choose' },
  { frame: 407, chapter: 'choose', poster: 'identity', title: ['One tree.', 'ஒரு மரம்.'],
    accent: ['One unique identity.', 'ஒரு தனி அடையாளம்.'],
    body: ['Each listed tree has its own code. Follow your subscribed tree’s care and harvest records in its digital Tree Passport.', 'பட்டியலிலுள்ள ஒவ்வொரு மரத்திற்கும் தனிக் குறியீடு உண்டு. உங்கள் மரத்தின் பராமரிப்பு, அறுவடைப் பதிவுகளை மின்னணு மரப் பதிவேட்டில் காணுங்கள்.'], side: 'right', action: 'identity' },
  { frame: 503, chapter: 'growth', poster: 'growth', title: ['The beauty of growth.', 'வளர்ச்சியின் அழகு'],
    eyebrow: ['A tiny seed', 'விதை'], body: ['A tree takes years to mature. Your subscription covers the term stated in your plan.', 'ஒரு மரம் முழுமையாக வளர பல ஆண்டுகள் ஆகும். உங்கள் சந்தா திட்டத்தில் குறிப்பிட்ட காலத்திற்குப் பொருந்தும்.'] },
  { frame: 516, chapter: 'growth', poster: 'growth-roots', title: ['The first roots.', 'வேர் உருவாகுதல்'] },
  { frame: 533, chapter: 'growth', poster: 'growth-shoot', title: ['A new life.', 'இளம் தளிர்'] },
  { frame: 547, chapter: 'growth', poster: 'growth', title: ['Reaching for the sun.', 'மரத்தின் வளர்ச்சி'] },
  { frame: 569, chapter: 'growth', poster: 'growth', title: ['A beautiful tree.', 'முழுமையான மரம்'] },
  { frame: 593, chapter: 'growth', poster: 'bloom', title: ['Nature in bloom.', 'பூக்கும் பருவம்'] },
  { frame: 654, chapter: 'growth', poster: 'growth-fruit', title: ['The promise of fruit.', 'பழங்களின் வளர்ச்சி'] },
  { frame: 693, chapter: 'care', poster: 'care', title: ['Your tree.', 'உங்கள் மரம்.'],
    accent: ['Our responsibility.', 'எங்கள் பொறுப்பு.'], eyebrow: ['Nurtured with care', 'அக்கறையுடன் பராமரிப்பு'],
    body: ['The farm team cares for the soil, irrigates as needed and monitors each tree. Your account shows the updates the team has recorded for you.', 'பண்ணைக் குழு மண்ணைப் பராமரித்து, தேவைக்கேற்ப நீர்ப்பாசனம் செய்து, மரத்தின் நலத்தைக் கண்காணிக்கிறது. உங்களுக்காகப் பதிவு செய்த தகவல்களைக் கணக்கில் காணலாம்.'], side: 'right', action: 'care' },
  { frame: 753, chapter: 'care', poster: 'tracking', title: ['Follow its journey.', 'மரத்தின் பயணத்தைத் தொடருங்கள்.'],
    body: ['Open your account for recorded care, growth and harvest updates.', 'பதிவு செய்யப்பட்ட பராமரிப்பு, வளர்ச்சி மற்றும் அறுவடைத் தகவல்களைக் கணக்கில் காணுங்கள்.'], action: 'care' },
  { frame: 788, chapter: 'visit', poster: 'visit', title: ['Memories that grow with you.', 'சில நினைவுகள் காலத்தோடு வளர்கின்றன.'],
    body: ['Walk the orchard together. Ask the team about available dates and farm access for your family.', 'குடும்பத்துடன் தோட்டத்தைச் சுற்றிப் பாருங்கள். வருகைக்கான நாட்களையும் அனுமதியையும் எங்கள் குழுவிடம் கேட்டறியுங்கள்.'], action: 'visit' },
  { frame: 835, chapter: 'visit', poster: 'visit', title: ['A moment to remember.', 'நினைவில் நிற்கும் ஒரு தருணம்.'],
    side: 'right', action: 'visit' },
  { frame: 880, chapter: 'harvest', poster: 'harvest', title: ['Nature’s beautiful reward.', 'அறுவடைத் திருவிழா'],
    eyebrow: ['Harvested with care', 'அக்கறையுடன் அறுவடை'], side: 'right' },
  { frame: 941, chapter: 'harvest', poster: 'harvest', title: ['Your tree.', 'உங்கள் மரம்.'],
    accent: ['Your harvest.', 'உங்கள் அறுவடை.'],
    body: ['The seasonal harvest follows your plan. Timing and quantity depend on growing conditions.', 'பருவ அறுவடை உங்கள் திட்டத்தைப் பொறுத்தது. காலமும் அளவும் இயற்கையான வளர்ப்பு நிலைமைகளைப் பொறுத்தவை.'], side: 'right', action: 'harvest' },
  { frame: 1005, chapter: 'delivery', poster: 'delivery', title: ['From our orchard…', 'எங்கள் தோட்டத்திலிருந்து…'],
    accent: ['To your home.', 'உங்கள் இல்லத்திற்கு.'],
    body: ['When your plan includes delivery, the team prepares your seasonal fruit for its journey to your door.', 'உங்கள் திட்டத்தில் விநியோகம் இருந்தால், பருவப் பழங்களை இல்லத்திற்கு அனுப்பக் குழு தயார்செய்யும்.'], action: 'delivery' },
  { frame: 1124, chapter: 'delivery', poster: 'doorstep', title: ['Delivered with care.', 'அக்கறையுடன் உங்கள் வாசலுக்கு.'], side: 'right' },
  { frame: 1159, chapter: 'delivery', poster: 'family', title: ['More than fruit.', 'பழங்களைத் தாண்டி.'],
    accent: ['Happiness to share.', 'பகிர்ந்துகொள்ளும் மகிழ்ச்சி.'], action: 'delivery' },
  { frame: 1305, chapter: 'closing', poster: 'closing', title: ['Your tree.', 'உங்கள் மரம்.'],
    middle: ['Your harvest.', 'உங்கள் அறுவடை.'],
    accent: ['Your happiness.', 'உங்கள் மகிழ்ச்சி.'],
    body: ['Your journey with nature starts here.', 'இயற்கையுடனான உங்கள் பயணம் இங்கே தொடங்குகிறது.'], side: 'center', action: 'closing' },
];
