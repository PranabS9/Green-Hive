/**
 * TEMPORARY MOCK DATA MODULE
 * ============================================================================
 * IMPORTANT: This file contains temporary fallback data used ONLY when the
 * backend API is not connected or during offline development.
 * 
 * Once your backend is connected, these mock fallbacks can be safely modified
 * or removed without changing any UI component.
 * ============================================================================
 */

export const DEMO_CREDENTIALS = {
  username: 'admin',
  password: 'admin',
};

export const DEMO_USER = {
  id: 'usr_admin',
  name: 'Admin Member',
  username: 'admin',
  hostel: 'Hostel Block C, Room 102',
  points: 340,
  recycled: 18,
  donated: 5,
  quizScore: 90,
  streak: 5,
  lastActionDate: new Date().toISOString().slice(0, 10),
  avatar: 'leaf',
  badges: ['quiz-master', 'eco-pioneer', 'streak-champ'],
};

export const MOCK_USER = {
  id: 'usr_default',
  name: 'Alex Johnson',
  username: 'alexj',
  hostel: 'Hostel Block C, Room 102',
  points: 340,
  recycled: 18,
  donated: 5,
  quizScore: 90,
  streak: 5,
  lastActionDate: new Date().toISOString().slice(0, 10),
  avatar: 'leaf',
  badges: ['quiz-master', 'eco-pioneer'],
};

export const MOCK_LEADERBOARD = [
  {
    id: 'usr_arjun',
    name: 'Arjun K.',
    hostel: 'Hostel Block B',
    points: 420,
    recycled: 24,
    donated: 8,
    avatar: 'sprout',
  },
  {
    id: 'usr_default',
    name: 'Alex Johnson',
    hostel: 'Hostel Block C',
    points: 340,
    recycled: 18,
    donated: 5,
    avatar: 'leaf',
  },
  {
    id: 'usr_neha',
    name: 'Neha S.',
    hostel: 'Hostel Block A',
    points: 290,
    recycled: 14,
    donated: 3,
    avatar: 'trophy',
  },
  {
    id: 'usr_rahul',
    name: 'Rahul M.',
    hostel: 'Hostel Block D',
    points: 210,
    recycled: 11,
    donated: 2,
    avatar: 'flame',
  },
  {
    id: 'usr_priya',
    name: 'Priya D.',
    hostel: 'Hostel Block B',
    points: 175,
    recycled: 9,
    donated: 1,
    avatar: 'globe',
  },
];

export const MOCK_ITEMS = [
  {
    id: 'item_1',
    title: 'Engineering Physics Textbook',
    category: 'Other',
    condition: 'Good',
    description: '1st year Engineering Physics textbook. Clean pages, no highlights. Great for ME/CS/EE students!',
    pickup: 'Hostel Block C, Room 102',
    distance: '0.4 km',
    postedBy: 'Arjun K.',
    userId: 'usr_arjun',
    avatar: 'AK',
    postedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    photo: null,
    emoji: 'book',
  },
  {
    id: 'item_2',
    title: 'Mini Fridge (Cold & Working)',
    category: 'Other',
    condition: 'Good',
    description: 'Compact dorm fridge. Works perfectly fine to keep drinks and food cold.',
    pickup: 'Hostel Block A, Room 304',
    distance: '0.9 km',
    postedBy: 'Neha S.',
    userId: 'usr_neha',
    avatar: 'NS',
    postedAt: new Date(Date.now() - 86400000).toISOString(),
    photo: null,
    emoji: 'package',
  },
  {
    id: 'item_3',
    title: 'Campus Tech Fest Hoodie (Size M)',
    category: 'Clothes',
    condition: 'Good',
    description: 'Unisex size medium. Clean, washed, and soft cotton fleece.',
    pickup: 'Library Steps / Cafe',
    distance: '0.2 km',
    postedBy: 'Rahul M.',
    userId: 'usr_rahul',
    avatar: 'RM',
    postedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    photo: null,
    emoji: 'shirt',
  },
  {
    id: 'item_4',
    title: 'Running Shoes — Size UK 8',
    category: 'Shoes',
    condition: 'Good',
    description: 'Comfortable sports shoes with plenty of grip left. Clean soles.',
    pickup: 'Sports Complex Gate 2',
    distance: '0.7 km',
    postedBy: 'Priya D.',
    userId: 'usr_priya',
    avatar: 'PD',
    postedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    photo: null,
    emoji: 'footprints',
  },
];

