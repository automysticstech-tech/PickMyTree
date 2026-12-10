export type Localized = readonly [english: string, tamil: string];

export type Scene = {
  id: string;
  media: string;
  source?: readonly [start: number, end: number];
  heading: Localized;
  label: Localized;
  body: Localized;
  cta?: { label: Localized; href: string };
  alignment?: 'left' | 'right' | 'center';
};

export const opening = {
  id: 'opening', media: 'opening', source: [0, 3.5],
  label: ['Rooted in Tamil Nadu', 'தமிழ்நாட்டின் மண்ணில்'],
  heading: ['A tree of your own.', 'உங்களுக்கென ஒரு மரம்…'],
  body: ['Choose your favourite fruit tree, follow its journey and share the happiness of your own harvest.', 'உங்களுக்குப் பிடித்த பழமரத்தைத் தேர்ந்தெடுத்து, அதன் வளர்ச்சியைப் பின்தொடர்ந்து, அறுவடையின் மகிழ்ச்சியைப் பகிருங்கள்.'],
  cta: { label: ['Pick Your Tree', 'உங்கள் மரத்தைத் தேர்வுசெய்க'], href: '/adopt' },
} satisfies Scene;

export const selection = {
  id: 'choose', media: 'selection', source: [0, 6],
  label: ['Tree selection', 'மரத் தேர்வு'],
  heading: ['Choose your favourite tree.', 'உங்களுக்குப் பிடித்த மரத்தைத் தேர்ந்தெடுங்கள்.'],
  body: ['Explore the orchard tree by tree. See each variety and its farm, then compare eligible annual or seasonal plans. Each plan states its duration and harvest terms.', 'தோட்டத்தில் உள்ள மரங்களையும் அவற்றின் வகைகளையும் பண்ணைகளையும் பாருங்கள். கிடைக்கும் ஆண்டு அல்லது பருவத் திட்டங்களையும் ஒப்பிடுங்கள். ஒவ்வொரு திட்டத்திலும் கால அளவும் அறுவடை விதிகளும் குறிப்பிடப்பட்டுள்ளன.'],
} satisfies Scene;

export const identity = {
  id: 'identity', media: 'identity', source: [10.958333, 14.958333], alignment: 'right',
  label: ['Tree Passport', 'மரப் பதிவேடு'],
  heading: ['One tree. One unique identity.', 'உங்கள் மரத்தின் தனி அடையாளம்.'],
  body: ['Every listed tree has its own code and public profile. Once an adoption is active, sign in to see available care notes, growth photos and harvest records in your private Tree Passport.', 'பட்டியலிலுள்ள ஒவ்வொரு மரத்திற்கும் தனிக் குறியீடும் பொதுப் பக்கமும் உண்டு. தத்தெடுப்பு செயல்பட்டதும், பராமரிப்புக் குறிப்புகள், வளர்ச்சிப் படங்கள், அறுவடைப் பதிவுகளை உங்கள் தனிப்பட்ட மரப் பதிவேட்டில் காணலாம்.'],
  cta: { label: ['Explore Tree Passport', 'மரப் பதிவேட்டை அறியுங்கள்'], href: '/tree-passport' },
} satisfies Scene;

export const growth = {
  id: 'growth', media: 'growth',
  label: ['A mango tree’s life', 'மாமரத்தின் வாழ்வு'],
  heading: ['The beauty of growth.', 'வளர்ச்சியின் அழகு'],
  body: ['From seed to canopy takes years. Your plan covers its stated seasonal term.', 'விதையிலிருந்து முழு மரமாக வளர பல ஆண்டுகள் ஆகும். உங்கள் திட்டம் அதில் குறிப்பிடப்பட்ட பருவக் காலத்திற்குப் பொருந்தும்.'],
} satisfies Scene;

export const growthDuration = 190 / 24;

// Times are relative to the edited growth clip, at 24 frames per second.
export const growthStages = [
  { time: 0, label: ['Seed', 'விதை'] },
  { time: 0.50, label: ['Root formation', 'வேர் உருவாகுதல்'] },
  { time: 1.25, label: ['Young shoot', 'இளம் தளிர்'] },
  { time: 1.83, label: ['Growing tree', 'மரத்தின் வளர்ச்சி'] },
  { time: 2.75, label: ['Mature tree', 'முழுமையான மரம்'] },
  { time: 3.75, label: ['Flowering', 'பூக்கும் பருவம்'] },
  { time: 6.29, label: ['Fruit development', 'பழங்களின் வளர்ச்சி'] },
  { time: 6.83, label: ['Mangoes on the branch', 'கிளையில் மாம்பழங்கள்'] },
] satisfies { time: number; label: Localized }[];

