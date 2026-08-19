export const MOCK_NATIONWIDE_ORGS = [
  // Andhra Pradesh
  { id: 101, type: 'govt', name: 'AP Pollution Control Board', city: 'Vijayawada', coordinates: [16.5062, 80.6480], icon: 'building', description: 'Monitoring environmental standards across Andhra Pradesh.', website: 'https://pcb.ap.gov.in', contact: 'contact@pcb.ap.gov.in' },
  { id: 102, type: 'ngo', name: '[Placeholder] Green Andhra Initiative', city: 'Visakhapatnam', coordinates: [17.6868, 83.2185], icon: 'leaf', description: 'Coastal cleanup and afforestation.', activity: 'Beach cleanup this weekend', website: '#', contact: 'hello@greenandhra.org' },
  { id: 103, type: 'community', name: '[Placeholder] Vizag Eco Warriors', city: 'Visakhapatnam', coordinates: [17.72, 83.3], icon: 'users', description: 'Community led plastic reduction.', website: '#', contact: 'eco@vizag.org' },

  // Arunachal Pradesh
  { id: 201, type: 'municipal', name: 'Itanagar Municipal Council', city: 'Itanagar', coordinates: [27.0844, 93.6053], icon: 'building', description: 'City waste management division.', website: '#', contact: 'imc@itanagar.gov' },
  { id: 202, type: 'ngo', name: '[Placeholder] Himalayan Flora Trust', city: 'Tawang', coordinates: [27.5861, 91.8596], icon: 'leaf', description: 'Protecting alpine biodiversity.', website: '#', contact: 'flora@himalayatrust.org' },

  // Assam
  { id: 301, type: 'govt', name: 'Assam Forest Department', city: 'Guwahati', coordinates: [26.1445, 91.7362], icon: 'tree-pine', description: 'Managing state reserves and wildlife.', website: '#', contact: 'forest@assam.gov' },
  { id: 302, type: 'community', name: '[Placeholder] Brahmaputra Clean River', city: 'Dibrugarh', coordinates: [27.4728, 94.9120], icon: 'droplet', description: 'Local initiative keeping the river banks clean.', website: '#', contact: 'river@assam.org' },

  // Bihar
  { id: 401, type: 'ngo', name: '[Placeholder] Bihar Eco Network', city: 'Patna', coordinates: [25.5941, 85.1376], icon: 'leaf', description: 'Promoting sustainable farming practices.', website: '#', contact: 'info@bihareco.org' },
  { id: 402, type: 'municipal', name: 'Patna Municipal Corp - Waste Div', city: 'Patna', coordinates: [25.6, 85.15], icon: 'building', description: 'Solid waste management head office.', website: '#', contact: 'swm@patnacity.gov' },

  // Chhattisgarh
  { id: 501, type: 'ngo', name: '[Placeholder] Bastar Forest Keepers', city: 'Jagdalpur', coordinates: [19.0760, 82.0238], icon: 'tree-pine', description: 'Tribal community conservation efforts.', website: '#', contact: 'bastar@forest.org' },
  { id: 502, type: 'govt', name: 'CG Env Conservation Board', city: 'Raipur', coordinates: [21.2514, 81.6296], icon: 'building', description: 'State environment regulatory body.', website: '#', contact: 'cgecb@cg.gov' },

  // Goa
  { id: 601, type: 'community', name: '[Placeholder] Goa Beach Cleaners', city: 'Panaji', coordinates: [15.4909, 73.8278], icon: 'users', description: 'Weekly citizen beach cleanups.', activity: 'Miramar beach drive', website: '#', contact: 'goa@beachclean.in' },
  { id: 602, type: 'municipal', name: 'Panaji City Waste Management', city: 'Panaji', coordinates: [15.5, 73.85], icon: 'building', description: 'City level recycling coordination.', website: '#', contact: 'waste@panaji.gov' },

  // Gujarat
  { id: 701, type: 'ngo', name: '[Placeholder] Gujarat Green Cover', city: 'Ahmedabad', coordinates: [23.0225, 72.5714], icon: 'leaf', description: 'Urban afforestation projects.', website: '#', contact: 'ggc@gujaratgreen.org' },
  { id: 702, type: 'govt', name: 'GPCB Head Office', city: 'Gandhinagar', coordinates: [23.2156, 72.6369], icon: 'building', description: 'Gujarat Pollution Control Board.', website: 'https://gpcb.gujarat.gov.in', contact: 'gpcb@gujarat.gov' },

  // Haryana
  { id: 801, type: 'ngo', name: '[Placeholder] Aravalli Biodiversity Trust', city: 'Gurugram', coordinates: [28.4595, 77.0266], icon: 'tree-pine', description: 'Protecting the Aravalli hills.', activity: 'Nature walk & seed bombing', website: '#', contact: 'aravalli@trust.in' },
  { id: 802, type: 'municipal', name: 'Faridabad Waste Management', city: 'Faridabad', coordinates: [28.4089, 77.3178], icon: 'building', description: 'Municipal recycling division.', website: '#', contact: 'fmc@faridabad.gov' },

  // Himachal Pradesh
  { id: 901, type: 'community', name: '[Placeholder] Himalayan Waste Warriors', city: 'Dharamshala', coordinates: [32.2190, 76.3234], icon: 'users', description: 'Cleaning mountain trails.', website: '#', contact: 'wastewarriors@hp.org' },
  { id: 902, type: 'govt', name: 'HP Forest Department', city: 'Shimla', coordinates: [31.1048, 77.1734], icon: 'tree-pine', description: 'State forestry and conservation.', website: '#', contact: 'forest@hp.gov' },

  // Jharkhand
  { id: 1001, type: 'ngo', name: '[Placeholder] Jharkhand Green Mines', city: 'Ranchi', coordinates: [23.3441, 85.3096], icon: 'leaf', description: 'Post-mining land restoration.', website: '#', contact: 'greenmines@jharkhand.org' },
  { id: 1002, type: 'municipal', name: 'Ranchi Municipal Eco Hub', city: 'Ranchi', coordinates: [23.35, 85.32], icon: 'building', description: 'City eco-waste center.', website: '#', contact: 'rmc@ranchi.gov' },

  // Karnataka
  { id: 1101, type: 'community', name: '[Placeholder] Bengaluru Lakes Trust', city: 'Bengaluru', coordinates: [12.9716, 77.5946], icon: 'droplet', description: 'Restoring local water bodies.', activity: 'Lake cleanup drive', website: '#', contact: 'lakes@bengaluru.org' },
  { id: 1102, type: 'govt', name: 'KSPCB', city: 'Bengaluru', coordinates: [12.98, 77.6], icon: 'building', description: 'Karnataka State Pollution Control Board.', website: 'https://kspcb.karnataka.gov.in', contact: 'kspcb@karnataka.gov' },

  // Kerala
  { id: 1201, type: 'ngo', name: '[Placeholder] Kerala Backwaters Trust', city: 'Kochi', coordinates: [9.9312, 76.2673], icon: 'droplet', description: 'Preserving aquatic ecosystems.', website: '#', contact: 'backwaters@kerala.org' },
  { id: 1202, type: 'municipal', name: 'Trivandrum Eco Div', city: 'Thiruvananthapuram', coordinates: [8.5241, 76.9366], icon: 'building', description: 'Zero waste city initiative.', website: '#', contact: 'zerowaste@tvm.gov' },

  // Madhya Pradesh (existing + new)
  { id: 1301, type: 'ngo', name: 'Green Earth Foundation', city: 'Bhopal', coordinates: [23.2599, 77.4126], icon: 'leaf', description: 'Local NGO planting trees.', activity: 'Tree plantation drive', website: '#', contact: 'contact@gef.org' },
  { id: 1302, type: 'govt', name: 'MP Pollution Control Board', city: 'Bhopal', coordinates: [23.25, 77.4], icon: 'building', description: 'Govt agency monitoring pollution.', website: '#', contact: 'info@mppcb.gov' },
  { id: 1303, type: 'municipal', name: 'Indore Clean City Mission', city: 'Indore', coordinates: [22.7196, 75.8577], icon: 'star', description: 'India\'s cleanest city operations hub.', website: '#', contact: 'imc@indore.gov' },

  // Maharashtra
  { id: 1401, type: 'ngo', name: '[Placeholder] Mumbai Beach Cleanup', city: 'Mumbai', coordinates: [19.0760, 72.8777], icon: 'users', description: 'Citizen-led beach cleanup.', activity: 'Versova cleanup', website: '#', contact: 'mumbai@cleanup.org' },
  { id: 1402, type: 'govt', name: 'MPCB', city: 'Mumbai', coordinates: [19.08, 72.88], icon: 'building', description: 'Maharashtra Pollution Control Board.', website: 'https://mpcb.gov.in', contact: 'mpcb@mah.gov' },
  { id: 1403, type: 'community', name: '[Placeholder] Pune Green Hills', city: 'Pune', coordinates: [18.5204, 73.8567], icon: 'tree-pine', description: 'Urban hill afforestation.', website: '#', contact: 'greenhills@pune.org' },

  // Manipur
  { id: 1501, type: 'community', name: '[Placeholder] Loktak Lake Keepers', city: 'Imphal', coordinates: [24.8170, 93.9368], icon: 'droplet', description: 'Conserving the floating lake.', website: '#', contact: 'loktak@manipur.org' },

  // Meghalaya
  { id: 1601, type: 'ngo', name: '[Placeholder] Shillong Pine Trust', city: 'Shillong', coordinates: [25.5788, 91.8933], icon: 'tree-pine', description: 'Forest conservation in East Khasi Hills.', website: '#', contact: 'pine@shillong.org' },

  // Mizoram
  { id: 1701, type: 'municipal', name: 'Aizawl Waste Management', city: 'Aizawl', coordinates: [23.7271, 92.7176], icon: 'building', description: 'Hill city solid waste mgmt.', website: '#', contact: 'awm@aizawl.gov' },

  // Nagaland
  { id: 1801, type: 'community', name: '[Placeholder] Kohima Eco Club', city: 'Kohima', coordinates: [25.6751, 94.1086], icon: 'users', description: 'Youth club for environmental awareness.', website: '#', contact: 'eco@kohima.org' },

  // Odisha
  { id: 1901, type: 'govt', name: 'Odisha Coastal Protection', city: 'Bhubaneswar', coordinates: [20.2961, 85.8245], icon: 'shield', description: 'Protecting mangroves and coastlines.', website: '#', contact: 'coastal@odisha.gov' },
  { id: 1902, type: 'ngo', name: '[Placeholder] Olive Ridley Trust', city: 'Puri', coordinates: [19.8135, 85.8312], icon: 'leaf', description: 'Turtle conservation NGO.', website: '#', contact: 'turtles@odisha.org' },

  // Punjab
  { id: 2001, type: 'ngo', name: '[Placeholder] Punjab Organic Farmers', city: 'Ludhiana', coordinates: [30.9010, 75.8573], icon: 'leaf', description: 'Promoting pesticide-free farming.', website: '#', contact: 'organic@punjab.org' },
  { id: 2002, type: 'govt', name: 'PPCB', city: 'Patiala', coordinates: [30.3398, 76.3869], icon: 'building', description: 'Punjab Pollution Control Board.', website: '#', contact: 'ppcb@punjab.gov' },

  // Rajasthan
  { id: 2101, type: 'ngo', name: '[Placeholder] Desert Oasis Project', city: 'Jaipur', coordinates: [26.9124, 75.7873], icon: 'sun', description: 'Water harvesting in arid regions.', website: '#', contact: 'oasis@rajasthan.org' },
  { id: 2102, type: 'municipal', name: 'Jodhpur Clean Tech', city: 'Jodhpur', coordinates: [26.2389, 73.0243], icon: 'building', description: 'Solar and waste initiatives.', website: '#', contact: 'cleantech@jodhpur.gov' },

  // Sikkim
  { id: 2201, type: 'govt', name: 'Sikkim Organic Mission', city: 'Gangtok', coordinates: [27.3389, 88.6065], icon: 'leaf', description: 'State-run organic farming initiative.', website: '#', contact: 'organic@sikkim.gov' },

  // Tamil Nadu
  { id: 2301, type: 'community', name: '[Placeholder] Chennai River Cleanup', city: 'Chennai', coordinates: [13.0827, 80.2707], icon: 'droplet', description: 'Cooum river restoration volunteers.', website: '#', contact: 'cooum@chennai.org' },
  { id: 2302, type: 'govt', name: 'TNPCB', city: 'Chennai', coordinates: [13.08, 80.27], icon: 'building', description: 'Tamil Nadu Pollution Control Board.', website: 'https://tnpcb.gov.in', contact: 'tnpcb@tn.gov' },
  { id: 2303, type: 'ngo', name: '[Placeholder] Nilgiris Biosphere Trust', city: 'Ooty', coordinates: [11.4100, 76.6950], icon: 'tree-pine', description: 'Protecting the Western Ghats.', website: '#', contact: 'nilgiris@trust.org' },

  // Telangana
  { id: 2401, type: 'municipal', name: 'GHMC Eco Wing', city: 'Hyderabad', coordinates: [17.3850, 78.4867], icon: 'building', description: 'Greater Hyderabad Municipal Corp.', website: '#', contact: 'eco@ghmc.gov' },
  { id: 2402, type: 'ngo', name: '[Placeholder] Hyderabad Lakes Init', city: 'Hyderabad', coordinates: [17.4, 78.5], icon: 'droplet', description: 'Lake rejuvenation NGO.', website: '#', contact: 'lakes@hyd.org' },

  // Tripura
  { id: 2501, type: 'community', name: '[Placeholder] Agartala Green Youth', city: 'Agartala', coordinates: [23.8315, 91.2868], icon: 'users', description: 'Youth environmental awareness.', website: '#', contact: 'youth@agartala.org' },

  // Uttar Pradesh
  { id: 2601, type: 'ngo', name: '[Placeholder] Ganga Action Parivar', city: 'Varanasi', coordinates: [25.3176, 82.9739], icon: 'droplet', description: 'River Ganga cleanup and preservation.', website: '#', contact: 'ganga@action.org' },
  { id: 2602, type: 'govt', name: 'UPPCB', city: 'Lucknow', coordinates: [26.8467, 80.9462], icon: 'building', description: 'Uttar Pradesh Pollution Control Board.', website: '#', contact: 'uppcb@up.gov' },
  { id: 2603, type: 'municipal', name: 'Noida Waste Mgmt', city: 'Noida', coordinates: [28.5355, 77.3910], icon: 'building', description: 'Municipal solid waste division.', website: '#', contact: 'waste@noida.gov' },

  // Uttarakhand
  { id: 2701, type: 'ngo', name: '[Placeholder] Himalayan Action Trust', city: 'Dehradun', coordinates: [30.3165, 78.0322], icon: 'tree-pine', description: 'Mountain ecology preservation.', website: '#', contact: 'himalaya@trust.org' },
  { id: 2702, type: 'community', name: '[Placeholder] Rishikesh Clean Trails', city: 'Rishikesh', coordinates: [30.0869, 78.2676], icon: 'users', description: 'Keeping hiking trails plastic-free.', website: '#', contact: 'trails@rishikesh.org' },

  // West Bengal
  { id: 2801, type: 'govt', name: 'WBPCB', city: 'Kolkata', coordinates: [22.5726, 88.3639], icon: 'building', description: 'West Bengal Pollution Control Board.', website: 'https://wbpcb.gov.in', contact: 'wbpcb@wb.gov' },
  { id: 2802, type: 'ngo', name: '[Placeholder] Sunderbans Mangrove Trust', city: 'Sundarbans', coordinates: [21.9497, 89.1833], icon: 'leaf', description: 'Mangrove plantation and tiger habitat.', website: '#', contact: 'mangrove@sunderbans.org' },

  // UTs: Andaman & Nicobar
  { id: 2901, type: 'ngo', name: '[Placeholder] Andaman Reef Savers', city: 'Port Blair', coordinates: [11.6234, 92.7265], icon: 'droplet', description: 'Coral reef conservation.', website: '#', contact: 'reefs@andaman.org' },

  // UTs: Chandigarh
  { id: 3001, type: 'municipal', name: 'Chandigarh Green City', city: 'Chandigarh', coordinates: [30.7333, 76.7794], icon: 'building', description: 'City administration eco initiatives.', website: '#', contact: 'green@chandigarh.gov' },

  // UTs: Dadra & Nagar Haveli and Daman & Diu
  { id: 3101, type: 'community', name: '[Placeholder] Daman Coast Cleanup', city: 'Daman', coordinates: [20.3974, 72.8328], icon: 'users', description: 'Coastal cleanup community.', website: '#', contact: 'coast@daman.org' },

  // UTs: Delhi
  { id: 3201, type: 'govt', name: 'DPCC', city: 'New Delhi', coordinates: [28.6139, 77.2090], icon: 'building', description: 'Delhi Pollution Control Committee.', website: 'https://dpcc.delhigovt.nic.in', contact: 'dpcc@delhi.gov' },
  { id: 3202, type: 'ngo', name: '[Placeholder] Delhi Smog Action', city: 'New Delhi', coordinates: [28.62, 77.22], icon: 'wind', description: 'Advocacy for clean air.', activity: 'Air quality monitoring drive', website: '#', contact: 'smog@delhiaction.org' },

  // UTs: Jammu & Kashmir
  { id: 3301, type: 'ngo', name: '[Placeholder] Dal Lake Conservation', city: 'Srinagar', coordinates: [34.0837, 74.7973], icon: 'droplet', description: 'Restoring Dal lake ecology.', website: '#', contact: 'dal@jk.org' },

  // UTs: Ladakh
  { id: 3401, type: 'ngo', name: '[Placeholder] Ladakh Ice Stupa Project', city: 'Leh', coordinates: [34.1526, 77.5771], icon: 'snowflake', description: 'Artificial glaciers for water conservation.', website: '#', contact: 'icestupa@ladakh.org' },

  // UTs: Lakshadweep
  { id: 3501, type: 'community', name: '[Placeholder] Lakshadweep Ocean Keepers', city: 'Kavaratti', coordinates: [10.5667, 72.6167], icon: 'droplet', description: 'Marine life protection.', website: '#', contact: 'ocean@lakshadweep.org' },

  // UTs: Puducherry
  { id: 3601, type: 'municipal', name: 'Pondy Eco City', city: 'Puducherry', coordinates: [11.9416, 79.8083], icon: 'building', description: 'Municipal solid waste management.', website: '#', contact: 'eco@pondy.gov' }
];