export const MOCK_THREADS = [
  {
    id: 'thread_1',
    itemId: 'item_1',
    itemTitle: 'Engineering Physics Textbook',
    participantName: 'Arjun K.',
    participantAvatar: 'AK',
    unreadCount: 1,
    messages: [
      {
        id: 'msg_1',
        from: 'me',
        text: 'Hi Arjun! Is the Engineering Physics textbook still available for pickup?',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'msg_2',
        from: 'other',
        text: 'Hey! Yes, definitely. I can meet you near the cafeteria around 5 PM.',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
      },
    ],
  },
];

export const MOCK_STATS = {
  mealsAvailable: 8,
  totalRecycled: 1420,
  totalCo2SavedKg: 3250,
  activeUsers: 84,
};

export const MOCK_SORTING_CATEGORIES = [
  {
    id: 'paper',
    label: 'Paper & Cardboard',
    emoji: 'package',
    color: '#1E88E5',
    bgColor: 'rgba(30,136,229,0.08)',
    summary: 'The most widely recycled material — flatten, keep dry, and keep it clean.',
    accept: [
      'Newspapers & magazines',
      'Cardboard boxes (flattened)',
      'Office & printer paper',
      'Paper bags',
      'Books & notebooks (covers removed)',
      'Egg cartons',
    ],
    avoid: [
      'Greasy pizza boxes — grease ruins the pulp',
      'Tissues & paper towels — too contaminated',
      'Wax or plastic-coated paper cups',
      'Loose shredded paper — clogs machinery',
      'Carbon paper or thermal receipts',
    ],
    didYouKnow: 'Recycling 1 tonne of paper saves 17 trees, 7,000 gallons of water, and 4,100 kWh of energy.',
    cta: 'Log Paper Recycling',
    ctaCategory: 'paper',
  },
  {
    id: 'plastic',
    label: 'Plastics',
    emoji: 'flask-conical',
    color: '#00897B',
    bgColor: 'rgba(0,137,123,0.08)',
    summary: 'Check the resin code (1–7) on the bottom. Rinse clean before recycling.',
    accept: [
      'Type 1 (PET): water & soda bottles',
      'Type 2 (HDPE): milk jugs, shampoo bottles',
      'Type 5 (PP): yogurt tubs, bottle caps',
      'Clean food containers (clear)',
      'Detergent & cleaning bottles',
    ],
    avoid: [
      'Plastic bags & film (clogs sorter belts)',
      'Polystyrene / Styrofoam (Type 6)',
      'Black plastic trays (optical sorters miss them)',
      'Crisp packets & metallised films',
      'Unrinsed bottles with food residue',
    ],
    didYouKnow: 'A single plastic bottle takes 450 years to decompose in a landfill. Recycling it saves enough energy to power a 60W lightbulb for 3 hours.',
    cta: 'Log Plastic Recycling',
    ctaCategory: 'plastic',
  },
  {
    id: 'metal',
    label: 'Metals & Cans',
    emoji: 'shield',
    color: '#E65100',
    bgColor: 'rgba(230,81,0,0.08)',
    summary: 'Infinitely recyclable without quality loss. Rinse food cans before disposal.',
    accept: [
      'Aluminium drink cans',
      'Steel / tin food cans',
      'Clean aluminium foil & trays',
      'Metal bottle caps & jar lids',
      'Empty aerosol cans (fully discharged)',
      'Clean metal cookware & utensils',
    ],
    avoid: [
      'Paint cans with wet residue',
      'Gas cylinders or propane tanks',
      'Wire coat hangers (bring to dry cleaner)',
      'Batteries (belong in e-waste)',
      'Sharps, needles, or medical lancets',
    ],
    didYouKnow: 'Recycling aluminium uses 95% less energy than producing it from raw bauxite. A recycled can is back on shelves in as little as 60 days.',
    cta: 'Log Metal Recycling',
    ctaCategory: 'metal',
  },
  {
    id: 'ewaste',
    label: 'E-Waste & Electronics',
    emoji: 'zap',
    color: '#7B1FA2',
    bgColor: 'rgba(123,31,162,0.08)',
    summary: 'Never throw in regular trash. Contains valuable precious metals and hazardous toxins.',
    accept: [
      'Smartphones, tablets & chargers',
      'Laptops, desktop parts & cables',
      'AA, AAA, and rechargeable batteries',
      'Keyboards, mice & USB drives',
      'Headphones & earbuds',
      'Small appliances (kettles, irons)',
    ],
    avoid: [
      'Leaking or swollen lithium batteries',
      'CRT cathode ray monitors (need hazmat)',
      'Fluorescent light tubes (need hazardous dropoff)',
      'Smoke detectors with radioactive isotopes',
    ],
    didYouKnow: '1 million recycled mobile phones yield 35,000 lbs of copper, 772 lbs of silver, and 75 lbs of gold.',
    cta: 'Log E-Waste Dropoff',
    ctaCategory: 'ewaste',
  },
  {
    id: 'organic',
    label: 'Organic & Food Waste',
    emoji: 'sprout',
    color: '#558B2F',
    bgColor: 'rgba(85,139,47,0.08)',
    summary: 'Compostable biological material. Feeds campus community garden compost bins.',
    accept: [
      'Fruit & vegetable peelings',
      'Coffee grounds & paper coffee filters',
      'Eggshells & nut shells',
      'Tea leaves & compostable tea bags',
      'Garden trimmings & fallen leaves',
      'Plain shredded cardboard & sawdust',
    ],
    avoid: [
      'Meat, bones & fish (attracts pests)',
      'Dairy products & cheese',
      'Cooking oils & grease',
      'Pet waste / cat litter (pathogens)',
      'Plastic produce stickers (remove first)',
    ],
    didYouKnow: 'Food waste in landfills generates methane — a greenhouse gas 25x more potent than CO2. Composting completely prevents this methane formation.',
    cta: 'Log Compost Contribution',
    ctaCategory: 'organic',
  },
];