export const care = {
  id: 'care', media: 'care', source: [4.9, 7.416667],
  label: ['Professional tree care', 'தொழில்முறை மரப் பராமரிப்பு'],
  heading: ['Your tree. Our responsibility.', 'உங்கள் மரம்… எங்கள் பொறுப்பு.'],
  body: ['The farm team tends the soil, monitors tree health and records seasonal progress. Sign in to see the photographs and care updates available for your tree.', 'பண்ணைக் குழு மண்ணைப் பராமரித்து, மரத்தின் ஆரோக்கியத்தைக் கண்காணித்து, பருவ வளர்ச்சியைப் பதிவு செய்கிறது. உங்கள் மரத்திற்கான படங்களையும் பராமரிப்புத் தகவல்களையும் உள்நுழைந்து பாருங்கள்.'],
  cta: { label: ['Open my portal', 'என் கணக்கைத் திறக்கவும்'], href: '/portal' },
} satisfies Scene;

export const visit = {
  id: 'visit', media: 'visit', source: [2.95, 6.791667], alignment: 'right',
  label: ['An orchard visit', 'தோட்டப் பயணம்'],
  heading: ['Create memories that grow with you.', 'குடும்பத்துடன் ஒரு சந்திப்பு'],
  body: ['Bring the family closer to the place your fruit grows. Ask our team about dates and farm access for an orchard visit.', 'உங்கள் பழங்கள் வளரும் இடத்தைக் குடும்பத்துடன் அறிந்துகொள்ளுங்கள். தோட்டப் பயணத்திற்கான நாட்களையும் அனுமதியையும் எங்கள் குழுவிடம் கேட்டறியுங்கள்.'],
  cta: { label: ['Plan your orchard visit', 'தோட்டப் பயணத்தைத் திட்டமிடுங்கள்'], href: '/contact?kind=visit' },
} satisfies Scene;

export const harvest = {
  id: 'harvest', media: 'harvest', source: [6.791667, 11.958333],
  label: ['Seasonal harvest', 'பருவ அறுவடை'],
  heading: ['Your tree. Your harvest.', 'அறுவடைத் திருவிழா'],
  body: ['When the fruit is ready, the farm team picks and records the harvest. Timing and quantities depend on growing conditions and the terms of your plan.', 'பழங்கள் தயாரானதும், பண்ணைக் குழு அவற்றைப் பறித்து அறுவடையைப் பதிவு செய்கிறது. காலமும் அளவும் வளர்ப்பு நிலைமைகளையும் உங்கள் திட்ட விதிகளையும் பொறுத்தது.'],
  cta: { label: ['See how harvest works', 'அறுவடை முறையை அறியுங்கள்'], href: '/how-it-works' },
} satisfies Scene;

export const delivery = {
  id: 'delivery', media: 'basket',
  label: ['From orchard to home', 'தோட்டத்திலிருந்து உங்கள் இல்லத்திற்கு'],
  heading: ['Grown with care. Shared with love.', 'அக்கறையுடன் வளர்த்து, அன்புடன் பகிர்வோம்.'],
  body: ['When your plan includes delivery, the orchard prepares your seasonal fruit for its journey to your door. See your options and any available fulfilment updates in your account.', 'உங்கள் திட்டத்தில் விநியோகம் இருந்தால், பருவப் பழங்கள் இல்லம் வந்து சேர தோட்டத்தில் தயார்செய்யப்படும். கிடைக்கும் சேவைத் தகவல்களை உங்கள் கணக்கில் பாருங்கள்.'],
  cta: { label: ['See my fulfilment updates', 'எனது சேவைத் தகவல்கள்'], href: '/portal' },
} satisfies Scene;

export const closing = {
  id: 'closing', media: 'closing', alignment: 'center',
  label: ['Pick My Tree', 'Pick My Tree'],
  heading: ['Your tree. Your harvest. Your happiness.', 'உங்கள் மரம். உங்கள் அறுவடை. உங்கள் மகிழ்ச்சி.'],
  body: ['More than fruit, a chance for your family to share a season with nature.', 'பழங்களைத் தாண்டி, உங்கள் குடும்பம் இயற்கையுடன் ஒரு பருவத்தைப் பகிரும் வாய்ப்பு.'],
  cta: { label: ['Pick your tree today', 'இன்றே உங்கள் மரத்தைத் தேர்வுசெய்க'], href: '/adopt' },
} satisfies Scene;

export const mediaUrl = (name: string, extension: string) => `${import.meta.env.BASE_URL}cinema/${name}.${extension}`;

export function stageAt(seconds: number) {
  return growthStages.findLastIndex((stage) => seconds >= stage.time);
}