export const MOCK_ECO_TIPS = [
  { title: 'The Pizza Box Rule', body: 'Greasy pizza boxes from the cafeteria CANNOT go in the paper recycling bin. Only clean cardboard can be recycled.' },
  { title: 'Rinse Before Recycling', body: 'Food residue from takeout containers contaminates entire batches of recyclables. A quick rinse saves it all.' },
  { title: 'E-Waste Bins are for E-Waste', body: 'Do not throw old batteries, broken cables, or mice in regular trash. Drop them in the E-Waste bin near the library.' },
  { title: 'Donate Your Books', body: 'At the end of semester, do not throw away course material. List them in the Share tab for juniors.' },
  { title: 'Say No to Single-Use', body: 'Carry a reusable water bottle. Refill stations are in every hostel block and lecture hall.' },
];

export const MOCK_ENV_CITIES = [
  { id: 1, city: 'Delhi NCR', coordinates: [28.6139, 77.2090], aqi: 245, aqiSeverity: 'high', aqiLabel: 'Unhealthy', wasteLabel: '11,000 tonnes', greenCoverPct: 23, note: 'High particulate matter. Anti-smog and dust prevention active.' },
  { id: 2, city: 'Bhopal', coordinates: [23.2599, 77.4126], aqi: 120, aqiSeverity: 'medium', aqiLabel: 'Moderate', wasteLabel: '850 tonnes', greenCoverPct: 28, note: 'Upper lake watershed protection and strict single-use plastic curbs.' },
  { id: 3, city: 'Mumbai', coordinates: [19.0760, 72.8777], aqi: 142, aqiSeverity: 'medium', aqiLabel: 'Moderate', wasteLabel: '6,500 tonnes', greenCoverPct: 18, note: 'Coastal wind circulation and active civic beach cleanup drives.' },
  { id: 4, city: 'Bengaluru', coordinates: [12.9716, 77.5946], aqi: 75, aqiSeverity: 'low', aqiLabel: 'Good', wasteLabel: '4,200 tonnes', greenCoverPct: 32, note: 'Decentralized dry waste collection and lake restoration program.' },
  { id: 5, city: 'Kolkata', coordinates: [22.5726, 88.3639], aqi: 178, aqiSeverity: 'medium', aqiLabel: 'Moderate', wasteLabel: '4,500 tonnes', greenCoverPct: 15, note: 'East Kolkata Wetlands natural biological sewage filtration active.' },
  { id: 6, city: 'Chennai', coordinates: [13.0827, 80.2707], aqi: 88, aqiSeverity: 'low', aqiLabel: 'Good', wasteLabel: '5,000 tonnes', greenCoverPct: 20, note: 'Coastal eco restoration and automated e-waste recovery centers.' },
  { id: 7, city: 'Hyderabad', coordinates: [17.3850, 78.4867], aqi: 110, aqiSeverity: 'medium', aqiLabel: 'Moderate', wasteLabel: '3,800 tonnes', greenCoverPct: 25, note: 'Urban forestry belts and Musi river cleanup initiatives.' },
  { id: 8, city: 'Pune', coordinates: [18.5204, 73.8567], aqi: 95, aqiSeverity: 'low', aqiLabel: 'Good', wasteLabel: '2,100 tonnes', greenCoverPct: 29, note: 'Citizen composting wards and biodiversity hill preservation.' },
  { id: 9, city: 'Ahmedabad', coordinates: [23.0225, 72.5714], aqi: 155, aqiSeverity: 'medium', aqiLabel: 'Moderate', wasteLabel: '3,200 tonnes', greenCoverPct: 14, note: 'Sabarmati green belt buffer and real-time industrial emission monitoring.' },
  { id: 10, city: 'Jaipur', coordinates: [26.9124, 75.7873], aqi: 165, aqiSeverity: 'medium', aqiLabel: 'Moderate', wasteLabel: '1,800 tonnes', greenCoverPct: 11, note: 'Aravalli border greening and heritage quarter zero-litter program.' },
];

export const MOCK_RECYCLING_CENTERS = [
  { id: 'rec_1', name: 'Campus Green Hive Drop Hub', lat: 23.2599, lon: 77.4126, type: 'campus', note: 'E-Waste, batteries, notebooks, and textiles collection', hours: '8:00 AM - 8:00 PM', source: 'Green Hive Verified' },
  { id: 'rec_2', name: 'Delhi Central E-Waste & Plastic Depot', lat: 28.6139, lon: 77.2090, type: 'municipal', note: 'Authorized recycling center for electronics and rigid plastic', hours: '9:00 AM - 6:00 PM', source: 'CPCB Authorized' },
  { id: 'rec_3', name: 'Bandra Zero-Waste Community Center', lat: 19.0596, lon: 72.8295, type: 'community', note: 'Clothes swap & paper recycling drop point', hours: '10:00 AM - 7:00 PM', source: 'Community Initiative' },
  { id: 'rec_4', name: 'Koramangala Dry Waste Collection Centre', lat: 12.9352, lon: 77.6245, type: 'municipal', note: 'Hasiru Dala operated dry waste recovery hub', hours: '8:30 AM - 5:30 PM', source: 'BBMP Partner' },
  { id: 'rec_5', name: 'Hauz Khas Student Eco Bin', lat: 28.5494, lon: 77.2001, type: 'campus', note: 'Student managed plastic & aluminum can recycling', hours: '24/7 Access', source: 'Campus Club' },
  { id: 'rec_6', name: 'Indore Smart City Eco Station', lat: 22.7196, lon: 75.8577, type: 'municipal', note: '6-bin segregation and mechanical sorting facility', hours: '7:00 AM - 9:00 PM', source: 'Indore Municipal Corp' },
  { id: 'rec_7', name: 'Kothrud Citizen Recycling Hub', lat: 18.5074, lon: 73.8077, type: 'community', note: 'Accepts paper, e-waste, and clean plastic containers', hours: '9:00 AM - 6:00 PM', source: 'Pune Eco Cell' },
];
