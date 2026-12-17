// OpenAnimate background library — original, code-drawn SVG scenes.
// Every background is a deterministic pure function of time t (seekable):
// gentle motion (twinkling stars, drifting clouds, traffic, rain, waves)
// is computed from t, never random at render time. All scenes are drawn
// for the 1080x1920 stage and finish with a soft bottom shade + vignette
// so the character, headlines and captions stay readable on top.
// Generic sign text only ("CAFE", "MALL", "PETROL") — no brand names,
// logos or copied artwork.
//
// API:
//   BACKGROUNDS                              -> [{id,name,category,tags,blurb}]
//   backgroundSVG(id, {t, width, height, uid}) -> SVG string
//
// backgroundSVG is deliberately self-contained (all helpers inside the
// function; generated-scene specs arrive via the BG_GEN_MAP free variable,
// exactly like characters' GEN_MAP) so templates.mjs can embed it into the
// composition HTML via backgroundSVG.toString() — with only the specs a
// plan actually uses — and run it in the browser per frame.
// `uid` namespaces gradient ids when several scenes share one HTML file.
import { BG_GEN_SPECS, BG_GEN_MAP } from "./background-gen.mjs";
export { BG_GEN_SPECS, BG_GEN_MAP };

const CORE_BACKGROUNDS = [
  // Space
  { id: "galaxy", name: "Galaxy", category: "space", tags: ["stars", "spiral"], blurb: "Spiral galaxy swirling in deep space." },
  { id: "nebula", name: "Nebula", category: "space", tags: ["cloud", "purple"], blurb: "Colourful nebula clouds and stars." },
  { id: "starfield", name: "Starfield", category: "space", tags: ["night", "stars"], blurb: "Dense twinkling starfield." },
  { id: "planet-red", name: "Red Planet", category: "space", tags: ["mars-like", "planet"], blurb: "Rusty red planet with craters." },
  { id: "planet-ring", name: "Ringed Planet", category: "space", tags: ["saturn-like", "rings"], blurb: "Giant ringed planet over a small moon." },
  { id: "planet-blue", name: "Blue Planet", category: "space", tags: ["ocean", "planet"], blurb: "Ocean-blue planet with swirling clouds." },
  { id: "earth-space", name: "Earth from Space", category: "space", tags: ["earth", "orbit"], blurb: "Earth with continents, clouds and atmosphere glow." },
  { id: "moon-surface", name: "Moon Surface", category: "space", tags: ["moon", "craters"], blurb: "Standing on the moon, Earth in the black sky." },
  { id: "sun-solar", name: "Sun and Solar System", category: "space", tags: ["sun", "orbits"], blurb: "Glowing sun with orbiting planets." },
  { id: "space-station", name: "Space Station", category: "space", tags: ["station", "orbit"], blurb: "Space station with solar panels above Earth." },
  { id: "black-hole", name: "Black Hole", category: "space", tags: ["gravity", "disk"], blurb: "Black hole with a glowing accretion disk." },
  { id: "asteroids", name: "Asteroid Field", category: "space", tags: ["rocks", "belt"], blurb: "Drifting asteroids in deep space." },
  { id: "alien-planet", name: "Alien Planet", category: "space", tags: ["alien", "two-moons"], blurb: "Purple alien world with two moons and strange plants." },
  { id: "rocket-launch", name: "Rocket Launch", category: "space", tags: ["rocket", "launchpad"], blurb: "Rocket launching with smoke and fire." },
  // Places & geography
  { id: "city-day", name: "City Day", category: "places", tags: ["city", "skyline"], blurb: "Bright city skyline under a blue sky." },
  { id: "city-night", name: "City Night", category: "places", tags: ["city", "lights"], blurb: "City skyline at night with lit windows." },
  { id: "village", name: "Village", category: "places", tags: ["village", "fields"], blurb: "Small village houses among green fields." },
  { id: "town", name: "Town", category: "places", tags: ["town", "shops"], blurb: "Friendly small town main street." },
  { id: "society", name: "Housing Society", category: "places", tags: ["colony", "houses"], blurb: "Rows of neat society houses with a park." },
  { id: "suburb-street", name: "Suburb Street", category: "places", tags: ["suburb", "street"], blurb: "Quiet suburb street with houses and trees." },
  { id: "countryside", name: "Countryside", category: "places", tags: ["fields", "hills"], blurb: "Rolling countryside hills and a farmhouse." },
  { id: "landmark-tower", name: "Landmark Tower City", category: "places", tags: ["tower", "landmark"], blurb: "Romantic city with a tall lattice landmark tower." },
  { id: "mountain-town", name: "Mountain Town", category: "places", tags: ["mountains", "town"], blurb: "Town nestled under snowy mountains." },
  { id: "coastal-city", name: "Coastal City", category: "places", tags: ["sea", "city"], blurb: "City by the sea with boats and a promenade." },
  // Roads & transport
  { id: "highway", name: "Highway", category: "roads", tags: ["road", "cars"], blurb: "Highway stretching to the horizon with traffic." },
  { id: "street-lamps", name: "Street with Lamps", category: "roads", tags: ["street", "evening"], blurb: "Evening street lined with glowing lamps." },
  { id: "crossroads", name: "Crossroads", category: "roads", tags: ["junction", "traffic-light"], blurb: "City crossroads with a traffic light." },
  { id: "bridge", name: "Bridge", category: "roads", tags: ["bridge", "river"], blurb: "Suspension bridge over a river at sunset." },
  { id: "railway", name: "Railway", category: "roads", tags: ["train", "tracks"], blurb: "Train on tracks through green land." },
  { id: "airport", name: "Airport Runway", category: "roads", tags: ["plane", "runway"], blurb: "Airplane taking off from a runway." },
  { id: "bus-stop", name: "Bus Stop Street", category: "roads", tags: ["bus", "street"], blurb: "City bus at a stop on a busy street." },
  // Buildings
  { id: "skyscrapers", name: "Skyscrapers", category: "buildings", tags: ["towers", "downtown"], blurb: "Downtown towers reaching into clouds." },
  { id: "mall-outside", name: "Shopping Mall", category: "buildings", tags: ["mall", "shopping"], blurb: "Big shopping mall entrance." },
  { id: "mall-inside", name: "Inside the Mall", category: "buildings", tags: ["mall", "interior"], blurb: "Mall interior with floors, shops and escalator." },
  { id: "office-tower", name: "Office Tower", category: "buildings", tags: ["office", "glass"], blurb: "Glass office tower with a plaza." },
  { id: "school", name: "School", category: "buildings", tags: ["school", "education"], blurb: "School building with a flag and playground." },
  { id: "hospital", name: "Hospital", category: "buildings", tags: ["hospital", "health"], blurb: "Hospital building with a red cross sign." },
  { id: "mosque", name: "Mosque", category: "buildings", tags: ["mosque", "dome"], blurb: "Peaceful mosque with dome and minarets at dusk." },
  { id: "church", name: "Church", category: "buildings", tags: ["church", "steeple"], blurb: "Small church with a tall steeple." },
  { id: "temple", name: "Temple", category: "buildings", tags: ["temple", "pagoda"], blurb: "Tiered pagoda-style temple among trees." },
  { id: "stadium", name: "Stadium", category: "buildings", tags: ["sports", "stadium"], blurb: "Floodlit stadium bowl at night." },
  { id: "castle", name: "Castle", category: "buildings", tags: ["castle", "fairytale"], blurb: "Fairytale castle on a hill." },
  { id: "lighthouse", name: "Lighthouse", category: "buildings", tags: ["sea", "light"], blurb: "Lighthouse beaming over night waves." },
  { id: "construction", name: "Construction Site", category: "buildings", tags: ["crane", "building"], blurb: "Building under construction with cranes." },
  // Businesses
  { id: "petrol-pump", name: "Petrol Pump", category: "business", tags: ["fuel", "gas-station"], blurb: "Petrol pump with canopy, pumps and a car." },
  { id: "grocery-shop", name: "Grocery Shop", category: "business", tags: ["shop", "food"], blurb: "Grocery shop with fruit crates outside." },
  { id: "clothing-shop", name: "Clothing Shop", category: "business", tags: ["shop", "fashion"], blurb: "Clothing boutique with dressed mannequins." },
  { id: "electronics-shop", name: "Electronics Shop", category: "business", tags: ["shop", "gadgets"], blurb: "Electronics shop with TVs and phones in the window." },
  { id: "jewellery-shop", name: "Jewellery Shop", category: "business", tags: ["shop", "gold"], blurb: "Elegant jewellery shop with sparkling displays." },
  { id: "bakery", name: "Bakery", category: "business", tags: ["shop", "bread"], blurb: "Bakery with bread and cakes in the window." },
  { id: "pharmacy", name: "Pharmacy", category: "business", tags: ["shop", "medicine"], blurb: "Pharmacy with a green cross sign." },
  { id: "barber-shop", name: "Barber Shop", category: "business", tags: ["shop", "haircut"], blurb: "Barber shop with a striped pole." },
  { id: "cafe", name: "Cafe", category: "business", tags: ["coffee", "cafe"], blurb: "Cosy cafe with awning and outdoor tables." },
  { id: "restaurant", name: "Restaurant", category: "business", tags: ["food", "dining"], blurb: "Restaurant front with warm windows and menu board." },
  { id: "salon", name: "Beauty Salon", category: "business", tags: ["salon", "beauty"], blurb: "Beauty salon with pink styling and mirrors." },
  { id: "gym", name: "Gym", category: "business", tags: ["fitness", "weights"], blurb: "Gym interior with weights and machines." },
  { id: "garage", name: "Auto Garage", category: "business", tags: ["car", "workshop"], blurb: "Auto workshop with a car on a lift." },
  { id: "hotel", name: "Hotel", category: "business", tags: ["hotel", "stay"], blurb: "Grand hotel entrance at evening." },
  { id: "bank", name: "Bank", category: "business", tags: ["bank", "money"], blurb: "Bank building with columns and steps." },
  { id: "bazaar", name: "Bazaar Market", category: "business", tags: ["market", "stalls"], blurb: "Colourful bazaar stalls and hanging lanterns." },
  { id: "food-truck", name: "Food Truck", category: "business", tags: ["food", "truck"], blurb: "Food truck serving window with menu." },
  { id: "icecream-shop", name: "Ice Cream Shop", category: "business", tags: ["shop", "ice-cream"], blurb: "Ice cream parlour with a giant cone sign." },
  { id: "bookstore", name: "Bookstore", category: "business", tags: ["shop", "books"], blurb: "Bookstore with shelves of colourful books." },
  { id: "toy-shop", name: "Toy Shop", category: "business", tags: ["shop", "toys"], blurb: "Toy shop with balloons and teddy bears." },
  { id: "flower-shop", name: "Flower Shop", category: "business", tags: ["shop", "flowers"], blurb: "Flower shop bursting with bouquets." },
  { id: "pet-shop", name: "Pet Shop", category: "business", tags: ["shop", "pets"], blurb: "Pet shop with paw sign and puppy window." },
  // Homes & interiors
  { id: "house", name: "House", category: "home", tags: ["house", "garden"], blurb: "Cute house with garden and picket fence." },
  { id: "apartment", name: "Apartment Block", category: "home", tags: ["flats", "balconies"], blurb: "Apartment block with balconies and plants." },
  { id: "living-room", name: "Living Room", category: "home", tags: ["interior", "sofa"], blurb: "Cosy living room with sofa and TV." },
  { id: "kitchen", name: "Kitchen", category: "home", tags: ["interior", "cooking"], blurb: "Bright kitchen with cabinets and stove." },
  { id: "bedroom", name: "Bedroom", category: "home", tags: ["interior", "bed"], blurb: "Calm bedroom with a moonlit window." },
  { id: "office-room", name: "Office Room", category: "home", tags: ["interior", "desk"], blurb: "Home office with desk, laptop and shelves." },
  { id: "classroom", name: "Classroom", category: "home", tags: ["interior", "school"], blurb: "Classroom with board and desks." },
  { id: "library", name: "Library", category: "home", tags: ["interior", "books"], blurb: "Library shelves and a reading lamp." },
  { id: "kids-room", name: "Kids Room", category: "home", tags: ["interior", "toys"], blurb: "Playful kids room with toys and bunting." },
  { id: "bathroom", name: "Bathroom", category: "home", tags: ["interior", "bath"], blurb: "Fresh bathroom with tub and mirror." },
  // Nature
  { id: "beach", name: "Beach", category: "nature", tags: ["sea", "sand"], blurb: "Sunny beach with palm tree and waves." },
  { id: "forest", name: "Forest", category: "nature", tags: ["trees", "woods"], blurb: "Tall pine forest with sunbeams." },
  { id: "mountains", name: "Mountains", category: "nature", tags: ["peaks", "snow"], blurb: "Snowy mountain peaks and a lake." },
  { id: "desert", name: "Desert", category: "nature", tags: ["sand", "cactus"], blurb: "Desert dunes with cactus and blazing sun." },
  { id: "waterfall", name: "Waterfall", category: "nature", tags: ["falls", "river"], blurb: "Waterfall pouring into a misty pool." },
  { id: "farm", name: "Farm", category: "nature", tags: ["barn", "fields"], blurb: "Red barn, silo and crop fields." },
  { id: "park", name: "Park", category: "nature", tags: ["park", "trees"], blurb: "City park with path, bench and fountain." },
  { id: "snow", name: "Snowy Day", category: "nature", tags: ["winter", "snowman"], blurb: "Snow falling over pines and a snowman." },
  { id: "rain-city", name: "Rainy City", category: "nature", tags: ["rain", "city"], blurb: "Rain falling on a moody city street." },
  { id: "sunset-field", name: "Sunset Field", category: "nature", tags: ["sunset", "field"], blurb: "Golden sunset over a flower field." },
  { id: "underwater", name: "Underwater", category: "nature", tags: ["ocean", "fish"], blurb: "Underwater reef with fish and bubbles." },
  { id: "lake", name: "Lake", category: "nature", tags: ["lake", "boat"], blurb: "Calm lake with a boat and hills." },
  { id: "autumn", name: "Autumn Park", category: "nature", tags: ["fall", "leaves"], blurb: "Autumn trees with falling orange leaves." },
  { id: "jungle", name: "Jungle", category: "nature", tags: ["tropical", "vines"], blurb: "Dense jungle leaves and vines." },
  { id: "volcano", name: "Volcano", category: "nature", tags: ["lava", "island"], blurb: "Volcano erupting over an island." },
  { id: "clinic", name: "Clinic", category: "business", tags: ["shop", "cross"], blurb: "Clinic storefront with a clear sign and window display." },
  { id: "dentist", name: "Dentist", category: "business", tags: ["shop", "tooth"], blurb: "Dentist storefront with a clear sign and window display." },
  { id: "vet-clinic", name: "Vet Clinic", category: "business", tags: ["shop", "paw"], blurb: "Vet Clinic storefront with a clear sign and window display." },
  { id: "optician", name: "Optician", category: "business", tags: ["shop", "glasses"], blurb: "Optician storefront with a clear sign and window display." },
  { id: "mobile-shop", name: "Mobile Shop", category: "business", tags: ["shop", "phone"], blurb: "Mobile Shop storefront with a clear sign and window display." },
  { id: "computer-shop", name: "Computer Shop", category: "business", tags: ["shop", "laptop"], blurb: "Computer Shop storefront with a clear sign and window display." },
  { id: "furniture-shop", name: "Furniture Shop", category: "business", tags: ["shop", "sofa"], blurb: "Furniture Shop storefront with a clear sign and window display." },
  { id: "hardware-shop", name: "Hardware Shop", category: "business", tags: ["shop", "hammer"], blurb: "Hardware Shop storefront with a clear sign and window display." },
  { id: "paint-shop", name: "Paint Shop", category: "business", tags: ["shop", "bucket"], blurb: "Paint Shop storefront with a clear sign and window display." },
  { id: "bike-shop", name: "Bike Shop", category: "business", tags: ["shop", "bike"], blurb: "Bike Shop storefront with a clear sign and window display." },
  { id: "tyre-shop", name: "Tyre Shop", category: "business", tags: ["shop", "tyre"], blurb: "Tyre Shop storefront with a clear sign and window display." },
  { id: "car-wash", name: "Car Wash", category: "business", tags: ["shop", "bubbles"], blurb: "Car Wash storefront with a clear sign and window display." },
  { id: "laundry", name: "Laundry", category: "business", tags: ["shop", "washer"], blurb: "Laundry storefront with a clear sign and window display." },
  { id: "tailor", name: "Tailor", category: "business", tags: ["shop", "scissors"], blurb: "Tailor storefront with a clear sign and window display." },
  { id: "cosmetics-shop", name: "Cosmetics Shop", category: "business", tags: ["shop", "lipstick"], blurb: "Cosmetics Shop storefront with a clear sign and window display." },
  { id: "gift-shop", name: "Gift Shop", category: "business", tags: ["shop", "gift"], blurb: "Gift Shop storefront with a clear sign and window display." },
  { id: "stationery-shop", name: "Stationery Shop", category: "business", tags: ["shop", "pencil"], blurb: "Stationery Shop storefront with a clear sign and window display." },
  { id: "sports-shop", name: "Sports Shop", category: "business", tags: ["shop", "ball"], blurb: "Sports Shop storefront with a clear sign and window display." },
  { id: "shoe-shop", name: "Shoe Shop", category: "business", tags: ["shop", "shoe"], blurb: "Shoe Shop storefront with a clear sign and window display." },
  { id: "watch-shop", name: "Watch Shop", category: "business", tags: ["shop", "watch"], blurb: "Watch Shop storefront with a clear sign and window display." },
  { id: "supermarket", name: "Supermarket", category: "business", tags: ["shop", "cart"], blurb: "Supermarket storefront with a clear sign and window display." },
  { id: "photo-studio", name: "Photo Studio", category: "business", tags: ["shop", "camera"], blurb: "Photo Studio storefront with a clear sign and window display." },
  { id: "music-shop", name: "Music Shop", category: "business", tags: ["shop", "note"], blurb: "Music Shop storefront with a clear sign and window display." },
  { id: "tuition-centre", name: "Tuition Centre", category: "business", tags: ["shop", "book"], blurb: "Tuition Centre storefront with a clear sign and window display." },
  { id: "real-estate", name: "Real Estate Office", category: "business", tags: ["shop", "house"], blurb: "Real Estate Office storefront with a clear sign and window display." },
  { id: "travel-agency", name: "Travel Agency", category: "business", tags: ["shop", "plane"], blurb: "Travel Agency storefront with a clear sign and window display." },
  { id: "courier-office", name: "Courier Office", category: "business", tags: ["shop", "parcel"], blurb: "Courier Office storefront with a clear sign and window display." },
  { id: "post-office", name: "Post Office", category: "business", tags: ["shop", "envelope"], blurb: "Post Office storefront with a clear sign and window display." },
  { id: "dhaba", name: "Dhaba", category: "business", tags: ["shop", "bowl"], blurb: "Dhaba storefront with a clear sign and window display." },
  { id: "tea-stall", name: "Tea Stall", category: "business", tags: ["shop", "cup"], blurb: "Tea Stall storefront with a clear sign and window display." },
  { id: "juice-shop", name: "Juice Shop", category: "business", tags: ["shop", "juice"], blurb: "Juice Shop storefront with a clear sign and window display." },
  { id: "sweets-shop", name: "Sweets Shop", category: "business", tags: ["shop", "sweet"], blurb: "Sweets Shop storefront with a clear sign and window display." },
  { id: "meat-shop", name: "Meat Shop", category: "business", tags: ["shop", "drumstick"], blurb: "Meat Shop storefront with a clear sign and window display." },
  { id: "vegetable-market", name: "Vegetable Market", category: "business", tags: ["shop", "carrot"], blurb: "Vegetable Market storefront with a clear sign and window display." },
  { id: "fish-market", name: "Fish Market", category: "business", tags: ["shop", "fish"], blurb: "Fish Market storefront with a clear sign and window display." },
  { id: "night-market", name: "Night Market", category: "business", tags: ["shop", "lantern"], blurb: "Night Market storefront with a clear sign and window display." },
  { id: "street-food", name: "Street Food Stall", category: "business", tags: ["shop", "skewer"], blurb: "Street Food Stall storefront with a clear sign and window display." },
  { id: "rooftop-cafe", name: "Rooftop Cafe", category: "business", tags: ["shop", "cup"], blurb: "Rooftop Cafe storefront with a clear sign and window display." },
  { id: "car-showroom", name: "Car Showroom", category: "business", tags: ["venue", "showroom"], blurb: "Car Showroom scene with its own sign, props and colours." },
  { id: "warehouse", name: "Warehouse", category: "business", tags: ["venue", "warehouse"], blurb: "Warehouse scene with its own sign, props and colours." },
  { id: "factory", name: "Factory", category: "business", tags: ["venue", "factory"], blurb: "Factory scene with its own sign, props and colours." },
  { id: "wedding-hall", name: "Wedding Hall", category: "business", tags: ["venue", "wedding"], blurb: "Wedding Hall scene with its own sign, props and colours." },
  { id: "cinema", name: "Cinema", category: "business", tags: ["venue", "cinema"], blurb: "Cinema scene with its own sign, props and colours." },
  { id: "arcade", name: "Arcade", category: "business", tags: ["venue", "arcade"], blurb: "Arcade scene with its own sign, props and colours." },
  { id: "bowling-alley", name: "Bowling Alley", category: "business", tags: ["venue", "bowling"], blurb: "Bowling Alley scene with its own sign, props and colours." },
  { id: "swimming-pool", name: "Swimming Pool", category: "business", tags: ["venue", "pool"], blurb: "Swimming Pool scene with its own sign, props and colours." },
  { id: "spa", name: "Spa", category: "business", tags: ["venue", "spa"], blurb: "Spa scene with its own sign, props and colours." },
  { id: "yoga-studio", name: "Yoga Studio", category: "business", tags: ["venue", "yoga"], blurb: "Yoga Studio scene with its own sign, props and colours." },
  { id: "dance-studio", name: "Dance Studio", category: "business", tags: ["venue", "dance"], blurb: "Dance Studio scene with its own sign, props and colours." },
  { id: "police-station", name: "Police Station", category: "business", tags: ["venue", "police"], blurb: "Police Station scene with its own sign, props and colours." },
  { id: "fire-station", name: "Fire Station", category: "business", tags: ["venue", "fire"], blurb: "Fire Station scene with its own sign, props and colours." },
  { id: "cafe-inside", name: "Inside a Cafe", category: "business", tags: ["venue", "cafein"], blurb: "Inside a Cafe scene with its own sign, props and colours." },
  { id: "salon-inside", name: "Inside a Salon", category: "business", tags: ["venue", "salonin"], blurb: "Inside a Salon scene with its own sign, props and colours." },
  { id: "bakery-inside", name: "Inside a Bakery", category: "business", tags: ["venue", "bakeryin"], blurb: "Inside a Bakery scene with its own sign, props and colours." },
  { id: "restaurant-inside", name: "Inside a Restaurant", category: "business", tags: ["venue", "restin"], blurb: "Inside a Restaurant scene with its own sign, props and colours." },
  { id: "coworking-space", name: "Coworking Space", category: "business", tags: ["venue", "cowork"], blurb: "Coworking Space scene with its own sign, props and colours." },
  { id: "printing-shop", name: "Printing Shop", category: "business", tags: ["venue", "printing"], blurb: "Printing Shop scene with its own sign, props and colours." },
  { id: "mobile-repair", name: "Mobile Repair", category: "business", tags: ["venue", "repair"], blurb: "Mobile Repair scene with its own sign, props and colours." },
  { id: "driving-school", name: "Driving School", category: "business", tags: ["venue", "driving"], blurb: "Driving School scene with its own sign, props and colours." },
  { id: "food-court", name: "Food Court", category: "business", tags: ["venue", "foodcourt"], blurb: "Food Court scene with its own sign, props and colours." },
  { id: "plumbing-shop", name: "Plumbing Shop", category: "business", tags: ["venue", "plumbing"], blurb: "Plumbing Shop scene with its own sign, props and colours." },
  { id: "electrician-shop", name: "Electrician Shop", category: "business", tags: ["venue", "electric"], blurb: "Electrician Shop scene with its own sign, props and colours." },
  { id: "comet", name: "Comet", category: "space", tags: ["space"], blurb: "Comet scene with gentle deterministic motion." },
  { id: "aurora", name: "Aurora Sky", category: "space", tags: ["space"], blurb: "Aurora Sky scene with gentle deterministic motion." },
  { id: "solar-eclipse", name: "Solar Eclipse", category: "space", tags: ["space"], blurb: "Solar Eclipse scene with gentle deterministic motion." },
  { id: "mars-colony", name: "Mars Colony", category: "space", tags: ["space"], blurb: "Mars Colony scene with gentle deterministic motion." },
  { id: "moon-base", name: "Moon Base", category: "space", tags: ["space"], blurb: "Moon Base scene with gentle deterministic motion." },
  { id: "observatory", name: "Observatory", category: "space", tags: ["space"], blurb: "Observatory scene with gentle deterministic motion." },
  { id: "satellite", name: "Satellite", category: "space", tags: ["space"], blurb: "Satellite scene with gentle deterministic motion." },
  { id: "wormhole", name: "Wormhole", category: "space", tags: ["space"], blurb: "Wormhole scene with gentle deterministic motion." },
  { id: "constellation", name: "Constellation", category: "space", tags: ["space"], blurb: "Constellation scene with gentle deterministic motion." },
  { id: "ufo", name: "UFO Visit", category: "space", tags: ["space"], blurb: "UFO Visit scene with gentle deterministic motion." },
  { id: "supernova", name: "Supernova", category: "space", tags: ["space"], blurb: "Supernova scene with gentle deterministic motion." },
  { id: "milky-way", name: "Milky Way", category: "space", tags: ["space"], blurb: "Milky Way scene with gentle deterministic motion." },
  { id: "earth-sunrise", name: "Earth Sunrise", category: "space", tags: ["space"], blurb: "Earth Sunrise scene with gentle deterministic motion." },
  { id: "star-nursery", name: "Star Nursery", category: "space", tags: ["space"], blurb: "Star Nursery scene with gentle deterministic motion." },
  { id: "parking-lot", name: "Parking Lot", category: "roads", tags: ["roads"], blurb: "Parking Lot scene with gentle deterministic motion." },
  { id: "toll-plaza", name: "Toll Plaza", category: "roads", tags: ["roads"], blurb: "Toll Plaza scene with gentle deterministic motion." },
  { id: "roundabout", name: "Roundabout", category: "roads", tags: ["roads"], blurb: "Roundabout scene with gentle deterministic motion." },
  { id: "tunnel", name: "Tunnel", category: "roads", tags: ["roads"], blurb: "Tunnel scene with gentle deterministic motion." },
  { id: "flyover", name: "Flyover", category: "roads", tags: ["roads"], blurb: "Flyover scene with gentle deterministic motion." },
  { id: "mountain-road", name: "Mountain Road", category: "roads", tags: ["roads"], blurb: "Mountain Road scene with gentle deterministic motion." },
  { id: "coastal-road", name: "Coastal Road", category: "roads", tags: ["roads"], blurb: "Coastal Road scene with gentle deterministic motion." },
  { id: "forest-road", name: "Forest Road", category: "roads", tags: ["roads"], blurb: "Forest Road scene with gentle deterministic motion." },
  { id: "island", name: "Tropical Island", category: "places", tags: ["places"], blurb: "Tropical Island scene with its own landmarks and props." },
  { id: "harbour", name: "Harbour", category: "places", tags: ["places"], blurb: "Harbour scene with its own landmarks and props." },
  { id: "fishing-village", name: "Fishing Village", category: "places", tags: ["places"], blurb: "Fishing Village scene with its own landmarks and props." },
  { id: "hill-station", name: "Hill Station", category: "places", tags: ["places"], blurb: "Hill Station scene with its own landmarks and props." },
  { id: "canyon", name: "Canyon", category: "places", tags: ["places"], blurb: "Canyon scene with its own landmarks and props." },
  { id: "savanna", name: "Savanna", category: "places", tags: ["places"], blurb: "Savanna scene with its own landmarks and props." },
  { id: "rice-fields", name: "Rice Fields", category: "places", tags: ["places"], blurb: "Rice Fields scene with its own landmarks and props." },
  { id: "old-town", name: "Old Town", category: "places", tags: ["places"], blurb: "Old Town scene with its own landmarks and props." },
  { id: "downtown", name: "Downtown", category: "places", tags: ["places"], blurb: "Downtown scene with its own landmarks and props." },
  { id: "industrial-zone", name: "Industrial Zone", category: "places", tags: ["places"], blurb: "Industrial Zone scene with its own landmarks and props." },
  { id: "university-campus", name: "University Campus", category: "places", tags: ["places"], blurb: "University Campus scene with its own landmarks and props." },
  { id: "airport-terminal", name: "Airport Terminal", category: "places", tags: ["places"], blurb: "Airport Terminal scene with its own landmarks and props." },
  { id: "train-station", name: "Train Station", category: "places", tags: ["places"], blurb: "Train Station scene with its own landmarks and props." },
  { id: "metro-station", name: "Metro Station", category: "places", tags: ["places"], blurb: "Metro Station scene with its own landmarks and props." },
  { id: "seaport", name: "Seaport", category: "places", tags: ["places"], blurb: "Seaport scene with its own landmarks and props." },
  { id: "ski-resort", name: "Ski Resort", category: "places", tags: ["places"], blurb: "Ski Resort scene with its own landmarks and props." },
  { id: "desert-town", name: "Desert Town", category: "places", tags: ["places"], blurb: "Desert Town scene with its own landmarks and props." },
  { id: "lakeside-village", name: "Lakeside Village", category: "places", tags: ["places"], blurb: "Lakeside Village scene with its own landmarks and props." },
  { id: "clock-tower", name: "Clock Tower", category: "buildings", tags: ["buildings"], blurb: "Clock Tower scene with its own landmarks and props." },
  { id: "windmill", name: "Windmill", category: "buildings", tags: ["buildings"], blurb: "Windmill scene with its own landmarks and props." },
  { id: "greenhouse", name: "Greenhouse", category: "buildings", tags: ["buildings"], blurb: "Greenhouse scene with its own landmarks and props." },
  { id: "museum", name: "Museum", category: "buildings", tags: ["buildings"], blurb: "Museum scene with its own landmarks and props." },
  { id: "art-gallery", name: "Art Gallery", category: "buildings", tags: ["buildings"], blurb: "Art Gallery scene with its own landmarks and props." },
  { id: "theatre", name: "Theatre", category: "buildings", tags: ["buildings"], blurb: "Theatre scene with its own landmarks and props." },
  { id: "concert-hall", name: "Concert Hall", category: "buildings", tags: ["buildings"], blurb: "Concert Hall scene with its own landmarks and props." },
  { id: "courthouse", name: "Courthouse", category: "buildings", tags: ["buildings"], blurb: "Courthouse scene with its own landmarks and props." },
  { id: "city-hall", name: "City Hall", category: "buildings", tags: ["buildings"], blurb: "City Hall scene with its own landmarks and props." },
  { id: "power-plant", name: "Power Plant", category: "buildings", tags: ["buildings"], blurb: "Power Plant scene with its own landmarks and props." },
  { id: "dam", name: "Dam", category: "buildings", tags: ["buildings"], blurb: "Dam scene with its own landmarks and props." },
  { id: "solar-farm", name: "Solar Farm", category: "buildings", tags: ["buildings"], blurb: "Solar Farm scene with its own landmarks and props." },
  { id: "wind-farm", name: "Wind Farm", category: "buildings", tags: ["buildings"], blurb: "Wind Farm scene with its own landmarks and props." },
  { id: "aquarium", name: "Aquarium", category: "buildings", tags: ["buildings"], blurb: "Aquarium scene with its own landmarks and props." },
  { id: "dining-room", name: "Dining Room", category: "home", tags: ["interior", "dining"], blurb: "Dining Room interior with its own furniture and props." },
  { id: "study-room", name: "Study Room", category: "home", tags: ["interior", "study"], blurb: "Study Room interior with its own furniture and props." },
  { id: "balcony", name: "Balcony", category: "home", tags: ["interior", "balcony"], blurb: "Balcony interior with its own furniture and props." },
  { id: "rooftop", name: "Rooftop", category: "home", tags: ["interior", "rooftop"], blurb: "Rooftop interior with its own furniture and props." },
  { id: "courtyard", name: "Courtyard", category: "home", tags: ["interior", "courtyard"], blurb: "Courtyard interior with its own furniture and props." },
  { id: "home-garage", name: "Home Garage", category: "home", tags: ["interior", "garagein"], blurb: "Home Garage interior with its own furniture and props." },
  { id: "hotel-room", name: "Hotel Room", category: "home", tags: ["interior", "hotelroom"], blurb: "Hotel Room interior with its own furniture and props." },
  { id: "hospital-ward", name: "Hospital Ward", category: "home", tags: ["interior", "ward"], blurb: "Hospital Ward interior with its own furniture and props." },
  { id: "science-lab", name: "Science Lab", category: "home", tags: ["interior", "lab"], blurb: "Science Lab interior with its own furniture and props." },
  { id: "computer-lab", name: "Computer Lab", category: "home", tags: ["interior", "complab"], blurb: "Computer Lab interior with its own furniture and props." },
  { id: "art-room", name: "Art Room", category: "home", tags: ["interior", "art"], blurb: "Art Room interior with its own furniture and props." },
  { id: "music-room", name: "Music Room", category: "home", tags: ["interior", "music"], blurb: "Music Room interior with its own furniture and props." },
  { id: "play-area", name: "Play Area", category: "home", tags: ["interior", "play"], blurb: "Play Area interior with its own furniture and props." },
  { id: "meeting-room", name: "Meeting Room", category: "home", tags: ["interior", "meeting"], blurb: "Meeting Room interior with its own furniture and props." },
  { id: "waiting-room", name: "Waiting Room", category: "home", tags: ["interior", "waiting"], blurb: "Waiting Room interior with its own furniture and props." },
  { id: "nursery", name: "Nursery", category: "home", tags: ["interior", "nursery"], blurb: "Nursery interior with its own furniture and props." },
  { id: "dressing-room", name: "Dressing Room", category: "home", tags: ["interior", "dressing"], blurb: "Dressing Room interior with its own furniture and props." },
  { id: "prayer-room", name: "Prayer Room", category: "home", tags: ["interior", "prayer"], blurb: "Prayer Room interior with its own furniture and props." },
  { id: "river", name: "River", category: "nature", tags: ["nature"], blurb: "River scene with gentle deterministic motion." },
  { id: "pond", name: "Pond", category: "nature", tags: ["nature"], blurb: "Pond scene with gentle deterministic motion." },
  { id: "cliff", name: "Cliff", category: "nature", tags: ["nature"], blurb: "Cliff scene with gentle deterministic motion." },
  { id: "cave", name: "Cave", category: "nature", tags: ["nature"], blurb: "Cave scene with gentle deterministic motion." },
  { id: "bamboo-forest", name: "Bamboo Forest", category: "nature", tags: ["nature"], blurb: "Bamboo Forest scene with gentle deterministic motion." },
  { id: "cherry-blossom", name: "Cherry Blossom", category: "nature", tags: ["nature"], blurb: "Cherry Blossom scene with gentle deterministic motion." },
  { id: "tulip-field", name: "Tulip Field", category: "nature", tags: ["nature"], blurb: "Tulip Field scene with gentle deterministic motion." },
  { id: "sunflower-field", name: "Sunflower Field", category: "nature", tags: ["nature"], blurb: "Sunflower Field scene with gentle deterministic motion." },
  { id: "wheat-field", name: "Wheat Field", category: "nature", tags: ["nature"], blurb: "Wheat Field scene with gentle deterministic motion." },
  { id: "orchard", name: "Orchard", category: "nature", tags: ["nature"], blurb: "Orchard scene with gentle deterministic motion." },
  { id: "meadow", name: "Meadow", category: "nature", tags: ["nature"], blurb: "Meadow scene with gentle deterministic motion." },
  { id: "coral-reef", name: "Coral Reef", category: "nature", tags: ["nature"], blurb: "Coral Reef scene with gentle deterministic motion." },
  { id: "deep-sea", name: "Deep Sea", category: "nature", tags: ["nature"], blurb: "Deep Sea scene with gentle deterministic motion." },
  { id: "iceberg", name: "Iceberg", category: "nature", tags: ["nature"], blurb: "Iceberg scene with gentle deterministic motion." },
  { id: "thunderstorm", name: "Thunderstorm", category: "nature", tags: ["nature"], blurb: "Thunderstorm scene with gentle deterministic motion." },
  { id: "oasis", name: "Oasis", category: "nature", tags: ["nature"], blurb: "Oasis scene with gentle deterministic motion." },
  { id: "mangrove", name: "Mangrove", category: "nature", tags: ["nature"], blurb: "Mangrove scene with gentle deterministic motion." },
  { id: "pine-valley", name: "Pine Valley", category: "nature", tags: ["nature"], blurb: "Pine Valley scene with gentle deterministic motion." },
  { id: "lavender-field", name: "Lavender Field", category: "nature", tags: ["nature"], blurb: "Lavender Field scene with gentle deterministic motion." },
  { id: "misty-hills", name: "Misty Hills", category: "nature", tags: ["nature"], blurb: "Misty Hills scene with gentle deterministic motion." },
  { id: "rainbow-valley", name: "Rainbow Valley", category: "nature", tags: ["nature"], blurb: "Rainbow Valley scene with gentle deterministic motion." },
  { id: "beach-sunset", name: "Beach Sunset", category: "nature", tags: ["nature"], blurb: "Beach Sunset scene with gentle deterministic motion." },
  { id: "birthday-party", name: "Birthday Party", category: "events", tags: ["event"], blurb: "Birthday Party celebration scene." },
  { id: "wedding-stage", name: "Wedding Stage", category: "events", tags: ["event"], blurb: "Wedding Stage celebration scene." },
  { id: "carnival", name: "Carnival", category: "events", tags: ["event"], blurb: "Carnival celebration scene." },
  { id: "concert-stage", name: "Concert Stage", category: "events", tags: ["event"], blurb: "Concert Stage celebration scene." },
  { id: "cricket-ground", name: "Cricket Ground", category: "events", tags: ["event"], blurb: "Cricket Ground celebration scene." },
  { id: "camping", name: "Camping", category: "events", tags: ["event"], blurb: "Camping celebration scene." },
  { id: "bonfire", name: "Bonfire", category: "events", tags: ["event"], blurb: "Bonfire celebration scene." },
  { id: "fireworks", name: "Fireworks", category: "events", tags: ["event"], blurb: "Fireworks celebration scene." },
  { id: "festival-lights", name: "Festival Lights", category: "events", tags: ["event"], blurb: "Festival Lights celebration scene." },
  { id: "amusement-park", name: "Amusement Park", category: "events", tags: ["event"], blurb: "Amusement Park celebration scene." },
  { id: "gradient-waves", name: "Gradient Waves", category: "abstract", tags: ["abstract", "stage"], blurb: "Gradient Waves clean graphic background." },
  { id: "geometric-shapes", name: "Geometric Shapes", category: "abstract", tags: ["abstract", "stage"], blurb: "Geometric Shapes clean graphic background." },
  { id: "neon-grid", name: "Neon Grid", category: "abstract", tags: ["abstract", "stage"], blurb: "Neon Grid clean graphic background." },
  { id: "retro-sun", name: "Retro Sun", category: "abstract", tags: ["abstract", "stage"], blurb: "Retro Sun clean graphic background." },
  { id: "chalkboard", name: "Chalkboard", category: "abstract", tags: ["abstract", "stage"], blurb: "Chalkboard clean graphic background." },
  { id: "whiteboard", name: "Whiteboard", category: "abstract", tags: ["abstract", "stage"], blurb: "Whiteboard clean graphic background." },
  { id: "notebook-page", name: "Notebook Page", category: "abstract", tags: ["abstract", "stage"], blurb: "Notebook Page clean graphic background." },
  { id: "comic-halftone", name: "Comic Halftone", category: "abstract", tags: ["abstract", "stage"], blurb: "Comic Halftone clean graphic background." },
  { id: "spotlight-stage", name: "Spotlight Stage", category: "abstract", tags: ["abstract", "stage"], blurb: "Spotlight Stage clean graphic background." },
  { id: "studio-backdrop", name: "Studio Backdrop", category: "abstract", tags: ["abstract", "stage"], blurb: "Studio Backdrop clean graphic background." },
];

// 267 hand-built core scenes + generated parametric families (1000+
// expansion). Registry entries are metadata; full specs live in
// background-gen.mjs / background-families/*.mjs.
export const BACKGROUNDS = [
  ...CORE_BACKGROUNDS.map((b) => ({ ...b, family: b.category })),
  ...BG_GEN_SPECS.map(({ id, name, category, family, tags, blurb }) =>
    ({ id, name, category, family: family || category, tags, blurb })),
];

export function backgroundSVG(id, opts = {}) {
  const t = opts.t || 0;
  const W = opts.width || 1080;
  const H = opts.height || 1920;
  const uid = String(opts.uid ?? id).replace(/[^a-zA-Z0-9_-]/g, "");
  const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
  const f = (n) => Math.round(n * 10) / 10;

  // ---------- shared pieces ----------
  const sky = (c1, c2, c3) => `<defs><linearGradient id="sky${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="0.58" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#sky${uid})"/>`;
  const stars = (n = 90, ymax = 1500, seed = 1) => Array.from({ length: n }, (_, i) => {
    const x = rnd(i, seed) * 1080, y = rnd(i, seed + 9) * ymax, r = 1.6 + rnd(i, seed + 3) * 3.2;
    const o = 0.35 + 0.6 * Math.abs(Math.sin(t * (0.7 + rnd(i, seed + 5)) + i));
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#ffffff" opacity="${f(o)}"/>`;
  }).join("");
  const cloud = (x, y, s, col = "#ffffff", op = 0.92) =>
    `<g transform="translate(${f(x)} ${f(y)}) scale(${s})" fill="${col}" opacity="${op}"><ellipse cx="0" cy="0" rx="120" ry="46"/><ellipse cx="-70" cy="14" rx="80" ry="36"/><ellipse cx="76" cy="12" rx="86" ry="38"/><ellipse cx="8" cy="-30" rx="76" ry="42"/></g>`;
  const clouds = (col, op, seed = 2, n = 4) => Array.from({ length: n }, (_, i) => {
    const speed = 9 + i * 4;
    const x = ((rnd(i, seed) * 1400 + t * speed) % 1500) - 220;
    return cloud(x, 150 + i * 190 + rnd(i, seed + 1) * 90, 0.75 + rnd(i, seed + 2) * 0.8, col, op);
  }).join("");
  const sun = (x, y, r, col = "#FFD166") =>
    `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="${col}" opacity="${0.16 + 0.05 * Math.sin(t * 1.6)}"/><circle cx="${x}" cy="${y}" r="${r * 1.35}" fill="${col}" opacity="0.28"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;
  const moon = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="#f6efce" opacity="0.18"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f6efce"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.2}" r="${r * 0.16}" fill="#ddd3a8"/><circle cx="${x + r * 0.3}" cy="${y + r * 0.35}" r="${r * 0.12}" fill="#ddd3a8"/>`;
  const hills = (y, c1, c2) =>
    `<path d="M0 ${y} Q 280 ${y - 130} 560 ${y - 40} T 1080 ${y - 80} V1920 H0 Z" fill="${c1}"/><path d="M0 ${y + 170} Q 340 ${y + 60} 680 ${y + 140} T 1080 ${y + 110} V1920 H0 Z" fill="${c2}"/>`;
  const ground = (y, col) => `<rect y="${y}" width="1080" height="${1920 - y}" fill="${col}"/>`;
  const tree = (x, y, s = 1, col = "#1f9d6c", trunk = "#7a4a2b") =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-13" y="-120" width="26" height="120" rx="9" fill="${trunk}"/><circle cx="0" cy="-190" r="86" fill="${col}"/><circle cx="-58" cy="-140" r="54" fill="${col}" opacity="0.85"/><circle cx="58" cy="-140" r="54" fill="${col}" opacity="0.9"/></g>`;
  const pine = (x, y, s = 1, col = "#17614a") =>
    `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-11" y="-70" width="22" height="70" fill="#5a3a24"/><path d="M0 -330 L74 -190 H-74 Z" fill="${col}"/><path d="M0 -270 L88 -120 H-88 Z" fill="${col}" opacity="0.9"/><path d="M0 -200 L100 -50 H-100 Z" fill="${col}" opacity="0.82"/></g>`;
  const windows = (x, y, w, h, cols, rows, lit, seed = 1) => {
    let out = "";
    const cw = w / cols, ch = h / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const on = rnd(i * 31 + j * 7, seed) < lit;
      out += `<rect x="${f(x + i * cw + cw * 0.22)}" y="${f(y + j * ch + ch * 0.22)}" width="${f(cw * 0.56)}" height="${f(ch * 0.52)}" rx="4" fill="${on ? "#FFD166" : "#cfe6ff"}" opacity="${on ? 0.95 : 0.5}"/>`;
    }
    return out;
  };
  const building = (x, base, w, h, col, lit, seed) =>
    `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="8" fill="${col}"/>${windows(x + 14, base - h + 26, w - 28, h - 50, Math.max(2, Math.round(w / 64)), Math.max(3, Math.round(h / 92)), lit, seed)}`;
  const skyline = (base, cols, lit, seed = 4, hMin = 340, hMax = 900) => {
    let x = -30, out = "", i = 0;
    while (x < 1080) {
      const w = 130 + rnd(i, seed) * 150;
      const h = hMin + rnd(i, seed + 2) * (hMax - hMin);
      out += building(x, base, w, h, cols[i % cols.length], lit, seed + i);
      x += w + 14; i++;
    }
    return out;
  };
  const houseShape = (x, base, w, wall, roof, door = "#7a4a2b") => {
    const h = w * 0.72;
    return `<g><rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="10" fill="${wall}"/>
      <path d="M${x - 26} ${base - h + 6} L${x + w / 2} ${base - h - w * 0.42} L${x + w + 26} ${base - h + 6} Z" fill="${roof}"/>
      <rect x="${x + w * 0.42}" y="${base - h * 0.52}" width="${w * 0.17}" height="${h * 0.52}" rx="8" fill="${door}"/>
      <rect x="${x + w * 0.12}" y="${base - h * 0.78}" width="${w * 0.18}" height="${w * 0.18}" rx="7" fill="#FFE9A8"/>
      <rect x="${x + w * 0.7}" y="${base - h * 0.78}" width="${w * 0.18}" height="${w * 0.18}" rx="7" fill="#FFE9A8"/></g>`;
  };
  const roadPerspective = (yTop = 1180, col = "#33384d") =>
    `<path d="M430 ${yTop} L650 ${yTop} L1080 1920 L0 1920 Z" fill="${col}"/>
     ${[0, 1, 2, 3, 4].map((i) => { const p = ((i / 5 + t * 0.14) % 1); const y = yTop + p * p * (1920 - yTop); const wdt = 6 + p * 34; return `<rect x="${540 - wdt / 2}" y="${f(y)}" width="${f(wdt)}" height="${f(10 + p * 90)}" rx="6" fill="#FFD166" opacity="${0.35 + p * 0.6}"/>`; }).join("")}`;
  const carShape = (x, y, s, col) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-110 0 Q-104 -44 -52 -52 L-30 -92 Q-24 -106 -4 -106 L44 -106 Q66 -106 80 -78 L96 -52 Q124 -42 122 0 Z" fill="${col}"/>
     <path d="M-38 -56 L-22 -94 L38 -94 L58 -56 Z" fill="#dff3ff"/><rect x="-122" y="-8" width="252" height="40" rx="18" fill="${col}"/>
     <circle cx="-70" cy="34" r="27" fill="#1c1e2e"/><circle cx="-70" cy="34" r="12" fill="#c7d2ea"/>
     <circle cx="76" cy="34" r="27" fill="#1c1e2e"/><circle cx="76" cy="34" r="12" fill="#c7d2ea"/>
     <circle cx="-104" cy="8" r="10" fill="#FFD166"/><circle cx="112" cy="8" r="10" fill="#FFD166"/></g>`;
  const signText = (x, y, text, size, col) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${col}" font-family="Poppins, Inter, sans-serif" letter-spacing="4">${text}</text>`;
  const shopfront = ({ sign, wall, awning, signCol = "#ffffff", display = "", doorCol = "#5a3a24" }) => `
    ${sky("#2e7fd9", "#7ec8f7", "#dff4ff")}${clouds("#ffffff", 0.9, 6, 3)}
    ${building(-40, 1420, 220, 760, "#b8c7e6", 0.25, 21)}${building(900, 1420, 220, 820, "#a9bde0", 0.25, 22)}
    <rect x="150" y="560" width="780" height="860" rx="18" fill="${wall}"/>
    <rect x="120" y="470" width="840" height="130" rx="26" fill="${awning}"/>
    ${signText(540, 560, sign, sign.length > 9 ? 62 : 78, signCol)}
    <path d="M150 760 L930 760 L880 880 L200 880 Z" fill="${awning}"/>
    ${Array.from({ length: 8 }, (_, i) => `<path d="M${200 + i * 85} 880 a42 34 0 0 0 85 0 Z" fill="${i % 2 ? "#ffffff" : awning}" opacity="0.92"/>`).join("")}
    <rect x="205" y="920" width="420" height="400" rx="16" fill="#dff3ff" stroke="#8fb6d9" stroke-width="10"/>
    ${display}
    <rect x="680" y="920" width="200" height="500" rx="16" fill="${doorCol}"/>
    <rect x="712" y="960" width="136" height="220" rx="12" fill="#cfe6ff" opacity="0.85"/>
    <circle cx="850" cy="1200" r="13" fill="#FFD166"/>
    ${ground(1420, "#8d99b5")}<rect y="1420" width="1080" height="26" fill="#aeb9cf"/>
    ${tree(92, 1460, 0.85)}${tree(992, 1460, 0.8)}`;
  const interior = ({ wall, floor, back = "", front = "" }) => `
    <rect width="1080" height="1920" fill="${wall}"/>
    <path d="M0 1380 L1080 1380 L1080 1920 L0 1920 Z" fill="${floor}"/>
    <path d="M0 1380 L240 1080 L840 1080 L1080 1380 Z" fill="${floor}" opacity="0.55"/>
    ${back}${front}`;
  const bigWindow = (x, y, w, h, skyCol = "#aee3ff", night = false) => `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="20" fill="${night ? "#141b42" : skyCol}" stroke="#ffffff" stroke-width="16"/>
    ${night ? moon(x + w - 110, y + 110, 46) : sun(x + w - 120, y + 120, 52) + cloud(x + 150, y + 130, 0.55)}
    <path d="M${x} ${y + h - 90} Q ${x + w * 0.3} ${y + h - 170} ${x + w * 0.55} ${y + h - 100} T ${x + w} ${y + h - 130} V ${y + h} H ${x} Z" fill="${night ? "#1d2a5e" : "#57b47e"}"/>
    <line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="#ffffff" stroke-width="12"/>`;
  const planetBall = (cx, cy, r, c1, c2, bands = true) => `
    <circle cx="${cx}" cy="${cy}" r="${r * 1.18}" fill="${c1}" opacity="0.22"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${c1}"/>
    ${bands ? [0.62, 0.82, 1.02].map((k, i) => `<path d="M${cx - r * 0.94} ${cy - r * (0.55 - i * 0.5)} Q ${cx} ${cy - r * (0.2 - i * 0.5)} ${cx + r * 0.94} ${cy - r * (0.55 - i * 0.5)}" stroke="${c2}" stroke-width="${r * 0.13}" fill="none" opacity="0.55"/>`).join("") : ""}
    <ellipse cx="${cx - r * 0.36}" cy="${cy - r * 0.42}" rx="${r * 0.34}" ry="${r * 0.2}" fill="#ffffff" opacity="0.35" transform="rotate(-24 ${cx - r * 0.36} ${cy - r * 0.42})"/>`;

  // ---------- scene builders ----------
  const S = {};
  // Space
  S["galaxy"] = () => `${sky("#05061c", "#101238", "#1c1450")}${stars(150, 1800, 7)}
    <g transform="rotate(${f(t * 2.2)} 540 820)">
      ${[0, 1, 2].map((arm) => Array.from({ length: 46 }, (_, i) => {
        const a = arm * 2.1 + i * 0.16, r = 40 + i * 10.5;
        const x = 540 + Math.cos(a) * r * 1.25, y = 820 + Math.sin(a) * r * 0.62;
        return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + rnd(i, arm + 40) * 9)}" fill="${["#ffd9a0", "#9fd8ff", "#ffb3d9", "#ffffff"][i % 4]}" opacity="${0.35 + rnd(i, arm + 41) * 0.6}"/>`;
      }).join("")).join("")}
    </g><circle cx="540" cy="820" r="210" fill="#ffd9a0" opacity="0.14"/><circle cx="540" cy="820" r="98" fill="#fff3cf" opacity="0.92"/>
    ${planetBall(170, 1620, 92, "#5b8def", "#2ee6a8")}${moon(920, 1560, 62)}`;
  S["nebula"] = () => `${sky("#0a0624", "#1c0f4a", "#33155e")}${stars(140, 1800, 8)}
    ${[["#ff5f9e", 300, 560, 340], ["#5b8def", 760, 820, 380], ["#2ee6a8", 380, 1220, 300], ["#ffb020", 820, 420, 240]].map(([c, x, y, r], i) =>
      `<ellipse cx="${x + Math.sin(t * 0.3 + i) * 22}" cy="${y}" rx="${r}" ry="${r * 0.55}" fill="${c}" opacity="0.16"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.62}" ry="${r * 0.34}" fill="${c}" opacity="0.20"/><ellipse cx="${x - r*0.3}" cy="${y + 40}" rx="${r * 0.4}" ry="${r * 0.22}" fill="${c}" opacity="0.18"/>`).join("")}
    ${planetBall(850, 1580, 105, "#8b7cf0", "#ff8fb5")}`;
  S["starfield"] = () => `${sky("#04051a", "#0b1030", "#16204e")}${stars(240, 1900, 9)}
    <path d="M120 420 L420 300" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="${0.25 + 0.55 * Math.abs(Math.sin(t * 0.8))}"/>
    ${moon(880, 330, 84)}${hills(1640, "#101736", "#0a0f2c")}`;
  S["planet-red"] = () => `${sky("#12081f", "#2a1030", "#4a1a2e")}${stars(110, 1200, 10)}
    ${planetBall(540, 760, 330, "#d96a4a", "#a84a30")}
    ${[[420, 640, 52], [660, 820, 70], [520, 940, 40], [720, 560, 34]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b85538"/><circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="#93402a"/>`).join("")}
    ${moon(150, 300, 48)}<path d="M0 1560 Q 360 1440 720 1530 T 1080 1500 V1920 H0Z" fill="#7a3524"/>
    ${[[180, 1660, 60], [820, 1720, 84], [520, 1800, 46]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5e2818"/>`).join("")}`;
  S["planet-ring"] = () => `${sky("#070a26", "#141a4a", "#241a5e")}${stars(150, 1700, 11)}
    <ellipse cx="540" cy="860" rx="520" ry="128" fill="none" stroke="#e8cf9a" stroke-width="46" opacity="0.75" transform="rotate(-13 540 860)"/>
    ${planetBall(540, 820, 300, "#e0b978", "#c49a52")}
    <path d="M60 980 Q 540 1150 1020 720" stroke="#f4e3b2" stroke-width="34" fill="none" opacity="0.9"/>
    ${moon(180, 1520, 76)}${planetBall(920, 1620, 64, "#7ec8f7", "#ffffff")}`;
  S["planet-blue"] = () => `${sky("#050a24", "#0d1a4a", "#173a6e")}${stars(130, 1600, 12)}
    ${planetBall(540, 820, 340, "#2f7fe0", "#7ec8f7", false)}
    <path d="M300 640 Q420 540 560 620 Q700 700 790 600 Q860 760 720 860 Q560 960 400 880 Q260 800 300 640Z" fill="#2ee6a8" opacity="0.85"/>
    <path d="M380 1020 Q520 950 680 1030 Q600 1140 460 1120 Q360 1100 380 1020Z" fill="#27b87f" opacity="0.9"/>
    ${[0, 1, 2].map((i) => cloud(340 + i * 210 + Math.sin(t * 0.5 + i) * 26, 660 + i * 190, 0.8, "#ffffff", 0.75)).join("")}
    ${moon(920, 300, 56)}`;
  S["earth-space"] = () => S["planet-blue"]().replace("#2f7fe0", "#2f8fe8") +
    `<circle cx="540" cy="820" r="372" fill="none" stroke="#7ec8f7" stroke-width="10" opacity="0.55"/>`;
  S["moon-surface"] = () => `${sky("#02030f", "#070a24", "#101736")}${stars(180, 1100, 13)}
    ${planetBall(820, 360, 128, "#2f8fe8", "#2ee6a8", false)}
    <path d="M0 1180 Q 300 1080 620 1160 T 1080 1120 V1920 H0Z" fill="#9aa3b8"/>
    <path d="M0 1400 Q 360 1300 720 1380 T 1080 1360 V1920 H0Z" fill="#7d869c"/>
    ${[[220, 1500, 110], [760, 1600, 150], [470, 1780, 90], [930, 1420, 64]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.34}" fill="#646e85"/><ellipse cx="${x}" cy="${y - 8}" rx="${r * 0.7}" ry="${r * 0.22}" fill="#8b95ad"/>`).join("")}
    <g transform="translate(180 1280)"><rect x="-6" y="-190" width="12" height="190" fill="#c7d2ea"/><path d="M6 -190 h118 v64 H6Z" fill="#e63b4e"/><path d="M6 -190 h118 v21 H6Z M6 -148 h118 v22 H6Z" fill="#ffffff"/><rect x="6" y="-190" width="46" height="34" fill="#2f4a8f"/></g>`;
  S["sun-solar"] = () => `${sky("#07051f", "#160f3d", "#2a1450")}${stars(150, 1800, 14)}
    ${[300, 470, 640].map((r, i) => `<ellipse cx="540" cy="900" rx="${r}" ry="${r * 0.42}" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.28"/>`).join("")}
    <g transform="rotate(${f(t * 6)} 540 900)">${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<path d="M${f(540 + 190 * Math.cos(a))} ${f(900 + 190 * Math.sin(a))} L${f(540 + 268 * Math.cos(a + 0.1))} ${f(900 + 268 * Math.sin(a + 0.1))} L${f(540 + 190 * Math.cos(a + 0.2))} ${f(900 + 190 * Math.sin(a + 0.2))}Z" fill="#ffb020" opacity="0.8"/>`; }).join("")}</g>
    ${sun(540, 900, 168, "#FFC93B")}
    ${[[300, 0.9, "#2f8fe8", 44], [470, 0.55, "#d96a4a", 36], [640, 0.32, "#e0b978", 58]].map(([r, sp, c, pr], i) => {
      const a = t * sp + i * 2.2; return planetBall(540 + Math.cos(a) * r, 900 + Math.sin(a) * r * 0.42, pr, c, "#ffffff", false);
    }).join("")}`;
  S["space-station"] = () => `${sky("#050a24", "#0d1a4a", "#1c3a6e")}${stars(140, 1200, 15)}
    <path d="M-120 1920 Q 540 1380 1200 1920 Z" fill="#2f8fe8"/><path d="M60 1820 Q 420 1560 760 1740 Q 420 1880 60 1820Z" fill="#2ee6a8" opacity="0.8"/>
    <g transform="translate(540 ${f(760 + Math.sin(t * 0.8) * 18)})">
      <rect x="-430" y="-58" width="300" height="116" rx="14" fill="#2f4a8f"/>${windows(-414, -44, 268, 88, 6, 2, 0.7, 51)}
      <rect x="130" y="-58" width="300" height="116" rx="14" fill="#2f4a8f"/>${windows(146, -44, 268, 88, 6, 2, 0.7, 52)}
      <rect x="-140" y="-26" width="280" height="52" rx="26" fill="#c7d2ea"/>
      <rect x="-92" y="-120" width="184" height="240" rx="60" fill="#e8ecf7"/>
      <circle cx="0" cy="-40" r="42" fill="#5b8def" stroke="#c7d2ea" stroke-width="10"/>
      <rect x="-60" y="60" width="120" height="90" rx="24" fill="#ffb020"/>
      <circle cx="0" cy="-150" r="12" fill="#ff6b6b" opacity="${0.4 + 0.6 * Math.abs(Math.sin(t * 2.4))}"/>
    </g>`;
  S["black-hole"] = () => `${sky("#03020d", "#0d0624", "#1c0f3d")}${stars(170, 1800, 16)}
    <ellipse cx="540" cy="880" rx="500" ry="150" fill="none" stroke="#ffb020" stroke-width="70" opacity="0.55" transform="rotate(-10 540 880)"/>
    <ellipse cx="540" cy="880" rx="430" ry="118" fill="none" stroke="#ff8a3d" stroke-width="44" opacity="0.8" transform="rotate(-10 540 880)"/>
    <circle cx="540" cy="880" r="215" fill="#000000"/><circle cx="540" cy="880" r="228" fill="none" stroke="#fff3cf" stroke-width="12" opacity="0.9"/>
    <path d="M120 1010 Q 540 1180 960 760" stroke="#ffd166" stroke-width="30" fill="none" opacity="0.85"/>
    ${planetBall(160, 1620, 70, "#8b7cf0", "#ffffff")}`;
  S["asteroids"] = () => `${sky("#060818", "#101736", "#1c2450")}${stars(160, 1800, 17)}
    ${Array.from({ length: 16 }, (_, i) => {
      const x = ((rnd(i, 61) * 1250 + t * (14 + rnd(i, 62) * 30)) % 1350) - 140;
      const y = 160 + rnd(i, 63) * 1500, r = 34 + rnd(i, 64) * 96;
      return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(t * (4 + i % 5) + i * 40)})"><path d="M${-r} ${-r * 0.3} L${-r * 0.4} ${-r} L${r * 0.6} ${-r * 0.8} L${r} ${r * 0.2} L${r * 0.4} ${r} L${-r * 0.6} ${r * 0.8}Z" fill="#8d8578"/><circle cx="${-r * 0.25}" cy="${-r * 0.2}" r="${r * 0.2}" fill="#6e675c"/><circle cx="${r * 0.3}" cy="${r * 0.3}" r="${r * 0.15}" fill="#6e675c"/></g>`;
    }).join("")}${planetBall(900, 320, 84, "#5b8def", "#ffffff")}`;
  S["alien-planet"] = () => `${sky("#1c0f3d", "#4a1a6e", "#8b3a8f")}${stars(90, 900, 18)}
    ${moon(220, 330, 72)}${moon(860, 470, 46)}${planetBall(620, 300, 92, "#2ee6a8", "#ffffff")}
    <path d="M0 1300 Q 320 1180 640 1280 T 1080 1240 V1920 H0Z" fill="#3d2a6e"/>
    <path d="M0 1520 Q 380 1420 760 1500 T 1080 1480 V1920 H0Z" fill="#2a1c52"/>
    ${[140, 330, 760, 940].map((x, i) => `<g transform="translate(${x} 1560)"><path d="M0 0 Q ${-30 + i * 14} -190 0 -300 Q 34 -190 12 0Z" fill="#2ee6a8" opacity="0.9"/><circle cx="0" cy="-318" r="34" fill="#ff8fb5"/><circle cx="0" cy="-318" r="52" fill="#ff8fb5" opacity="0.3"/></g>`).join("")}
    ${[240, 560, 860].map((x) => `<path d="M${x} 1760 l44 -120 l44 120Z" fill="#7ec8f7" opacity="0.85"/>`).join("")}`;
  S["rocket-launch"] = () => `${sky("#1c2a6e", "#5b8def", "#cfe9ff")}${clouds("#ffffff", 0.85, 19, 3)}
    ${ground(1560, "#5e7a5a")}<rect x="120" y="1560" width="840" height="40" fill="#8d99b5"/>
    <g transform="translate(540 ${f(980 - Math.min(t * 26, 190))})">
      <path d="M0 -430 C92 -300 116 -150 100 30 L-100 30 C-116 -150 -92 -300 0 -430Z" fill="#e8ecf7"/>
      <circle cx="0" cy="-230" r="58" fill="#3a6fd8" stroke="#c7d2ea" stroke-width="12"/>
      <path d="M-100 -60 Q-190 30 -196 150 L-104 96Z" fill="#e63b4e"/><path d="M100 -60 Q190 30 196 150 L104 96Z" fill="#e63b4e"/>
      <rect x="-100" y="6" width="200" height="34" fill="#ffb020"/>
      <path d="M-56 44 Q0 ${190 + Math.sin(t * 9) * 26} 56 44 Q0 92 -56 44Z" fill="#ffb020"/>
      <path d="M-30 50 Q0 150 30 50 Q0 80 -30 50Z" fill="#ff7a3d"/>
    </g>
    ${[0, 1, 2, 3, 4, 5].map((i) => cloud(220 + i * 130, 1560 + (i % 2) * 60, 0.9 + (i % 3) * 0.25, "#eef3fa", 0.95)).join("")}
    <rect x="790" y="980" width="26" height="580" fill="#8d99b5"/><path d="M803 1020 L660 1100 M803 1180 L660 1240" stroke="#8d99b5" stroke-width="16"/>`;

  // Places
  S["city-day"] = () => `${sky("#2e7fd9", "#7ec8f7", "#dff4ff")}${sun(900, 300, 76)}${clouds("#ffffff", 0.92, 20, 4)}
    ${skyline(1500, ["#9db8d6", "#b8c7e6", "#8fb6d9"], 0.18, 23, 520, 1050)}
    ${skyline(1560, ["#5b7fb8", "#6e93c9", "#4a6ea8"], 0.3, 24, 300, 720)}
    ${ground(1560, "#4a5568")}${roadPerspective(1560, "#33384d")}`;
  S["city-night"] = () => `${sky("#070d2e", "#141b42", "#2c3a6e")}${stars(90, 800, 25)}${moon(880, 300, 70)}
    ${skyline(1500, ["#1c2450", "#232c5e", "#171e42"], 0.72, 26, 520, 1080)}
    ${skyline(1560, ["#121736", "#1a2150", "#0e1330"], 0.82, 27, 300, 760)}
    ${ground(1560, "#0d1128")}${roadPerspective(1560, "#161c3d")}`;
  S["village"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(180, 300, 70)}${clouds("#ffffff", 0.92, 28, 3)}
    ${hills(1180, "#57b47e", "#2e9e4f")}
    ${houseShape(90, 1400, 300, "#fff3d6", "#c9573f")}${houseShape(430, 1330, 250, "#ffe3e3", "#8a5a3b")}${houseShape(720, 1420, 320, "#e3f0ff", "#3a6ea8")}
    ${tree(390, 1470, 0.9)}${tree(700, 1500, 0.75)}${tree(60, 1560, 1)}
    <path d="M470 1920 Q 520 1640 540 1480 Q 570 1640 640 1920Z" fill="#d9b878"/>`;
  S["town"] = () => `${sky("#2e8fd9", "#8fd4f7", "#e6f7ff")}${sun(920, 280, 68)}${clouds("#ffffff", 0.9, 29, 3)}
    ${skyline(1330, ["#c9d6ee", "#b8c7e6"], 0.2, 30, 380, 700)}
    ${[["#ffb3a0", "#c9573f", 40], ["#ffe9a8", "#e08a3b", 300], ["#b8e6c9", "#2e9e4f", 560], ["#c9d6ff", "#5b7fb8", 820]].map(([w, r, x]) => houseShape(x, 1520, 230, w, r)).join("")}
    ${ground(1520, "#7d869c")}<rect y="1520" width="1080" height="30" fill="#9aa3b8"/>
    ${[120, 540, 960].map((x) => `<rect x="${x}" y="1280" width="14" height="240" fill="#33415e"/><circle cx="${x + 7}" cy="1264" r="26" fill="#FFD166"/>`).join("")}`;
  S["society"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(180, 280, 66)}${clouds("#ffffff", 0.9, 32, 3)}
    ${skyline(1120, ["#b8c7e6", "#c9d6ee"], 0.2, 33, 300, 560)}
    ${ground(1120, "#57b47e")}
    ${houseShape(40, 1400, 300, "#fff3d6", "#c9573f")}${houseShape(390, 1400, 300, "#ffffff", "#3a6ea8")}${houseShape(740, 1400, 300, "#ffe3e3", "#7a4a8f")}
    ${houseShape(190, 1660, 320, "#e3f0ff", "#2e9e4f")}${houseShape(580, 1660, 320, "#fff3d6", "#e08a3b")}
    <ellipse cx="540" cy="1820" rx="430" ry="80" fill="#2e9e4f"/>${tree(120, 1840, 0.7)}${tree(960, 1840, 0.7)}`;
  S["suburb-street"] = () => `${sky("#4a6ec9", "#f7b37a", "#ffe3c2")}${sun(540, 1060, 92, "#FF9E5c")}${clouds("#ffd9c2", 0.85, 34, 3)}
    ${houseShape(-40, 1420, 330, "#fff3d6", "#8a5a3b")}${houseShape(790, 1420, 330, "#e3f0ff", "#5a4a7a")}
    ${houseShape(60, 1620, 300, "#ffe3e3", "#c9573f")}${houseShape(720, 1620, 300, "#ffffff", "#3a6ea8")}
    ${roadPerspective(1380, "#3d4356")}${tree(330, 1500, 0.7)}${tree(750, 1500, 0.7)}`;
  S["countryside"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(880, 300, 74)}${clouds("#ffffff", 0.92, 35, 4)}
    ${hills(1080, "#7ecb7e", "#3f9e57")}
    <path d="M0 1500 Q 360 1400 720 1480 T 1080 1460 V1920 H0Z" fill="#e8c95c"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 200 - 60} 1920 Q ${360 + i * 60} 1620 540 1500" stroke="#c9a83b" stroke-width="10" fill="none" opacity="0.7"/>`).join("")}
    ${houseShape(720, 1330, 280, "#fff3d6", "#c9573f")}${tree(180, 1420, 1.15)}${tree(420, 1360, 0.8)}`;
  S["landmark-tower"] = () => `${sky("#3a4a8f", "#c96a8f", "#ffb37a")}${sun(540, 1180, 96, "#FF9E5c")}${clouds("#ffd9e2", 0.8, 36, 3)}
    ${skyline(1460, ["#4a3a6e", "#5a457e"], 0.55, 37, 260, 560)}
    <g stroke="#2c2145" stroke-width="20" fill="none"><path d="M380 1460 Q 470 900 522 420"/><path d="M700 1460 Q 610 900 558 420"/><path d="M420 1180 H660 M455 920 H625 M488 680 H592"/></g>
    <rect x="516" y="330" width="48" height="110" fill="#2c2145"/><circle cx="540" cy="318" r="20" fill="#FFD166"/>
    ${ground(1460, "#241a3d")}<path d="M0 1620 Q 540 1540 1080 1620 V1920 H0Z" fill="#1c3a5e"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${120 + i * 260} ${1700 + (i % 2) * 90} q60 -22 120 0" stroke="#7ec8f7" stroke-width="8" fill="none" opacity="0.7"/>`).join("")}`;
  S["mountain-town"] = () => `${sky("#2e6ec9", "#8fd4f7", "#e6f7ff")}${sun(180, 280, 64)}${clouds("#ffffff", 0.9, 38, 3)}
    <path d="M-80 1180 L300 420 L560 900 L760 480 L1160 1180Z" fill="#5b7fb8"/>
    <path d="M300 420 L390 580 L330 620 L270 560 L220 600Z" fill="#ffffff"/><path d="M760 480 L840 620 L780 660 L720 600 L680 640Z" fill="#ffffff"/>
    ${hills(1260, "#3f9e57", "#25703d")}
    ${houseShape(80, 1560, 280, "#fff3d6", "#8a5a3b")}${houseShape(410, 1500, 250, "#ffffff", "#c9573f")}${houseShape(710, 1570, 300, "#ffe3e3", "#5a4a7a")}
    ${pine(340, 1640, 0.9)}${pine(700, 1660, 0.8)}${pine(60, 1720, 1)}`;
  S["coastal-city"] = () => `${sky("#2e9ad9", "#8fe0f7", "#eafaff")}${sun(900, 300, 72)}${clouds("#ffffff", 0.92, 39, 3)}
    ${skyline(1280, ["#e8ecf7", "#c9d6ee", "#ffe9d6"], 0.22, 40, 420, 860)}
    ${ground(1280, "#d9c9a3")}
    <path d="M0 1420 Q 270 1360 540 1420 T 1080 1400 V1920 H0Z" fill="#1c8fd9"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${80 + i * 270 + Math.sin(t * 1.4 + i) * 24} ${1560 + i * 80} q70 -26 140 0" stroke="#ffffff" stroke-width="9" fill="none" opacity="0.75"/>`).join("")}
    <g transform="translate(${f(300 + Math.sin(t * 0.7) * 30)} 1520)"><path d="M-110 60 L110 60 L70 118 L-70 118Z" fill="#c9573f"/><rect x="-8" y="-130" width="14" height="190" fill="#7a4a2b"/><path d="M8 -130 L8 40 L104 40Z" fill="#ffffff"/><path d="M-12 -104 L-12 40 L-88 40Z" fill="#ffe9a8"/></g>`;

  // Roads
  S["highway"] = () => `${sky("#2e8fd9", "#8fd4f7", "#e6f7ff")}${sun(880, 300, 70)}${clouds("#ffffff", 0.9, 41, 3)}
    ${hills(1060, "#57b47e", "#2e9e4f")}${roadPerspective(1120)}
    ${[0, 1].map((i) => { const p = (t * 0.16 + i * 0.5) % 1; const y = 1180 + p * p * 620; return carShape(400 - p * 190, y, 0.35 + p * 1.15, i ? "#e63b4e" : "#2f7fe0"); }).join("")}
    ${[0, 1].map((i) => { const p = (t * 0.13 + i * 0.5 + 0.25) % 1; const y = 1180 + p * p * 620; return carShape(680 + p * 190, y, 0.35 + p * 1.15, i ? "#ffb020" : "#2ee6a8"); }).join("")}
    <rect x="806" y="820" width="16" height="300" fill="#5a6a85"/><rect x="700" y="720" width="230" height="110" rx="18" fill="#1c7a4d"/>${signText(815, 792, "CITY →", 52, "#ffffff")}`;
  S["street-lamps"] = () => `${sky("#241a4d", "#5a3a6e", "#c96a5c")}${stars(50, 700, 42)}${moon(880, 300, 62)}
    ${building(-30, 1420, 300, 900, "#2c2145", 0.65, 43)}${building(810, 1420, 300, 980, "#241a3d", 0.65, 44)}
    ${roadPerspective(1400, "#241f38")}
    ${[0, 1, 2].map((i) => { const y = 1180 + i * 230, x = 300 - i * 90, s = 0.7 + i * 0.35; return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="-330" width="16" height="330" fill="#17142c"/><circle cx="0" cy="-356" r="34" fill="#FFD166"/><circle cx="0" cy="-356" r="72" fill="#FFD166" opacity="0.25"/></g>
      <g transform="translate(${1080 - x} ${y}) scale(${s})"><rect x="-8" y="-330" width="16" height="330" fill="#17142c"/><circle cx="0" cy="-356" r="34" fill="#FFD166"/><circle cx="0" cy="-356" r="72" fill="#FFD166" opacity="0.25"/></g>`; }).join("")}`;
  S["crossroads"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(180, 280, 64)}${clouds("#ffffff", 0.9, 45, 3)}
    ${skyline(1240, ["#9db8d6", "#b8c7e6"], 0.25, 46, 420, 820)}
    ${ground(1240, "#8d99b5")}<path d="M0 1500 H1080 V1920 H0Z" fill="#33384d"/>
    <path d="M430 1240 L650 1240 L760 1500 L320 1500Z" fill="#33384d"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${90 + i * 200}" y="1660" width="120" height="34" rx="8" fill="#ffffff" opacity="0.9"/>`).join("")}
    <rect x="880" y="760" width="18" height="480" fill="#23233a"/><rect x="828" y="560" width="122" height="280" rx="34" fill="#17142c"/>
    ${[["#ff4d4d", 0], ["#ffb020", 1], ["#2ee6a8", 2]].map(([c, i]) => `<circle cx="889" cy="${636 + i * 82}" r="34" fill="${c}" opacity="${Math.floor(t / 2.2) % 3 === i ? 1 : 0.28}"/>`).join("")}
    ${carShape(300, 1580, 1.05, "#e63b4e")}${carShape(760, 1420, 0.72, "#2f7fe0")}`;
  S["bridge"] = () => `${sky("#3a3a7a", "#c96a6e", "#ffb37a")}${sun(540, 1120, 104, "#FF8A5C")}${clouds("#ffd9c2", 0.8, 47, 3)}
    <path d="M0 1420 H1080 V1920 H0Z" fill="#1c4a7a"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${60 + i * 270 + Math.sin(t * 1.2 + i) * 20} ${1560 + i * 84} q80 -24 160 0" stroke="#ffb37a" stroke-width="9" fill="none" opacity="0.8"/>`).join("")}
    <rect x="0" y="1240" width="1080" height="44" fill="#2c2c44"/>
    ${[240, 840].map((x) => `<rect x="${x - 26}" y="560" width="52" height="724" fill="#3d3d5c"/><rect x="${x - 70}" y="760" width="140" height="30" fill="#3d3d5c"/>`).join("")}
    <path d="M0 760 Q 240 560 240 560 Q 540 1080 840 560 Q 960 640 1080 760" stroke="#e8ecf7" stroke-width="14" fill="none"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const x = 300 + i * 60; const y = 700 + Math.sin(i / 8 * Math.PI) * 300; return `<line x1="${x}" y1="${f(y)}" x2="${x}" y2="1240" stroke="#c7d2ea" stroke-width="6" opacity="0.8"/>`; }).join("")}
    ${carShape(((t * 130) % 1300) - 140, 1206, 0.62, "#ffb020")}`;
  S["railway"] = () => `${sky("#2e8fd9", "#8fd4f7", "#e6f7ff")}${sun(880, 300, 68)}${clouds("#ffffff", 0.9, 48, 3)}
    ${hills(1040, "#57b47e", "#2e9e4f")}${ground(1400, "#6e7a63")}
    <path d="M380 1400 L700 1400 L1080 1920 L0 1920Z" fill="#8a7a63"/>
    <path d="M470 1400 L120 1920 M610 1400 L960 1920" stroke="#4a4a5a" stroke-width="18"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => { const p = i / 5, y = 1440 + p * p * 430, w = 190 + p * 620; return `<rect x="${540 - w / 2}" y="${f(y)}" width="${f(w)}" height="${f(12 + p * 30)}" rx="6" fill="#5a4632"/>`; }).join("")}
    <g transform="translate(${f(540 + Math.sin(t * 0.9) * 8)} 1160)"><rect x="-190" y="-220" width="380" height="300" rx="46" fill="#2f7fe0"/>
      <rect x="-150" y="-186" width="300" height="110" rx="26" fill="#dff3ff"/><rect x="-190" y="-40" width="380" height="52" fill="#ffb020"/>
      <circle cx="-104" cy="34" r="30" fill="#FFD166"/><circle cx="104" cy="34" r="30" fill="#FFD166"/>
      <rect x="-150" y="80" width="300" height="44" rx="18" fill="#23233a"/></g>`;
  S["airport"] = () => `${sky("#2e7fd9", "#8fd4f7", "#e6f7ff")}${sun(180, 300, 70)}${clouds("#ffffff", 0.92, 49, 4)}
    ${skyline(1220, ["#b8c7e6", "#c9d6ee"], 0.2, 50, 200, 420)}
    <rect x="60" y="1020" width="420" height="200" rx="16" fill="#dfe8f7"/><rect x="760" y="760" width="90" height="460" fill="#c7d2ea"/><path d="M720 760 h170 l-30 -90 h-110Z" fill="#5b7fb8"/>
    ${ground(1220, "#57b47e")}<path d="M330 1220 L750 1220 L1080 1920 L0 1920Z" fill="#33384d"/>
    ${[0, 1, 2, 3].map((i) => { const p = i / 3, y = 1280 + p * p * 560; return `<rect x="${528 - p * 20}" y="${f(y)}" width="${24 + p * 40}" height="${40 + p * 110}" fill="#ffffff" opacity="0.9"/>`; }).join("")}
    <g transform="translate(${f(560 + Math.sin(t * 0.6) * 36)} ${f(760 - Math.sin(t * 0.6) * 22)}) rotate(-9)">
      <path d="M-330 30 Q-320 -26 -180 -34 L300 -44 Q400 -42 430 0 Q400 40 290 44 L-190 52 Q-310 54 -330 30Z" fill="#f2f6fd"/>
      <path d="M-40 30 L-170 190 L-60 196 L90 44Z" fill="#2f7fe0"/><path d="M-300 -30 L-380 -150 L-300 -156 L-220 -40Z" fill="#e63b4e"/>
      ${windows(-240, -22, 470, 34, 12, 1, 0.9, 53)}<path d="M330 -38 Q400 -36 424 -6 L330 -2Z" fill="#33415e"/></g>`;
  S["bus-stop"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(900, 280, 64)}${clouds("#ffffff", 0.9, 54, 3)}
    ${skyline(1300, ["#9db8d6", "#b8c7e6", "#ffe9d6"], 0.28, 55, 460, 900)}
    ${ground(1300, "#8d99b5")}<path d="M0 1520 H1080 V1920 H0Z" fill="#33384d"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${60 + i * 280}" y="1700" width="150" height="30" rx="8" fill="#FFD166"/>`).join("")}
    <g transform="translate(500 1380)"><rect x="-400" y="-330" width="800" height="360" rx="54" fill="#ffb020"/>
      <rect x="-400" y="-330" width="800" height="92" rx="46" fill="#ff8a3d"/>
      ${windows(-360, -212, 720, 118, 6, 1, 0.92, 56)}
      <rect x="-400" y="-58" width="800" height="44" fill="#23233a"/>
      <circle cx="-260" cy="44" r="62" fill="#1c1e2e"/><circle cx="-260" cy="44" r="28" fill="#c7d2ea"/>
      <circle cx="260" cy="44" r="62" fill="#1c1e2e"/><circle cx="260" cy="44" r="28" fill="#c7d2ea"/>
      ${signText(0, -262, "CITY BUS", 56, "#ffffff")}</g>
    <rect x="936" y="980" width="16" height="420" fill="#33415e"/><circle cx="944" cy="930" r="58" fill="#2f7fe0"/>${signText(944, 952, "BUS", 40, "#ffffff")}`;

  // Buildings
  S["skyscrapers"] = () => `${sky("#2e6ec9", "#7ec8f7", "#dff4ff")}${clouds("#ffffff", 0.85, 57, 5)}
    ${building(-60, 1620, 300, 1280, "#5b7fb8", 0.4, 58)}${building(250, 1620, 340, 1500, "#3a6ea8", 0.45, 59)}
    ${building(600, 1620, 300, 1180, "#6e93c9", 0.4, 60)}${building(880, 1620, 280, 1400, "#4a6ea8", 0.45, 61)}
    <path d="M420 120 L420 40" stroke="#33415e" stroke-width="12"/><circle cx="420" cy="34" r="14" fill="#ff4d4d" opacity="${0.4 + 0.6 * Math.abs(Math.sin(t * 2))}"/>
    ${ground(1620, "#33384d")}${roadPerspective(1620, "#262b3d")}`;
  S["mall-outside"] = () => `${sky("#2e8fd9", "#8fd4f7", "#e6f7ff")}${sun(180, 290, 66)}${clouds("#ffffff", 0.9, 62, 3)}
    <rect x="90" y="620" width="900" height="820" rx="30" fill="#f2e8f7"/>
    <path d="M60 650 Q540 470 1020 650 L1020 760 L60 760Z" fill="#7a4a8f"/>
    ${signText(540, 690, "MALL", 110, "#ffffff")}
    ${windows(150, 800, 780, 300, 6, 2, 0.75, 63)}
    <path d="M330 1440 L390 1080 H690 L750 1440Z" fill="#dff3ff" stroke="#b8a8d6" stroke-width="12"/>
    <line x1="540" y1="1080" x2="540" y2="1440" stroke="#b8a8d6" stroke-width="10"/>
    ${ground(1440, "#8d99b5")}${carShape(240, 1560, 0.95, "#e63b4e")}${carShape(820, 1560, 0.95, "#2f7fe0")}${tree(90, 1500, 0.8)}${tree(990, 1500, 0.8)}`;
  S["mall-inside"] = () => interior({ wall: "#f2e8f7", floor: "#d9cdea", back: `
    ${[0, 1, 2].map((i) => `<rect x="60" y="${300 + i * 330}" width="960" height="36" rx="16" fill="#b8a8d6"/>
      ${[0, 1, 2, 3].map((j) => `<rect x="${90 + j * 240}" y="${150 + i * 330}" width="200" height="150" rx="14" fill="${["#ffd9e2", "#c9f2e2", "#c9e2ff", "#fff0c2"][(i + j) % 4]}"/>`).join("")}`).join("")}
    <path d="M240 1380 L640 980 L760 980 L420 1380Z" fill="#8d99b5"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${300 + i * 62}" y1="${1320 - i * 56}" x2="${470 + i * 62}" y2="${1320 - i * 56}" stroke="#5a6a85" stroke-width="10"/>`).join("")}
    ${signText(540, 150, "MALL", 84, "#7a4a8f")}
    ${[0,1,2].map((j)=>`<rect x="${80+j*320}" y="1120" width="280" height="260" rx="20" fill="${["#ffd9e2","#c9f2e2","#c9e2ff"][j]}"/><rect x="${80+j*320}" y="1120" width="280" height="54" rx="20" fill="${["#e63b8f","#1c9e57","#2f7fe0"][j]}"/>`).join("")}
    ${[200, 540, 880].map((x) => `<circle cx="${x}" cy="240" r="34" fill="#FFD166"/><circle cx="${x}" cy="240" r="66" fill="#FFD166" opacity="0.25"/>`).join("")}` });
  S["office-tower"] = () => `${sky("#2e7fd9", "#8fd4f7", "#e6f7ff")}${sun(900, 300, 68)}${clouds("#ffffff", 0.88, 64, 4)}
    ${building(-40, 1500, 240, 760, "#9db8d6", 0.3, 65)}${building(880, 1500, 240, 860, "#8fb6d9", 0.3, 66)}
    <path d="M300 1500 L360 300 Q540 210 720 300 L780 1500Z" fill="#3a8fd9"/>
    ${windows(370, 380, 340, 1040, 5, 11, 0.55, 67)}
    <path d="M360 300 Q540 210 720 300 L700 420 Q540 340 380 420Z" fill="#7ec8f7" opacity="0.8"/>
    ${ground(1500, "#7d9b7a")}<ellipse cx="540" cy="1600" rx="360" ry="70" fill="#a8c9a3"/>${tree(200, 1580, 0.85)}${tree(880, 1580, 0.85)}`;
  S["school"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(900, 290, 66)}${clouds("#ffffff", 0.9, 68, 3)}
    <rect x="140" y="700" width="800" height="720" rx="20" fill="#ffe9c2"/>
    <path d="M100 720 L540 500 L980 720Z" fill="#c9573f"/>
    <rect x="520" y="380" width="14" height="170" fill="#8a5a3b"/><path d="M534 386 q70 -24 128 0 v64 q-58 -24 -128 0Z" fill="#2ee6a8"/>
    ${signText(540, 800, "SCHOOL", 76, "#8a5a2b")}
    ${windows(200, 860, 680, 300, 5, 2, 0.8, 69)}
    <rect x="470" y="1180" width="140" height="240" rx="14" fill="#7a4a2b"/>
    ${ground(1420, "#57b47e")}${tree(110, 1480, 0.95)}${tree(970, 1480, 0.95)}
    <circle cx="240" cy="1600" r="46" fill="#ffffff"/><path d="M205 1570 q35 30 70 0 M240 1554 v92" stroke="#23233a" stroke-width="7" fill="none"/>`;
  S["hospital"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(180, 290, 64)}${clouds("#ffffff", 0.9, 70, 3)}
    ${building(120, 1440, 840, 880, "#f2f6fd", 0.35, 71)}
    <rect x="390" y="430" width="300" height="190" rx="26" fill="#ffffff" stroke="#d9e2f0" stroke-width="8"/>
    <path d="M505 470 h70 v45 h45 v70 h-45 v45 h-70 v-45 h-45 v-70 h45Z" fill="#e63b4e"/>
    ${signText(540, 730, "HOSPITAL", 64, "#c22e3e")}
    <rect x="450" y="1160" width="180" height="280" rx="16" fill="#5b8def"/>
    ${ground(1440, "#8d99b5")}
    <g transform="translate(540 1580)"><rect x="-260" y="-120" width="380" height="150" rx="34" fill="#ffffff"/><path d="M120 -92 L230 -92 L300 30 L120 30Z" fill="#ffffff"/>
      <rect x="-230" y="-92" width="150" height="76" rx="16" fill="#cfe6ff"/><path d="M-120 -76 h36 v24 h24 v36 h-24 v24 h-36 v-24 h-24 v-36 h24Z" fill="#e63b4e"/>
      <rect x="-260" y="8" width="560" height="26" fill="#e63b4e"/>
      <circle cx="-160" cy="52" r="44" fill="#1c1e2e"/><circle cx="200" cy="52" r="44" fill="#1c1e2e"/></g>`;
  S["mosque"] = () => `${sky("#2c2a6e", "#8f4a7a", "#ffb37a")}${stars(60, 700, 72)}${moon(880, 320, 58)}
    ${ground(1440, "#241a3d")}
    <rect x="240" y="980" width="600" height="460" rx="18" fill="#f2e8d8"/>
    <path d="M540 560 C680 700 720 830 700 980 L380 980 C360 830 400 700 540 560Z" fill="#1c8f7a"/>
    <rect x="532" y="470" width="16" height="110" fill="#c9a83b"/><circle cx="540" cy="452" r="26" fill="#FFD166"/>
    ${[170, 910].map((x) => `<rect x="${x - 42}" y="760" width="84" height="680" rx="20" fill="#e8dcc4"/><path d="M${x} 560 C${x + 62} 650 ${x + 52} 710 ${x + 44} 760 L${x - 44} 760 C${x - 52} 710 ${x - 62} 650 ${x} 560Z" fill="#1c8f7a"/><rect x="${x - 62}" y="900" width="124" height="30" rx="14" fill="#c9a83b"/>`).join("")}
    ${[340, 470, 600].map((x) => `<path d="M${x} 1440 v-210 a52 62 0 0 1 104 0 v210Z" fill="#FFD166" opacity="0.92"/>`).join("")}
    ${tree(90, 1500, 0.8, "#17614a")}${tree(990, 1500, 0.8, "#17614a")}`;
  S["church"] = () => `${sky("#3a6ec9", "#8fd4f7", "#e6f7ff")}${sun(900, 300, 66)}${clouds("#ffffff", 0.9, 73, 3)}
    ${hills(1320, "#57b47e", "#2e9e4f")}
    <rect x="300" y="940" width="480" height="500" rx="16" fill="#ffffff"/>
    <path d="M260 960 L540 760 L820 960Z" fill="#8a5a3b"/>
    <rect x="470" y="520" width="140" height="330" fill="#f2f6fd"/><path d="M440 540 L540 320 L640 540Z" fill="#5a4a7a"/>
    <path d="M532 240 h16 v44 h44 v16 h-44 v60 h-16 v-60 h-44 v-16 h44Z" fill="#FFD166"/>
    <path d="M492 1440 v-240 a48 58 0 0 1 96 0 v240Z" fill="#7a4a2b"/>
    ${[360, 640].map((x) => `<path d="M${x} 1260 v-170 a40 50 0 0 1 80 0 v170Z" fill="#8fd4f7"/>`).join("")}
    ${tree(180, 1500, 1)}${tree(900, 1500, 1)}`;
  S["temple"] = () => `${sky("#2e8fd9", "#a8e0f7", "#eafaff")}${sun(180, 300, 64)}${clouds("#ffffff", 0.9, 74, 3)}
    ${hills(1300, "#3f9e57", "#25703d")}
    ${[0, 1, 2, 3].map((i) => { const w = 640 - i * 130, y = 1280 - i * 210; return `<rect x="${540 - w / 2 + 40}" y="${y - 150}" width="${w - 80}" height="150" fill="${i % 2 ? "#f2e8d8" : "#e8dcc4"}"/>
      <path d="M${540 - w / 2 - 40} ${y - 140} Q540 ${y - 250} ${540 + w / 2 + 40} ${y - 140} L${540 + w / 2 - 20} ${y - 110} Q540 ${y - 190} ${540 - w / 2 + 20} ${y - 110}Z" fill="#c9573f"/>`; }).join("")}
    <rect x="532" y="300" width="16" height="120" fill="#c9a83b"/><circle cx="540" cy="286" r="24" fill="#FFD166"/>
    <rect x="470" y="1180" width="140" height="220" rx="60" fill="#7a2e2e"/>
    ${pine(130, 1500, 1)}${pine(950, 1500, 1)}${tree(260, 1560, 0.8, "#ff8fb5")}${tree(820, 1560, 0.8, "#ff8fb5")}`;
  S["stadium"] = () => `${sky("#0b1030", "#1c2450", "#2c3a6e")}${stars(70, 700, 75)}
    <ellipse cx="540" cy="1080" rx="560" ry="330" fill="#2c3a6e"/>
    <ellipse cx="540" cy="1040" rx="560" ry="320" fill="#3d4d8f"/>
    ${Array.from({ length: 90 }, (_, i) => { const a = rnd(i, 76) * Math.PI * 2, r = 0.55 + rnd(i, 77) * 0.4; return `<circle cx="${f(540 + Math.cos(a) * 520 * r)}" cy="${f(1040 + Math.sin(a) * 290 * r)}" r="9" fill="${["#ffd9a0", "#ff8fb5", "#8fd4f7", "#ffffff"][i % 4]}" opacity="0.85"/>`; }).join("")}
    <ellipse cx="540" cy="1180" rx="400" ry="200" fill="#2e9e4f"/>
    <ellipse cx="540" cy="1180" rx="400" ry="200" fill="none" stroke="#ffffff" stroke-width="10"/>
    <ellipse cx="540" cy="1180" rx="120" ry="62" fill="none" stroke="#ffffff" stroke-width="8"/>
    <line x1="540" y1="980" x2="540" y2="1380" stroke="#ffffff" stroke-width="8"/>
    ${[120, 960].map((x) => `<rect x="${x - 10}" y="420" width="20" height="420" fill="#8d99b5"/><g fill="#fff6cf">${[0, 1, 2, 3].map((i) => `<circle cx="${x - 54 + (i % 2) * 108}" cy="${380 + Math.floor(i / 2) * 72}" r="30"/>`).join("")}</g><circle cx="${x}" cy="416" r="130" fill="#fff6cf" opacity="0.22"/>`).join("")}
    ${ground(1420, "#14532d")}`;
  S["castle"] = () => `${sky("#5a4a9e", "#c96a9e", "#ffb37a")}${sun(540, 1080, 90, "#FF9E5c")}${clouds("#ffd9e2", 0.85, 78, 3)}
    ${hills(1340, "#3d6e4f", "#25703d")}
    ${[240, 540, 840].map((x, i) => `<rect x="${x - 95}" y="${760 - (i === 1 ? 170 : 0)}" width="190" height="${680 + (i === 1 ? 170 : 0)}" fill="#c9c2d9"/>
      <path d="M${x - 120} ${780 - (i === 1 ? 170 : 0)} L${x} ${560 - (i === 1 ? 170 : 0)} L${x + 120} ${780 - (i === 1 ? 170 : 0)}Z" fill="#7a4a8f"/>
      <path d="M${x} ${560 - (i === 1 ? 170 : 0)} v-70 l74 22 l-74 24Z" fill="#e63b4e"/>
      <path d="M${x - 34} ${980 - (i === 1 ? 120 : 0)} v-90 a34 42 0 0 1 68 0 v90Z" fill="#FFD166"/>`).join("")}
    <rect x="240" y="1080" width="600" height="360" fill="#b8b0cc"/>
    <path d="M462 1440 v-220 a78 92 0 0 1 156 0 v220Z" fill="#4a3566"/>
    ${tree(110, 1520, 0.9)}${tree(970, 1520, 0.9)}`;
  S["lighthouse"] = () => `${sky("#0b1030", "#1c2a5e", "#2c4a7a")}${stars(110, 1000, 79)}${moon(180, 320, 62)}
    <path d="M0 1380 Q 270 1320 540 1380 T 1080 1360 V1920 H0Z" fill="#123a63"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${60 + i * 280 + Math.sin(t * 1.3 + i) * 22} ${1520 + i * 92} q80 -26 160 0" stroke="#7ec8f7" stroke-width="9" fill="none" opacity="0.7"/>`).join("")}
    <path d="M640 1440 L760 900 L920 900 L1020 1440Z" fill="#3d4356"/>
    <g transform="translate(830 0)"><path d="M-86 920 L-58 420 L58 420 L86 920Z" fill="#ffffff"/>
      <path d="M-76 760 L76 760 L84 880 L-84 880Z" fill="#e63b4e"/><path d="M-66 560 L66 560 L72 660 L-72 660Z" fill="#e63b4e"/>
      <rect x="-64" y="330" width="128" height="96" rx="14" fill="#23233a"/><circle cx="0" cy="378" r="36" fill="#FFD166"/>
      <path d="M-78 336 L0 250 L78 336Z" fill="#c22e3e"/></g>
    <path d="M790 378 L60 ${f(560 + Math.sin(t * 0.7) * 90)} L60 ${f(820 + Math.sin(t * 0.7) * 90)}Z" fill="#FFD166" opacity="0.24"/>`;
  S["construction"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(900, 290, 64)}${clouds("#ffffff", 0.9, 80, 3)}
    ${skyline(1400, ["#b8c7e6", "#c9d6ee"], 0.2, 81, 300, 620)}
    <rect x="300" y="760" width="480" height="680" fill="#d9d2c4"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="300" y="${760 + i * 170}" width="480" height="26" fill="#b8ab90"/>`).join("")}
    ${windows(340, 810, 400, 580, 4, 4, 0.15, 82)}
    <g stroke="#e08a00" stroke-width="20"><line x1="180" y1="1440" x2="180" y2="380"/><line x1="60" y1="420" x2="820" y2="420"/><line x1="180" y1="380" x2="820" y2="420"/><line x1="180" y1="380" x2="60" y2="420"/></g>
    <line x1="${f(640 + Math.sin(t * 0.8) * 30)}" y1="420" x2="${f(640 + Math.sin(t * 0.8) * 30)}" y2="640" stroke="#5a4632" stroke-width="8"/>
    <rect x="${f(560 + Math.sin(t * 0.8) * 30)}" y="640" width="160" height="90" fill="#c9573f"/>
    ${ground(1440, "#a8977a")}${[140, 880].map((x) => `<path d="M${x} 1560 l44 -110 l44 110Z" fill="#ff7a3d"/><rect x="${x + 14}" y="1496" width="60" height="22" fill="#ffffff"/>`).join("")}`;

  // Businesses (shopfront family + special)
  const displayItems = {
    grocery: [0, 1, 2].map((i) => `<rect x="${235 + i * 130}" y="1180" width="112" height="90" rx="12" fill="#b07a45"/>${[0, 1, 2, 3].map((j) => `<circle cx="${262 + i * 130 + (j % 2) * 52}" cy="${1164 - Math.floor(j / 2) * 40}" r="27" fill="${["#e63b4e", "#ffb020", "#2ee6a8"][i]}"/>`).join("")}`).join(""),
    clothing: [0, 1].map((i) => `<g transform="translate(${320 + i * 190} 1010)"><circle cx="0" cy="0" r="30" fill="#f2c9a0"/><path d="M-44 250 L-26 46 Q0 30 26 46 L44 250Z" fill="${i ? "#5b8def" : "#ff5f9e"}"/></g>`).join(""),
    electronics: `<rect x="240" y="980" width="210" height="140" rx="14" fill="#23233a"/><rect x="256" y="996" width="178" height="108" fill="#5b8def"/><rect x="490" y="980" width="86" height="170" rx="20" fill="#17142c"/><rect x="502" y="1000" width="62" height="118" fill="#8fd4f7"/><circle cx="345" cy="1220" r="52" fill="#33415e"/><circle cx="345" cy="1220" r="30" fill="#7ec8f7"/>`,
    jewellery: [0, 1, 2].map((i) => `<g transform="translate(${300 + i * 130} 1080)"><path d="M0 -70 L44 0 L0 92 L-44 0Z" fill="${["#8fd4f7", "#ffb3d9", "#ffe9a8"][i]}" stroke="#ffffff" stroke-width="6"/><path d="M-44 0 H44 M0 -70 L-18 0 L0 92 L18 0Z" stroke="#ffffff" stroke-width="5" fill="none"/></g>`).join("") + `<circle cx="415" cy="1260" r="44" fill="none" stroke="#FFD166" stroke-width="16"/><circle cx="415" cy="1206" r="20" fill="#8fd4f7"/>`,
    bakery: [0, 1, 2].map((i) => `<ellipse cx="${300 + i * 130}" cy="1120" rx="56" ry="40" fill="#e8a33b"/><path d="M${268 + i * 130} 1104 q32 -22 64 0" stroke="#b26a1f" stroke-width="8" fill="none"/>`).join("") + `<rect x="300" y="1220" width="230" height="70" rx="16" fill="#ffb3d9"/><rect x="300" y="1220" width="230" height="26" fill="#ffffff"/><circle cx="415" cy="1196" r="24" fill="#e63b4e"/>`,
    pharmacy: `<path d="M385 990 h60 v55 h55 v60 h-55 v55 h-60 v-55 h-55 v-60 h55Z" fill="#1c9e57"/>` + [0, 1, 2].map((i) => `<rect x="${270 + i * 110}" y="1220" width="62" height="92" rx="14" fill="${["#8fd4f7", "#ffb3d9", "#c9f2e2"][i]}"/><rect x="${286 + i * 110}" y="1196" width="30" height="30" rx="8" fill="#ffffff"/>`).join(""),
    barber: `<g transform="translate(300 1080)"><rect x="-42" y="-150" width="84" height="300" rx="42" fill="#ffffff"/><path d="M-42 -110 L42 -170 L42 -96 L-42 -36Z M-42 6 L42 -54 L42 20 L-42 80Z M-42 122 L42 62 L42 136 L-42 196Z" fill="#e63b4e"/><path d="M-42 -52 L42 -112 L42 -76 L-42 -16Z M-42 64 L42 4 L42 40 L-42 100Z" fill="#2f7fe0"/></g><circle cx="500" cy="1060" r="58" fill="#f2c9a0"/><path d="M442 1040 Q500 960 558 1040 L558 1000 Q500 950 442 1000Z" fill="#33415e"/>`,
    cafe: `<ellipse cx="330" cy="1130" rx="86" ry="58" fill="#ffffff"/><path d="M262 1110 h136 l-16 84 h-104Z" fill="#b07a45"/><path d="M398 1126 q62 6 44 52 q-14 36 -62 26" stroke="#b07a45" stroke-width="16" fill="none"/><path d="M300 1030 q20 -44 0 -84 M366 1030 q20 -44 0 -84" stroke="#c9d6ee" stroke-width="12" fill="none" stroke-linecap="round" opacity="0.9"/>`,
    restaurant: `<circle cx="415" cy="1110" r="118" fill="#ffffff"/><circle cx="415" cy="1110" r="84" fill="#ffe9c2"/><circle cx="380" cy="1080" r="30" fill="#e8a33b"/><circle cx="452" cy="1140" r="26" fill="#2e9e4f"/><path d="M250 980 v260 M232 980 v70 M268 980 v70 M232 1050 h36" stroke="#8d99b5" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M580 980 q34 90 0 150 v110" stroke="#8d99b5" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    salon: `<rect x="270" y="970" width="130" height="240" rx="65" fill="#ffe3f2" stroke="#ff8fb5" stroke-width="12"/><rect x="440" y="970" width="130" height="240" rx="65" fill="#ffe3f2" stroke="#ff8fb5" stroke-width="12"/><circle cx="335" cy="1070" r="40" fill="#f2c9a0"/><path d="M295 1060 Q335 990 375 1060 L375 1120 Q335 1080 295 1120Z" fill="#5a3a6e"/><circle cx="505" cy="1070" r="40" fill="#c98a5e"/><path d="M465 1046 Q505 976 545 1046 Q545 1100 505 1086 Q465 1100 465 1046Z" fill="#23233a"/>`,
    icecream: `<path d="M360 1120 L470 1120 L415 1320Z" fill="#e8a33b"/><path d="M372 1170 L458 1170 M388 1230 L442 1230" stroke="#b26a1f" stroke-width="8"/><circle cx="415" cy="1050" r="86" fill="#ffb3d9"/><circle cx="360" cy="1096" r="52" fill="#fff3d6"/><circle cx="472" cy="1096" r="52" fill="#b8e6c9"/><circle cx="415" cy="956" r="24" fill="#e63b4e"/>`,
    bookstore: [0, 1, 2].map((r) => `<rect x="240" y="${1060 + r * 110}" width="350" height="16" fill="#8a5a3b"/>${Array.from({ length: 7 }, (_, i) => `<rect x="${252 + i * 48}" y="${978 + r * 110}" width="36" height="82" rx="6" fill="${["#e63b4e", "#2f7fe0", "#2ee6a8", "#ffb020", "#8b7cf0", "#ff8fb5", "#3a9ad9"][(i + r) % 7]}"/>`).join("")}`).join(""),
    toys: `<circle cx="320" cy="1040" r="62" fill="#f2c9a0"/><circle cx="268" cy="990" r="30" fill="#f2c9a0"/><circle cx="372" cy="990" r="30" fill="#f2c9a0"/><ellipse cx="320" cy="1160" rx="72" ry="66" fill="#e8a33b"/><circle cx="500" cy="1020" r="56" fill="#ff5f6d"/><path d="M500 1076 q-20 60 8 110" stroke="#8d99b5" stroke-width="7" fill="none"/>`,
    flowers: [0, 1, 2].map((i) => `<g transform="translate(${300 + i * 130} 1160)"><path d="M-44 0 H44 L30 150 H-30Z" fill="#b07a45"/>${[0, 1, 2, 3, 4].map((j) => `<circle cx="${-36 + j * 18}" cy="${-52 - (j % 2) * 34}" r="27" fill="${["#ff5f9e", "#ffb020", "#ff8fb5", "#e63b4e", "#c9a8ff"][(i + j) % 5]}"/>`).join("")}</g>`).join(""),
    pets: `<g fill="#e8a33b"><ellipse cx="415" cy="1150" rx="86" ry="70"/><circle cx="320" cy="1060" r="38"/><circle cx="388" cy="1018" r="40"/><circle cx="462" cy="1018" r="40"/><circle cx="520" cy="1066" r="36"/></g><circle cx="300" cy="1240" r="46" fill="#f2c9a0"/><path d="M262 1216 Q300 1160 338 1216 L330 1270 Q300 1244 270 1270Z" fill="#8a5a3b"/>`,
  };
  const shop = (sign, wall, awning, disp) => () => shopfront({ sign, wall, awning, display: displayItems[disp] || "" });
  S["grocery-shop"] = shop("GROCERY", "#fff6e0", "#1c9e57", "grocery");
  S["clothing-shop"] = shop("FASHION", "#ffeef5", "#ff5f9e", "clothing");
  S["electronics-shop"] = shop("ELECTRONICS", "#e6f0ff", "#2f7fe0", "electronics");
  S["jewellery-shop"] = shop("JEWELLERY", "#2c2145", "#c9a83b", "jewellery");
  S["bakery"] = shop("BAKERY", "#fff1dd", "#e08a3b", "bakery");
  S["pharmacy"] = shop("PHARMACY", "#eafff2", "#1c9e57", "pharmacy");
  S["barber-shop"] = shop("BARBER", "#eef3fa", "#33415e", "barber");
  S["cafe"] = () => shopfront({ sign: "CAFE", wall: "#fff3e0", awning: "#b07a45", display: displayItems.cafe }) +
    `<g transform="translate(240 1580)"><ellipse cx="0" cy="0" rx="110" ry="26" fill="#ffffff"/><rect x="-12" y="0" width="24" height="110" fill="#8a5a3b"/></g>
     <g transform="translate(820 1580)"><ellipse cx="0" cy="0" rx="110" ry="26" fill="#ffffff"/><rect x="-12" y="0" width="24" height="110" fill="#8a5a3b"/></g>`;
  S["restaurant"] = shop("RESTAURANT", "#ffe9dd", "#c22e3e", "restaurant");
  S["salon"] = shop("SALON", "#fff0f7", "#e63b8f", "salon");
  S["icecream-shop"] = shop("ICE CREAM", "#fff6fb", "#ff8fb5", "icecream");
  S["bookstore"] = shop("BOOKS", "#f2ead8", "#5a7a4f", "bookstore");
  S["toy-shop"] = shop("TOYS", "#fff6e0", "#ff7a3d", "toys");
  S["flower-shop"] = shop("FLOWERS", "#effff2", "#2e9e4f", "flowers");
  S["pet-shop"] = shop("PET SHOP", "#fff3e0", "#3a9ad9", "pets");
  S["petrol-pump"] = () => `${sky("#2e8fd9", "#8fd4f7", "#e6f7ff")}${sun(900, 290, 66)}${clouds("#ffffff", 0.9, 83, 3)}
    ${skyline(1180, ["#b8c7e6", "#c9d6ee"], 0.2, 84, 260, 520)}
    <rect x="90" y="640" width="900" height="90" rx="30" fill="#e63b4e"/>
    ${signText(540, 706, "PETROL", 72, "#ffffff")}
    <rect x="150" y="730" width="34" height="620" fill="#8d99b5"/><rect x="896" y="730" width="34" height="620" fill="#8d99b5"/>
    ${[300, 700].map((x) => `<g transform="translate(${x} 1150)"><rect x="-72" y="-210" width="144" height="300" rx="24" fill="#f2f6fd" stroke="#c7d2ea" stroke-width="8"/>
      <rect x="-46" y="-176" width="92" height="76" rx="12" fill="#23233a"/><rect x="-34" y="-162" width="68" height="22" fill="#2ee6a8"/>
      <rect x="-46" y="-76" width="92" height="60" rx="10" fill="#e63b4e"/>
      <path d="M72 -120 q70 40 44 150" stroke="#23233a" stroke-width="16" fill="none"/><rect x="96" y="6" width="30" height="72" rx="12" fill="#23233a"/></g>`).join("")}
    ${ground(1350, "#8d99b5")}<path d="M0 1520 H1080 V1920 H0Z" fill="#4a5568"/>
    ${carShape(540, 1560, 1.25, "#2f7fe0")}
    <rect x="60" y="900" width="120" height="300" rx="18" fill="#ffffff" stroke="#c7d2ea" stroke-width="8"/>
    ${signText(120, 970, "FUEL", 40, "#e63b4e")}${signText(120, 1050, "24H", 48, "#33415e")}`;
  S["gym"] = () => interior({ wall: "#2c3247", floor: "#1c2030", back: `
    ${signText(540, 300, "GYM", 130, "#FFD166")}
    <rect x="110" y="420" width="860" height="420" rx="24" fill="#3d4d6e"/>${windows(150, 460, 780, 340, 6, 2, 0.5, 85)}
    <g transform="translate(300 1180)"><rect x="-220" y="-16" width="440" height="32" rx="16" fill="#c7d2ea"/>
      ${[-196, -150, 150, 196].map((x, i) => `<rect x="${x - 26}" y="${-86 + (i % 2) * 22}" width="52" height="${172 - (i % 2) * 44}" rx="18" fill="#17142c"/>`).join("")}</g>
    <g transform="translate(790 1120)"><path d="M-140 220 L60 -60 L150 -60 L-30 220Z" fill="#4a5568"/><rect x="30" y="-170" width="120" height="120" rx="18" fill="#23233a"/><rect x="48" y="-152" width="84" height="60" fill="#2ee6a8"/></g>
    <rect x="90" y="1420" width="900" height="300" rx="30" fill="#232a3d"/>
    ${[0,1,2,3].map((i)=>`<rect x="${130+i*230}" y="1460" width="180" height="220" rx="24" fill="${["#2c4a6e","#4a2e4a","#2e5e4a","#5e4a2e"][i]}"/>`).join("")}
    ${[0,1,2,3,4,5].map((i)=>`<g transform="translate(${190+i*140} 1570)"><rect x="-52" y="-13" width="104" height="26" rx="13" fill="#c7d2ea"/><rect x="-72" y="-42" width="34" height="84" rx="14" fill="#17142c"/><rect x="38" y="-42" width="34" height="84" rx="14" fill="#17142c"/></g>`).join("")}
    ${[180, 900].map((x) => `<circle cx="${x}" cy="1330" r="62" fill="#e63b4e"/><path d="M${x - 34} 1286 a40 40 0 0 1 68 0" stroke="#8a2432" stroke-width="18" fill="none"/>`).join("")}` });
  S["garage"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${clouds("#ffffff", 0.9, 86, 3)}
    <rect x="110" y="560" width="860" height="880" rx="22" fill="#dfe6f2"/>
    <rect x="80" y="470" width="920" height="120" rx="26" fill="#33415e"/>
    ${signText(540, 552, "AUTO GARAGE", 72, "#FFD166")}
    <rect x="190" y="660" width="700" height="700" rx="18" fill="#2c3247"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="190" y="${660 + i * 60}" width="700" height="14" fill="#3d4356"/>`).join("")}
    <rect x="300" y="1180" width="36" height="260" fill="#ffb020"/><rect x="744" y="1180" width="36" height="260" fill="#ffb020"/>
    ${carShape(540, 1120, 1.5, "#e63b4e")}
    ${ground(1440, "#6e7a8a")}
    ${[180, 900].map((x) => `<circle cx="${x}" cy="1560" r="72" fill="#1c1e2e"/><circle cx="${x}" cy="1560" r="34" fill="#8d99b5"/>`).join("")}`;
  S["hotel"] = () => `${sky("#2c2a6e", "#8f4a7a", "#ffb37a")}${stars(40, 600, 87)}
    ${building(190, 1440, 700, 980, "#f2e8d8", 0.72, 88)}
    <path d="M150 520 L540 360 L930 520Z" fill="#7a2e3e"/>
    <rect x="330" y="522" width="420" height="118" rx="26" fill="#3d2436"/>${signText(540, 606, "HOTEL", 84, "#FFD166")}
    <path d="M330 1440 L400 1080 H680 L750 1440Z" fill="#ffe9c2"/>
    <path d="M290 1120 h500 l-40 90 h-420Z" fill="#c22e3e"/>
    ${ground(1440, "#3d3550")}${carShape(540, 1580, 1.15, "#23233a")}
    ${[150, 930].map((x) => `<rect x="${x - 8}" y="1180" width="16" height="260" fill="#17142c"/><circle cx="${x}" cy="1150" r="32" fill="#FFD166"/><circle cx="${x}" cy="1150" r="66" fill="#FFD166" opacity="0.25"/>`).join("")}`;
  S["bank"] = () => `${sky("#2e8fd9", "#8fd4f7", "#e6f7ff")}${sun(900, 290, 64)}${clouds("#ffffff", 0.9, 89, 3)}
    <path d="M90 640 L540 420 L990 640Z" fill="#e8e0cc"/>
    <circle cx="540" cy="560" r="52" fill="#c9a83b"/>${signText(540, 584, "$", 64, "#ffffff")}
    <rect x="120" y="640" width="840" height="90" fill="#d9cfb2"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${170 + i * 140}" y="730" width="64" height="560" rx="16" fill="#f2ead8"/>`).join("")}
    <rect x="120" y="1290" width="840" height="80" fill="#d9cfb2"/>
    <rect x="470" y="980" width="140" height="310" rx="14" fill="#5a4632"/>
    ${[0, 1, 2].map((i) => `<rect x="${180 - i * 60}" y="${1370 + i * 56}" width="${720 + i * 120}" height="56" fill="#c9bfa4"/>`).join("")}
    ${signText(540, 700, "BANK", 58, "#8a7a52")}
    ${tree(90, 1560, 0.85)}${tree(990, 1560, 0.85)}`;
  S["bazaar"] = () => `${sky("#f7a83b", "#ffc95c", "#ffe9c2")}${sun(540, 420, 96)}
    ${skyline(1180, ["#c98a5e", "#b87a52"], 0.3, 90, 300, 560)}
    ${[0, 1].map((row) => [0, 1, 2].map((i) => {
      const x = 60 + i * 350 + row * 60, y = 1330 + row * 300, c = ["#e63b4e", "#1c9e57", "#2f7fe0", "#ffb020", "#8b7cf0", "#ff5f9e"][(row * 3 + i) % 6];
      return `<g transform="translate(${x} ${y})"><path d="M-20 -230 L170 -320 L360 -230 L330 -170 L10 -170Z" fill="${c}"/>
        <rect x="16" y="-170" width="308" height="190" fill="#fff3d6"/>
        ${[0, 1, 2, 3].map((j) => `<circle cx="${66 + j * 72}" cy="-84" r="30" fill="${["#ffb020", "#e63b4e", "#2ee6a8", "#ff8fb5"][(i + j) % 4]}"/>`).join("")}
        <rect x="6" y="20" width="328" height="30" fill="#8a5a3b"/></g>`;
    }).join("")).join("")}
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<line x1="${i * 180}" y1="620" x2="${i * 180 + 90}" y2="720" stroke="#8a5a3b" stroke-width="5"/><circle cx="${i * 180 + 90}" cy="748" r="28" fill="${["#ff5f9e", "#ffb020", "#2ee6a8"][i % 3]}" opacity="0.95"/>`).join("")}
    ${ground(1740, "#c98a5e")}`;
  S["food-truck"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(900, 300, 66)}${clouds("#ffffff", 0.9, 91, 3)}
    ${skyline(1260, ["#b8c7e6", "#c9d6ee"], 0.25, 92, 380, 760)}
    ${ground(1260, "#57b47e")}<path d="M0 1480 H1080 V1920 H0Z" fill="#4a5568"/>
    <g transform="translate(540 1180)">
      <rect x="-430" y="-380" width="700" height="470" rx="44" fill="#ff7a3d"/>
      <path d="M270 -300 L430 -300 Q500 -290 510 -180 L520 90 L270 90Z" fill="#ffb020"/>
      <path d="M300 -268 L420 -268 Q466 -260 474 -190 L300 -190Z" fill="#dff3ff"/>
      <rect x="-380" y="-320" width="520" height="230" rx="24" fill="#fff3d6"/>
      <path d="M-400 -330 L160 -330 L120 -420 L-360 -420Z" fill="#e63b4e"/>
      ${signText(-120, -356, "FOOD", 62, "#ffffff")}
      <rect x="-380" y="-70" width="520" height="36" rx="14" fill="#8a5a3b"/>
      ${[0, 1, 2].map((i) => `<circle cx="${-300 + i * 150}" cy="-140" r="42" fill="${["#ffb020", "#e63b4e", "#2ee6a8"][i]}"/>`).join("")}
      <circle cx="-280" cy="116" r="66" fill="#1c1e2e"/><circle cx="-280" cy="116" r="30" fill="#c7d2ea"/>
      <circle cx="330" cy="116" r="66" fill="#1c1e2e"/><circle cx="330" cy="116" r="30" fill="#c7d2ea"/>
    </g>${tree(90, 1400, 0.85)}`;

  // Homes & interiors
  S["house"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(900, 300, 70)}${clouds("#ffffff", 0.92, 93, 3)}
    ${hills(1260, "#57b47e", "#2e9e4f")}
    ${houseShape(240, 1480, 600, "#fff3d6", "#c9573f")}
    <rect x="770" y="760" width="70" height="190" fill="#b8a898"/>
    ${[0, 1, 2].map((i) => cloud(806 + Math.sin(t + i) * 16, 700 - i * 92, 0.34 + i * 0.1, "#ffffff", 0.75)).join("")}
    ${tree(150, 1520, 1.1)}${tree(940, 1520, 0.95)}
    ${Array.from({ length: 9 }, (_, i) => `<path d="M${60 + i * 118} 1700 v-120 l26 -34 l26 34 v120Z" fill="#ffffff"/>`).join("")}
    <rect y="1660" width="1080" height="18" fill="#e8ecf7"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${130 + i * 170}" cy="1820" r="24" fill="${["#ff5f9e", "#ffb020", "#e63b4e"][i % 3]}"/>`).join("")}`;
  S["apartment"] = () => `${sky("#2e8fd9", "#8fd4f7", "#e6f7ff")}${sun(180, 290, 64)}${clouds("#ffffff", 0.9, 94, 3)}
    ${building(140, 1500, 800, 1120, "#f2e0cc", 0.4, 95)}
    ${[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => `<g><rect x="${210 + c * 250}" y="${560 + r * 240}" width="190" height="34" rx="12" fill="#c98a5e"/>
      ${[0, 1, 2, 3, 4].map((i) => `<line x1="${228 + c * 250 + i * 40}" y1="${560 + r * 240}" x2="${228 + c * 250 + i * 40}" y2="${512 + r * 240}" stroke="#8a5a3b" stroke-width="8"/>`).join("")}
      <circle cx="${250 + c * 250}" cy="${530 + r * 240}" r="24" fill="#2e9e4f"/><circle cx="${360 + c * 250}" cy="${530 + r * 240}" r="20" fill="#ff8fb5"/></g>`).join("")).join("")}
    ${ground(1500, "#57b47e")}${tree(90, 1560, 0.9)}${tree(990, 1560, 0.9)}`;
  S["living-room"] = () => interior({ wall: "#f2e3d0", floor: "#b07a52", back: `
    ${bigWindow(90, 300, 420, 560)}
    <rect x="600" y="340" width="390" height="250" rx="22" fill="#23233a"/><rect x="622" y="362" width="346" height="206" fill="#3a6ea8"/>
    <circle cx="795" cy="465" r="56" fill="#FFD166"/><path d="M622 568 Q720 470 820 530 T968 500 V568Z" fill="#2e9e4f"/>
    <rect x="180" y="1060" width="720" height="300" rx="70" fill="#5b8def"/>
    <rect x="140" y="980" width="800" height="170" rx="70" fill="#4a7ad9"/>
    <rect x="250" y="1010" width="150" height="130" rx="36" fill="#ffb020"/><rect x="680" y="1010" width="150" height="130" rx="36" fill="#ff8fb5"/>
    <rect x="330" y="1400" width="420" height="44" rx="20" fill="#8a5a3b"/>
    <ellipse cx="540" cy="1620" rx="430" ry="110" fill="#e63b4e" opacity="0.75"/>
    <g transform="translate(950 1080)"><rect x="-10" y="0" width="20" height="330" fill="#5a4632"/><path d="M-80 10 L80 10 L48 -130 L-48 -130Z" fill="#FFD166"/><circle cx="0" cy="-40" r="90" fill="#FFD166" opacity="0.25"/></g>` });
  S["kitchen"] = () => interior({ wall: "#e6f4ea", floor: "#c9bfa4", back: `
    ${bigWindow(620, 280, 370, 480)}
    ${[0, 1, 2].map((i) => `<rect x="${90 + i * 170}" y="330" width="150" height="220" rx="18" fill="#2e9e6e"/><rect x="${150 + i * 170}" y="520" width="30" height="12" rx="6" fill="#FFD166"/>`).join("")}
    <rect x="80" y="900" width="920" height="70" rx="18" fill="#8a5a3b"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${100 + i * 230}" y="970" width="210" height="330" rx="16" fill="#37b57e"/>`).join("")}
    <rect x="430" y="820" width="220" height="80" rx="16" fill="#23233a"/>
    ${[0, 1].map((i) => `<circle cx="${490 + i * 100}" cy="860" r="30" fill="#4a4a5a"/><circle cx="${490 + i * 100}" cy="860" r="16" fill="#ff7a3d" opacity="${0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))}"/>`).join("")}
    <ellipse cx="540" cy="790" rx="86" ry="42" fill="#c7d2ea"/><path d="M500 730 q18 -40 0 -76 M560 730 q18 -40 0 -76" stroke="#ffffff" stroke-width="11" fill="none" stroke-linecap="round" opacity="0.85"/>
    <rect x="120" y="640" width="150" height="260" rx="22" fill="#dfe8f7"/><line x1="120" y1="740" x2="270" y2="740" stroke="#b8c7e6" stroke-width="10"/>` });
  S["bedroom"] = () => interior({ wall: "#3d3a6e", floor: "#2c2a52", back: `
    ${bigWindow(300, 260, 480, 560, "#141b42", true)}
    ${stars(30, 500, 96)}
    <rect x="120" y="1080" width="840" height="330" rx="60" fill="#5b8def"/>
    <rect x="120" y="1080" width="840" height="130" rx="60" fill="#ffffff"/>
    <rect x="180" y="1010" width="300" height="150" rx="50" fill="#ffffff"/>
    <path d="M120 1240 Q540 1140 960 1240 V1410 H120Z" fill="#8b7cf0"/>
    ${[0, 1, 2, 3, 4].map((i) => `<circle cx="${220 + i * 170}" cy="1310" r="22" fill="#FFD166" opacity="0.9"/>`).join("")}
    <g transform="translate(150 1080)"><rect x="-70" y="180" width="140" height="180" fill="#5a4632"/><path d="M-66 190 L66 190 L38 70 L-38 70Z" fill="#FFD166"/><circle cx="0" cy="140" r="86" fill="#FFD166" opacity="0.28"/></g>
    <ellipse cx="540" cy="1640" rx="400" ry="100" fill="#4a457e"/>` });
  S["office-room"] = () => interior({ wall: "#e6ecf7", floor: "#a8b8cc", back: `
    ${bigWindow(640, 270, 360, 500)}
    ${[0, 1].map((r) => `<rect x="90" y="${360 + r * 240}" width="430" height="24" fill="#8a5a3b"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${110 + i * 68}" y="${278 + r * 240}" width="50" height="82" rx="8" fill="${["#e63b4e", "#2f7fe0", "#2ee6a8", "#ffb020", "#8b7cf0", "#ff8fb5"][(i + r) % 6]}"/>`).join("")}`).join("")}
    <rect x="170" y="1080" width="740" height="54" rx="20" fill="#8a5a3b"/>
    <rect x="220" y="1134" width="40" height="280" fill="#6e4a2e"/><rect x="820" y="1134" width="40" height="280" fill="#6e4a2e"/>
    <rect x="390" y="820" width="300" height="210" rx="20" fill="#23233a"/><rect x="410" y="840" width="260" height="170" fill="#8fd4f7"/>
    <path d="M430 980 L510 900 L580 950 L650 880" stroke="#1c7a4d" stroke-width="13" fill="none" stroke-linecap="round"/>
    <rect x="510" y="1030" width="60" height="54" fill="#4a4a5a"/>
    <g transform="translate(540 1330)"><rect x="-120" y="-190" width="240" height="220" rx="60" fill="#33415e"/><rect x="-140" y="20" width="280" height="70" rx="34" fill="#2c3550"/><rect x="-16" y="90" width="32" height="110" fill="#8d99b5"/></g>
    <g transform="translate(940 1180)"><path d="M-56 230 L56 230 L38 90 L-38 90Z" fill="#c9573f"/>${tree(0, 110, 0.62)}</g>` });
  S["classroom"] = () => interior({ wall: "#f2ead8", floor: "#c9bfa4", back: `
    <rect x="140" y="300" width="800" height="470" rx="24" fill="#1c5e46" stroke="#8a5a3b" stroke-width="20"/>
    ${signText(540, 450, "ABC 123", 110, "#ffffff")}
    <path d="M260 580 h560 M340 660 h400" stroke="#ffffff" stroke-width="12" stroke-linecap="round" opacity="0.75"/>
    <circle cx="880" cy="360" r="62" fill="#ffffff"/><path d="M880 360 L880 318 M880 360 L916 382" stroke="#23233a" stroke-width="11" stroke-linecap="round"/>
    ${[0, 1].map((r) => [0, 1, 2].map((c) => `<g transform="translate(${230 + c * 320} ${1120 + r * 300})"><rect x="-130" y="-60" width="260" height="44" rx="16" fill="#e8a33b"/><rect x="-110" y="-16" width="30" height="130" fill="#8a5a3b"/><rect x="80" y="-16" width="30" height="130" fill="#8a5a3b"/><rect x="-90" y="40" width="180" height="36" rx="16" fill="#5b8def"/></g>`).join("")).join("")}` });
  S["library"] = () => interior({ wall: "#4a3566", floor: "#33244a", back: `
    ${[0, 1, 2].map((shelf) => `<rect x="${70 + shelf * 330}" y="280" width="300" height="1020" rx="18" fill="#5a4632"/>
      ${[0, 1, 2, 3].map((r) => `<rect x="${90 + shelf * 330}" y="${500 + r * 220}" width="260" height="22" fill="#3d2c1e"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${102 + shelf * 330 + i * 42}" y="${392 + r * 220}" width="34" height="108" rx="6" fill="${["#e63b4e", "#2f7fe0", "#2ee6a8", "#ffb020", "#8b7cf0", "#ff8fb5"][(i + r + shelf) % 6]}"/>`).join("")}`).join("")}`).join("")}
    <ellipse cx="540" cy="1560" rx="380" ry="96" fill="#6e4a8f"/>
    <g transform="translate(540 1400)"><rect x="-14" y="-160" width="28" height="220" fill="#23233a"/><path d="M-92 -150 L92 -150 L52 -280 L-52 -280Z" fill="#FFD166"/><circle cx="0" cy="-200" r="110" fill="#FFD166" opacity="0.26"/></g>` });
  S["kids-room"] = () => interior({ wall: "#ffe9f2", floor: "#f2d9b8", back: `
    ${bigWindow(620, 280, 370, 480)}
    <path d="M60 300 Q540 470 1020 300" stroke="#c98ab8" stroke-width="9" fill="none"/>
    ${Array.from({ length: 9 }, (_, i) => { const x = 110 + i * 108, y = 322 + Math.sin(i / 8 * Math.PI) * 92; return `<path d="M${x - 44} ${f(y)} H${x + 44} L${x} ${f(y + 92)}Z" fill="${["#ff5f9e", "#ffb020", "#2ee6a8", "#5b8def"][i % 4]}"/>`; }).join("")}
    <rect x="110" y="1120" width="620" height="280" rx="56" fill="#8fd4f7"/>
    <rect x="110" y="1120" width="620" height="110" rx="56" fill="#ffffff"/>
    <rect x="160" y="1050" width="240" height="130" rx="46" fill="#ffffff"/>
    <circle cx="860" cy="1240" r="96" fill="#ffb020"/><path d="M786 1180 q74 60 148 0 M786 1300 q74 -60 148 0" stroke="#e08a00" stroke-width="12" fill="none"/>
    ${[0, 1, 2].map((i) => `<rect x="${180 + i * 150}" y="1520" width="120" height="120" rx="20" fill="${["#e63b4e", "#2f7fe0", "#2ee6a8"][i]}"/>${signText(240 + i * 150, 1604, "ABC"[i], 72, "#ffffff")}`).join("")}
    <circle cx="830" cy="1580" r="72" fill="#f2c9a0"/><circle cx="772" cy="1524" r="34" fill="#f2c9a0"/><circle cx="888" cy="1524" r="34" fill="#f2c9a0"/>` });
  S["bathroom"] = () => interior({ wall: "#dff4f7", floor: "#a8d8e0", back: `
    ${Array.from({ length: 6 }, (_, r) => `<line x1="0" y1="${240 + r * 190}" x2="1080" y2="${240 + r * 190}" stroke="#bfe6ee" stroke-width="8"/>`).join("")}
    <rect x="330" y="300" width="420" height="520" rx="210" fill="#ffffff" stroke="#8fd4e0" stroke-width="18"/>
    <circle cx="470" cy="470" r="66" fill="#dff4f7"/><path d="M400 700 Q540 780 680 700" stroke="#bfe6ee" stroke-width="16" fill="none"/>
    <rect x="140" y="1080" width="800" height="300" rx="120" fill="#ffffff"/>
    <ellipse cx="540" cy="1100" rx="400" ry="86" fill="#a8e0f7"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${280 + i * 104}" cy="${1072 - (i % 2) * 30 + Math.sin(t * 2 + i) * 8}" r="${30 + (i % 3) * 12}" fill="#ffffff" opacity="0.92"/>`).join("")}
    <path d="M880 1080 v-190 q0 -70 -80 -70" stroke="#8d99b5" stroke-width="26" fill="none" stroke-linecap="round"/>
    ${[0, 1, 2].map((i) => `<circle cx="${800 + (i - 1) * 34}" cy="${900 + ((t * 160 + i * 70) % 170)}" r="11" fill="#5bb8d9" opacity="0.85"/>`).join("")}
    <ellipse cx="540" cy="1620" rx="360" ry="86" fill="#ff8fb5" opacity="0.8"/>` });

  // Nature
  S["beach"] = () => `${sky("#2e9ad9", "#8fe0f7", "#eafaff")}${sun(880, 320, 80)}${clouds("#ffffff", 0.92, 97, 3)}
    <path d="M0 980 Q 270 920 540 980 T 1080 960 V1500 H0Z" fill="#1c9ed9"/>
    ${[0, 1, 2].map((i) => `<path d="M${40 + i * 360 + Math.sin(t * 1.5 + i) * 26} ${1120 + i * 130} q90 -30 180 0" stroke="#ffffff" stroke-width="11" fill="none" opacity="0.85"/>`).join("")}
    <path d="M0 1440 Q 360 1360 720 1430 T 1080 1410 V1920 H0Z" fill="#f2ddab"/>
    <g transform="translate(190 1520)"><path d="M0 0 Q 30 -260 110 -380" stroke="#8a5a3b" stroke-width="34" fill="none" stroke-linecap="round"/>
      ${[0, 1, 2, 3, 4].map((i) => { const a = -2.6 + i * 0.62; return `<path d="M110 -380 Q ${110 + Math.cos(a) * 190} ${-380 + Math.sin(a) * 130 - 60} ${110 + Math.cos(a) * 300} ${-380 + Math.sin(a) * 190 + 60}" stroke="#1c9e57" stroke-width="26" fill="none" stroke-linecap="round"/>`; }).join("")}
      <circle cx="88" cy="-356" r="30" fill="#8a5a3b"/><circle cx="140" cy="-344" r="26" fill="#8a5a3b"/></g>
    <g transform="translate(760 1620)"><path d="M0 0 L190 -190 L380 0 Q285 -52 190 0 Q95 -52 0 0Z" fill="#e63b4e"/><path d="M95 -96 L190 -190 L285 -96 Q237 -128 190 -96 Q143 -128 95 -96Z" fill="#ffffff"/><rect x="182" y="-190" width="16" height="260" fill="#8a5a3b"/></g>`;
  S["forest"] = () => `${sky("#7ec8a8", "#b8e6c9", "#eafff2")}${sun(540, 330, 84, "#FFF3B0")}
    ${[0, 1, 2, 3].map((i) => `<path d="M${300 + i * 170} 240 L${140 + i * 220} 1500 L${330 + i * 220} 1500 L${420 + i * 170} 240Z" fill="#fff6cf" opacity="0.20"/>`).join("")}
    ${[60, 250, 830, 1020].map((x, i) => pine(x, 1320, 1.5 - (i % 2) * 0.3, "#14532d")).join("")}
    ${[150, 420, 660, 930].map((x, i) => pine(x, 1560, 1.7 - (i % 2) * 0.35, "#17614a")).join("")}
    ${ground(1500, "#1d5e3d")}<path d="M430 1920 Q 510 1700 540 1540 Q 580 1700 670 1920Z" fill="#8a6a45"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${140 + i * 170}" cy="${1660 + (i % 2) * 120}" r="17" fill="${["#ff8fb5", "#FFD166", "#ffffff"][i % 3]}"/>`).join("")}`;
  S["mountains"] = () => `${sky("#2e7fd9", "#8fd4f7", "#e6f7ff")}${sun(880, 300, 70)}${clouds("#ffffff", 0.9, 98, 4)}
    <path d="M-100 1300 L260 480 L520 1040 L740 560 L1180 1300Z" fill="#5b7fb8"/>
    <path d="M260 480 L360 660 L300 710 L240 640 L180 690Z" fill="#ffffff"/>
    <path d="M740 560 L830 720 L770 770 L716 700 L662 748Z" fill="#ffffff"/>
    <path d="M-100 1300 L260 480 L360 760 L180 1300Z" fill="#4a6ea8" opacity="0.7"/>
    ${hills(1300, "#3f9e57", "#25703d")}
    <ellipse cx="540" cy="1620" rx="470" ry="170" fill="#3a9ad9"/>
    ${[0, 1, 2].map((i) => `<path d="M${180 + i * 300 + Math.sin(t * 1.3 + i) * 20} ${1580 + i * 70} q80 -24 160 0" stroke="#ffffff" stroke-width="9" fill="none" opacity="0.8"/>`).join("")}
    ${pine(110, 1500, 1)}${pine(970, 1500, 1)}`;
  S["desert"] = () => `${sky("#f78a3b", "#ffb37a", "#ffe3c2")}${sun(540, 560, 130, "#FF9E3B")}${clouds("#ffd9c2", 0.7, 99, 2)}
    <path d="M0 1180 Q 360 1040 720 1160 T 1080 1120 V1920 H0Z" fill="#e8a84f"/>
    <path d="M0 1440 Q 400 1300 800 1420 T 1080 1400 V1920 H0Z" fill="#d98f35"/>
    <path d="M0 1700 Q 460 1580 1080 1680 V1920 H0Z" fill="#c97a28"/>
    ${[180, 880].map((x, i) => `<g transform="translate(${x} ${1560 + i * 130}) scale(${1 - i * 0.25})" fill="#1c9e57">
      <rect x="-34" y="-330" width="68" height="330" rx="34"/>
      <path d="M-34 -230 h-76 v-110" stroke="#1c9e57" stroke-width="52" fill="none" stroke-linecap="round"/>
      <path d="M34 -180 h76 v-130" stroke="#1c9e57" stroke-width="52" fill="none" stroke-linecap="round"/>
      <circle cx="0" cy="-356" r="24" fill="#ff5f9e"/></g>`).join("")}
    <ellipse cx="560" cy="1760" rx="150" ry="42" fill="#7ec8f7" opacity="0.9"/>${tree(560, 1780, 0.8, "#2e9e4f")}`;
  S["waterfall"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(180, 300, 66)}${clouds("#ffffff", 0.9, 100, 3)}
    <path d="M0 1920 V700 L360 560 L430 1920Z" fill="#4a6e5a"/><path d="M1080 1920 V700 L720 560 L650 1920Z" fill="#3d5e4c"/>
    <path d="M330 560 H750 L700 1560 Q540 1640 380 1560Z" fill="#a8e0f7"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${410 + i * 66} 600 q${Math.sin(t * 2 + i) * 16} 480 ${-10 + i * 4} 940" stroke="#ffffff" stroke-width="20" fill="none" opacity="0.65"/>`).join("")}
    <ellipse cx="540" cy="1640" rx="430" ry="150" fill="#3a9ad9"/>
    ${[0, 1, 2, 3].map((i) => cloud(300 + i * 170, 1560 - (i % 2) * 50, 0.55, "#ffffff", 0.75)).join("")}
    ${tree(120, 760, 0.9)}${tree(960, 760, 0.9)}${pine(200, 980, 0.8)}${pine(880, 980, 0.8)}
    <path d="M240 420 A330 330 0 0 1 840 420" stroke="#ff6b6b" stroke-width="26" fill="none" opacity="0.75"/>
    <path d="M282 420 A288 288 0 0 1 798 420" stroke="#ffb020" stroke-width="24" fill="none" opacity="0.75"/>
    <path d="M324 420 A246 246 0 0 1 756 420" stroke="#2ee6a8" stroke-width="22" fill="none" opacity="0.75"/>`;
  S["farm"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(880, 300, 72)}${clouds("#ffffff", 0.92, 101, 3)}
    ${hills(1120, "#7ecb7e", "#3f9e57")}
    <g transform="translate(540 1280)"><rect x="-300" y="-330" width="600" height="400" rx="18" fill="#c22e3e"/>
      <path d="M-340 -320 L0 -560 L340 -320Z" fill="#8a2432"/>
      <rect x="-110" y="-170" width="220" height="240" fill="#8a2432"/>
      <path d="M-110 -170 L110 70 M110 -170 L-110 70" stroke="#ffffff" stroke-width="20"/>
      <rect x="-70" y="-440" width="140" height="110" rx="14" fill="#ffffff"/></g>
    <rect x="880" y="760" width="120" height="520" rx="40" fill="#c7d2ea"/><path d="M880 800 a60 60 0 0 1 120 0Z" fill="#8d99b5"/>
    <path d="M0 1500 Q 540 1400 1080 1500 V1920 H0Z" fill="#e8c95c"/>
    ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${i * 170 - 40} 1920 Q ${420 + i * 40} 1660 540 1520" stroke="#c9a83b" stroke-width="10" fill="none" opacity="0.7"/>`).join("")}
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${40 + i * 92}" y="1560" width="16" height="110" fill="#ffffff"/>`).join("")}<rect y="1596" width="1080" height="16" fill="#ffffff"/>`;
  S["park"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(880, 300, 70)}${clouds("#ffffff", 0.92, 102, 3)}
    ${skyline(1080, ["#b8c7e6", "#c9d6ee"], 0.2, 103, 300, 620)}
    ${ground(1080, "#3f9e57")}
    <path d="M400 1920 Q 500 1560 540 1240 Q 590 1560 700 1920Z" fill="#e8d9b8"/>
    ${tree(150, 1330, 1.25)}${tree(930, 1330, 1.25)}${tree(300, 1560, 0.95)}${tree(790, 1560, 0.95)}
    <g transform="translate(540 1330)"><ellipse cx="0" cy="130" rx="230" ry="56" fill="#8fd4f7"/>
      <rect x="-26" y="-40" width="52" height="170" fill="#c7d2ea"/>
      ${[-70, -34, 0, 34, 70].map((dx, i) => `<path d="M0 -60 Q ${dx * 2.2} ${-190 - Math.abs(dx)} ${dx * 3.1} ${60 + Math.sin(t * 3 + i) * 12}" stroke="#a8e0f7" stroke-width="13" fill="none" stroke-linecap="round"/>`).join("")}</g>
    <g transform="translate(190 1680)"><rect x="-130" y="-70" width="260" height="34" rx="14" fill="#8a5a3b"/><rect x="-130" y="-140" width="260" height="30" rx="14" fill="#8a5a3b"/><rect x="-110" y="-36" width="26" height="90" fill="#5a4632"/><rect x="84" y="-36" width="26" height="90" fill="#5a4632"/></g>`;
  S["snow"] = () => `${sky("#5a7ab8", "#a8c9e8", "#e6f2ff")}${moon(880, 320, 60)}
    ${hills(1240, "#eaf4ff", "#ffffff")}
    ${[110, 300, 790, 970].map((x, i) => pine(x, 1500 + (i % 2) * 90, 1.25, "#2c5e4a")).join("")}
    <g transform="translate(540 1560)"><circle cx="0" cy="130" r="128" fill="#ffffff" stroke="#b8cfe8" stroke-width="8"/><circle cx="0" cy="-60" r="92" fill="#ffffff" stroke="#b8cfe8" stroke-width="8"/>
      <rect x="-72" y="-238" width="144" height="96" rx="14" fill="#23233a"/><rect x="-104" y="-152" width="208" height="28" rx="14" fill="#23233a"/>
      <rect x="-72" y="-176" width="144" height="26" fill="#e63b4e"/>
      <path d="M0 -52 L96 -34 L0 -14Z" fill="#ff7a3d"/><circle cx="-34" cy="-84" r="11" fill="#23233a"/><circle cx="34" cy="-84" r="11" fill="#23233a"/>
      <rect x="-84" y="6" width="168" height="40" rx="20" fill="#e63b4e"/><rect x="52" y="36" width="46" height="110" rx="20" fill="#c22e3e"/>
      <path d="M-110 90 L-230 10 M110 90 L230 -20" stroke="#8a5a3b" stroke-width="17" stroke-linecap="round"/></g>
    ${Array.from({ length: 90 }, (_, i) => { const x = (rnd(i, 104) * 1120 + Math.sin(t + i) * 30 + 1080) % 1080; const y = (rnd(i, 105) * 1920 + t * (60 + rnd(i, 106) * 90)) % 1920; return `<circle cx="${f(x)}" cy="${f(y)}" r="${2.5 + rnd(i, 107) * 4.5}" fill="#ffffff" opacity="0.9"/>`; }).join("")}`;
  S["rain-city"] = () => `${sky("#2c3550", "#4a5a7a", "#6e7f9e")}${clouds("#3d4a63", 0.95, 108, 5)}
    ${skyline(1420, ["#232c42", "#2c3550", "#1c2438"], 0.62, 109, 520, 1020)}
    ${ground(1420, "#1c2438")}<path d="M0 1580 H1080 V1920 H0Z" fill="#161e30"/>
    ${[0, 1, 2, 3].map((i) => `<ellipse cx="${180 + i * 260}" cy="${1700 + (i % 2) * 110}" rx="130" ry="30" fill="#3a5a8f" opacity="0.8"/>`).join("")}
    ${carShape(320, 1560, 1, "#c22e3e")}${carShape(790, 1500, 0.8, "#2f7fe0")}
    ${Array.from({ length: 110 }, (_, i) => { const x = (rnd(i, 110) * 1200 + 1080) % 1080; const y = (rnd(i, 111) * 1920 + t * 900) % 1920; return `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x - 18)}" y2="${f(y + 64)}" stroke="#a8d8f7" stroke-width="5" opacity="0.55"/>`; }).join("")}`;
  S["sunset-field"] = () => `${sky("#5a3a7a", "#e06a6e", "#ffb37a")}${sun(540, 1140, 150, "#FF9E3B")}${clouds("#ffd9c2", 0.8, 112, 3)}
    ${hills(1280, "#6e4a5e", "#4a2e42")}
    <path d="M0 1480 Q 540 1380 1080 1480 V1920 H0Z" fill="#3d6e3d"/>
    ${Array.from({ length: 70 }, (_, i) => { const x = rnd(i, 113) * 1080, y = 1520 + rnd(i, 114) * 360; return `<g transform="translate(${f(x)} ${f(y)})"><line x1="0" y1="0" x2="0" y2="-44" stroke="#2e7a3d" stroke-width="7"/><circle cx="0" cy="-58" r="19" fill="${["#ff5f9e", "#ffb020", "#ff8fb5", "#ffffff"][i % 4]}"/></g>`; }).join("")}
    ${tree(130, 1520, 1.2, "#2c4a2e", "#3d2c1e")}`;
  S["underwater"] = () => `${sky("#0d4a7a", "#1273b8", "#1c9ed9")}
    ${[0, 1, 2, 3].map((i) => `<path d="M${220 + i * 220} 0 L${60 + i * 260} 1500 L${260 + i * 260} 1500 L${380 + i * 220} 0Z" fill="#bfeaff" opacity="0.14"/>`).join("")}
    <path d="M0 1620 Q 360 1520 720 1600 T 1080 1580 V1920 H0Z" fill="#e8d9a8"/>
    ${[120, 300, 820, 960].map((x, i) => `<g transform="translate(${x} 1700)" stroke="${["#ff6b8f", "#ff8a3d", "#c96ae0", "#ff5f6d"][i]}" stroke-width="30" fill="none" stroke-linecap="round">
      <path d="M0 0 Q -20 -130 10 -220"/><path d="M0 -90 Q -80 -140 -96 -220"/><path d="M0 -120 Q 76 -170 88 -250"/></g>`).join("")}
    ${[0, 1, 2, 3, 4].map((i) => { const dir = i % 2 ? -1 : 1; const x = ((rnd(i, 115) * 1300 + dir * t * (46 + i * 9)) % 1400 + 1400) % 1400 - 160; const y = 420 + i * 230 + Math.sin(t * 1.6 + i) * 26; const c = ["#ffb020", "#ff5f9e", "#2ee6a8", "#8fd4f7", "#ff8a3d"][i];
      return `<g transform="translate(${f(x)} ${f(y)}) scale(${dir} 1)"><ellipse cx="0" cy="0" rx="78" ry="44" fill="${c}"/><path d="M-70 0 L-126 -46 L-126 46Z" fill="${c}"/><circle cx="40" cy="-10" r="10" fill="#123"/><path d="M-6 -40 Q 16 -78 48 -44" fill="${c}" opacity="0.8"/></g>`; }).join("")}
    ${Array.from({ length: 44 }, (_, i) => { const x = rnd(i, 116) * 1080; const y = 1920 - ((rnd(i, 117) * 1920 + t * (70 + rnd(i, 118) * 80)) % 1920); return `<circle cx="${f(x)}" cy="${f(y)}" r="${4 + rnd(i, 119) * 11}" fill="none" stroke="#dff6ff" stroke-width="4" opacity="0.75"/>`; }).join("")}
    <g transform="translate(850 1560)"><ellipse cx="0" cy="0" rx="96" ry="66" fill="#2e9e6e"/><circle cx="108" cy="-24" r="36" fill="#57c98a"/><path d="M-40 52 Q-90 110 -140 96 M50 56 Q90 116 140 100" stroke="#2e9e6e" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M-60 -30 h120 M-30 -58 v116 M34 -58 v116" stroke="#1c7a4d" stroke-width="9"/></g>`;
  S["lake"] = () => `${sky("#3a9ad9", "#a8e0f7", "#ffe9c2")}${sun(540, 760, 96, "#FFC93B")}${clouds("#ffffff", 0.88, 120, 3)}
    <path d="M-80 1120 L280 620 L520 980 L760 660 L1160 1120Z" fill="#5b8a6e"/>
    ${hills(1140, "#3f9e57", "#25703d")}
    <path d="M0 1300 Q 540 1220 1080 1300 V1920 H0Z" fill="#2f9ed9"/>
    <path d="M470 1300 L610 1300 L700 1920 L380 1920Z" fill="#ffb37a" opacity="0.45"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${100 + i * 280 + Math.sin(t * 1.2 + i) * 22} ${1460 + i * 104} q80 -24 160 0" stroke="#ffffff" stroke-width="9" fill="none" opacity="0.8"/>`).join("")}
    <g transform="translate(${f(330 + Math.sin(t * 0.7) * 26)} 1500)"><path d="M-150 60 L150 60 L96 128 L-96 128Z" fill="#8a5a3b"/><rect x="-8" y="-190" width="15" height="250" fill="#6e4a2e"/><path d="M10 -190 L10 40 L132 40Z" fill="#ffffff"/><path d="M-14 -150 L-14 40 L-110 40Z" fill="#ffe9a8"/></g>
    ${pine(90, 1360, 0.95)}${pine(990, 1360, 0.95)}`;
  S["autumn"] = () => `${sky("#e08a4f", "#ffb37a", "#ffe3c2")}${sun(880, 340, 72, "#FF9E3B")}${clouds("#ffd9c2", 0.85, 121, 3)}
    ${ground(1280, "#b86a35")}
    <path d="M400 1920 Q 500 1600 540 1360 Q 590 1600 700 1920Z" fill="#d9b878"/>
    ${[140, 380, 700, 940].map((x, i) => tree(x, 1420 + (i % 2) * 110, 1.3 - (i % 2) * 0.25, ["#e06a2e", "#d94a2e", "#f2a33b", "#c9573f"][i], "#5a3a24")).join("")}
    ${Array.from({ length: 56 }, (_, i) => { const x = (rnd(i, 122) * 1120 + Math.sin(t * 1.4 + i) * 44 + 1080) % 1080; const y = (rnd(i, 123) * 1600 + t * (56 + rnd(i, 124) * 70)) % 1750 + 120; return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="17" ry="10" fill="${["#e06a2e", "#f2a33b", "#d94a2e"][i % 3]}" transform="rotate(${f(t * 60 + i * 40)} ${f(x)} ${f(y)})" opacity="0.92"/>`; }).join("")}`;
  S["jungle"] = () => `${sky("#1c6e4a", "#2e9e6e", "#57c98a")}
    ${[0, 1, 2].map((i) => `<path d="M${300 + i * 240} 0 L${120 + i * 300} 1500 L${340 + i * 300} 1500 L${460 + i * 240} 0Z" fill="#fff6cf" opacity="0.16"/>`).join("")}
    ${[70, 260, 820, 1010].map((x, i) => tree(x, 1380, 1.6 - (i % 2) * 0.3, "#14532d")).join("")}
    ${ground(1420, "#14532d")}
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${90 + i * 185} 0 q ${Math.sin(t + i) * 30} 300 ${-20 + (i % 3) * 26} 560" stroke="#1c7a4d" stroke-width="17" fill="none" stroke-linecap="round"/>
      <ellipse cx="${90 + i * 185}" cy="${330 + (i % 3) * 90}" rx="58" ry="30" fill="#2ee6a8" opacity="0.85" transform="rotate(${-30 + i * 14} ${90 + i * 185} ${330 + (i % 3) * 90})"/>`).join("")}
    ${[140, 420, 700, 940].map((x, i) => `<g transform="translate(${x} 1720)">${[0, 1, 2, 3, 4].map((j) => `<ellipse cx="${-70 + j * 36}" cy="${-40 - Math.abs(j - 2) * -22}" rx="30" ry="74" fill="${j % 2 ? "#1c9e57" : "#2ee6a8"}" transform="rotate(${-44 + j * 22} ${-70 + j * 36} 0)"/>`).join("")}<circle cx="0" cy="-96" r="24" fill="${["#ff5f9e", "#ffb020"][i % 2]}"/></g>`).join("")}`;
  S["volcano"] = () => `${sky("#3d2a52", "#8f4a5e", "#ff9e6e")}${stars(40, 600, 125)}
    <path d="M0 1500 Q 540 1380 1080 1500 V1920 H0Z" fill="#1c6e8f"/>
    <path d="M140 1500 L430 700 L650 700 L940 1500Z" fill="#4a3a42"/>
    <path d="M430 700 L650 700 L610 820 L470 820Z" fill="#2c2126"/>
    <path d="M500 820 Q 480 1080 420 1320 L520 1320 Q 540 1060 560 820Z" fill="#ff6a2e"/>
    <path d="M580 820 Q 620 1040 700 1280 L790 1240 Q 680 1020 630 820Z" fill="#ff8a3d"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const p = (t * 0.35 + rnd(i, 126)) % 1; const x = 540 + (rnd(i, 127) - 0.5) * 560 * p; const y = 680 - p * 430 + p * p * 300; return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(13 - p * 6)}" fill="${i % 2 ? "#ffb020" : "#ff6a2e"}" opacity="${1 - p * 0.5}"/>`; }).join("")}
    ${[0, 1, 2].map((i) => cloud(470 + i * 80 + Math.sin(t * 0.6 + i) * 24, 560 - i * 110, 0.62 + i * 0.16, "#5a4a52", 0.88)).join("")}
    ${tree(120, 1560, 0.9, "#1c7a4d")}${tree(960, 1560, 0.9, "#1c7a4d")}`;

  // ---- Expansion: parametric shopfronts with icon displays ----
  const ICONS = {
    cross:(c)=>`<path d="M-34 -110 h68 v76 h76 v68 h-76 v76 h-68 v-76 h-76 v-68 h76Z" fill="${c}"/>`,
    tooth:(c)=>`<path d="M-78 -84 Q-96 30 -52 108 Q-30 142 -14 66 Q0 10 16 66 Q32 142 54 108 Q98 30 80 -84 Q40 -122 0 -96 Q-40 -122 -78 -84Z" fill="#ffffff" stroke="${c}" stroke-width="13"/>`,
    paw:(c)=>`<ellipse cx="0" cy="46" rx="76" ry="60" fill="${c}"/>${[[-86,-30],[-30,-74],[34,-74],[88,-28]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="30" ry="40" fill="${c}"/>`).join("")}`,
    glasses:(c)=>`<circle cx="-66" cy="0" r="56" fill="#dff3ff" stroke="${c}" stroke-width="15"/><circle cx="66" cy="0" r="56" fill="#dff3ff" stroke="${c}" stroke-width="15"/><path d="M-10 -12 Q0 -34 10 -12 M-122 -8 L-164 -44 M122 -8 L164 -44" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/>`,
    phone:(c)=>`<rect x="-58" y="-126" width="116" height="252" rx="26" fill="#17142c"/><rect x="-42" y="-96" width="84" height="178" rx="12" fill="${c}"/><circle cx="0" cy="104" r="13" fill="#c7d2ea"/>`,
    laptop:(c)=>`<rect x="-118" y="-104" width="236" height="164" rx="16" fill="#23233a"/><rect x="-98" y="-84" width="196" height="124" fill="${c}"/><path d="M-142 60 H142 L168 116 H-168Z" fill="#4a4a5a"/>`,
    sofa:(c)=>`<rect x="-140" y="-30" width="280" height="110" rx="38" fill="${c}"/><rect x="-118" y="-112" width="236" height="104" rx="40" fill="${c}" opacity="0.82"/><rect x="-162" y="-56" width="58" height="136" rx="28" fill="${c}"/><rect x="104" y="-56" width="58" height="136" rx="28" fill="${c}"/><rect x="-120" y="82" width="26" height="44" fill="#5a4632"/><rect x="94" y="82" width="26" height="44" fill="#5a4632"/>`,
    hammer:(c)=>`<g transform="rotate(38)"><rect x="-20" y="-20" width="40" height="190" rx="18" fill="#b07a45"/><path d="M-96 -128 h150 q54 0 54 52 q0 40 -44 44 h-160Z" fill="${c}"/></g>`,
    bucket:(c)=>`<path d="M-96 -70 H96 L72 126 H-72Z" fill="#e8ecf7" stroke="#b8c7e6" stroke-width="10"/><path d="M-96 -70 H96 L88 -6 H-88Z" fill="${c}"/><path d="M-30 -6 q6 58 30 58 q24 0 28 -58Z" fill="${c}"/><path d="M-96 -70 Q0 -168 96 -70" stroke="#8d99b5" stroke-width="13" fill="none"/>`,
    bike:(c)=>`<circle cx="-92" cy="62" r="58" fill="none" stroke="#23233a" stroke-width="15"/><circle cx="96" cy="62" r="58" fill="none" stroke="#23233a" stroke-width="15"/><path d="M-92 62 L-16 -52 H66 L96 62 L8 62 L-42 -18 M66 -52 L84 -96 M-16 -52 L-34 -96" stroke="${c}" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-66 -100 h58 M62 -100 h52" stroke="#23233a" stroke-width="14" stroke-linecap="round"/>`,
    tyre:(c)=>`<circle cx="0" cy="0" r="118" fill="#23233a"/><circle cx="0" cy="0" r="62" fill="#c7d2ea"/>${[0,1,2,3,4].map(i=>{const a=i/5*Math.PI*2;return `<circle cx="${f(Math.cos(a)*38)}" cy="${f(Math.sin(a)*38)}" r="13" fill="${c}"/>`}).join("")}<circle cx="0" cy="0" r="17" fill="#4a4a5a"/>`,
    bubbles:(c)=>`${[[-70,30,58],[34,-34,76],[88,58,44],[-6,84,36],[-104,-62,34]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#dff6ff" stroke="${c}" stroke-width="10" opacity="0.92"/><circle cx="${x-r*0.34}" cy="${y-r*0.36}" r="${r*0.24}" fill="#ffffff"/>`).join("")}`,
    washer:(c)=>`<rect x="-104" y="-126" width="208" height="252" rx="28" fill="#f2f6fd" stroke="#b8c7e6" stroke-width="10"/><circle cx="0" cy="18" r="76" fill="#dff3ff" stroke="${c}" stroke-width="16"/><path d="M-52 44 Q0 -8 52 44 Q0 78 -52 44Z" fill="${c}" opacity="0.65"/><circle cx="-66" cy="-92" r="14" fill="${c}"/><rect x="22" y="-106" width="62" height="28" rx="12" fill="#23233a"/>`,
    scissors:(c)=>`<circle cx="-62" cy="92" r="38" fill="none" stroke="${c}" stroke-width="17"/><circle cx="62" cy="92" r="38" fill="none" stroke="${c}" stroke-width="17"/><path d="M-40 62 L76 -118 M40 62 L-76 -118" stroke="#8d99b5" stroke-width="17" stroke-linecap="round"/><circle cx="0" cy="-6" r="13" fill="#23233a"/>`,
    lipstick:(c)=>`<rect x="-44" y="6" width="88" height="126" rx="14" fill="#23233a"/><rect x="-44" y="-34" width="88" height="46" fill="#c9a83b"/><path d="M-34 -34 V-104 Q34 -140 34 -74 V-34Z" fill="${c}"/>`,
    gift:(c)=>`<rect x="-108" y="-38" width="216" height="164" rx="16" fill="${c}"/><rect x="-126" y="-92" width="252" height="62" rx="16" fill="${c}" opacity="0.82"/><rect x="-20" y="-92" width="40" height="218" fill="#FFD166"/><path d="M0 -92 Q-96 -176 -104 -104 Q-108 -48 0 -92 Q108 -48 104 -104 Q96 -176 0 -92Z" fill="#FFD166"/>`,
    pencil:(c)=>`<g transform="rotate(34)"><rect x="-36" y="-120" width="72" height="196" fill="${c}"/><path d="M-36 76 L0 146 L36 76Z" fill="#f2d9b8"/><path d="M-13 118 L0 146 L13 118Z" fill="#23233a"/><rect x="-36" y="-150" width="72" height="34" rx="12" fill="#ff8fb5"/></g>`,
    ball:(c)=>`<circle cx="0" cy="0" r="116" fill="#ffffff" stroke="#c7d2ea" stroke-width="9"/><path d="M0 -52 L50 -16 L32 44 H-32 L-50 -16Z" fill="${c}"/>${[0,1,2,3,4].map(i=>{const a=-Math.PI/2+i/5*Math.PI*2;return `<path d="M${f(Math.cos(a)*52)} ${f(Math.sin(a)*52)} L${f(Math.cos(a)*112)} ${f(Math.sin(a)*112)}" stroke="${c}" stroke-width="11"/>`}).join("")}`,
    shoe:(c)=>`<path d="M-140 66 L-140 -20 Q-70 -34 -30 -84 Q6 -126 44 -84 Q84 -40 128 -22 Q158 -8 156 34 Q154 66 108 66Z" fill="${c}"/><rect x="-146" y="62" width="308" height="38" rx="18" fill="#ffffff" stroke="#c7d2ea" stroke-width="8"/><path d="M-34 -66 L18 -30 M-8 -88 L44 -52" stroke="#ffffff" stroke-width="13" stroke-linecap="round"/>`,
    watch:(c)=>`<rect x="-40" y="-150" width="80" height="300" rx="34" fill="#5a4632"/><circle cx="0" cy="0" r="104" fill="#ffffff" stroke="${c}" stroke-width="20"/><path d="M0 0 V-62 M0 0 L48 30" stroke="#23233a" stroke-width="15" stroke-linecap="round"/><circle cx="0" cy="0" r="13" fill="${c}"/>`,
    cart:(c)=>`<path d="M-150 -96 h34 l30 150 h176 l34 -118 H-64" stroke="${c}" stroke-width="19" fill="none" stroke-linejoin="round"/><path d="M-66 -28 H116 M-52 26 H104" stroke="${c}" stroke-width="12"/><circle cx="-48" cy="112" r="25" fill="#23233a"/><circle cx="82" cy="112" r="25" fill="#23233a"/><circle cx="-8" cy="-78" r="34" fill="#ffb020"/><circle cx="62" cy="-84" r="30" fill="#e63b4e"/>`,
    camera:(c)=>`<rect x="-140" y="-76" width="280" height="186" rx="30" fill="${c}"/><rect x="-56" y="-122" width="112" height="52" rx="16" fill="${c}"/><circle cx="0" cy="16" r="66" fill="#23233a"/><circle cx="0" cy="16" r="40" fill="#5bb8d9"/><circle cx="-16" cy="0" r="13" fill="#ffffff"/><circle cx="104" cy="-38" r="15" fill="#FFD166"/>`,
    note:(c)=>`<path d="M36 78 V-108 L132 -84 V62" stroke="${c}" stroke-width="22" fill="none"/><ellipse cx="-8" cy="88" rx="50" ry="36" fill="${c}" transform="rotate(-18 -8 88)"/><ellipse cx="88" cy="72" rx="50" ry="36" fill="${c}" transform="rotate(-18 88 72)"/><path d="M36 -108 L132 -84 L132 -34 L36 -58Z" fill="${c}"/>`,
    book:(c)=>`<path d="M0 -96 Q-76 -132 -140 -102 V96 Q-76 66 0 102 Q76 66 140 96 V-102 Q76 -132 0 -96Z" fill="#ffffff" stroke="${c}" stroke-width="13"/><path d="M0 -96 V102 M-108 -58 Q-58 -80 -22 -62 M22 -62 Q58 -80 108 -58 M-108 2 Q-58 -20 -22 -2 M22 -2 Q58 -20 108 2" stroke="${c}" stroke-width="10" fill="none"/>`,
    house:(c)=>`<path d="M-128 6 L0 -122 L128 6Z" fill="${c}"/><rect x="-96" y="0" width="192" height="126" fill="#fff3d6" stroke="${c}" stroke-width="10"/><rect x="-30" y="42" width="60" height="84" rx="10" fill="${c}"/><rect x="-76" y="30" width="40" height="40" fill="#ffe9a8"/><rect x="38" y="30" width="40" height="40" fill="#ffe9a8"/>`,
    plane:(c)=>`<path d="M-160 44 Q-40 6 60 -34 L142 -96 Q172 -116 178 -88 Q182 -58 128 -16 L52 38 L96 104 L52 112 L-6 56 L-92 96 L-84 40Z" fill="${c}"/>`,
    parcel:(c)=>`<path d="M0 -122 L126 -58 V78 L0 142 L-126 78 V-58Z" fill="#e0aa6e"/><path d="M-126 -58 L0 8 L126 -58 M0 8 V142" stroke="${c}" stroke-width="13" fill="none"/><path d="M-64 -90 L64 -24" stroke="${c}" stroke-width="17"/>`,
    envelope:(c)=>`<rect x="-150" y="-96" width="300" height="192" rx="20" fill="#ffffff" stroke="${c}" stroke-width="12"/><path d="M-150 -82 L0 34 L150 -82" stroke="${c}" stroke-width="14" fill="none"/>`,
    bowl:(c)=>`<path d="M-142 -18 H142 Q128 104 0 112 Q-128 104 -142 -18Z" fill="${c}"/><ellipse cx="0" cy="-20" rx="142" ry="30" fill="#ffe9c2"/><path d="M-62 -78 q20 -42 0 -80 M6 -78 q20 -42 0 -80 M74 -78 q20 -42 0 -80" stroke="#c9d6ee" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    cup:(c)=>`<path d="M-104 -76 H96 L78 104 H-86Z" fill="#ffffff" stroke="${c}" stroke-width="12"/><ellipse cx="-4" cy="-76" rx="100" ry="24" fill="#8a5a2b"/><path d="M96 -40 q76 12 58 66 q-14 46 -80 34" stroke="${c}" stroke-width="17" fill="none"/><path d="M-44 -132 q18 -38 0 -72 M34 -132 q18 -38 0 -72" stroke="#c9d6ee" stroke-width="12" fill="none" stroke-linecap="round"/>`,
    juice:(c)=>`<path d="M-84 -96 H84 L62 128 H-62Z" fill="#fff3d6" stroke="#e8c95c" stroke-width="10"/><path d="M-78 -40 H78 L62 128 H-62Z" fill="${c}"/><path d="M34 -96 L86 -178" stroke="#e63b8f" stroke-width="19" stroke-linecap="round"/><circle cx="-84" cy="-96" r="42" fill="#ffb020"/><path d="M-84 -138 q10 -34 44 -40 q-4 36 -44 40Z" fill="#2e9e4f"/>`,
    sweet:(c)=>`<circle cx="0" cy="-42" r="96" fill="${c}"/><path d="M0 -42 m-64 0 a64 64 0 1 1 64 64 a42 42 0 1 0 -42 -42 a22 22 0 1 1 22 22" stroke="#ffffff" stroke-width="17" fill="none"/><path d="M0 54 L-16 156" stroke="#e8d9b8" stroke-width="19" stroke-linecap="round"/>`,
    drumstick:(c)=>`<ellipse cx="-34" cy="-44" rx="96" ry="78" fill="${c}" transform="rotate(-32 -34 -44)"/><path d="M34 22 L104 92" stroke="#f2e3d0" stroke-width="34" stroke-linecap="round"/><circle cx="116" cy="82" r="30" fill="#f2e3d0"/><circle cx="92" cy="116" r="30" fill="#f2e3d0"/>`,
    carrot:(c)=>`<path d="M-58 -34 Q0 -66 58 -34 L10 142 Q0 162 -12 140Z" fill="${c}"/><path d="M0 -52 Q-56 -128 -104 -118 Q-76 -52 -18 -38 M6 -56 Q6 -148 52 -168 Q66 -92 24 -44 M14 -50 Q74 -116 118 -96 Q88 -34 30 -34" fill="#2e9e4f"/><path d="M-34 16 h48 M-22 66 h40" stroke="#c9572e" stroke-width="11" stroke-linecap="round"/>`,
    fish:(c)=>`<path d="M-150 0 Q-52 -104 66 -62 Q150 -30 164 0 Q150 30 66 62 Q-52 104 -150 0Z" fill="${c}"/><path d="M-138 0 L-196 -70 V70Z" fill="${c}" opacity="0.8"/><circle cx="96" cy="-16" r="14" fill="#123"/><path d="M34 -52 Q66 0 34 52" stroke="#ffffff" stroke-width="11" fill="none"/>`,
    lantern:(c)=>`<circle cx="0" cy="0" r="128" fill="${c}" opacity="0.28"/><ellipse cx="0" cy="0" rx="92" ry="118" fill="#ffb020"/><path d="M-92 0 H92 M-78 -62 H78 M-78 62 H78 M0 -118 V118" stroke="#e06a2e" stroke-width="10" fill="none"/><rect x="-42" y="-146" width="84" height="30" rx="12" fill="#c22e3e"/><path d="M0 118 v52" stroke="#c22e3e" stroke-width="13" stroke-linecap="round"/>`,
    skewer:(c)=>`<path d="M-120 140 L118 -142" stroke="#b07a45" stroke-width="15" stroke-linecap="round"/>${[[-72,92],[-24,40],[26,-14],[74,-68]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="42" fill="${["#e06a2e","#2e9e4f","#ffb020","#c22e3e"][i]}"/>`).join("")}`,
    star:(c)=>`<path d="M0 -132 L38 -40 L136 -34 L60 30 L86 126 L0 72 L-86 126 L-60 30 L-136 -34 L-38 -40Z" fill="${c}"/>`,
  };
  const iconSVG = (k, c) => `<g transform="translate(415 1106)">${(ICONS[k] || ICONS.star)(c)}</g>
    <rect x="255" y="1262" width="320" height="20" rx="10" fill="#b07a45"/>
    ${[0,1,2].map(i=>`<circle cx="${320+i*96}" cy="1236" r="24" fill="${c}" opacity="${0.55+i*0.2}"/>`).join("")}`;
  const SHOPS2 = [
["clinic", "Clinic", "CLINIC", "#eafff6", "#0e9f8a", "cross", "#0e9f8a"],
["dentist", "Dentist", "DENTAL", "#eef7ff", "#2f9ed9", "tooth", "#2f9ed9"],
["vet-clinic", "Vet Clinic", "VET", "#fff4e0", "#e08a3b", "paw", "#e08a3b"],
["optician", "Optician", "OPTICS", "#f0eaff", "#7a4ae0", "glasses", "#7a4ae0"],
["mobile-shop", "Mobile Shop", "MOBILE", "#e6f0ff", "#2f7fe0", "phone", "#2f7fe0"],
["computer-shop", "Computer Shop", "COMPUTERS", "#e8ecf7", "#33415e", "laptop", "#5b8def"],
["furniture-shop", "Furniture Shop", "FURNITURE", "#f7ead8", "#8a5a3b", "sofa", "#b07a45"],
["hardware-shop", "Hardware Shop", "HARDWARE", "#fff3d6", "#e0a100", "hammer", "#e0a100"],
["paint-shop", "Paint Shop", "PAINT", "#ffeef5", "#e63b8f", "bucket", "#e63b8f"],
["bike-shop", "Bike Shop", "BIKES", "#eafff2", "#1c9e57", "bike", "#1c9e57"],
["tyre-shop", "Tyre Shop", "TYRES", "#eef0f4", "#23233a", "tyre", "#4a4a5a"],
["car-wash", "Car Wash", "CAR WASH", "#e6f7ff", "#1c9ed9", "bubbles", "#1c9ed9"],
["laundry", "Laundry", "LAUNDRY", "#eef7ff", "#5bb8d9", "washer", "#5bb8d9"],
["tailor", "Tailor", "TAILOR", "#f7e8ff", "#8b4ac9", "scissors", "#8b4ac9"],
["cosmetics-shop", "Cosmetics Shop", "COSMETICS", "#fff0f7", "#e63b8f", "lipstick", "#e63b8f"],
["gift-shop", "Gift Shop", "GIFTS", "#fff6e0", "#ff7a3d", "gift", "#ff7a3d"],
["stationery-shop", "Stationery Shop", "STATIONERY", "#fffbe6", "#f2b705", "pencil", "#f2b705"],
["sports-shop", "Sports Shop", "SPORTS", "#eaffea", "#1c9e57", "ball", "#23233a"],
["shoe-shop", "Shoe Shop", "SHOES", "#ffeef0", "#e63b4e", "shoe", "#e63b4e"],
["watch-shop", "Watch Shop", "WATCHES", "#f2ead8", "#8a6a2b", "watch", "#c9a83b"],
["supermarket", "Supermarket", "SUPERMARKET", "#eafff2", "#0e9f5a", "cart", "#0e9f5a"],
["photo-studio", "Photo Studio", "PHOTO", "#eef0f7", "#4a4a7a", "camera", "#33415e"],
["music-shop", "Music Shop", "MUSIC", "#f2e8ff", "#7a3ae0", "note", "#7a3ae0"],
["tuition-centre", "Tuition Centre", "TUITION", "#fff6e0", "#e08a00", "book", "#e08a00"],
["real-estate", "Real Estate Office", "REAL ESTATE", "#e6f4ea", "#1c7a4d", "house", "#1c7a4d"],
["travel-agency", "Travel Agency", "TRAVEL", "#e6f7ff", "#1c8fd9", "plane", "#1c8fd9"],
["courier-office", "Courier Office", "COURIER", "#fff1dd", "#e06a2e", "parcel", "#b07a45"],
["post-office", "Post Office", "POST", "#ffeef0", "#c22e3e", "envelope", "#c22e3e"],
["dhaba", "Dhaba", "DHABA", "#fff3d6", "#c9572e", "bowl", "#c9572e"],
["tea-stall", "Tea Stall", "TEA", "#f7ead8", "#8a5a2b", "cup", "#8a5a2b"],
["juice-shop", "Juice Shop", "JUICE", "#fff6e0", "#f28c05", "juice", "#f28c05"],
["sweets-shop", "Sweets Shop", "SWEETS", "#fff0f7", "#e63b8f", "sweet", "#e63b8f"],
["meat-shop", "Meat Shop", "MEAT", "#ffeef0", "#b02a37", "drumstick", "#d96a5a"],
["vegetable-market", "Vegetable Market", "VEGGIES", "#eaffea", "#2e9e4f", "carrot", "#f27805"],
["fish-market", "Fish Market", "FISH", "#e6f7ff", "#1c7ab8", "fish", "#1c9ed9"],
["night-market", "Night Market", "NIGHT MARKET", "#2c2145", "#8b4ac9", "lantern", "#ffb020"],
["street-food", "Street Food Stall", "STREET FOOD", "#fff3d6", "#e06a2e", "skewer", "#e06a2e"],
["rooftop-cafe", "Rooftop Cafe", "ROOFTOP CAFE", "#ffe9dd", "#b07a45", "cup", "#b07a45"]
  ];
  for (const [id, , sign, wall, awning, ic, ac] of SHOPS2)
    S[id] = () => shopfront({ sign, wall, awning, display: iconSVG(ic, ac) });
  S["rooftop-cafe"] = () => `${sky("#2c2a5e", "#c96a6e", "#ffb37a")}${stars(70, 620, 411)}${moon(900, 300, 54)}
    ${skyline(1240, ["#3d2a52","#2c2145"], 0.85, 412, 430, 900)}
    <rect y="1240" width="1080" height="680" fill="#4a3550"/>
    <path d="M40 900 Q540 1040 1040 900" stroke="#5a4632" stroke-width="8" fill="none"/>
    ${Array.from({length:11},(_,i)=>{const x=90+i*92,y=918+Math.sin(i/10*Math.PI)*92;return `<circle cx="${x}" cy="${f(y)}" r="19" fill="#FFD166" opacity="${0.55+0.45*Math.abs(Math.sin(t*2.4+i))}"/>`}).join("")}
    ${signText(540, 640, "ROOFTOP CAFE", 92, "#ffffff")}
    ${[270,810].map(x=>`<g transform="translate(${x} 1500)"><path d="M-190 0 L0 -190 L190 0 Q95 -52 0 0 Q-95 -52 -190 0Z" fill="#e63b8f"/><rect x="-9" y="-190" width="18" height="300" fill="#8a5a3b"/>
      <ellipse cx="0" cy="150" rx="140" ry="36" fill="#ffffff"/><rect x="-13" y="150" width="26" height="130" fill="#8a5a3b"/><circle cx="-42" cy="104" r="27" fill="#ffb020"/></g>`).join("")}
    ${[120,960].map(x=>`<g transform="translate(${x} 1660)"><path d="M-66 0 H66 L48 112 H-48Z" fill="#c9573f"/>${tree(0,6,0.72)}</g>`).join("")}`;

  Object.assign(ICONS, {
    car:(c)=>`<path d="M-150 44 Q-140 -16 -70 -28 L-38 -88 Q-28 -108 4 -108 L58 -108 Q92 -108 112 -66 L132 -28 Q162 -16 160 44Z" fill="${c}"/><path d="M-52 -36 L-30 -90 L52 -90 L82 -36Z" fill="#dff3ff"/><circle cx="-84" cy="58" r="34" fill="#1c1e2e"/><circle cx="96" cy="58" r="34" fill="#1c1e2e"/><circle cx="-84" cy="58" r="15" fill="#c7d2ea"/><circle cx="96" cy="58" r="15" fill="#c7d2ea"/>`,
    gear:(c)=>`${[0,1,2,3,4,5,6,7].map(i=>{const a=i/8*Math.PI*2;return `<rect x="-20" y="-132" width="40" height="58" rx="14" fill="${c}" transform="rotate(${i*45})"/>`}).join("")}<circle cx="0" cy="0" r="92" fill="${c}"/><circle cx="0" cy="0" r="42" fill="#ffffff"/>`,
    rings:(c)=>`<circle cx="-52" cy="26" r="72" fill="none" stroke="#FFD166" stroke-width="22"/><circle cx="58" cy="26" r="72" fill="none" stroke="${c}" stroke-width="22"/><path d="M58 -96 L96 -52 L58 -14 L20 -52Z" fill="#8fd4f7"/>`,
    film:(c)=>`<rect x="-140" y="-96" width="280" height="192" rx="20" fill="#23233a"/>${[0,1,2,3].map(i=>`<rect x="-122" y="${-76+i*46}" width="30" height="30" rx="7" fill="#ffffff"/><rect x="92" y="${-76+i*46}" width="30" height="30" rx="7" fill="#ffffff"/>`).join("")}<path d="M-34 -48 L62 0 L-34 48Z" fill="${c}"/>`,
    joystick:(c)=>`<path d="M-18 30 L34 -86" stroke="#c7d2ea" stroke-width="30" stroke-linecap="round"/><circle cx="44" cy="-104" r="46" fill="${c}"/><rect x="-128" y="30" width="256" height="84" rx="38" fill="#33415e"/><circle cx="-62" cy="72" r="22" fill="#ffb020"/><circle cx="8" cy="72" r="22" fill="#2ee6a8"/><circle cx="78" cy="72" r="22" fill="#5bb8d9"/>`,
    pin:(c)=>`<path d="M-36 -128 Q0 -146 36 -128 Q52 -62 76 6 Q104 92 62 128 Q0 152 -62 128 Q-104 92 -76 6 Q-52 -62 -36 -128Z" fill="#ffffff" stroke="#c7d2ea" stroke-width="9"/><path d="M-44 -66 Q0 -48 44 -66 L50 -26 Q0 -8 -50 -26Z" fill="${c}"/><circle cx="86" cy="86" r="52" fill="#23233a"/><circle cx="70" cy="68" r="10" fill="#ffffff"/><circle cx="102" cy="76" r="10" fill="#ffffff"/><circle cx="84" cy="102" r="10" fill="#ffffff"/>`,
    wave:(c)=>`${[-64,0,64].map(y=>`<path d="M-150 ${y} Q-100 ${y-44} -50 ${y} T50 ${y} T150 ${y}" stroke="${c}" stroke-width="24" fill="none" stroke-linecap="round"/>`).join("")}`,
    lotus:(c)=>`<path d="M0 -118 Q52 -34 30 44 Q0 84 -30 44 Q-52 -34 0 -118Z" fill="${c}"/><path d="M-118 -52 Q-44 -30 -24 44 Q-88 62 -118 -52Z" fill="${c}" opacity="0.75"/><path d="M118 -52 Q44 -30 24 44 Q88 62 118 -52Z" fill="${c}" opacity="0.75"/><path d="M-140 84 Q0 142 140 84 Q96 152 0 152 Q-96 152 -140 84Z" fill="#2e9e7a"/>`,
    shield:(c)=>`<path d="M0 -132 L104 -92 V22 Q104 104 0 146 Q-104 104 -104 22 V-92Z" fill="${c}"/><path d="M0 -104 L78 -74 V20 Q78 82 0 116 Q-78 82 -78 20 V-74Z" fill="#ffffff" opacity="0.22"/><path d="M-44 2 L-12 38 L56 -44" stroke="#FFD166" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    flame:(c)=>`<path d="M0 -146 Q84 -44 70 44 Q58 126 -8 132 Q-84 126 -84 38 Q-84 -26 -38 -76 Q-30 -28 4 -8 Q-16 -82 0 -146Z" fill="${c}"/><path d="M2 -36 Q48 22 34 72 Q22 112 -14 108 Q-52 100 -44 48 Q-38 6 2 -36Z" fill="#ffb020"/>`,
    paper:(c)=>`<rect x="-96" y="-140" width="192" height="252" rx="14" fill="#ffffff" stroke="#c7d2ea" stroke-width="9"/><path d="M-62 -84 H62 M-62 -36 H62 M-62 12 H30" stroke="${c}" stroke-width="15" stroke-linecap="round"/><circle cx="44" cy="66" r="34" fill="${c}"/><path d="M28 66 l12 13 l24 -28" stroke="#ffffff" stroke-width="11" fill="none" stroke-linecap="round"/>`,
    wrench:(c)=>`<path d="M66 -128 a62 62 0 1 0 58 84 L-66 118 a34 34 0 0 1 -48 -48 L48 -92 a62 62 0 0 0 18 -36Z" fill="${c}"/>`,
    bolt:(c)=>`<path d="M34 -152 L-78 34 H-8 L-38 152 L92 -52 H18Z" fill="${c}"/>`,
  });
  const venueProps = (kind, ac) => {
    const P = {
      showroom: carShape(360, 1240, 1.25, "#e63b4e") + carShape(760, 1280, 1.0, "#2f7fe0"),
      warehouse: [0,1,2].map(i=>`<rect x="${220+i*230}" y="${1160-(i%2)*150}" width="200" height="170" rx="14" fill="#e0aa6e"/><path d="M${220+i*230} ${1245-(i%2)*150} h200 M${320+i*230} ${1160-(i%2)*150} v170" stroke="#b07a45" stroke-width="12"/>`).join(""),
      factory: [300,540,780].map((x,i)=>`<rect x="${x-46}" y="${860-i*46}" width="92" height="${300+i*46}" fill="#8d99b5"/><rect x="${x-58}" y="${836-i*46}" width="116" height="36" rx="12" fill="#c22e3e"/>`+cloud(x+36,760-i*46,0.44,"#eef3fa",0.9)).join(""),
      wedding: `<path d="M300 1420 V980 a240 240 0 0 1 480 0 v440" stroke="${ac}" stroke-width="34" fill="none"/>`+[0,1,2,3,4,5,6].map(i=>{const a=Math.PI*(i/6);return `<circle cx="${f(540-Math.cos(a)*240)}" cy="${f(980-Math.sin(a)*240)}" r="34" fill="${["#ff8fb5","#ffffff","#ffb3d9"][i%3]}"/>`}).join(""),
      cinema: [0,1].map(i=>`<rect x="${210+i*460}" y="940" width="200" height="300" rx="18" fill="${i?"#5b8def":"#ff8fb5"}"/><circle cx="${310+i*460}" cy="1046" r="52" fill="#FFD166"/><path d="M${250+i*460} 1180 q60 -70 120 0" stroke="#ffffff" stroke-width="16" fill="none"/>`).join(""),
      arcade: [0,1,2].map(i=>`<rect x="${190+i*260}" y="980" width="210" height="360" rx="26" fill="#23233a"/><rect x="${216+i*260}" y="1010" width="158" height="150" rx="16" fill="${["#2ee6a8","#ff5f9e","#5bb8d9"][i]}"/><circle cx="${262+i*260}" cy="1230" r="24" fill="#ffb020"/><circle cx="${330+i*260}" cy="1230" r="24" fill="#e63b4e"/>`).join(""),
      bowling: [0,1,2].map(i=>`<path d="M${400+i*140} 1420 L${470+i*90} 980" stroke="#e8c95c" stroke-width="44" opacity="0.8"/>`).join("")+`<circle cx="540" cy="1320" r="62" fill="#23233a"/>`,
      pool: `<path d="M120 1180 H960 V1560 H120Z" fill="#1c9ed9"/>${[0,1,2,3].map(i=>`<line x1="${240+i*200}" y1="1180" x2="${240+i*200}" y2="1560" stroke="#ffffff" stroke-width="12" opacity="0.8"/>`).join("")}<circle cx="540" cy="1360" r="54" fill="#ff5f6d"/><path d="M486 1360 h108 M540 1306 v108" stroke="#ffffff" stroke-width="12"/>`,
      police: carShape(540, 1300, 1.35, "#2f4a8f") + `<rect x="430" y="1120" width="220" height="52" rx="24" fill="#e63b4e"/><rect x="430" y="1120" width="110" height="52" rx="24" fill="#5bb8d9"/>`,
      fire: `<g transform="translate(540 1260)"><rect x="-360" y="-190" width="560" height="240" rx="30" fill="#c22e3e"/><path d="M200 -150 L330 -150 L420 50 L200 50Z" fill="#e63b4e"/><rect x="-320" y="-150" width="420" height="90" rx="16" fill="#cfe6ff"/><circle cx="-220" cy="76" r="58" fill="#1c1e2e"/><circle cx="280" cy="76" r="58" fill="#1c1e2e"/><rect x="-360" y="-40" width="780" height="34" fill="#FFD166"/></g>`,
      driving: carShape(470, 1280, 1.3, "#ffb020") + [820,930].map(x=>`<path d="M${x} 1420 l44 -120 l44 120Z" fill="#ff7a3d"/><rect x="${x+14}" y="1356" width="60" height="22" fill="#ffffff"/>`).join(""),
      foodcourt: [0,1,2].map(i=>`<g transform="translate(${90+i*330} 1080)"><path d="M0 60 L150 -40 L300 60 L270 120 L30 120Z" fill="${["#e63b4e","#1c9e57","#2f7fe0"][i]}"/><rect x="26" y="120" width="248" height="220" fill="#fff3d6"/><circle cx="150" cy="220" r="52" fill="#ffb020"/></g>`).join(""),
      plumbing: `<path d="M240 1420 V1020 h300 v180 h300" stroke="#5bb8d9" stroke-width="54" fill="none"/><circle cx="240" cy="1020" r="52" fill="#33415e"/><circle cx="840" cy="1200" r="52" fill="#33415e"/>`,
      electric: [300,540,780].map(x=>`<line x1="${x}" y1="900" x2="${x}" y2="1060" stroke="#33415e" stroke-width="12"/><circle cx="${x}" cy="1130" r="62" fill="#FFD166"/><circle cx="${x}" cy="1130" r="104" fill="#FFD166" opacity="0.25"/>`).join(""),
    };
    return P[kind] || "";
  };
  const VENUES2 = [
["car-showroom", "Car Showroom", "SHOWROOM", "#e6f0ff", "#2f7fe0", "showroom", "car"],
["warehouse", "Warehouse", "WAREHOUSE", "#e8e2d4", "#e08a00", "warehouse", "parcel"],
["factory", "Factory", "FACTORY", "#dfe6f2", "#5a6a85", "factory", "gear"],
["wedding-hall", "Wedding Hall", "WEDDING HALL", "#fff0f7", "#e63b8f", "wedding", "rings"],
["cinema", "Cinema", "CINEMA", "#2c2145", "#ffb020", "cinema", "film"],
["arcade", "Arcade", "ARCADE", "#1c1440", "#ff5f9e", "arcade", "joystick"],
["bowling-alley", "Bowling Alley", "BOWLING", "#2c2a52", "#5bb8d9", "bowling", "pin"],
["swimming-pool", "Swimming Pool", "POOL", "#e6f7ff", "#1c9ed9", "pool", "wave"],
["spa", "Spa", "SPA", "#eafff6", "#2e9e7a", "spa", "lotus"],
["yoga-studio", "Yoga Studio", "YOGA", "#fff6e8", "#e08a5a", "yoga", "lotus"],
["dance-studio", "Dance Studio", "DANCE", "#ffeef5", "#e63b8f", "dance", "note"],
["police-station", "Police Station", "POLICE", "#e6ecf7", "#2f4a8f", "police", "shield"],
["fire-station", "Fire Station", "FIRE STATION", "#ffeef0", "#c22e3e", "fire", "flame"],
["cafe-inside", "Inside a Cafe", "CAFE", "#f7ead8", "#b07a45", "cafein", "cup"],
["salon-inside", "Inside a Salon", "SALON", "#fff0f7", "#e63b8f", "salonin", "scissors"],
["bakery-inside", "Inside a Bakery", "BAKERY", "#fff1dd", "#e08a3b", "bakeryin", "bowl"],
["restaurant-inside", "Inside a Restaurant", "RESTAURANT", "#f7e8d8", "#c22e3e", "restin", "bowl"],
["coworking-space", "Coworking Space", "COWORK", "#e6f0ff", "#2f7fe0", "cowork", "laptop"],
["printing-shop", "Printing Shop", "PRINTING", "#eef0f4", "#33415e", "printing", "paper"],
["mobile-repair", "Mobile Repair", "REPAIR", "#e6f7ff", "#1c9ed9", "repair", "phone"],
["driving-school", "Driving School", "DRIVING", "#fff6e0", "#e0a100", "driving", "car"],
["food-court", "Food Court", "FOOD COURT", "#fff3e0", "#e06a2e", "foodcourt", "bowl"],
["plumbing-shop", "Plumbing Shop", "PLUMBING", "#e6f7ff", "#1c7ab8", "plumbing", "wrench"],
["electrician-shop", "Electrician Shop", "ELECTRIC", "#fffbe6", "#f2b705", "electric", "bolt"]
  ];
  for (const [id, , sign, wall, ac, kind, ic] of VENUES2) {
    const inside = ["spa","yoga","dance","cafein","salonin","bakeryin","restin","cowork","printing","repair"].includes(kind);
    S[id] = () => inside
      ? interior({ wall, floor: "#c9bfa4", back: `
          ${bigWindow(620, 270, 370, 470)}
          <circle cx="300" cy="560" r="150" fill="${ac}" opacity="0.16"/>
          <g transform="translate(300 560) scale(1.15)">${(ICONS[ic]||ICONS.star)(ac)}</g>
          ${signText(300, 830, sign, sign.length > 9 ? 54 : 66, ac)}
          ${kind === "cafein" || kind === "restin" ? [240,560,860].map(x=>`<g transform="translate(${x} 1240)"><ellipse cx="0" cy="0" rx="130" ry="34" fill="#ffffff"/><rect x="-14" y="0" width="28" height="170" fill="#8a5a3b"/><circle cx="-40" cy="-44" r="26" fill="#ffb020"/></g>`).join("")
            : kind === "salonin" ? [240,560,860].map(x=>`<rect x="${x-90}" y="980" width="180" height="300" rx="90" fill="#ffe3f2" stroke="${ac}" stroke-width="12"/><rect x="${x-70}" y="1320" width="140" height="60" rx="28" fill="${ac}"/>`).join("")
            : kind === "bakeryin" ? [0,1,2].map(r=>`<rect x="140" y="${1060+r*130}" width="800" height="22" fill="#8a5a3b"/>`+[0,1,2,3,4].map(i=>`<ellipse cx="${230+i*160}" cy="${1024+r*130}" rx="58" ry="40" fill="${["#e8a33b","#ffb3d9","#c98a5e"][ (i+r)%3 ]}"/>`).join("")).join("")
            : kind === "cowork" || kind === "printing" || kind === "repair" ? [220,560,880].map(x=>`<rect x="${x-150}" y="1180" width="300" height="42" rx="18" fill="#8a5a3b"/><rect x="${x-84}" y="1010" width="168" height="120" rx="16" fill="#23233a"/><rect x="${x-68}" y="1026" width="136" height="88" fill="#8fd4f7"/>`).join("")
            : kind === "dance" ? `<rect x="120" y="940" width="840" height="300" rx="24" fill="#dff3ff" stroke="${ac}" stroke-width="12"/><line x1="120" y1="1300" x2="960" y2="1300" stroke="#8a5a3b" stroke-width="20"/>`
            : [240,540,840].map(x=>`<rect x="${x-140}" y="1280" width="280" height="52" rx="26" fill="${ac}" opacity="0.75"/><circle cx="${x}" cy="1206" r="34" fill="#FFD166"/>`).join("")}` })
      : `${sky("#2e8fd9", "#8fd4f7", "#e6f7ff")}${clouds("#ffffff", 0.88, 130, 3)}
         <rect x="110" y="620" width="860" height="800" rx="28" fill="${wall}"/>
         <rect x="80" y="520" width="920" height="140" rx="30" fill="${ac}"/>
         ${signText(540, 618, sign, sign.length > 11 ? 58 : 74, "#ffffff")}
         <circle cx="540" cy="820" r="118" fill="#ffffff" opacity="0.92"/>
         <g transform="translate(540 820) scale(0.72)">${(ICONS[ic]||ICONS.star)(ac)}</g>
         ${venueProps(kind, ac)}
         ${ground(1420, "#8d99b5")}${tree(92, 1480, 0.8)}${tree(988, 1480, 0.8)}`;
  }

  // ---- Expansion: space + roads ----
  S["comet"] = () => `${sky("#05061c", "#101238", "#241a5e")}${stars(170, 1700, 201)}
    <g transform="translate(${f(760 - (t*60)%260)} ${f(520 + (t*60)%260*0.55)})">
      <path d="M0 0 L560 -300 L600 -240 L90 70Z" fill="#8fd4f7" opacity="0.35"/>
      <path d="M0 0 L480 -210 L500 -160 L70 60Z" fill="#dff6ff" opacity="0.55"/>
      <circle cx="0" cy="0" r="86" fill="#dff6ff"/><circle cx="0" cy="0" r="150" fill="#8fd4f7" opacity="0.28"/></g>
    ${planetBall(200, 1620, 96, "#5b8def", "#2ee6a8")}${moon(920, 1560, 58)}`;
  S["aurora"] = () => `${sky("#04101e", "#0a2a3a", "#123a4a")}${stars(150, 1100, 202)}
    ${[0,1,2].map(i=>`<path d="M-60 ${420+i*150} Q 300 ${240+i*150+Math.sin(t*0.7+i)*46} 560 ${430+i*150} T 1140 ${330+i*150}" stroke="${["#2ee6a8","#5bb8d9","#8b7cf0"][i]}" stroke-width="${92-i*18}" fill="none" opacity="${0.34-i*0.07}" stroke-linecap="round"/>`).join("")}
    <path d="M-80 1420 L280 900 L520 1260 L760 940 L1160 1420Z" fill="#0d2436"/>
    ${[110,300,790,970].map(x=>pine(x,1560,1.15,"#0a2e22")).join("")}${ground(1500,"#dff2ff")}`;
  S["solar-eclipse"] = () => `${sky("#0a0a24", "#241a42", "#3d2a52")}${stars(160, 1700, 203)}
    ${Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;return `<path d="M${f(540+Math.cos(a)*252)} ${f(820+Math.sin(a)*252)} L${f(540+Math.cos(a+0.12)*(430+((i*37)%120)))} ${f(820+Math.sin(a+0.12)*(430+((i*37)%120)))} L${f(540+Math.cos(a+0.24)*252)} ${f(820+Math.sin(a+0.24)*252)}Z" fill="#fff3cf" opacity="${0.35+0.3*Math.abs(Math.sin(t+i))}"/>`}).join("")}
    <circle cx="540" cy="820" r="300" fill="#fff3cf" opacity="0.3"/><circle cx="540" cy="820" r="238" fill="#05050f"/>
    <circle cx="540" cy="820" r="238" fill="none" stroke="#ffffff" stroke-width="10"/>
    ${hills(1640, "#14102e", "#0a0820")}`;
  S["mars-colony"] = () => `${sky("#2a1030", "#7a3524", "#c96a4a")}${stars(60, 700, 204)}${moon(880, 320, 44)}
    <path d="M0 1320 Q 360 1220 720 1300 T 1080 1280 V1920 H0Z" fill="#a84a30"/>
    <path d="M0 1560 Q 420 1460 1080 1540 V1920 H0Z" fill="#8a3a26"/>
    ${[300,560,800].map((x,i)=>`<path d="M${x-150} 1420 a150 150 0 0 1 300 0Z" fill="#dff3ff" opacity="0.9"/><rect x="${x-150}" y="1406" width="300" height="26" fill="#c7d2ea"/><circle cx="${x}" cy="1330" r="34" fill="#2ee6a8" opacity="0.8"/>`).join("")}
    <rect x="120" y="1180" width="16" height="240" fill="#c7d2ea"/><path d="M136 1186 h104 v54 H136Z" fill="#2ee6a8"/>
    ${[[180,1660,70],[860,1740,96],[520,1820,54]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*0.32}" fill="#6e2c1c"/>`).join("")}`;
  S["moon-base"] = () => `${sky("#02030f", "#070a24", "#101736")}${stars(180, 1100, 205)}
    ${planetBall(190, 330, 104, "#2f8fe8", "#2ee6a8", false)}
    <path d="M0 1240 Q 340 1140 680 1220 T 1080 1200 V1920 H0Z" fill="#9aa3b8"/>
    <path d="M0 1480 Q 400 1390 1080 1460 V1920 H0Z" fill="#7d869c"/>
    ${[330,700].map(x=>`<path d="M${x-170} 1440 a170 170 0 0 1 340 0Z" fill="#eef3fa"/><rect x="${x-170}" y="1426" width="340" height="28" fill="#c7d2ea"/><rect x="${x-44}" y="1310" width="88" height="130" rx="40" fill="#5b8def"/>`).join("")}
    <rect x="486" y="1360" width="108" height="54" fill="#c7d2ea"/>
    <g transform="translate(540 1640)"><rect x="-150" y="-70" width="300" height="100" rx="28" fill="#e8ecf7"/><circle cx="-96" cy="52" r="44" fill="#4a4a5a"/><circle cx="96" cy="52" r="44" fill="#4a4a5a"/><rect x="-70" y="-140" width="140" height="76" rx="24" fill="#5b8def"/></g>`;
  S["observatory"] = () => `${sky("#070d2e", "#141b42", "#2c3a6e")}${stars(190, 1200, 206)}${moon(880, 320, 66)}
    <path d="M0 1460 Q 360 1300 720 1420 T 1080 1400 V1920 H0Z" fill="#1c2a42"/>
    <rect x="330" y="1120" width="420" height="340" rx="22" fill="#e8ecf7"/>
    <path d="M310 1130 a230 230 0 0 1 460 0Z" fill="#c7d2ea"/>
    <rect x="500" y="880" width="80" height="250" fill="#33415e"/>
    <g transform="rotate(-38 540 1000)"><rect x="492" y="560" width="96" height="470" rx="42" fill="#5b8def"/><rect x="478" y="540" width="124" height="66" rx="28" fill="#33415e"/></g>
    <rect x="486" y="1280" width="108" height="180" rx="48" fill="#FFD166"/>
    ${[120,300,800,960].map(x=>pine(x,1560,0.95,"#10243a")).join("")}`;
  S["satellite"] = () => `${sky("#050a24", "#0d1a4a", "#1c3a6e")}${stars(160, 1500, 207)}
    <path d="M-120 1920 Q 540 1420 1200 1920Z" fill="#2f8fe8"/><path d="M80 1840 Q 440 1600 780 1760 Q 440 1900 80 1840Z" fill="#2ee6a8" opacity="0.8"/>
    <g transform="translate(540 ${f(800+Math.sin(t*0.8)*20)}) rotate(-12)">
      <rect x="-470" y="-86" width="320" height="172" rx="16" fill="#2f4a8f"/>${windows(-452,-68,284,136,5,3,0.75,208)}
      <rect x="150" y="-86" width="320" height="172" rx="16" fill="#2f4a8f"/>${windows(168,-68,284,136,5,3,0.75,209)}
      <rect x="-150" y="-30" width="300" height="60" fill="#c7d2ea"/>
      <rect x="-104" y="-150" width="208" height="300" rx="52" fill="#e8ecf7"/>
      <circle cx="0" cy="-52" r="52" fill="#5b8def" stroke="#c7d2ea" stroke-width="12"/>
      <path d="M0 150 L-90 300 A110 110 0 0 0 90 300Z" fill="#c7d2ea"/>
      <circle cx="0" cy="286" r="18" fill="#ff6b6b" opacity="${0.4+0.6*Math.abs(Math.sin(t*2.6))}"/></g>
    ${[0,1,2].map(i=>`<path d="M${420-i*70} ${1240+i*80} a${170+i*80} ${170+i*80} 0 0 0 ${240+i*140} 0" stroke="#2ee6a8" stroke-width="13" fill="none" opacity="${0.75-i*0.2}"/>`).join("")}`;
  S["wormhole"] = () => `${sky("#03020d", "#12082e", "#24104a")}${stars(170, 1800, 208)}
    ${[0,1,2,3,4,5,6,7].map(i=>{const r=470-i*52;return `<ellipse cx="540" cy="920" rx="${r}" ry="${r*0.72}" fill="none" stroke="${["#8b7cf0","#5bb8d9","#ff8fb5","#2ee6a8"][i%4]}" stroke-width="30" opacity="${0.85-i*0.08}" transform="rotate(${f(t*7+i*9)} 540 920)"/>`}).join("")}
    <ellipse cx="540" cy="920" rx="86" ry="62" fill="#000000"/>
    ${planetBall(170, 1660, 74, "#d96a4a", "#ffffff")}${moon(920, 1620, 54)}`;
  S["constellation"] = () => `${sky("#04051a", "#0b1030", "#16204e")}${stars(220, 1700, 209)}${moon(900, 300, 60)}
    ${(()=>{const pts=[[220,520],[380,400],[540,500],[700,360],[860,480],[760,700],[560,760],[360,720]];return `<path d="M${pts.map(p=>p.join(" ")).join(" L")}" stroke="#8fd4f7" stroke-width="7" fill="none" opacity="0.75"/>`+pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${20+((i*13)%16)}" fill="#ffffff"/><circle cx="${x}" cy="${y}" r="${44+((i*13)%16)}" fill="#8fd4f7" opacity="${0.22+0.18*Math.abs(Math.sin(t*1.8+i))}"/>`).join("")})()}
    ${hills(1620, "#101736", "#0a0f2c")}${[150,930].map(x=>pine(x,1700,1,"#0a1428")).join("")}`;
  S["ufo"] = () => `${sky("#070d2e", "#1c2450", "#2c3a6e")}${stars(150, 1200, 210)}${moon(170, 320, 60)}
    ${hills(1500, "#1d3a2e", "#12261e")}${[110,300,790,970].map(x=>pine(x,1620,1.05,"#0d2a1e")).join("")}
    <g transform="translate(${f(540+Math.sin(t*0.7)*60)} ${f(760+Math.sin(t*1.3)*26)})">
      <path d="M-150 120 L150 120 L300 760 L-300 760Z" fill="#a8ffd8" opacity="0.20"/>
      <ellipse cx="0" cy="60" rx="330" ry="104" fill="#8d99b5"/><ellipse cx="0" cy="26" rx="330" ry="92" fill="#c7d2ea"/>
      <path d="M-170 6 a170 130 0 0 1 340 0Z" fill="#8fd4f7" opacity="0.92"/>
      <circle cx="0" cy="-52" r="44" fill="#2ee6a8"/><circle cx="-16" cy="-62" r="10" fill="#123"/><circle cx="16" cy="-62" r="10" fill="#123"/>
      ${[-240,-120,0,120,240].map((x,i)=>`<circle cx="${x}" cy="88" r="24" fill="${["#ff5f6d","#ffb020","#2ee6a8"][i%3]}" opacity="${0.45+0.55*Math.abs(Math.sin(t*3+i))}"/>`).join("")}</g>`;
  S["supernova"] = () => `${sky("#0a0418", "#24104a", "#4a1a5e")}${stars(190, 1800, 211)}
    ${Array.from({length:24},(_,i)=>{const a=i/24*Math.PI*2;const r1=120,r2=380+((i*53)%260);return `<path d="M${f(540+Math.cos(a)*r1)} ${f(880+Math.sin(a)*r1)} L${f(540+Math.cos(a+0.09)*r2)} ${f(880+Math.sin(a+0.09)*r2)} L${f(540+Math.cos(a+0.18)*r1)} ${f(880+Math.sin(a+0.18)*r1)}Z" fill="${["#ffb020","#ff5f9e","#8fd4f7","#ffffff"][i%4]}" opacity="${0.5+0.4*Math.abs(Math.sin(t*1.6+i))}"/>`}).join("")}
    <circle cx="540" cy="880" r="210" fill="#fff3cf" opacity="0.9"/><circle cx="540" cy="880" r="330" fill="#ffb020" opacity="0.25"/>
    ${planetBall(180, 1660, 78, "#8b7cf0", "#ffffff")}`;
  S["milky-way"] = () => `${sky("#04051a", "#0b1030", "#1c2450")}${stars(260, 1900, 212)}
    <path d="M-100 1500 Q 360 900 620 620 T 1180 60 L1180 340 Q 760 760 520 1080 T -100 1780Z" fill="#c9d6ff" opacity="0.16"/>
    <path d="M-100 1400 Q 380 860 640 580 T 1180 120 L1180 260 Q 780 700 540 1020 T -100 1660Z" fill="#ffffff" opacity="0.14"/>
    ${Array.from({length:120},(_,i)=>{const p=rnd(i,213);const x=-60+p*1200;const y=1560-p*1420+(rnd(i,214)-0.5)*300;return `<circle cx="${f(x)}" cy="${f(y)}" r="${2+rnd(i,215)*4}" fill="#ffffff" opacity="${0.4+rnd(i,216)*0.6}"/>`}).join("")}
    ${hills(1680, "#0d142e", "#070b20")}${[140,940].map(x=>pine(x,1760,1,"#060a1c")).join("")}`;
  S["earth-sunrise"] = () => `${sky("#050a24", "#1c2a5e", "#5a3a6e")}${stars(130, 900, 217)}
    <path d="M-160 1920 Q 540 1160 1240 1920Z" fill="#1c6ec9"/>
    <path d="M60 1840 Q 420 1480 760 1680 Q 420 1900 60 1840Z" fill="#2ee6a8" opacity="0.85"/>
    <path d="M640 1780 Q 880 1560 1040 1720 Q 860 1880 640 1780Z" fill="#27b87f" opacity="0.9"/>
    ${sun(540, 1330, 118, "#FFC93B")}
    <path d="M-160 1920 Q 540 1160 1240 1920" stroke="#8fd4f7" stroke-width="16" fill="none" opacity="0.8"/>
    ${cloud(280, 1560, 0.8, "#ffffff", 0.75)}${cloud(800, 1500, 0.7, "#ffffff", 0.7)}`;
  S["star-nursery"] = () => `${sky("#0a0624", "#24104a", "#3d1a5e")}${stars(170, 1800, 218)}
    ${[["#ff5f9e",300,620,330],["#ffb020",760,900,360],["#5bb8d9",400,1280,300]].map(([c,x,y,r],i)=>`<ellipse cx="${x+Math.sin(t*0.35+i)*20}" cy="${y}" rx="${r}" ry="${r*0.6}" fill="${c}" opacity="0.18"/><ellipse cx="${x}" cy="${y}" rx="${r*0.58}" ry="${r*0.34}" fill="${c}" opacity="0.22"/>`).join("")}
    ${[0,1,2,3,4].map(i=>{const x=220+i*170,y=560+((i*197)%760);return `<circle cx="${x}" cy="${y}" r="30" fill="#fff6cf"/><circle cx="${x}" cy="${y}" r="${58+14*Math.sin(t*2+i)}" fill="#fff6cf" opacity="0.28"/><path d="M${x} ${y-86} L${x+16} ${y-16} L${x+86} ${y} L${x+16} ${y+16} L${x} ${y+86} L${x-16} ${y+16} L${x-86} ${y} L${x-16} ${y-16}Z" fill="#ffffff" opacity="0.9"/>`}).join("")}`;
  // Roads
  S["parking-lot"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(900, 290, 64)}${clouds("#ffffff", 0.9, 220, 3)}
    ${skyline(1120, ["#b8c7e6","#c9d6ee"], 0.22, 221, 320, 640)}${ground(1120, "#4a5568")}
    ${[0,1,2].map(r=>[0,1,2,3].map(c=>`<rect x="${56+c*258}" y="${1200+r*240}" width="226" height="196" fill="none" stroke="#ffffff" stroke-width="10" opacity="0.75"/>`).join("")).join("")}
    ${carShape(230, 1330, 0.95, "#e63b4e")}${carShape(740, 1330, 0.95, "#2f7fe0")}${carShape(490, 1570, 1.05, "#ffb020")}${carShape(990, 1570, 0.9, "#2ee6a8")}
    <rect x="70" y="820" width="18" height="300" fill="#33415e"/><rect x="10" y="700" width="140" height="140" rx="24" fill="#2f7fe0"/>${signText(80, 802, "P", 92, "#ffffff")}`;
  S["toll-plaza"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(180, 290, 64)}${clouds("#ffffff", 0.9, 222, 3)}
    ${hills(1080, "#57b47e", "#2e9e4f")}${ground(1240, "#4a5568")}
    <rect x="60" y="760" width="960" height="96" rx="28" fill="#1c7a4d"/>${signText(540, 830, "TOLL PLAZA", 62, "#ffffff")}
    ${[220,540,860].map(x=>`<rect x="${x-92}" y="1020" width="184" height="330" rx="22" fill="#eef3fa"/><rect x="${x-62}" y="1070" width="124" height="110" rx="16" fill="#8fd4f7"/><rect x="${x-110}" y="970" width="220" height="54" rx="20" fill="#33415e"/><circle cx="${x}" cy="950" r="26" fill="#2ee6a8"/>`).join("")}
    ${[0,1,2,3].map(i=>`<rect x="${80+i*260}" y="1560" width="170" height="26" rx="10" fill="#FFD166"/>`).join("")}
    ${carShape(300, 1640, 1.0, "#e63b4e")}${carShape(790, 1640, 1.0, "#2f7fe0")}`;
  S["roundabout"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(900, 290, 64)}${clouds("#ffffff", 0.9, 223, 3)}
    ${skyline(1160, ["#b8c7e6","#ffe9d6"], 0.24, 224, 340, 680)}${ground(1160, "#4a5568")}
    <ellipse cx="540" cy="1560" rx="500" ry="300" fill="#33384d"/>
    <ellipse cx="540" cy="1560" rx="300" ry="178" fill="#3f9e57"/>
    <ellipse cx="540" cy="1560" rx="402" ry="238" fill="none" stroke="#ffffff" stroke-width="12" stroke-dasharray="46 34"/>
    ${tree(540, 1560, 1.05)}${[0,1,2,3,4,5].map(i=>`<circle cx="${380+i*66}" cy="${1620+(i%2)*36}" r="20" fill="${["#ff5f9e","#ffb020","#ffffff"][i%3]}"/>`).join("")}
    ${carShape(210, 1450, 0.9, "#e63b4e")}${carShape(870, 1660, 0.95, "#2f7fe0")}`;
  S["tunnel"] = () => `${sky("#2e8fd9", "#8fd4f7", "#e6f7ff")}${clouds("#ffffff", 0.88, 225, 3)}
    <path d="M0 1920 V620 Q 540 380 1080 620 V1920Z" fill="#5a6a5e"/>
    ${[110,300,790,970].map(x=>pine(x,760,0.95,"#17614a")).join("")}
    <path d="M210 1920 V1080 a330 330 0 0 1 660 0 V1920Z" fill="#17142c"/>
    <path d="M270 1920 V1120 a270 270 0 0 1 540 0 V1920Z" fill="#23233a"/>
    ${[0,1,2,3].map(i=>`<ellipse cx="540" cy="${1120+i*190}" rx="${250-i*38}" ry="${66-i*8}" fill="none" stroke="#FFD166" stroke-width="10" opacity="${0.85-i*0.16}"/>`).join("")}
    <path d="M430 1920 L510 1400 H570 L650 1920Z" fill="#33384d"/>
    ${carShape(540, 1640, 1.15, "#ffb020")}`;
  S["flyover"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(180, 290, 64)}${clouds("#ffffff", 0.9, 226, 3)}
    ${skyline(1300, ["#9db8d6","#b8c7e6"], 0.26, 227, 460, 900)}
    <path d="M0 1180 Q 540 1020 1080 1180" stroke="#8d99b5" stroke-width="86" fill="none"/>
    <path d="M0 1150 Q 540 990 1080 1150" stroke="#ffffff" stroke-width="10" stroke-dasharray="52 40" fill="none"/>
    ${[240,540,840].map(x=>`<rect x="${x-34}" y="1180" width="68" height="330" fill="#8d99b5"/>`).join("")}
    ${carShape(((t*150)%1400)-160, 1060, 0.8, "#e63b4e")}${carShape(1240-((t*120)%1400), 1130, 0.72, "#2f7fe0")}
    ${ground(1510, "#4a5568")}${roadPerspective(1510, "#33384d")}${carShape(330, 1680, 1.0, "#ffb020")}`;
  S["mountain-road"] = () => `${sky("#2e7fd9", "#8fd4f7", "#e6f7ff")}${sun(880, 300, 68)}${clouds("#ffffff", 0.9, 228, 3)}
    <path d="M-80 1300 L300 460 L560 980 L760 540 L1160 1300Z" fill="#5b7fb8"/>
    <path d="M300 460 L392 630 L330 672 L272 606 L218 652Z" fill="#ffffff"/><path d="M760 540 L842 686 L782 728 L724 664 L682 706Z" fill="#ffffff"/>
    ${hills(1280, "#3f9e57", "#25703d")}
    <path d="M120 1920 Q 760 1680 420 1480 Q 180 1340 620 1260" stroke="#33384d" stroke-width="150" fill="none" stroke-linecap="round"/>
    <path d="M120 1920 Q 760 1680 420 1480 Q 180 1340 620 1260" stroke="#FFD166" stroke-width="12" stroke-dasharray="54 42" fill="none"/>
    ${carShape(620, 1660, 1.0, "#e63b4e")}${pine(140, 1560, 1)}${pine(950, 1500, 0.95)}`;
  S["coastal-road"] = () => `${sky("#2e9ad9", "#8fe0f7", "#eafaff")}${sun(880, 320, 76)}${clouds("#ffffff", 0.92, 229, 3)}
    <path d="M560 0 H1080 V1920 H760 Q 900 1200 700 700 Q 560 360 560 0Z" fill="#1c9ed9"/>
    ${[0,1,2,3].map(i=>`<path d="M${760+i*70+Math.sin(t*1.4+i)*18} ${420+i*360} q70 -24 140 0" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.8"/>`).join("")}
    <path d="M0 0 H560 Q 560 360 700 700 Q 900 1200 760 1920 H0Z" fill="#f2ddab"/>
    <path d="M240 1920 Q 330 1300 300 760 Q 280 380 330 0" stroke="#33384d" stroke-width="190" fill="none"/>
    <path d="M240 1920 Q 330 1300 300 760 Q 280 380 330 0" stroke="#FFD166" stroke-width="12" stroke-dasharray="54 42" fill="none"/>
    ${carShape(300, 1560, 1.05, "#e63b4e")}
    <g transform="translate(560 560)"><path d="M0 0 Q 24 -200 92 -292" stroke="#8a5a3b" stroke-width="30" fill="none" stroke-linecap="round"/>${[0,1,2,3].map(i=>{const a=-2.7+i*0.7;return `<path d="M92 -292 Q ${92+Math.cos(a)*150} ${-292+Math.sin(a)*110-44} ${92+Math.cos(a)*240} ${-292+Math.sin(a)*160+44}" stroke="#1c9e57" stroke-width="23" fill="none" stroke-linecap="round"/>`}).join("")}</g>`;
  S["forest-road"] = () => `${sky("#7ec8a8", "#c9f2d9", "#eafff2")}${sun(540, 320, 78, "#FFF3B0")}
    ${[40,220,860,1040].map((x,i)=>pine(x,1240,1.6-(i%2)*0.3,"#14532d")).join("")}
    ${ground(1180, "#1d5e3d")}${roadPerspective(1180, "#3d4356")}
    ${[120,330,750,960].map((x,i)=>pine(x,1520+(i%2)*110,1.5-(i%2)*0.3,"#17614a")).join("")}
    ${carShape(540, 1580, 1.1, "#2f7fe0")}
    ${[0,1,2,3,4,5].map(i=>`<circle cx="${130+i*170}" cy="${1720+(i%2)*90}" r="16" fill="${["#ff8fb5","#FFD166","#ffffff"][i%3]}"/>`).join("")}`;

  // ---- Expansion: places ----
  const palm = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 Q 26 -230 100 -340" stroke="#8a5a3b" stroke-width="32" fill="none" stroke-linecap="round"/>${[0,1,2,3,4].map(i=>{const a=-2.7+i*0.66;return `<path d="M100 -340 Q ${100+Math.cos(a)*170} ${-340+Math.sin(a)*120-52} ${100+Math.cos(a)*272} ${-340+Math.sin(a)*176+52}" stroke="#1c9e57" stroke-width="25" fill="none" stroke-linecap="round"/>`}).join("")}<circle cx="76" cy="-316" r="27" fill="#8a5a3b"/><circle cx="126" cy="-306" r="23" fill="#8a5a3b"/></g>`;
  const boat = (x, y, s, hull, sail = "#ffffff") => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-130 50 L130 50 L84 116 L-84 116Z" fill="${hull}"/><rect x="-8" y="-190" width="15" height="240" fill="#7a4a2b"/><path d="M10 -190 L10 34 L122 34Z" fill="${sail}"/><path d="M-14 -150 L-14 34 L-104 34Z" fill="#ffe9a8"/></g>`;
  S["island"] = () => `${sky("#2e9ad9", "#8fe0f7", "#eafaff")}${sun(880, 320, 80)}${clouds("#ffffff", 0.92, 230, 3)}
    <path d="M0 1080 Q 270 1020 540 1080 T 1080 1060 V1920 H0Z" fill="#1c9ed9"/>
    ${[0,1,2].map(i=>`<path d="M${60+i*360+Math.sin(t*1.5+i)*24} ${1220+i*150} q90 -30 180 0" stroke="#ffffff" stroke-width="11" fill="none" opacity="0.85"/>`).join("")}
    <ellipse cx="540" cy="1520" rx="470" ry="190" fill="#f2ddab"/><ellipse cx="540" cy="1470" rx="380" ry="140" fill="#f7e8c0"/>
    ${palm(330, 1500, 1.05)}${palm(760, 1540, 0.85)}${houseShape(470, 1460, 220, "#fff3d6", "#c9573f")}
    ${boat(880, 1240, 0.72, "#c9573f")}`;
  S["harbour"] = () => `${sky("#2e7fd9", "#8fd4f7", "#ffe9c2")}${sun(180, 320, 70)}${clouds("#ffffff", 0.9, 231, 3)}
    ${skyline(1120, ["#9db8d6","#b8c7e6"], 0.24, 232, 320, 680)}
    <path d="M0 1280 H1080 V1920 H0Z" fill="#1c7ab8"/>
    ${[0,1,2].map(i=>`<path d="M${60+i*360+Math.sin(t*1.3+i)*22} ${1460+i*130} q90 -28 180 0" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.8"/>`).join("")}
    ${boat(280, 1420, 1.0, "#c9573f")}${boat(760, 1500, 0.85, "#2f7fe0", "#ffe9a8")}
    <g stroke="#e08a00" stroke-width="24"><line x1="920" y1="1280" x2="920" y2="620"/><line x1="920" y1="620" x2="560" y2="620"/><line x1="920" y1="620" x2="1040" y2="760"/></g>
    <line x1="640" y1="620" x2="640" y2="800" stroke="#5a4632" stroke-width="9"/><rect x="560" y="800" width="160" height="110" fill="#e63b4e"/>
    <rect y="1216" width="1080" height="64" fill="#8d99b5"/>`;
  S["fishing-village"] = () => `${sky("#f78a5c", "#ffb37a", "#ffe3c2")}${sun(540, 1020, 96, "#FF9E3B")}${clouds("#ffd9c2", 0.85, 233, 3)}
    ${houseShape(40, 1280, 270, "#fff3d6", "#c9573f")}${houseShape(340, 1240, 240, "#ffe3e3", "#3a6ea8")}${houseShape(610, 1280, 270, "#e3f0ff", "#2e9e4f")}${houseShape(880, 1250, 230, "#ffffff", "#e08a3b")}
    <path d="M0 1320 Q 540 1260 1080 1320 V1920 H0Z" fill="#1c7ab8"/>
    ${boat(300, 1480, 0.95, "#e08a3b")}${boat(760, 1560, 0.85, "#c9573f", "#ffe9a8")}
    ${[0,1,2].map(i=>`<path d="M${80+i*360+Math.sin(t*1.3+i)*20} ${1680+i*70} q80 -24 160 0" stroke="#ffb37a" stroke-width="9" fill="none" opacity="0.85"/>`).join("")}`;
  S["hill-station"] = () => `${sky("#2e8fd9", "#a8e0f7", "#eafaff")}${sun(180, 300, 64)}${clouds("#ffffff", 0.92, 234, 4)}
    <path d="M-80 1240 L320 520 L580 1000 L780 580 L1160 1240Z" fill="#5b8a6e"/>
    <path d="M320 520 L406 672 L346 714 L292 650 L240 694Z" fill="#ffffff"/>
    ${hills(1260, "#3f9e57", "#25703d")}
    ${houseShape(90, 1540, 280, "#fff3d6", "#8a5a3b")}${houseShape(410, 1480, 250, "#ffffff", "#c9573f")}${houseShape(700, 1550, 300, "#ffe3e3", "#5a4a7a")}
    ${[330,680,60,980].map(x=>pine(x,1620,0.95)).join("")}
    <path d="M120 1920 Q 700 1740 460 1600" stroke="#d9b878" stroke-width="70" fill="none" stroke-linecap="round"/>`;
  S["canyon"] = () => `${sky("#f78a3b", "#ffb37a", "#ffe3c2")}${sun(540, 430, 104, "#FF9E3B")}${clouds("#ffd9c2", 0.75, 235, 2)}
    ${[["#c9573f",760],["#b84a32",980],["#a03e2a",1220],["#84321f",1480]].map(([c,y],i)=>`<path d="M0 ${y} L${300+i*40} ${y-90} L${560-i*30} ${y-30} L820 ${y-110} L1080 ${y-40} V1920 H0Z" fill="${c}"/>`).join("")}
    <path d="M430 1920 Q 560 1640 500 1420 Q 460 1280 600 1180" stroke="#3a9ad9" stroke-width="86" fill="none" stroke-linecap="round"/>
    <path d="M430 1920 Q 560 1640 500 1420" stroke="#8fd4f7" stroke-width="26" fill="none" stroke-linecap="round" opacity="0.8"/>
    ${[150,920].map(x=>`<g transform="translate(${x} 1560)" fill="#1c9e57"><rect x="-28" y="-260" width="56" height="260" rx="28"/><path d="M-28 -180 h-62 v-90 M28 -140 h62 v-104" stroke="#1c9e57" stroke-width="44" fill="none" stroke-linecap="round"/></g>`).join("")}`;
  S["savanna"] = () => `${sky("#f7a83b", "#ffc95c", "#ffe9c2")}${sun(540, 620, 128, "#FF9E3B")}${clouds("#ffd9c2", 0.7, 236, 2)}
    ${hills(1240, "#d9b85c", "#b89a3d")}
    <path d="M0 1520 Q 540 1420 1080 1520 V1920 H0Z" fill="#c9a83b"/>
    <g transform="translate(300 1500)"><path d="M0 0 Q 16 -240 60 -360 M20 -190 Q -90 -280 -180 -300 M36 -250 Q 130 -330 230 -330" stroke="#5a3a24" stroke-width="34" fill="none" stroke-linecap="round"/>
      <ellipse cx="30" cy="-392" rx="330" ry="76" fill="#6e8a3d"/><ellipse cx="-90" cy="-350" rx="200" ry="56" fill="#7a9a45"/></g>
    <g transform="translate(830 1620) scale(0.72)"><path d="M0 0 Q 16 -240 60 -360 M20 -190 Q -90 -280 -180 -300 M36 -250 Q 130 -330 230 -330" stroke="#5a3a24" stroke-width="34" fill="none" stroke-linecap="round"/>
      <ellipse cx="30" cy="-392" rx="330" ry="76" fill="#6e8a3d"/></g>
    ${Array.from({length:36},(_,i)=>{const x=rnd(i,237)*1080,y=1560+rnd(i,238)*320;return `<path d="M${f(x)} ${f(y)} q6 -52 -8 -84 M${f(x)} ${f(y)} q18 -46 40 -66" stroke="#8a7a2e" stroke-width="8" fill="none"/>`}).join("")}`;
  S["rice-fields"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(880, 310, 70)}${clouds("#ffffff", 0.92, 239, 3)}
    <path d="M-80 1080 L320 620 L620 980 L840 680 L1160 1080Z" fill="#3f9e57"/>
    ${[0,1,2,3,4].map(i=>`<path d="M0 ${1120+i*160} Q 360 ${1040+i*160} 720 ${1110+i*160} T 1080 ${1090+i*160} V${1280+i*160} H0Z" fill="${["#7ecb7e","#57b47e","#8fd4a8","#3f9e57","#a8e0b8"][i]}"/>
      <path d="M0 ${1146+i*160} Q 360 ${1066+i*160} 720 ${1136+i*160} T 1080 ${1116+i*160}" stroke="#dff6ff" stroke-width="13" fill="none" opacity="0.75"/>`).join("")}
    ${houseShape(760, 1080, 230, "#fff3d6", "#8a5a3b")}${palm(180, 1180, 0.8)}`;
  S["old-town"] = () => `${sky("#e08a5a", "#ffb37a", "#ffe3c2")}${sun(540, 900, 92, "#FF9E3B")}${clouds("#ffd9c2", 0.85, 240, 3)}
    ${[["#f2d9b8","#a84a32",20],["#ffe3c2","#8a5a3b",280],["#f7c9a8","#7a3a2e",540],["#fff3d6","#96502e",800]].map(([w,r,x])=>houseShape(x,1420,250,w,r)).join("")}
    <rect x="486" y="620" width="108" height="800" fill="#e8d9b8"/><path d="M462 640 L540 430 L618 640Z" fill="#7a3a2e"/>
    <circle cx="540" cy="760" r="58" fill="#ffffff" stroke="#8a5a3b" stroke-width="12"/>
    <path d="M540 760 V716 M540 760 L578 782" stroke="#23233a" stroke-width="11" stroke-linecap="round"/>
    ${ground(1420, "#8a6a52")}<path d="M380 1920 L500 1420 H580 L720 1920Z" fill="#6e5540"/>
    ${[180,900].map(x=>`<rect x="${x-8}" y="1180" width="16" height="240" fill="#3d2c1e"/><circle cx="${x}" cy="1150" r="30" fill="#FFD166"/><circle cx="${x}" cy="1150" r="62" fill="#FFD166" opacity="0.28"/>`).join("")}`;
  S["downtown"] = () => `${sky("#241a4d", "#5a3a7a", "#c96a6e")}${stars(50, 700, 241)}
    ${skyline(1480, ["#2c2452","#3d2f66","#241a42"], 0.78, 242, 620, 1240)}
    ${[["SHOP","#ff5f9e",90,760],["CAFE","#ffb020",420,900],["HOTEL","#2ee6a8",740,800]].map(([txt,c,x,y])=>`<rect x="${x}" y="${y}" width="250" height="96" rx="22" fill="#17142c" stroke="${c}" stroke-width="8"/>${signText(x+125,y+66,txt,52,c)}`).join("")}
    ${ground(1480, "#17142c")}${roadPerspective(1480, "#1f1a38")}
    ${carShape(300, 1660, 1.0, "#e63b4e")}${carShape(800, 1600, 0.85, "#ffb020")}`;
  S["industrial-zone"] = () => `${sky("#8a9ab8", "#c9d6ee", "#eef3fa")}${clouds("#dfe8f7", 0.9, 243, 4)}
    ${[180,480,800].map((x,i)=>`<rect x="${x-52}" y="${640-i*60}" width="104" height="${760+i*60}" fill="#8d99b5"/><rect x="${x-66}" y="${612-i*60}" width="132" height="40" rx="14" fill="#c22e3e"/>`+cloud(x+36,500-i*60,0.55,"#eef3fa",0.92)).join("")}
    <rect x="60" y="1080" width="960" height="360" rx="20" fill="#a8b4c9"/>
    <path d="M60 1080 L300 920 L540 1080 L780 920 L1020 1080Z" fill="#6e7a8a"/>
    ${windows(110, 1140, 860, 240, 8, 2, 0.5, 244)}
    ${ground(1440, "#6e7a8a")}
    ${[0,1,2].map(i=>`<rect x="${120+i*300}" y="1540" width="240" height="120" rx="14" fill="${["#e63b4e","#2f7fe0","#1c9e57"][i]}"/><path d="M${120+i*300} 1600 h240" stroke="#ffffff" stroke-width="10" opacity="0.6"/>`).join("")}`;
  S["university-campus"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(900, 300, 68)}${clouds("#ffffff", 0.92, 245, 3)}
    <path d="M140 700 L540 480 L940 700Z" fill="#8a5a3b"/>
    <rect x="180" y="700" width="720" height="80" fill="#e8dcc4"/>
    ${[0,1,2,3,4,5].map(i=>`<rect x="${230+i*112}" y="780" width="58" height="480" rx="14" fill="#f7f0dd"/>`).join("")}
    <rect x="180" y="1260" width="720" height="70" fill="#e8dcc4"/>
    <circle cx="540" cy="620" r="46" fill="#FFD166"/>${signText(540, 640, "U", 58, "#8a5a2b")}
    ${ground(1330, "#3f9e57")}<path d="M420 1920 L510 1330 H570 L680 1920Z" fill="#e8d9b8"/>
    ${tree(130, 1420, 1.05)}${tree(950, 1420, 1.05)}${tree(280, 1620, 0.8)}${tree(800, 1620, 0.8)}`;
  S["airport-terminal"] = () => `${sky("#2e8fd9", "#8fd4f7", "#e6f7ff")}${sun(180, 300, 66)}${clouds("#ffffff", 0.92, 246, 4)}
    <path d="M60 820 Q540 620 1020 820 L1020 900 L60 900Z" fill="#5b7fb8"/>
    <rect x="90" y="900" width="900" height="520" rx="24" fill="#dfe8f7"/>
    ${windows(140, 950, 800, 300, 7, 2, 0.65, 247)}
    ${signText(540, 800, "AIRPORT", 76, "#ffffff")}
    <rect x="430" y="1180" width="220" height="240" rx="18" fill="#33415e"/>
    <rect x="850" y="560" width="76" height="380" fill="#c7d2ea"/><path d="M816 560 h144 l-26 -84 h-92Z" fill="#5b7fb8"/>
    ${ground(1420, "#8d99b5")}${carShape(280, 1580, 0.95, "#ffb020")}${carShape(800, 1580, 0.95, "#2f7fe0")}`;
  S["train-station"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(900, 290, 64)}${clouds("#ffffff", 0.9, 248, 3)}
    <path d="M60 760 Q540 560 1020 760 L1020 840 L60 840Z" fill="#8a5a3b"/>
    <rect x="110" y="840" width="860" height="420" fill="#f2e3d0"/>
    ${signText(540, 800, "STATION", 72, "#ffffff")}
    ${windows(160, 900, 760, 220, 6, 1, 0.7, 249)}
    ${ground(1260, "#8d99b5")}
    <g transform="translate(540 1420)"><rect x="-470" y="-210" width="940" height="270" rx="60" fill="#2f7fe0"/>
      ${windows(-420, -168, 840, 104, 8, 1, 0.92, 250)}
      <rect x="-470" y="-34" width="940" height="44" fill="#ffb020"/>
      <circle cx="-320" cy="92" r="46" fill="#1c1e2e"/><circle cx="320" cy="92" r="46" fill="#1c1e2e"/></g>
    <rect y="1560" width="1080" height="26" fill="#4a4a5a"/>${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${40+i*140}" y="1540" width="80" height="64" fill="#5a4632"/>`).join("")}`;
  S["metro-station"] = () => interior({ wall: "#2c3550", floor: "#1c2438", back: `
    <path d="M0 620 Q540 300 1080 620 V1080 H0Z" fill="#3d4a6e"/>
    ${[0,1,2,3].map(i=>`<path d="M${80+i*40} ${620-i*36} Q540 ${330-i*30} ${1000-i*40} ${620-i*36}" stroke="#8fd4f7" stroke-width="10" fill="none" opacity="${0.8-i*0.16}"/>`).join("")}
    <rect x="300" y="430" width="480" height="110" rx="28" fill="#17142c" stroke="#2ee6a8" stroke-width="8"/>${signText(540, 508, "METRO", 68, "#2ee6a8")}
    <g transform="translate(540 1180)"><rect x="-480" y="-220" width="960" height="300" rx="64" fill="#e8ecf7"/>
      ${windows(-430, -176, 860, 112, 8, 1, 0.92, 251)}
      <rect x="-480" y="-38" width="960" height="48" fill="#2ee6a8"/>
      ${[-300,0,300].map(x=>`<rect x="${x-58}" y="-176" width="116" height="256" rx="20" fill="#c7d2ea"/>`).join("")}</g>
    <rect y="1330" width="1080" height="34" fill="#FFD166"/>
    ${[0,1,2,3,4,5].map(i=>`<rect x="${60+i*180}" y="1420" width="120" height="26" rx="10" fill="#ffffff" opacity="0.55"/>`).join("")}` });
  S["seaport"] = () => `${sky("#2e7fd9", "#8fd4f7", "#ffe9c2")}${sun(880, 310, 68)}${clouds("#ffffff", 0.9, 252, 3)}
    <path d="M0 1360 H1080 V1920 H0Z" fill="#1c6ea8"/>
    <g transform="translate(500 1280)"><path d="M-470 60 L470 60 L380 190 L-380 190Z" fill="#33415e"/>
      ${[0,1,2].map(r=>[0,1,2,3].map(c=>`<rect x="${-420+c*220}" y="${-60-r*118}" width="200" height="104" rx="12" fill="${["#e63b4e","#2f7fe0","#1c9e57","#ffb020"][(c+r)%4]}"/>`).join("")).join("")}
      <rect x="360" y="-330" width="130" height="270" fill="#eef3fa"/>${windows(378,-306,94,180,2,3,0.8,253)}</g>
    <g stroke="#e08a00" stroke-width="26"><line x1="960" y1="1360" x2="960" y2="560"/><line x1="960" y1="560" x2="520" y2="560"/></g>
    <line x1="620" y1="560" x2="620" y2="720" stroke="#5a4632" stroke-width="9"/><rect x="530" y="720" width="180" height="104" fill="#8b7cf0"/>
    ${[0,1,2].map(i=>`<path d="M${60+i*360+Math.sin(t*1.3+i)*20} ${1620+i*90} q90 -28 180 0" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.8"/>`).join("")}`;
  S["ski-resort"] = () => `${sky("#5a8fd9", "#a8d8f7", "#eaf6ff")}${sun(880, 310, 66)}${clouds("#ffffff", 0.92, 254, 3)}
    <path d="M-80 1500 L360 520 L640 1080 L820 640 L1160 1500Z" fill="#eaf4ff"/>
    <path d="M360 520 L448 682 L388 724 L336 656 L282 700Z" fill="#ffffff"/>
    <path d="M120 1920 Q 620 1500 520 1180 Q 460 980 760 820" stroke="#ffffff" stroke-width="170" fill="none" stroke-linecap="round" opacity="0.95"/>
    <path d="M120 1920 Q 620 1500 520 1180" stroke="#b8d8f2" stroke-width="14" stroke-dasharray="50 40" fill="none"/>
    <line x1="140" y1="700" x2="940" y2="980" stroke="#5a6a85" stroke-width="10"/>
    ${[0,1,2].map(i=>{const p=(t*0.05+i/3)%1;const x=140+p*800,y=700+p*280;return `<g transform="translate(${f(x)} ${f(y)})"><line x1="0" y1="0" x2="0" y2="70" stroke="#33415e" stroke-width="10"/><rect x="-62" y="70" width="124" height="104" rx="22" fill="${["#e63b4e","#2f7fe0","#ffb020"][i]}"/><rect x="-44" y="88" width="88" height="52" rx="12" fill="#dff3ff"/></g>`}).join("")}
    ${houseShape(90, 1660, 280, "#fff3d6", "#8a5a3b")}${[330,760,970].map(x=>pine(x,1640,1,"#2c5e4a")).join("")}`;
  S["desert-town"] = () => `${sky("#f78a3b", "#ffb37a", "#ffe3c2")}${sun(540, 560, 116, "#FF9E3B")}${clouds("#ffd9c2", 0.75, 255, 2)}
    <path d="M0 1260 Q 360 1140 720 1240 T 1080 1220 V1920 H0Z" fill="#e8a84f"/>
    ${[["#f2d9b8",60,1500,300],["#ffe9c2",390,1440,280],["#f7c9a8",700,1510,310]].map(([w,x,y,ww])=>`<rect x="${x}" y="${y-ww*0.72}" width="${ww}" height="${ww*0.72}" rx="16" fill="${w}"/><rect x="${x-16}" y="${y-ww*0.72-34}" width="${ww+32}" height="40" rx="16" fill="#c97a4a"/><rect x="${x+ww*0.42}" y="${y-ww*0.4}" width="${ww*0.17}" height="${ww*0.4}" rx="40" fill="#7a4a2b"/><rect x="${x+ww*0.12}" y="${y-ww*0.58}" width="${ww*0.16}" height="${ww*0.2}" rx="30" fill="#ffe9a8"/><rect x="${x+ww*0.72}" y="${y-ww*0.58}" width="${ww*0.16}" height="${ww*0.2}" rx="30" fill="#ffe9a8"/>`).join("")}
    ${palm(180, 1620, 0.9)}${palm(920, 1660, 0.8)}
    <path d="M0 1680 Q 540 1580 1080 1680 V1920 H0Z" fill="#d98f35"/>`;
  S["lakeside-village"] = () => `${sky("#3a9ad9", "#a8e0f7", "#ffe9c2")}${sun(540, 780, 92, "#FFC93B")}${clouds("#ffffff", 0.9, 256, 3)}
    <path d="M-80 1160 L300 660 L560 1020 L780 720 L1160 1160Z" fill="#5b8a6e"/>
    ${houseShape(60, 1340, 270, "#fff3d6", "#c9573f")}${houseShape(380, 1300, 240, "#ffffff", "#3a6ea8")}${houseShape(680, 1350, 290, "#ffe3e3", "#2e9e4f")}
    <path d="M0 1400 Q 540 1330 1080 1400 V1920 H0Z" fill="#2f9ed9"/>
    <path d="M470 1400 L610 1400 L690 1920 L390 1920Z" fill="#ffb37a" opacity="0.42"/>
    ${boat(330, 1560, 0.9, "#8a5a3b")}${boat(790, 1640, 0.78, "#c9573f", "#ffe9a8")}
    ${[130,950].map(x=>pine(x,1440,0.95)).join("")}`;
  // ---- Expansion: buildings ----
  S["clock-tower"] = () => `${sky("#3a6ec9", "#8fd4f7", "#ffe9c2")}${sun(880, 320, 68)}${clouds("#ffffff", 0.9, 257, 3)}
    ${skyline(1500, ["#9db8d6","#b8c7e6"], 0.26, 258, 340, 700)}
    <rect x="420" y="560" width="240" height="940" fill="#e8dcc4"/>
    <path d="M390 580 L540 330 L690 580Z" fill="#7a4a2e"/>
    <rect x="532" y="250" width="16" height="100" fill="#8a5a3b"/><circle cx="540" cy="238" r="20" fill="#FFD166"/>
    <circle cx="540" cy="760" r="104" fill="#ffffff" stroke="#8a5a3b" stroke-width="16"/>
    ${[0,1,2,3].map(i=>{const a=i*Math.PI/2;return `<circle cx="${f(540+Math.cos(a)*78)}" cy="${f(760+Math.sin(a)*78)}" r="10" fill="#33415e"/>`}).join("")}
    <path d="M540 760 V690 M540 760 L596 792" stroke="#23233a" stroke-width="15" stroke-linecap="round"/>
    <path d="M492 1500 v-240 a48 58 0 0 1 96 0 v240Z" fill="#7a4a2b"/>
    ${windows(452, 960, 176, 300, 2, 3, 0.7, 259)}
    ${ground(1500, "#6e7a8a")}${tree(180, 1560, 0.9)}${tree(900, 1560, 0.9)}`;
  S["windmill"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(880, 310, 70)}${clouds("#ffffff", 0.92, 260, 3)}
    ${hills(1260, "#7ecb7e", "#3f9e57")}
    <path d="M0 1540 Q 540 1440 1080 1540 V1920 H0Z" fill="#e8c95c"/>
    ${[0,1,2,3,4,5].map(i=>`<path d="M${i*200-40} 1920 Q ${420+i*40} 1680 540 1560" stroke="#c9a83b" stroke-width="10" fill="none" opacity="0.7"/>`).join("")}
    <path d="M420 1500 L470 760 H610 L660 1500Z" fill="#f2e3d0"/>
    <path d="M440 780 L540 610 L640 780Z" fill="#8a5a3b"/>
    <g transform="rotate(${f(t*14)} 540 700)">${[0,1,2,3].map(i=>`<g transform="rotate(${i*90} 540 700)"><path d="M540 700 L586 700 L640 380 L560 380Z" fill="#ffffff" stroke="#c9bfa4" stroke-width="8"/></g>`).join("")}</g>
    <circle cx="540" cy="700" r="34" fill="#8a5a3b"/>
    <rect x="492" y="1260" width="96" height="240" rx="44" fill="#7a4a2b"/>
    ${tree(160, 1560, 0.95)}${tree(930, 1560, 0.9)}`;
  S["greenhouse"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(880, 310, 70)}${clouds("#ffffff", 0.92, 261, 3)}
    ${ground(1420, "#3f9e57")}
    <path d="M150 1420 V900 a390 390 0 0 1 780 0 V1420Z" fill="#dff6ff" opacity="0.82"/>
    <path d="M150 1420 V900 a390 390 0 0 1 780 0 V1420" stroke="#2e9e7a" stroke-width="20" fill="none"/>
    ${[300,450,630,780].map(x=>`<path d="M${x} 1420 V${760+Math.abs(x-540)*0.55}" stroke="#2e9e7a" stroke-width="12" opacity="0.8"/>`).join("")}
    <path d="M170 1080 Q540 940 910 1080" stroke="#2e9e7a" stroke-width="12" fill="none" opacity="0.8"/>
    ${[240,420,660,840].map((x,i)=>`<g transform="translate(${x} 1420)"><path d="M-56 0 H56 L40 96 H-40Z" fill="#c9573f"/>${tree(0, 6, 0.72, ["#1c9e57","#2ee6a8","#57b47e","#1c7a4d"][i])}</g>`).join("")}
    <rect x="486" y="1180" width="108" height="240" rx="50" fill="#ffffff" opacity="0.85"/>`;
  S["museum"] = () => `${sky("#3a9ad9", "#8fd4f7", "#e6f7ff")}${sun(900, 300, 64)}${clouds("#ffffff", 0.9, 262, 3)}
    <path d="M90 680 L540 440 L990 680Z" fill="#d9cfb2"/>
    <circle cx="540" cy="590" r="50" fill="#c9a83b"/>${signText(540, 614, "M", 56, "#ffffff")}
    <rect x="120" y="680" width="840" height="86" fill="#e8e0cc"/>
    ${[0,1,2,3,4,5].map(i=>`<rect x="${170+i*140}" y="766" width="62" height="520" rx="15" fill="#f7f0dd"/>`).join("")}
    <rect x="120" y="1286" width="840" height="76" fill="#d9cfb2"/>
    ${signText(540, 738, "MUSEUM", 54, "#8a7a52")}
    ${[0,1,2].map(i=>`<rect x="${180-i*56}" y="${1362+i*54}" width="${720+i*112}" height="54" fill="#c9bfa4"/>`).join("")}
    ${tree(90, 1560, 0.85)}${tree(990, 1560, 0.85)}`;
  S["art-gallery"] = () => interior({ wall: "#f2ead8", floor: "#c9bfa4", back: `
    ${signText(540, 300, "ART GALLERY", 68, "#8a6a3b")}
    ${[["#5bb8d9",110,420,300,380],["#ff8fb5",450,420,220,300],["#2ee6a8",710,420,280,380]].map(([c,x,y,w,h],i)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffffff" stroke="#8a6a3b" stroke-width="18"/>
      <circle cx="${x+w*0.68}" cy="${y+96}" r="42" fill="#FFD166"/>
      <path d="M${x+24} ${y+h-30} L${x+w*0.42} ${y+h*0.42} L${x+w*0.66} ${y+h*0.68} L${x+w-24} ${y+h-30}Z" fill="${c}"/>`).join("")}
    <rect x="330" y="1120" width="420" height="54" rx="24" fill="#8a5a3b"/>
    <rect x="380" y="1174" width="34" height="150" fill="#6e4a2e"/><rect x="666" y="1174" width="34" height="150" fill="#6e4a2e"/>
    ${[220,860].map(x=>`<g transform="translate(${x} 1240)"><rect x="-70" y="60" width="140" height="190" fill="#e8dcc4"/><circle cx="0" cy="-30" r="62" fill="#d9cfb2"/><path d="M-62 60 Q0 -60 62 60Z" fill="#c9bfa4"/></g>`).join("")}` });
  S["theatre"] = () => `${sky("#241a42", "#4a2a5e", "#7a3a5e")}${stars(60, 700, 263)}
    <rect x="110" y="620" width="860" height="820" rx="28" fill="#3d2436"/>
    <path d="M80 650 Q540 470 1000 650 L1000 760 L80 760Z" fill="#7a2e3e"/>
    ${signText(540, 700, "THEATRE", 84, "#FFD166")}
    ${Array.from({length:14},(_,i)=>`<circle cx="${130+i*64}" cy="800" r="17" fill="#FFD166" opacity="${0.45+0.55*Math.abs(Math.sin(t*3+i))}"/>`).join("")}
    <path d="M300 1440 V1020 a240 240 0 0 1 480 0 v420Z" fill="#17142c"/>
    <path d="M300 1440 V1020 a240 240 0 0 1 120 -208 V1440Z" fill="#c22e3e"/>
    <path d="M780 1440 V1020 a240 240 0 0 0 -120 -208 V1440Z" fill="#c22e3e"/>
    <circle cx="540" cy="1120" r="74" fill="#FFD166" opacity="0.92"/>
    ${ground(1440, "#241a2e")}${carShape(300, 1600, 0.95, "#23233a")}${carShape(790, 1600, 0.95, "#5a2e4a")}`;
  S["concert-hall"] = () => interior({ wall: "#2c2145", floor: "#1c1430", back: `
    ${[0,1,2,3,4].map(i=>`<path d="M${140+i*200} 1080 V420 a70 70 0 0 1 140 0 V1080Z" fill="#3d2f5e"/>`).join("")}
    <ellipse cx="540" cy="1240" rx="440" ry="150" fill="#8a5a3b"/>
    <ellipse cx="540" cy="1200" rx="440" ry="140" fill="#b07a45"/>
    ${[300,540,780].map((x,i)=>`<path d="M${x} 300 L${x-150} 1120 L${x+150} 1120Z" fill="${["#FFD166","#ff8fb5","#8fd4f7"][i]}" opacity="0.26"/>`).join("")}
    <g transform="translate(540 1010)">${(ICONS.note)("#FFD166")}</g>
    ${Array.from({length:36},(_,i)=>`<circle cx="${90+(i%12)*84}" cy="${1520+Math.floor(i/12)*110}" r="34" fill="#17142c"/>`).join("")}` });
  S["courthouse"] = () => `${sky("#3a8fd9", "#a8d8f7", "#eaf6ff")}${sun(180, 300, 64)}${clouds("#ffffff", 0.9, 264, 3)}
    <path d="M90 660 L540 420 L990 660Z" fill="#c9bfa4"/>
    <rect x="120" y="660" width="840" height="88" fill="#e8e0cc"/>
    ${signText(540, 722, "COURT", 58, "#6e5a3b")}
    ${[0,1,2,3,4,5].map(i=>`<rect x="${170+i*140}" y="748" width="64" height="540" rx="16" fill="#f7f0dd"/>`).join("")}
    <rect x="120" y="1288" width="840" height="78" fill="#d9cfb2"/>
    <g transform="translate(540 520)"><line x1="0" y1="-86" x2="0" y2="70" stroke="#8a6a2b" stroke-width="15"/><line x1="-116" y1="-56" x2="116" y2="-56" stroke="#8a6a2b" stroke-width="13"/>
      ${[-116,116].map(x=>`<path d="M${x} -56 L${x-52} 34 H${x+52}Z" fill="none" stroke="#8a6a2b" stroke-width="9"/><path d="M${x-62} 34 a62 34 0 0 0 124 0Z" fill="#c9a83b"/>`).join("")}</g>
    ${[0,1,2].map(i=>`<rect x="${180-i*56}" y="${1366+i*54}" width="${720+i*112}" height="54" fill="#b8ab90"/>`).join("")}
    ${tree(90, 1560, 0.85)}${tree(990, 1560, 0.85)}`;
  S["city-hall"] = () => `${sky("#2e8fd9", "#8fd4f7", "#e6f7ff")}${sun(900, 300, 66)}${clouds("#ffffff", 0.9, 265, 3)}
    ${building(90, 1440, 300, 640, "#d9c9a8", 0.4, 266)}${building(690, 1440, 300, 640, "#d9c9a8", 0.4, 267)}
    <rect x="380" y="700" width="320" height="740" fill="#f2e3d0"/>
    <path d="M350 720 L540 500 L730 720Z" fill="#8a5a3b"/>
    <rect x="532" y="380" width="16" height="140" fill="#8a5a3b"/><path d="M548 386 q74 -26 134 0 v66 q-60 -26 -134 0Z" fill="#2f7fe0"/>
    <circle cx="540" cy="830" r="76" fill="#ffffff" stroke="#8a5a3b" stroke-width="13"/>
    <path d="M540 830 V778 M540 830 L584 856" stroke="#23233a" stroke-width="12" stroke-linecap="round"/>
    ${signText(540, 1020, "CITY HALL", 56, "#8a5a2b")}
    <path d="M486 1440 v-230 a54 64 0 0 1 108 0 v230Z" fill="#7a4a2b"/>
    ${ground(1440, "#57b47e")}${tree(180, 1520, 0.9)}${tree(900, 1520, 0.9)}`;
  S["power-plant"] = () => `${sky("#8a9ab8", "#c9d6ee", "#ffe9c2")}${clouds("#dfe8f7", 0.9, 268, 4)}
    ${[300,700].map((x,i)=>`<path d="M${x-130} 1400 L${x-84} 700 H${x+84} L${x+130} 1400Z" fill="#c7d2ea"/><ellipse cx="${x}" cy="700" rx="84" ry="30" fill="#8d99b5"/>`+cloud(x+40,560,0.62,"#ffffff",0.94)+cloud(x+90,440,0.5,"#ffffff",0.85)).join("")}
    <rect x="60" y="1160" width="960" height="280" rx="20" fill="#a8b4c9"/>
    ${windows(110, 1210, 860, 180, 8, 2, 0.55, 269)}
    <g transform="translate(540 1010) scale(0.9)">${(ICONS.bolt)("#f2b705")}</g>
    ${ground(1440, "#6e7a8a")}
    ${[160,920].map(x=>`<path d="M${x} 1440 L${x+44} 1120 L${x+88} 1440 M${x-30} 1220 H${x+118}" stroke="#4a5568" stroke-width="15" fill="none"/>`).join("")}`;
  S["dam"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(880, 310, 68)}${clouds("#ffffff", 0.92, 270, 3)}
    <path d="M-80 1240 L280 700 L520 1040 L760 720 L1160 1240Z" fill="#4a7a5e"/>
    <path d="M120 1080 Q540 980 960 1080 L900 1560 H180Z" fill="#b8c4d4"/>
    ${[0,1,2,3,4].map(i=>`<path d="M${250+i*140} 1120 L${230+i*150} 1560" stroke="#8d99b5" stroke-width="16"/>`).join("")}
    <rect x="120" y="1040" width="840" height="54" rx="20" fill="#8d99b5"/>
    ${[330,540,750].map(x=>`<path d="M${x-56} 1560 q56 -190 112 0 q-56 54 -112 0Z" fill="#dff6ff" opacity="0.92"/>`).join("")}
    <path d="M0 1600 Q540 1520 1080 1600 V1920 H0Z" fill="#1c8fd9"/>
    ${[0,1,2].map(i=>`<path d="M${80+i*360+Math.sin(t*1.4+i)*22} ${1720+i*64} q90 -28 180 0" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.85"/>`).join("")}`;
  S["solar-farm"] = () => `${sky("#2e9ad9", "#8fe0f7", "#eafaff")}${sun(540, 420, 104)}${clouds("#ffffff", 0.9, 271, 3)}
    ${hills(1160, "#57b47e", "#2e9e4f")}
    ${[0,1,2].map(r=>[0,1,2,3].map(c=>{const x=70+c*250+r*36,y=1260+r*210,w=210+r*26;return `<g transform="translate(${x} ${y})"><path d="M0 0 L${w} -34 L${w+34} 66 L34 100Z" fill="#1c4a8f"/><path d="M${w/3} -12 L${w/3+12} 88 M${w*2/3} -24 L${w*2/3+12} 76 M12 34 L${w+16} 0" stroke="#8fd4f7" stroke-width="8"/><rect x="${w/2}" y="84" width="18" height="66" fill="#5a6a85"/></g>`}).join("")).join("")}`;
  S["wind-farm"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(880, 310, 68)}${clouds("#ffffff", 0.92, 272, 4)}
    ${hills(1240, "#7ecb7e", "#3f9e57")}
    ${[[240,1420,1],[560,1330,1.2],[870,1440,0.95]].map(([x,y,s],k)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0 L-10 -430 H10 L22 0Z" fill="#eef3fa"/>
      <g transform="rotate(${f(t*(26+k*7)+k*70)} 0 -440)">${[0,1,2].map(i=>`<path d="M0 -440 L26 -440 L12 -740 L-8 -740Z" fill="#ffffff" transform="rotate(${i*120} 0 -440)"/>`).join("")}</g>
      <circle cx="0" cy="-440" r="30" fill="#c7d2ea"/></g>`).join("")}
    <path d="M0 1620 Q540 1520 1080 1620 V1920 H0Z" fill="#2e9e4f"/>`;
  S["aquarium"] = () => interior({ wall: "#0d3a5e", floor: "#0a2c48", back: `
    <rect x="80" y="300" width="920" height="820" rx="60" fill="#1273b8" stroke="#8fd4f7" stroke-width="16"/>
    ${[0,1,2].map(i=>`<path d="M${260+i*260} 300 L${120+i*300} 1120 L${330+i*300} 1120 L${430+i*260} 300Z" fill="#bfeaff" opacity="0.13"/>`).join("")}
    ${[0,1,2,3].map(i=>{const dir=i%2?-1:1;const x=((240+i*230+dir*t*(40+i*8))%1100+1100)%1100;const y=520+i*150+Math.sin(t*1.5+i)*20;return `<g transform="translate(${f(x)} ${f(y)}) scale(${dir} 1)"><ellipse cx="0" cy="0" rx="74" ry="42" fill="${["#ffb020","#ff5f9e","#2ee6a8","#ff8a3d"][i]}"/><path d="M-66 0 L-120 -44 V44Z" fill="${["#ffb020","#ff5f9e","#2ee6a8","#ff8a3d"][i]}"/><circle cx="38" cy="-10" r="10" fill="#123"/></g>`}).join("")}
    <g transform="translate(790 920)"><ellipse cx="0" cy="0" rx="110" ry="74" fill="#2e9e6e"/><circle cx="124" cy="-28" r="40" fill="#57c98a"/><path d="M-46 58 Q-104 124 -160 106 M58 62 Q104 130 160 110" stroke="#2e9e6e" stroke-width="32" fill="none" stroke-linecap="round"/></g>
    ${[180,360,900].map((x,i)=>`<g transform="translate(${x} 1120)" stroke="${["#ff6b8f","#ff8a3d","#c96ae0"][i]}" stroke-width="28" fill="none" stroke-linecap="round"><path d="M0 0 Q-18 -110 8 -190"/><path d="M0 -76 Q-70 -120 -84 -190"/><path d="M0 -100 Q66 -146 76 -216"/></g>`).join("")}
    ${signText(540, 1280, "AQUARIUM", 66, "#8fd4f7")}` });

  // ---- Expansion: interiors ----
  const ROOMS2 = [
["dining-room", "Dining Room", "#f7ead8", "#b07a52", "dining", "#c9573f"],
["study-room", "Study Room", "#e6ecf7", "#a8b8cc", "study", "#2f7fe0"],
["balcony", "Balcony", "#a8d8f7", "#c9bfa4", "balcony", "#e63b8f"],
["rooftop", "Rooftop", "#2c2a5e", "#3d3550", "rooftop", "#ffb020"],
["courtyard", "Courtyard", "#ffe9c2", "#d9b878", "courtyard", "#2e9e4f"],
["home-garage", "Home Garage", "#dfe6f2", "#8d99b5", "garagein", "#e63b4e"],
["hotel-room", "Hotel Room", "#f2e3d0", "#8a6a52", "hotelroom", "#c9a83b"],
["hospital-ward", "Hospital Ward", "#eaf6ff", "#b8d8e8", "ward", "#e63b4e"],
["science-lab", "Science Lab", "#e6f7f2", "#a8c9bc", "lab", "#2ee6a8"],
["computer-lab", "Computer Lab", "#e6ecf7", "#8a9ab8", "complab", "#2f7fe0"],
["art-room", "Art Room", "#fff3e0", "#d9b878", "art", "#ff5f9e"],
["music-room", "Music Room", "#f2e8ff", "#8a6ab8", "music", "#7a3ae0"],
["play-area", "Play Area", "#ffe9f2", "#f2d9b8", "play", "#ffb020"],
["meeting-room", "Meeting Room", "#e6ecf7", "#a8b8cc", "meeting", "#33415e"],
["waiting-room", "Waiting Room", "#eaf6ff", "#b8c9d9", "waiting", "#1c9ed9"],
["nursery", "Nursery", "#fff0f7", "#f2d9e8", "nursery", "#ff8fb5"],
["dressing-room", "Dressing Room", "#fff0f7", "#d9b8c9", "dressing", "#e63b8f"],
["prayer-room", "Prayer Room", "#eafff6", "#2e7a5e", "prayer", "#1c8f7a"]
  ];
  for (const [id, , wall, floor, kind, ac] of ROOMS2) {
    S[id] = () => {
      const win = kind === "rooftop" || kind === "balcony" || kind === "courtyard" || kind === "prayer" ? "" : bigWindow(620, 270, 370, 470, "#aee3ff", kind === "hotelroom" || kind === "nursery");
      const P = {
        dining: `<ellipse cx="540" cy="1220" rx="400" ry="110" fill="#8a5a3b"/><ellipse cx="540" cy="1180" rx="400" ry="104" fill="#b07a45"/>
          ${[300,540,780].map(x=>`<circle cx="${x}" cy="1170" r="62" fill="#ffffff"/><circle cx="${x}" cy="1170" r="38" fill="#ffe9c2"/>`).join("")}
          ${[210,870].map(x=>`<rect x="${x-80}" y="1020" width="160" height="220" rx="40" fill="${ac}"/>`).join("")}
          <line x1="540" y1="240" x2="540" y2="520" stroke="#5a4632" stroke-width="12"/><path d="M430 620 L650 620 L590 510 H490Z" fill="#FFD166"/><circle cx="540" cy="650" r="110" fill="#FFD166" opacity="0.25"/>`,
        study: `${[0,1,2].map(r=>`<rect x="90" y="${340+r*220}" width="440" height="24" fill="#8a5a3b"/>`+Array.from({length:6},(_,i)=>`<rect x="${112+i*70}" y="${258+r*220}" width="52" height="82" rx="8" fill="${["#e63b4e","#2f7fe0","#2ee6a8","#ffb020","#8b7cf0","#ff8fb5"][(i+r)%6]}"/>`).join("")).join("")}
          <rect x="240" y="1140" width="600" height="52" rx="20" fill="#8a5a3b"/>
          <g transform="translate(540 1060) scale(1.15)">${(ICONS.book)(ac)}</g>
          <g transform="translate(900 1160)"><rect x="-12" y="0" width="24" height="220" fill="#33415e"/><path d="M-76 10 L76 10 L44 -110 L-44 -110Z" fill="#FFD166"/></g>`,
        balcony: `${sky("#f78a5c", "#ffb37a", "#ffe3c2")}${sun(540, 900, 110, "#FF9E3B")}
          ${skyline(1240, ["#8a5a6e","#6e4a5e"], 0.6, 280, 420, 820)}
          <rect y="1240" width="1080" height="680" fill="#c9bfa4"/>
          ${Array.from({length:11},(_,i)=>`<rect x="${40+i*102}" y="1080" width="20" height="300" fill="#5a4632"/>`).join("")}
          <rect y="1060" width="1080" height="34" fill="#5a4632"/>
          ${[180,900].map(x=>`<g transform="translate(${x} 1380)"><path d="M-70 0 H70 L52 120 H-52Z" fill="#c9573f"/>${tree(0,10,0.66)}</g>`).join("")}
          <g transform="translate(540 1460)"><ellipse cx="0" cy="0" rx="150" ry="38" fill="#ffffff"/><rect x="-14" y="0" width="28" height="150" fill="#8a5a3b"/><circle cx="-44" cy="-52" r="30" fill="#ffb020"/></g>`,
        rooftop: `${sky("#141b42", "#2c2a5e", "#5a3a6e")}${stars(110, 900, 281)}${moon(880, 320, 62)}
          ${skyline(1260, ["#1c2450","#232c5e"], 0.8, 282, 420, 860)}
          <rect y="1260" width="1080" height="660" fill="#3d3550"/>
          <path d="M60 1020 Q540 1180 1020 1020" stroke="#8a6a52" stroke-width="8" fill="none"/>
          ${Array.from({length:11},(_,i)=>{const x=90+i*92,y=1036+Math.sin(i/10*Math.PI)*104;return `<circle cx="${x}" cy="${f(y)}" r="20" fill="#FFD166" opacity="${0.55+0.45*Math.abs(Math.sin(t*2.4+i))}"/>`}).join("")}
          ${[220,540,860].map(x=>`<g transform="translate(${x} 1520)"><path d="M-90 0 H90 L66 130 H-66Z" fill="#c9573f"/>${tree(0,8,0.78)}</g>`).join("")}
          <rect x="330" y="1640" width="420" height="90" rx="40" fill="#5a2e4a"/>`,
        courtyard: `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(880, 310, 68)}
          ${building(40, 1240, 260, 720, "#f2d9b8", 0.4, 283)}${building(780, 1240, 260, 720, "#f2d9b8", 0.4, 284)}
          <path d="M300 1240 L380 760 H700 L780 1240Z" fill="#ffe9c2"/>
          ${ground(1240, "#d9b878")}<ellipse cx="540" cy="1520" rx="330" ry="130" fill="#8fd4f7"/>
          <g transform="translate(540 1400)"><rect x="-24" y="-120" width="48" height="180" fill="#c7d2ea"/>
          ${[-70,-34,0,34,70].map((dx,i)=>`<path d="M0 -130 Q ${dx*2.1} ${-260-Math.abs(dx)} ${dx*3} ${-10+Math.sin(t*3+i)*12}" stroke="#a8e0f7" stroke-width="12" fill="none" stroke-linecap="round"/>`).join("")}</g>
          ${tree(170, 1460, 0.95)}${tree(910, 1460, 0.95)}`,
        garagein: `<rect x="140" y="420" width="800" height="560" rx="24" fill="#c7d2ea"/>
          ${[0,1,2,3,4].map(i=>`<rect x="140" y="${500+i*104}" width="800" height="16" fill="#8d99b5"/>`).join("")}
          ${[0,1,2].map(r=>`<rect x="90" y="${1080+r*130}" width="300" height="22" fill="#8a5a3b"/>`+[0,1,2].map(i=>`<rect x="${112+i*96}" y="${1000+r*130}" width="72" height="80" rx="12" fill="${["#e63b4e","#ffb020","#2f7fe0"][(i+r)%3]}"/>`).join("")).join("")}
          ${carShape(680, 1400, 1.35, ac)}
          ${[880,970].map(x=>`<circle cx="${x}" cy="1620" r="64" fill="#1c1e2e"/><circle cx="${x}" cy="1620" r="30" fill="#8d99b5"/>`).join("")}`,
        hotelroom: `${bigWindow(300, 250, 480, 540, "#141b42", true)}
          <rect x="130" y="1100" width="820" height="320" rx="58" fill="#ffffff"/>
          <rect x="130" y="1100" width="820" height="118" rx="58" fill="#f7f0dd"/>
          <rect x="190" y="1020" width="280" height="140" rx="48" fill="#ffffff"/><rect x="610" y="1020" width="280" height="140" rx="48" fill="#ffffff"/>
          <path d="M130 1280 Q540 1180 950 1280 V1420 H130Z" fill="${ac}"/>
          ${[150,930].map(x=>`<g transform="translate(${x} 1100)"><rect x="-66" y="150" width="132" height="170" fill="#5a4632"/><path d="M-62 160 L62 160 L36 44 L-36 44Z" fill="#FFD166"/><circle cx="0" cy="112" r="82" fill="#FFD166" opacity="0.26"/></g>`).join("")}
          <ellipse cx="540" cy="1620" rx="400" ry="96" fill="#e8dcc4"/>`,
        ward: `${[170,540,910].map(x=>`<g transform="translate(${x} 1180)"><rect x="-150" y="-60" width="300" height="170" rx="36" fill="#ffffff" stroke="#b8d8e8" stroke-width="10"/>
          <rect x="-150" y="-60" width="300" height="66" rx="32" fill="#dff3ff"/><rect x="-128" y="-128" width="150" height="84" rx="34" fill="#ffffff" stroke="#b8d8e8" stroke-width="8"/>
          <rect x="-120" y="110" width="26" height="90" fill="#8d99b5"/><rect x="94" y="110" width="26" height="90" fill="#8d99b5"/></g>`).join("")}
          <g transform="translate(540 620) scale(1.1)">${(ICONS.cross)(ac)}</g>
          ${[300,780].map(x=>`<line x1="${x}" y1="760" x2="${x}" y2="1080" stroke="#8d99b5" stroke-width="12"/><rect x="${x-36}" y="790" width="72" height="110" rx="20" fill="#dff6ff" stroke="#8fd4f7" stroke-width="8"/>`).join("")}`,
        lab: `${[220,540,860].map((x,i)=>`<g transform="translate(${x} 1080)">
          <path d="M-34 -240 h68 v110 l92 210 q14 44 -34 44 h-184 q-48 0 -34 -44 l92 -210Z" fill="#dff6ff" stroke="#8fd4c9" stroke-width="11"/>
          <path d="M-84 30 Q0 -22 84 30 L112 96 Q124 124 92 124 H-92 Q-124 124 -112 96Z" fill="${["#2ee6a8","#ff8fb5","#5bb8d9"][i]}" opacity="0.85"/>
          ${[0,1,2].map(j=>`<circle cx="${-40+j*42}" cy="${66-((t*44+j*36)%70)}" r="${11+j*4}" fill="#ffffff" opacity="0.85"/>`).join("")}</g>`).join("")}
          <rect x="90" y="1260" width="900" height="52" rx="20" fill="#5a7a6e"/>
          ${[0,1,2].map(i=>`<rect x="${150+i*300}" y="560" width="220" height="150" rx="18" fill="#ffffff" stroke="#b8d8c9" stroke-width="9"/><path d="M${186+i*300} 650 h148 M${186+i*300} 604 h96" stroke="${ac}" stroke-width="13" stroke-linecap="round"/>`).join("")}`,
        complab: `${[0,1].map(r=>[0,1,2].map(c=>`<g transform="translate(${220+c*330} ${980+r*360})">
          <rect x="-150" y="60" width="300" height="40" rx="16" fill="#5a6a85"/>
          <rect x="-104" y="-110" width="208" height="146" rx="18" fill="#23233a"/><rect x="-88" y="-94" width="176" height="114" fill="${["#8fd4f7","#2ee6a8","#ffb3d9"][(c+r)%3]}"/>
          <rect x="-18" y="36" width="36" height="30" fill="#4a4a5a"/></g>`).join("")).join("")}
          <rect x="240" y="360" width="600" height="300" rx="24" fill="#23233a"/><rect x="268" y="388" width="544" height="244" fill="#1c3a5e"/>
          <path d="M330 560 L470 470 L590 530 L750 440" stroke="#2ee6a8" stroke-width="15" fill="none" stroke-linecap="round"/>`,
        art: `<g transform="translate(360 900)"><path d="M0 -330 L-190 430 M0 -330 L190 430 M0 -330 V430" stroke="#8a5a3b" stroke-width="26" stroke-linecap="round"/>
          <rect x="-230" y="-360" width="460" height="430" rx="20" fill="#ffffff" stroke="#c9bfa4" stroke-width="14"/>
          <circle cx="110" cy="-240" r="58" fill="#FFD166"/><path d="M-200 50 L-60 -150 L60 -20 L140 -110 L210 50Z" fill="#57b47e"/></g>
          ${[0,1,2,3,4,5].map(i=>`<rect x="${760+(i%3)*86}" y="${980+Math.floor(i/3)*190}" width="62" height="150" rx="16" fill="${["#e63b4e","#ffb020","#2f7fe0","#2ee6a8","#ff8fb5","#8b7cf0"][i]}"/>`).join("")}
          <ellipse cx="800" cy="1420" rx="150" ry="104" fill="#e8d9b8"/>${[0,1,2,3].map(i=>`<circle cx="${740+i*42}" cy="${1390+(i%2)*52}" r="27" fill="${["#e63b4e","#ffb020","#2f7fe0","#2ee6a8"][i]}"/>`).join("")}`,
        music: `<g transform="translate(380 1120)"><path d="M-260 190 L180 190 L300 60 Q330 -40 190 -60 L-60 -60 Q-260 -60 -260 60Z" fill="#23233a"/>
          <path d="M-260 -60 L180 -60 L300 -330 L-160 -330Z" fill="#17142c"/>
          ${Array.from({length:10},(_,i)=>`<rect x="${-226+i*46}" y="96" width="38" height="94" fill="#ffffff"/>`).join("")}
          <rect x="-200" y="190" width="34" height="170" fill="#17142c"/><rect x="190" y="190" width="34" height="170" fill="#17142c"/></g>
          <g transform="translate(820 760) scale(1.25)">${(ICONS.note)(ac)}</g>
          <g transform="translate(850 1260) rotate(24)"><ellipse cx="0" cy="60" rx="104" ry="128" fill="#e8a33b"/><circle cx="0" cy="40" r="42" fill="#5a3a24"/><rect x="-24" y="-260" width="48" height="250" rx="16" fill="#8a5a3b"/></g>`,
        play: `<path d="M120 1380 L420 900 L560 900 L380 1380Z" fill="#ff5f6d"/>
          <rect x="400" y="820" width="220" height="560" rx="30" fill="#5bb8d9"/>
          ${[0,1,2,3].map(i=>`<rect x="400" y="${940+i*118}" width="220" height="26" fill="#ffffff" opacity="0.75"/>`).join("")}
          <circle cx="830" cy="1280" r="130" fill="#ffb020"/><path d="M724 1200 q106 80 212 0 M724 1360 q106 -80 212 0" stroke="#e08a00" stroke-width="15" fill="none"/>
          ${[0,1,2,3].map(i=>`<rect x="${150+i*170}" y="1520" width="132" height="132" rx="22" fill="${["#e63b4e","#2f7fe0","#2ee6a8","#ffb020"][i]}"/>${signText(216+i*170,1612,"ABCD"[i],76,"#ffffff")}`).join("")}
          <path d="M60 360 Q540 520 1020 360" stroke="#c98ab8" stroke-width="9" fill="none"/>
          ${Array.from({length:9},(_,i)=>{const x=110+i*108,y=382+Math.sin(i/8*Math.PI)*86;return `<path d="M${x-44} ${f(y)} H${x+44} L${x} ${f(y+92)}Z" fill="${["#ff5f9e","#ffb020","#2ee6a8","#5b8def"][i%4]}"/>`}).join("")}`,
        meeting: `<ellipse cx="540" cy="1240" rx="430" ry="150" fill="#8a5a3b"/><ellipse cx="540" cy="1200" rx="430" ry="142" fill="#b07a45"/>
          ${[220,420,660,860].map(x=>`<rect x="${x-72}" y="1010" width="144" height="190" rx="44" fill="${ac}"/>`).join("")}
          <rect x="250" y="330" width="580" height="350" rx="26" fill="#ffffff" stroke="#b8c7e6" stroke-width="12"/>
          <path d="M330 580 L470 470 L590 540 L750 430" stroke="#1c9e57" stroke-width="16" fill="none" stroke-linecap="round"/>
          ${[0,1,2].map(i=>`<rect x="${330+i*170}" y="${600-(i+1)*52}" width="96" height="${(i+1)*52}" fill="${["#5bb8d9","#ffb020","#2ee6a8"][i]}" opacity="0.75"/>`).join("")}
          ${[400,680].map(x=>`<rect x="${x-62}" y="1100" width="124" height="84" rx="14" fill="#23233a"/><rect x="${x-50}" y="1112" width="100" height="60" fill="#8fd4f7"/>`).join("")}`,
        waiting: `${[0,1,2,3].map(i=>`<g transform="translate(${190+i*240} 1180)"><rect x="-92" y="-190" width="184" height="230" rx="44" fill="${ac}"/><rect x="-104" y="30" width="208" height="64" rx="30" fill="${ac}" opacity="0.82"/><rect x="-78" y="94" width="24" height="120" fill="#5a6a85"/><rect x="54" y="94" width="24" height="120" fill="#5a6a85"/></g>`).join("")}
          <circle cx="540" cy="520" r="120" fill="#ffffff" stroke="#b8c9d9" stroke-width="15"/>
          <path d="M540 520 V440 M540 520 L606 556" stroke="#23233a" stroke-width="15" stroke-linecap="round"/>
          <rect x="120" y="760" width="300" height="190" rx="20" fill="#ffffff" stroke="#b8c9d9" stroke-width="10"/>
          <path d="M170 850 h200 M170 900 h140" stroke="${ac}" stroke-width="14" stroke-linecap="round"/>
          <g transform="translate(920 1240)"><path d="M-62 180 H62 L44 60 H-44Z" fill="#c9573f"/>${tree(0,70,0.72)}</g>`,
        nursery: `${bigWindow(620, 280, 370, 470, "#141b42", true)}
          <g transform="translate(360 1180)"><rect x="-260" y="-180" width="520" height="330" rx="36" fill="#ffffff" stroke="#f2b8d0" stroke-width="14"/>
          ${Array.from({length:9},(_,i)=>`<rect x="${-228+i*56}" y="-180" width="22" height="330" fill="#f7c9dc"/>`).join("")}
          <rect x="-260" y="96" width="520" height="72" rx="30" fill="#ffb3d9"/>
          <circle cx="-110" cy="20" r="56" fill="#f2c9a0"/><path d="M-166 6 Q-110 -62 -54 6 L-60 44 Q-110 16 -160 44Z" fill="#5a3a24"/></g>
          <line x1="800" y1="820" x2="800" y2="980" stroke="#c98ab8" stroke-width="9"/>
          ${[0,1,2,3].map(i=>{const a=t*0.7+i*Math.PI/2;return `<circle cx="${f(800+Math.cos(a)*104)}" cy="${f(1040+Math.sin(a)*30)}" r="34" fill="${["#ff8fb5","#FFD166","#8fd4f7","#2ee6a8"][i]}"/>`}).join("")}
          <ellipse cx="540" cy="1640" rx="400" ry="100" fill="#f7c9dc"/>`,
        dressing: `${[240,540,840].map(x=>`<rect x="${x-104}" y="420" width="208" height="620" rx="104" fill="#ffe3f2" stroke="${ac}" stroke-width="13"/>
          ${Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return `<circle cx="${f(x+Math.cos(a)*118)}" cy="${f(730+Math.sin(a)*330)}" r="17" fill="#FFD166" opacity="${0.5+0.5*Math.abs(Math.sin(t*2.6+i))}"/>`}).join("")}`).join("")}
          <rect x="140" y="1220" width="800" height="52" rx="22" fill="#c98ab8"/>
          ${[0,1,2,3,4,5].map(i=>`<rect x="${200+i*130}" y="1120" width="54" height="100" rx="16" fill="${["#e63b8f","#ffb020","#5bb8d9","#2ee6a8","#8b7cf0","#ff8fb5"][i]}"/>`).join("")}
          <ellipse cx="540" cy="1560" rx="380" ry="96" fill="#f7c9dc"/>`,
        prayer: `<path d="M290 1420 V760 a250 250 0 0 1 500 0 V1420Z" fill="#ffffff" opacity="0.72"/>
          <path d="M340 1420 V800 a200 200 0 0 1 400 0 V1420Z" fill="#dff6ec"/>
          <circle cx="540" cy="700" r="86" fill="#FFD166" opacity="0.9"/><circle cx="540" cy="700" r="150" fill="#FFD166" opacity="0.24"/>
          <path d="M240 1620 L840 1620 L760 1420 H320Z" fill="${ac}"/>
          <path d="M330 1560 L750 1560 L700 1460 H380Z" fill="#ffffff" opacity="0.35"/>
          ${[220,860].map(x=>`<g transform="translate(${x} 1280)"><rect x="-14" y="0" width="28" height="190" fill="#8a6a3b"/><circle cx="0" cy="-44" r="42" fill="#FFD166"/><circle cx="0" cy="-44" r="84" fill="#FFD166" opacity="0.28"/></g>`).join("")}
          ${tree(140, 1460, 0.8)}${tree(940, 1460, 0.8)}`,
      };
      if (kind === "balcony" || kind === "rooftop" || kind === "courtyard") return P[kind];
      return interior({ wall, floor, back: win + (P[kind] || "") });
    };
  }

  // ---- Expansion: nature ----
  const flowerField = (cols, head) => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(880, 310, 70)}${clouds("#ffffff", 0.92, 290, 3)}
    ${hills(1120, "#57b47e", "#2e9e4f")}
    <path d="M0 1400 Q540 1300 1080 1400 V1920 H0Z" fill="#3f9e57"/>
    ${Array.from({length:64},(_,i)=>{const x=30+rnd(i,291)*1020,y=1400+rnd(i,292)*470,sc=0.6+rnd(i,293)*0.9;
      return `<g transform="translate(${f(x)} ${f(y)}) scale(${f(sc)})"><line x1="0" y1="0" x2="0" y2="-72" stroke="#1c7a3d" stroke-width="9"/>${head(cols[i%cols.length])}</g>`}).join("")}`;
  const tulipHead = (c) => `<path d="M-30 -72 Q-34 -142 0 -118 Q34 -142 30 -72 Q16 -42 0 -42 Q-16 -42 -30 -72Z" fill="${c}"/>`;
  const sunHead = () => `${Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2;return `<ellipse cx="${f(Math.cos(a)*44)}" cy="${f(-96+Math.sin(a)*44)}" rx="30" ry="17" fill="#ffb020" transform="rotate(${f(a*180/Math.PI)} ${f(Math.cos(a)*44)} ${f(-96+Math.sin(a)*44)})"/>`}).join("")}<circle cx="0" cy="-96" r="38" fill="#6e4a1f"/>`;
  S["tulip-field"] = () => flowerField(["#ff5f6d","#ffb020","#ff8fb5","#ffffff"], tulipHead);
  S["sunflower-field"] = () => flowerField(["#ffb020"], sunHead);
  S["lavender-field"] = () => flowerField(["#8b7cf0","#a88fe8","#7a68d9"], (c)=>`<ellipse cx="0" cy="-104" rx="24" ry="52" fill="${c}"/><ellipse cx="-24" cy="-80" rx="17" ry="38" fill="${c}" opacity="0.8"/><ellipse cx="24" cy="-80" rx="17" ry="38" fill="${c}" opacity="0.8"/>`);
  S["meadow"] = () => flowerField(["#ff5f9e","#ffb020","#ffffff","#ff8fb5"], (c)=>`<circle cx="0" cy="-92" r="27" fill="${c}"/><circle cx="0" cy="-92" r="12" fill="#fff3cf"/>`);
  S["wheat-field"] = () => `${sky("#f7a83b", "#ffc95c", "#ffe9c2")}${sun(540, 560, 118, "#FF9E3B")}${clouds("#ffd9c2", 0.8, 294, 3)}
    ${hills(1200, "#d9b85c", "#b89a3d")}
    <path d="M0 1460 Q540 1360 1080 1460 V1920 H0Z" fill="#e8c95c"/>
    ${Array.from({length:70},(_,i)=>{const x=20+rnd(i,295)*1040,y=1460+rnd(i,296)*430,h=110+rnd(i,297)*90;
      return `<g transform="translate(${f(x)} ${f(y)})"><path d="M0 0 Q ${Math.sin(t*1.6+i)*10} ${-h*0.6} ${Math.sin(t*1.6+i)*16} ${-h}" stroke="#c9a83b" stroke-width="8" fill="none"/>
      ${[0,1,2,3].map(j=>`<ellipse cx="${f(Math.sin(t*1.6+i)*16+(j%2?16:-16))}" cy="${f(-h+14+j*26)}" rx="15" ry="26" fill="#e8b83b" transform="rotate(${j%2?32:-32} ${f(Math.sin(t*1.6+i)*16)} ${f(-h+14+j*26)})"/>`).join("")}</g>`}).join("")}
    <g transform="translate(860 1280)"><rect x="-120" y="-150" width="240" height="170" rx="16" fill="#c22e3e"/><path d="M-140 -140 L0 -270 L140 -140Z" fill="#8a2432"/></g>`;
  S["river"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(880, 310, 70)}${clouds("#ffffff", 0.92, 298, 3)}
    ${hills(1080, "#57b47e", "#2e9e4f")}
    <path d="M330 1920 Q 760 1620 480 1400 Q 240 1210 620 1080" stroke="#2f9ed9" stroke-width="230" fill="none" stroke-linecap="round"/>
    <path d="M330 1920 Q 760 1620 480 1400" stroke="#8fd4f7" stroke-width="34" fill="none" opacity="0.75"/>
    ${[120,300,790,960].map((x,i)=>tree(x,1320+(i%2)*180,1.05-(i%2)*0.2)).join("")}
    ${[0,1,2].map(i=>`<ellipse cx="${300+i*240}" cy="${1620+i*90}" rx="66" ry="34" fill="#8d99b5"/>`).join("")}
    ${boat(620, 1500, 0.72, "#c9573f")}`;
  S["pond"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(180, 310, 68)}${clouds("#ffffff", 0.92, 299, 3)}
    ${ground(1120, "#3f9e57")}
    ${[110,300,790,970].map((x,i)=>tree(x,1300+(i%2)*80,1.1-(i%2)*0.2)).join("")}
    <ellipse cx="540" cy="1580" rx="470" ry="240" fill="#2f9ed9"/>
    <ellipse cx="540" cy="1560" rx="400" ry="196" fill="#3ab0e8"/>
    ${[300,540,780].map((x,i)=>`<g transform="translate(${x} ${1500+i*90})"><ellipse cx="0" cy="0" rx="86" ry="36" fill="#2e9e4f"/><path d="M0 0 L66 -22 L78 8Z" fill="#3ab0e8"/><circle cx="-24" cy="-34" r="27" fill="#ff8fb5"/></g>`).join("")}
    <g transform="translate(700 1440)"><ellipse cx="0" cy="0" rx="74" ry="46" fill="#ffffff"/><circle cx="76" cy="-44" r="34" fill="#ffffff"/><path d="M104 -44 L150 -30 L104 -16Z" fill="#ffb020"/><circle cx="86" cy="-54" r="8" fill="#123"/></g>
    ${[0,1,2].map(i=>`<ellipse cx="${300+i*240}" cy="${1660+i*60}" rx="${90+i*30}" ry="26" fill="none" stroke="#ffffff" stroke-width="8" opacity="${0.7-i*0.18}"/>`).join("")}`;
  S["cliff"] = () => `${sky("#2e8fd9", "#a8e0f7", "#ffe9c2")}${sun(880, 320, 72)}${clouds("#ffffff", 0.92, 300, 4)}
    <path d="M560 1920 L640 700 L900 560 L1080 760 V1920Z" fill="#8a6a52"/>
    <path d="M640 700 L900 560 L1080 760 L1080 980 L760 860Z" fill="#a8845e"/>
    <path d="M0 1920 V1240 Q 300 1160 560 1240 L620 1920Z" fill="#1c8fd9"/>
    ${[0,1,2].map(i=>`<path d="M${40+i*180+Math.sin(t*1.4+i)*18} ${1420+i*150} q80 -26 160 0" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.85"/>`).join("")}
    <path d="M620 760 Q 820 660 1020 740" stroke="#57b47e" stroke-width="54" fill="none" stroke-linecap="round"/>
    ${pine(820, 760, 0.95)}${pine(960, 820, 0.8)}
    <g transform="translate(300 1180)"><path d="M-90 40 L90 40 L56 96 L-56 96Z" fill="#c9573f"/><rect x="-6" y="-120" width="12" height="160" fill="#7a4a2b"/><path d="M8 -120 L8 26 L96 26Z" fill="#ffffff"/></g>`;
  S["cave"] = () => `<rect width="1080" height="1920" fill="#17142c"/>
    <path d="M120 1920 V900 a420 520 0 0 1 840 0 V1920Z" fill="#2c2440"/>
    <path d="M230 1920 V980 a310 400 0 0 1 620 0 V1920Z" fill="#0d0a1e"/>
    ${[300,470,640,790].map((x,i)=>`<path d="M${x-54} 620 L${x} ${900+((i*67)%180)} L${x+54} 620Z" fill="#4a3f66"/>`).join("")}
    ${[260,520,800].map((x,i)=>`<path d="M${x-70} 1920 L${x} ${1560+((i*53)%120)} L${x+70} 1920Z" fill="#3d3358"/>`).join("")}
    ${[200,380,700,880].map((x,i)=>`<g transform="translate(${x} 1640)"><path d="M0 0 L44 -190 L88 0Z" fill="${["#5bb8d9","#8b7cf0","#2ee6a8","#ff8fb5"][i]}" opacity="0.92"/><path d="M44 -190 L88 0 L44 0Z" fill="#ffffff" opacity="0.35"/><circle cx="44" cy="-90" r="66" fill="${["#5bb8d9","#8b7cf0","#2ee6a8","#ff8fb5"][i]}" opacity="${0.22+0.14*Math.abs(Math.sin(t*2+i))}"/></g>`).join("")}
    <ellipse cx="540" cy="1780" rx="360" ry="84" fill="#1c3a5e"/>
    ${Array.from({length:26},(_,i)=>`<circle cx="${f(160+rnd(i,301)*760)}" cy="${f(700+rnd(i,302)*900)}" r="5" fill="#a8ffd8" opacity="${0.3+0.6*Math.abs(Math.sin(t*2.2+i))}"/>`).join("")}`;
  S["bamboo-forest"] = () => `${sky("#b8e6c9", "#dff6e2", "#f2fff2")}${sun(540, 330, 78, "#FFF3B0")}
    ${ground(1420, "#2e7a4d")}
    ${Array.from({length:15},(_,i)=>{const x=30+i*74,h=1180+((i*83)%360),w=34+(i%3)*8;
      return `<g transform="translate(${x} 1560) rotate(${f(Math.sin(t*0.9+i)*1.6)})"><rect x="${-w/2}" y="${-h}" width="${w}" height="${h}" rx="${w/2}" fill="${i%2?"#2e9e57":"#37b56a"}"/>
      ${[0,1,2,3,4].map(j=>`<rect x="${-w/2}" y="${-h+180+j*220}" width="${w}" height="16" fill="#1c7a3d"/>`).join("")}
      ${[0,1,2].map(j=>`<ellipse cx="${(j%2?64:-64)}" cy="${-h+140+j*240}" rx="72" ry="24" fill="#57c98a" transform="rotate(${j%2?-28:28} ${(j%2?64:-64)} ${-h+140+j*240})"/>`).join("")}</g>`}).join("")}
    <path d="M400 1920 Q 510 1700 540 1560 Q 580 1700 690 1920Z" fill="#d9c9a3"/>`;
  S["cherry-blossom"] = () => `${sky("#f7c9dc", "#ffe3f0", "#fff2f7")}${sun(880, 320, 70, "#FFD9A8")}${clouds("#ffffff", 0.9, 303, 3)}
    ${ground(1300, "#7ecb8f")}
    <path d="M380 1920 Q 500 1620 540 1400 Q 590 1620 710 1920Z" fill="#f2d9e8"/>
    ${[170,540,910].map((x,i)=>tree(x,1420+(i%2)*90,1.45-(i%2)*0.25,"#ffb3d1","#5a3a42")).join("")}
    ${Array.from({length:64},(_,i)=>{const x=(rnd(i,304)*1120+Math.sin(t*1.2+i)*50+1080)%1080;const y=(rnd(i,305)*1650+t*(52+rnd(i,306)*64))%1800+80;
      return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="19" ry="12" fill="${["#ffb3d1","#ff8fb5","#ffd9e8"][i%3]}" transform="rotate(${f(t*54+i*40)} ${f(x)} ${f(y)})" opacity="0.94"/>`}).join("")}`;
  S["orchard"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(880, 310, 70)}${clouds("#ffffff", 0.92, 307, 3)}
    ${hills(1120, "#7ecb7e", "#3f9e57")}
    ${[0,1,2].map(r=>[0,1,2,3].map(c=>{const x=150+c*260+(r%2)*70,y=1340+r*230;
      return tree(x,y,1.02-r*0.08,"#2e9e4f")+Array.from({length:8},(_,i)=>`<circle cx="${x-70+(i%4)*46}" cy="${y-250+Math.floor(i/4)*76}" r="19" fill="${r%2?"#ffb020":"#e63b4e"}"/>`).join("")}).join("")).join("")}
    <path d="M430 1920 Q 520 1680 540 1460 Q 570 1680 670 1920Z" fill="#d9b878"/>`;
  S["coral-reef"] = () => `${sky("#0d5e8f", "#128fd9", "#2ab0e8")}
    ${[0,1,2,3].map(i=>`<path d="M${220+i*220} 0 L${60+i*260} 1500 L${260+i*260} 1500 L${380+i*220} 0Z" fill="#bfeaff" opacity="0.13"/>`).join("")}
    <path d="M0 1640 Q 360 1540 720 1620 T 1080 1600 V1920 H0Z" fill="#f2ddab"/>
    ${[110,300,520,780,960].map((x,i)=>`<g transform="translate(${x} 1760)" stroke="${["#ff6b8f","#ff8a3d","#c96ae0","#ff5f6d","#ffb020"][i]}" stroke-width="34" fill="none" stroke-linecap="round">
      <path d="M0 0 Q -24 -150 12 -260"/><path d="M0 -104 Q -92 -160 -110 -260"/><path d="M0 -140 Q 88 -196 102 -300"/></g>`).join("")}
    ${[0,1,2,3,4,5].map(i=>{const dir=i%2?-1:1;const x=((rnd(i,308)*1300+dir*t*(44+i*8))%1400+1400)%1400-160;const y=380+i*190+Math.sin(t*1.6+i)*24;
      return `<g transform="translate(${f(x)} ${f(y)}) scale(${dir} 1)"><ellipse cx="0" cy="0" rx="72" ry="42" fill="${["#ffb020","#ff5f9e","#2ee6a8","#8fd4f7","#ff8a3d","#c96ae0"][i]}"/><path d="M-64 0 L-116 -42 V42Z" fill="${["#ffb020","#ff5f9e","#2ee6a8","#8fd4f7","#ff8a3d","#c96ae0"][i]}"/><circle cx="36" cy="-10" r="10" fill="#123"/></g>`}).join("")}
    ${Array.from({length:36},(_,i)=>{const x=rnd(i,309)*1080;const y=1920-((rnd(i,310)*1920+t*(64+rnd(i,311)*76))%1920);return `<circle cx="${f(x)}" cy="${f(y)}" r="${4+rnd(i,312)*10}" fill="none" stroke="#dff6ff" stroke-width="4" opacity="0.75"/>`}).join("")}`;
  S["deep-sea"] = () => `${sky("#02061c", "#04102e", "#0a2450")}
    ${Array.from({length:70},(_,i)=>`<circle cx="${f(rnd(i,313)*1080)}" cy="${f(rnd(i,314)*1800)}" r="${3+rnd(i,315)*5}" fill="#a8ffd8" opacity="${0.25+0.65*Math.abs(Math.sin(t*2+i))}"/>`).join("")}
    ${[300,760].map((x,i)=>`<g transform="translate(${x} ${760+i*420}) scale(${i?-1:1} 1)">
      <path d="M-190 0 Q-60 -96 110 -62 Q210 -36 236 0 Q210 36 110 62 Q-60 96 -190 0Z" fill="#2c3a5e"/>
      <path d="M-178 0 L-262 -76 V76Z" fill="#2c3a5e"/>
      <circle cx="150" cy="-18" r="17" fill="#a8ffd8"/>
      <path d="M90 -58 Q 30 -170 -60 -196" stroke="#8fd4f7" stroke-width="11" fill="none"/>
      <circle cx="-76" cy="-200" r="30" fill="#fff6cf"/><circle cx="-76" cy="-200" r="62" fill="#fff6cf" opacity="${0.24+0.16*Math.abs(Math.sin(t*2.4+i))}"/></g>`).join("")}
    ${[180,540,900].map((x,i)=>`<g transform="translate(${x} ${420+i*430})"><path d="M-84 0 a84 74 0 0 1 168 0Z" fill="${["#ff8fb5","#8fd4f7","#c96ae0"][i]}" opacity="0.88"/>
      ${[-56,-18,20,58].map(dx=>`<path d="M${dx} 4 q ${Math.sin(t*2+dx)*18} 110 ${Math.sin(t*2+dx+2)*26} 220" stroke="${["#ff8fb5","#8fd4f7","#c96ae0"][i]}" stroke-width="13" fill="none" stroke-linecap="round"/>`).join("")}</g>`).join("")}
    <path d="M0 1760 Q 540 1660 1080 1760 V1920 H0Z" fill="#0a1836"/>`;
  S["iceberg"] = () => `${sky("#5a8fd9", "#a8d8f7", "#eaf6ff")}${sun(880, 320, 70)}${clouds("#ffffff", 0.92, 316, 3)}
    <path d="M0 1300 H1080 V1920 H0Z" fill="#1c7ab8"/>
    <path d="M180 1340 L360 760 L540 980 L700 680 L920 1340Z" fill="#eaf6ff"/>
    <path d="M360 760 L540 980 L470 1340 L250 1340Z" fill="#c9e6f7"/>
    <path d="M700 680 L920 1340 L700 1340Z" fill="#dff2ff"/>
    <path d="M180 1340 H920 L840 1560 H260Z" fill="#8fd4f7" opacity="0.85"/>
    ${[0,1,2].map(i=>`<path d="M${40+i*360+Math.sin(t*1.3+i)*20} ${1620+i*96} q90 -28 180 0" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.85"/>`).join("")}
    ${[240,820].map(x=>`<g transform="translate(${x} 1400)"><ellipse cx="0" cy="0" rx="52" ry="74" fill="#23233a"/><ellipse cx="0" cy="16" rx="34" ry="54" fill="#ffffff"/><circle cx="-16" cy="-52" r="8" fill="#ffffff"/><circle cx="16" cy="-52" r="8" fill="#ffffff"/><path d="M-12 -34 L12 -34 L0 -16Z" fill="#ffb020"/></g>`).join("")}`;
  S["thunderstorm"] = () => `${sky("#1c2438", "#2c3550", "#4a5a7a")}
    ${[180,540,900].map((x,i)=>cloud(x+Math.sin(t*0.8+i)*26,330+(i%2)*110,1.5,"#2c3550",0.98)).join("")}
    ${skyline(1460, ["#141c30","#1c2438"], 0.66, 317, 520, 1020)}
    ${ground(1460, "#10182a")}
    <path d="M600 520 L430 980 H560 L420 1420 L760 860 H610 L760 520Z" fill="#FFD166" opacity="${0.35+0.65*Math.abs(Math.sin(t*1.7))}"/>
    ${Array.from({length:120},(_,i)=>{const x=(rnd(i,318)*1200+1080)%1080;const y=(rnd(i,319)*1920+t*980)%1920;return `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x-20)}" y2="${f(y+70)}" stroke="#a8d8f7" stroke-width="5" opacity="0.55"/>`}).join("")}
    ${carShape(320, 1640, 1.0, "#c22e3e")}${carShape(790, 1580, 0.85, "#2f7fe0")}`;
  S["oasis"] = () => `${sky("#f78a3b", "#ffb37a", "#ffe3c2")}${sun(540, 540, 116, "#FF9E3B")}${clouds("#ffd9c2", 0.75, 320, 2)}
    <path d="M0 1240 Q 360 1120 720 1220 T 1080 1200 V1920 H0Z" fill="#e8a84f"/>
    <ellipse cx="540" cy="1580" rx="430" ry="190" fill="#2f9ed9"/>
    <ellipse cx="540" cy="1550" rx="360" ry="150" fill="#3ab0e8"/>
    ${[0,1,2].map(i=>`<path d="M${260+i*260+Math.sin(t*1.4+i)*18} ${1520+i*70} q80 -24 160 0" stroke="#ffffff" stroke-width="9" fill="none" opacity="0.85"/>`).join("")}
    ${palm(190, 1500, 1.05)}${palm(900, 1540, 0.92)}${palm(330, 1400, 0.72)}
    ${[120,960].map(x=>`<g transform="translate(${x} 1720)" fill="#1c9e57"><rect x="-26" y="-240" width="52" height="240" rx="26"/><path d="M-26 -170 h-58 v-84 M26 -130 h58 v-96" stroke="#1c9e57" stroke-width="42" fill="none" stroke-linecap="round"/></g>`).join("")}`;
  S["mangrove"] = () => `${sky("#7ec8a8", "#c9f2d9", "#eafff2")}${sun(880, 320, 70, "#FFF3B0")}
    <path d="M0 1380 Q 540 1300 1080 1380 V1920 H0Z" fill="#1c7a6e"/>
    ${[0,1,2].map(i=>`<path d="M${60+i*360+Math.sin(t*1.2+i)*20} ${1540+i*110} q90 -26 180 0" stroke="#a8ffd8" stroke-width="10" fill="none" opacity="0.7"/>`).join("")}
    ${[150,420,700,950].map((x,i)=>`<g transform="translate(${x} 1420)">
      ${[-90,-44,0,44,90].map(dx=>`<path d="M0 -260 Q ${dx} -110 ${dx*1.5} 90" stroke="#5a4632" stroke-width="20" fill="none" stroke-linecap="round"/>`).join("")}
      ${tree(0,-230,1.15-(i%2)*0.18,"#17614a")}</g>`).join("")}
    ${boat(540, 1640, 0.78, "#8a5a3b")}`;
  S["pine-valley"] = () => `${sky("#2e8fd9", "#a8e0f7", "#eafaff")}${sun(880, 310, 68)}${clouds("#ffffff", 0.92, 321, 3)}
    <path d="M-80 1500 L300 620 L560 1120 L780 700 L1160 1500Z" fill="#3f7a57"/>
    <path d="M300 620 L384 776 L326 816 L276 752 L226 794Z" fill="#ffffff"/>
    ${[70,240,850,1020].map((x,i)=>pine(x,1380,1.5-(i%2)*0.3,"#14532d")).join("")}
    ${ground(1400, "#25703d")}
    <path d="M380 1920 Q 700 1680 500 1500 Q 360 1380 640 1300" stroke="#3ab0e8" stroke-width="104" fill="none" stroke-linecap="round"/>
    ${[150,420,680,940].map((x,i)=>pine(x,1620+(i%2)*90,1.25-(i%2)*0.25,"#17614a")).join("")}`;
  S["misty-hills"] = () => `${sky("#8ab8c9", "#c9e2ea", "#eef7fa")}${sun(540, 430, 92, "#FFF3B0")}
    ${[["#7aa8a0",980],["#5e8f86",1180],["#45756c",1400],["#2e5e54",1640]].map(([c,y],i)=>`
      <path d="M0 ${y} Q 300 ${y-190} 580 ${y-70} T 1080 ${y-130} V1920 H0Z" fill="${c}"/>
      <ellipse cx="${300+i*170+Math.sin(t*0.5+i)*36}" cy="${y-60}" rx="430" ry="72" fill="#ffffff" opacity="${0.34-i*0.05}"/>`).join("")}
    ${[150,420,700,950].map((x,i)=>pine(x,1660+(i%2)*70,1.05,"#1d4a3e")).join("")}`;
  S["rainbow-valley"] = () => `${sky("#5bb8e8", "#a8e0f7", "#eafaff")}${sun(180, 310, 68)}${clouds("#ffffff", 0.92, 322, 3)}
    ${[["#ff5f6d",560],["#ffb020",512],["#ffe95c",464],["#2ee6a8",416],["#5bb8d9",368],["#8b7cf0",320]].map(([c,r])=>`<path d="M${540-r} 1240 A${r} ${r} 0 0 1 ${540+r} 1240" stroke="${c}" stroke-width="46" fill="none" opacity="0.88"/>`).join("")}
    ${hills(1240, "#57b47e", "#2e9e4f")}
    <path d="M0 1520 Q540 1420 1080 1520 V1920 H0Z" fill="#3f9e57"/>
    ${Array.from({length:44},(_,i)=>{const x=30+rnd(i,323)*1020,y=1540+rnd(i,324)*330;return `<circle cx="${f(x)}" cy="${f(y)}" r="18" fill="${["#ff5f9e","#ffb020","#ffffff","#ff8fb5"][i%4]}"/>`}).join("")}
    ${tree(150, 1500, 1.05)}${tree(930, 1500, 1.05)}`;
  S["beach-sunset"] = () => `${sky("#5a3a7a", "#e06a6e", "#ffb37a")}${sun(540, 1080, 132, "#FF9E3B")}${clouds("#ffd9c2", 0.8, 325, 3)}
    <path d="M0 1180 Q 540 1110 1080 1180 V1560 H0Z" fill="#7a4a7a"/>
    <path d="M470 1180 L610 1180 L700 1560 L380 1560Z" fill="#ffb37a" opacity="0.55"/>
    ${[0,1,2].map(i=>`<path d="M${60+i*360+Math.sin(t*1.4+i)*22} ${1280+i*90} q90 -28 180 0" stroke="#ffd9c2" stroke-width="10" fill="none" opacity="0.85"/>`).join("")}
    <path d="M0 1520 Q 540 1440 1080 1520 V1920 H0Z" fill="#e8c9a8"/>
    ${palm(190, 1660, 1.0)}
    <g transform="translate(760 1640)"><path d="M0 0 L200 -200 L400 0 Q300 -56 200 0 Q100 -56 0 0Z" fill="#e63b4e"/><path d="M100 -100 L200 -200 L300 -100 Q250 -134 200 -100 Q150 -134 100 -100Z" fill="#ffffff"/><rect x="192" y="-200" width="16" height="270" fill="#8a5a3b"/></g>
    ${[0,1,2].map(i=>`<path d="M${240+i*260} ${520+i*90} q34 -30 68 0 q34 -30 68 0" stroke="#3d2a52" stroke-width="10" fill="none" stroke-linecap="round"/>`).join("")}`;

  // ---- Expansion: events ----
  const bunting = (y = 330, cols = ["#ff5f9e","#ffb020","#2ee6a8","#5b8def"]) =>
    `<path d="M40 ${y} Q540 ${y+190} 1040 ${y}" stroke="#8a6a52" stroke-width="9" fill="none"/>` +
    Array.from({length:10},(_,i)=>{const x=92+i*100,yy=y+16+Math.sin(i/9*Math.PI)*104;
      return `<path d="M${x-46} ${f(yy)} H${x+46} L${x} ${f(yy+100)}Z" fill="${cols[i%cols.length]}"/>`}).join("");
  const balloon = (x, y, c, sc = 1) => `<g transform="translate(${f(x)} ${f(y+Math.sin(t*1.5+x)*14)}) scale(${sc})">
    <ellipse cx="0" cy="0" rx="76" ry="96" fill="${c}"/><path d="M-70 -34 Q-34 -86 18 -88" stroke="#ffffff" stroke-width="15" fill="none" opacity="0.65" stroke-linecap="round"/>
    <path d="M-16 94 H16 L0 126Z" fill="${c}"/><path d="M0 126 q-24 70 0 140 q24 70 0 140" stroke="#8d99b5" stroke-width="7" fill="none"/></g>`;
  const confetti = (n, seed) => Array.from({length:n},(_,i)=>{
    const x=(rnd(i,seed)*1120+Math.sin(t*1.4+i)*42+1080)%1080;
    const y=(rnd(i,seed+1)*1900+t*(90+rnd(i,seed+2)*110))%1920;
    return `<rect x="${f(x)}" y="${f(y)}" width="30" height="15" rx="5" fill="${["#ff5f9e","#ffb020","#2ee6a8","#5b8def","#ff8fb5"][i%5]}" transform="rotate(${f(t*90+i*47)} ${f(x)} ${f(y)})" opacity="0.92"/>`}).join("");
  S["birthday-party"] = () => `${sky("#ffe3f0", "#fff0f7", "#ffffff")}${bunting(300)}
    ${balloon(170, 640, "#ff5f9e")}${balloon(910, 620, "#5b8def")}${balloon(300, 520, "#ffb020", 0.8)}${balloon(790, 500, "#2ee6a8", 0.8)}
    <rect y="1460" width="1080" height="460" fill="#f7c9dc"/>
    <ellipse cx="540" cy="1460" rx="470" ry="74" fill="#ffffff"/>
    <g transform="translate(540 1460)">
      <rect x="-300" y="-190" width="600" height="190" rx="36" fill="#ff8fb5"/>
      <rect x="-236" y="-340" width="472" height="164" rx="34" fill="#ffb3d1"/>
      <rect x="-164" y="-470" width="328" height="146" rx="32" fill="#ffe3f0"/>
      ${[-300,-200,-100,0,100,200,300].map(x=>`<circle cx="${x}" cy="-190" r="34" fill="#ffffff"/>`).join("")}
      ${[-110,0,110].map((x,i)=>`<rect x="${x-17}" y="-610" width="34" height="140" rx="14" fill="${["#5b8def","#ffb020","#2ee6a8"][i]}"/>
        <ellipse cx="${x}" cy="-646" rx="21" ry="38" fill="#FFD166"/><circle cx="${x}" cy="-646" r="52" fill="#FFD166" opacity="${0.22+0.16*Math.abs(Math.sin(t*3+i))}"/>`).join("")}
      ${signText(0, -62, "HAPPY BIRTHDAY", 62, "#ffffff")}
    </g>${confetti(54, 331)}`;
  S["wedding-stage"] = () => `${sky("#fff6ea", "#fffbf2", "#ffffff")}
    <rect x="90" y="260" width="900" height="1180" rx="40" fill="#fdf0dd"/>
    ${[0,1,2,3,4,5].map(i=>`<path d="M${150+i*160} 280 Q ${230+i*160} 820 ${150+i*160} 1440" stroke="#f2ddba" stroke-width="34" fill="none" opacity="0.8"/>`).join("")}
    <path d="M220 1440 V760 a320 380 0 0 1 640 0 V1440" fill="none" stroke="#e8c95c" stroke-width="30"/>
    ${Array.from({length:15},(_,i)=>{const a=Math.PI+(i/14)*Math.PI;const x=540+Math.cos(a)*320,y=760+Math.sin(a)*380;
      return `<circle cx="${f(x)}" cy="${f(y)}" r="42" fill="${["#ff8fb5","#ffffff","#ffb3d1"][i%3]}"/><circle cx="${f(x)}" cy="${f(y)}" r="17" fill="#FFD166"/>`}).join("")}
    <circle cx="452" cy="1060" r="104" fill="none" stroke="#e8c95c" stroke-width="26"/>
    <circle cx="628" cy="1060" r="104" fill="none" stroke="#e8c95c" stroke-width="26"/>
    <path d="M628 928 l44 -62 h-88Z" fill="#a8e0f7"/>
    ${[210,870].map(x=>`<g transform="translate(${x} 1400)"><rect x="-20" y="-260" width="40" height="260" fill="#e8c95c"/>
      ${[0,1,2].map(i=>`<circle cx="${-52+i*52}" cy="-300" r="44" fill="${["#ff8fb5","#ffffff","#ffb3d1"][i]}"/>`).join("")}</g>`).join("")}
    <path d="M0 1440 H1080 V1920 H0Z" fill="#e8d9c2"/><path d="M420 1920 L500 1440 H580 L660 1920Z" fill="#c22e3e" opacity="0.85"/>`;
  const ferris = (cx, cy, r, cols = ["#ff5f9e","#ffb020","#2ee6a8","#5b8def"]) => `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ffffff" stroke-width="20"/>
    <circle cx="${cx}" cy="${cy}" r="${r*0.62}" fill="none" stroke="#ffffff" stroke-width="13" opacity="0.8"/>
    ${Array.from({length:8},(_,i)=>{const a=t*0.16+i*Math.PI/4;const x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;
      return `<line x1="${cx}" y1="${cy}" x2="${f(x)}" y2="${f(y)}" stroke="#ffffff" stroke-width="10" opacity="0.85"/>
      <g transform="translate(${f(x)} ${f(y)})"><rect x="-52" y="0" width="104" height="82" rx="24" fill="${cols[i%cols.length]}"/><rect x="-52" y="0" width="104" height="30" rx="15" fill="#ffffff" opacity="0.55"/></g>`}).join("")}
    <path d="M${cx} ${cy} L${cx-r*0.72} ${cy+r+230} M${cx} ${cy} L${cx+r*0.72} ${cy+r+230}" stroke="#ffffff" stroke-width="24" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="42" fill="#FFD166"/>`;
  S["carnival"] = () => `${sky("#2c2a5e", "#5a3a7a", "#c96a8f")}${stars(80, 700, 340)}${moon(150, 300, 52)}
    ${ferris(540, 820, 360)}
    ${ground(1460, "#2c2440")}
    ${bunting(1180)}
    ${[200,880].map((x,i)=>`<g transform="translate(${x} 1600)"><rect x="-150" y="-220" width="300" height="220" rx="20" fill="${i?"#5b8def":"#e63b4e"}"/>
      <path d="M-176 -210 L0 -360 L176 -210Z" fill="${i?"#ffb020":"#ffffff"}"/>
      ${[0,1,2].map(j=>`<circle cx="${-84+j*84}" cy="-112" r="34" fill="#FFD166" opacity="${0.55+0.45*Math.abs(Math.sin(t*3+j+i))}"/>`).join("")}</g>`).join("")}
    ${confetti(36, 341)}`;
  S["amusement-park"] = () => `${sky("#3a9ad9", "#a8e0f7", "#eafaff")}${sun(150, 310, 66)}${clouds("#ffffff", 0.92, 344, 3)}
    ${ferris(770, 760, 290, ["#e63b4e","#ffb020","#2f7fe0","#2ee6a8"])}
    <path d="M-40 1400 Q 180 900 360 1240 Q 520 1540 700 1180 Q 880 820 1120 1300" stroke="#e63b4e" stroke-width="30" fill="none"/>
    <path d="M-40 1450 Q 180 950 360 1290 Q 520 1590 700 1230 Q 880 870 1120 1350" stroke="#8d99b5" stroke-width="13" fill="none"/>
    ${[120,360,620,880].map(x=>`<line x1="${x}" y1="${x%2?1250:1180}" x2="${x}" y2="1600" stroke="#5a6a85" stroke-width="18"/>`).join("")}
    ${ground(1580, "#3f9e57")}
    <g transform="translate(${f(300+Math.sin(t*0.9)*130)} ${f(1120-Math.cos(t*0.9)*70)}) rotate(${f(Math.cos(t*0.9)*22)})">
      <rect x="-104" y="-56" width="208" height="92" rx="34" fill="#ffb020"/><circle cx="-52" cy="48" r="28" fill="#23233a"/><circle cx="52" cy="48" r="28" fill="#23233a"/></g>
    ${bunting(1420)}${tree(120, 1720, 0.95)}${tree(960, 1740, 0.9)}`;
  S["concert-stage"] = () => `${sky("#14102e", "#241a4a", "#3d2a6e")}
    ${[180,540,900].map((x,i)=>`<path d="M${x} 240 L${x-260+Math.sin(t*1.4+i*2)*120} 1420 L${x+260+Math.sin(t*1.4+i*2)*120} 1420Z" fill="${["#ff5f9e","#5bb8d9","#ffb020"][i]}" opacity="0.26"/>`).join("")}
    <rect x="120" y="1240" width="840" height="300" rx="28" fill="#241a3e"/>
    <rect x="120" y="1240" width="840" height="46" fill="#3d2a6e"/>
    ${[170,910].map(x=>`<g transform="translate(${x} 1120)"><rect x="-84" y="-260" width="168" height="360" rx="22" fill="#17142c"/>
      ${[0,1,2].map(i=>`<circle cx="0" cy="${-170+i*116}" r="${52-i*8}" fill="none" stroke="#5b8def" stroke-width="13"/>`).join("")}</g>`).join("")}
    ${[0,1,2,3,4].map(i=>`<rect x="${330+i*92}" y="${1050-((t*160+i*90)%260)}" width="54" height="${190+((t*160+i*90)%260)}" rx="24" fill="${["#ff5f9e","#ffb020","#2ee6a8","#5bb8d9","#c96ae0"][i]}" opacity="0.88"/>`).join("")}
    ${signText(540, 700, "LIVE", 190, "#ffffff")}
    ${Array.from({length:36},(_,i)=>{const x=30+(i%12)*92,y=1620+Math.floor(i/12)*110+Math.sin(t*3+i)*16;
      return `<circle cx="${x}" cy="${f(y)}" r="40" fill="#0d0a1e"/><path d="M${x-40} ${f(y+90)} q40 -70 80 0Z" fill="#0d0a1e"/>`}).join("")}`;
  S["cricket-ground"] = () => `${sky("#2e8fd9", "#a8e0f7", "#eafaff")}${sun(880, 310, 70)}${clouds("#ffffff", 0.92, 347, 3)}
    <path d="M0 900 Q540 780 1080 900 V1160 H0Z" fill="#5a6a85"/>
    ${Array.from({length:80},(_,i)=>`<circle cx="${f(30+rnd(i,348)*1020)}" cy="${f(920+rnd(i,349)*200)}" r="15" fill="${["#ff8fb5","#ffb020","#8fd4f7","#ffffff","#2ee6a8"][i%5]}"/>`).join("")}
    ${[140,940].map(x=>`<g transform="translate(${x} 760)"><rect x="-12" y="0" width="24" height="230" fill="#33415e"/>
      ${[-58,0,58].map(dx=>`<circle cx="${dx}" cy="-38" r="36" fill="#fff6cf"/><circle cx="${dx}" cy="-38" r="62" fill="#fff6cf" opacity="0.3"/>`).join("")}</g>`).join("")}
    <ellipse cx="540" cy="1560" rx="620" ry="420" fill="#2e9e4f"/>
    <ellipse cx="540" cy="1560" rx="520" ry="340" fill="#37b56a"/>
    <rect x="452" y="1240" width="176" height="640" rx="26" fill="#e8d9a8"/>
    ${[1290,1830].map(y=>[-46,0,46].map(dx=>`<rect x="${540+dx-13}" y="${y-70}" width="26" height="70" rx="10" fill="#ffb020"/>`).join("")).join("")}
    <circle cx="${f(760+Math.sin(t*2.2)*30)}" cy="${f(1420-Math.abs(Math.sin(t*2.2))*70)}" r="30" fill="#ffffff" stroke="#c22e3e" stroke-width="7"/>`;
  S["camping"] = () => `${sky("#141b42", "#2c3a6e", "#5a5a8f")}${stars(150, 1000, 350)}${moon(880, 320, 62)}
    <path d="M-60 1320 L300 700 L560 1120 L800 760 L1140 1320Z" fill="#2c4a3e"/>
    ${ground(1300, "#1d3a2c")}
    ${[90,240,850,990].map((x,i)=>pine(x,1420,1.35-(i%2)*0.25,"#12301f")).join("")}
    <g transform="translate(360 1520)"><path d="M-280 180 L0 -260 L280 180Z" fill="#e88a3b"/>
      <path d="M-280 180 L0 -260 L60 180Z" fill="#f2a84f"/>
      <path d="M-86 180 L0 -60 L86 180Z" fill="#3d2a1c"/>
      <path d="M-86 180 L0 -60 L-30 180Z" fill="#FFD166" opacity="0.9"/></g>
    <g transform="translate(790 1660)">
      ${[-90,0,90].map(a=>`<rect x="-110" y="-16" width="220" height="32" rx="16" fill="#5a3a24" transform="rotate(${a/3})"/>`).join("")}
      <path d="M0 -230 Q 96 -90 44 10 Q 0 62 -44 10 Q -96 -90 0 -230Z" fill="#ff8a3d"/>
      <path d="M0 -140 Q 58 -60 26 6 Q 0 36 -26 6 Q -58 -60 0 -140Z" fill="#FFD166"/>
      <circle cx="0" cy="-80" r="130" fill="#ffb020" opacity="${0.2+0.12*Math.abs(Math.sin(t*3.4))}"/></g>`;
  S["bonfire"] = () => `${sky("#1c1233", "#3d2450", "#6e3a5e")}${stars(110, 900, 353)}${moon(160, 310, 56)}
    ${ground(1380, "#2c1c33")}
    ${[90,990].map(x=>pine(x,1460,1.3,"#170f24")).join("")}
    <g transform="translate(540 1560)">
      ${Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2;return `<ellipse cx="${f(Math.cos(a)*330)}" cy="${f(150+Math.sin(a)*52)}" rx="66" ry="42" fill="#5a4a66"/>`}).join("")}
      ${[-70,-24,24,70].map(a=>`<rect x="-250" y="-24" width="500" height="48" rx="24" fill="#5a3a24" transform="rotate(${a/4})"/>`).join("")}
      <path d="M0 -560 Q 210 -300 110 -60 Q 52 60 -52 10 Q -190 -90 -110 -320 Q -60 -460 0 -560Z" fill="#ff6a2e"/>
      <path d="M0 -400 Q 140 -220 72 -60 Q 30 24 -40 -20 Q -130 -110 -72 -270 Q -40 -350 0 -400Z" fill="#ffb020"/>
      <path d="M0 -240 Q 84 -130 40 -40 Q 8 8 -34 -24 Q -78 -84 -40 -180 Q -20 -216 0 -240Z" fill="#fff3b0"/>
      <circle cx="0" cy="-210" r="360" fill="#ffb020" opacity="${0.16+0.1*Math.abs(Math.sin(t*3.2))}"/>
      ${Array.from({length:30},(_,i)=>{const x=Math.sin(i*2.4)*180+Math.sin(t*2+i)*40;const y=-((rnd(i,354)*560+t*(120+rnd(i,355)*120))%620);
        return `<circle cx="${f(x)}" cy="${f(y)}" r="${5+rnd(i,356)*8}" fill="#FFD166" opacity="0.92"/>`}).join("")}
    </g>`;
  S["fireworks"] = () => `${sky("#070b26", "#141b42", "#2c2a5e")}${stars(130, 1100, 357)}${moon(150, 300, 54)}
    ${[[300,560,"#ff5f9e"],[760,430,"#ffb020"],[540,900,"#2ee6a8"],[220,1060,"#5bb8d9"],[880,1020,"#c96ae0"]].map(([cx,cy,c],k)=>{
      const ph=(t*0.42+k*0.23)%1;const r=60+ph*250;
      return Array.from({length:16},(_,i)=>{const a=i/16*Math.PI*2;
        return `<line x1="${f(cx+Math.cos(a)*r*0.55)}" y1="${f(cy+Math.sin(a)*r*0.55)}" x2="${f(cx+Math.cos(a)*r)}" y2="${f(cy+Math.sin(a)*r)}" stroke="${c}" stroke-width="11" stroke-linecap="round" opacity="${f(1-ph*0.75)}"/>
        <circle cx="${f(cx+Math.cos(a)*r)}" cy="${f(cy+Math.sin(a)*r)}" r="13" fill="${c}" opacity="${f(1-ph*0.6)}"/>`}).join("")+
        `<circle cx="${cx}" cy="${cy}" r="20" fill="#ffffff" opacity="${f(1-ph)}"/>`}).join("")}
    ${skyline(1500, ["#0d1233","#141b42"], 0.9, 358, 500, 1080)}
    ${ground(1500, "#070b26")}`;
  S["festival-lights"] = () => `${sky("#1c1440", "#3d245e", "#6e3a7a")}${stars(90, 800, 359)}${moon(900, 310, 56)}
    ${[0,1,2].map(r=>`<path d="M-20 ${380+r*280} Q540 ${560+r*280} 1100 ${380+r*280}" stroke="#8a6a52" stroke-width="8" fill="none"/>`+
      Array.from({length:11},(_,i)=>{const x=50+i*98,y=400+r*280+Math.sin(i/10*Math.PI)*118;
        const c=["#ff5f9e","#ffb020","#2ee6a8","#5bb8d9","#ff8fb5"][(i+r)%5];
        return `<line x1="${x}" y1="${f(y-24)}" x2="${x}" y2="${f(y+16)}" stroke="#5a4632" stroke-width="7"/>
        <ellipse cx="${x}" cy="${f(y+78)}" rx="46" ry="62" fill="${c}"/>
        <ellipse cx="${x}" cy="${f(y+78)}" rx="20" ry="62" fill="#ffffff" opacity="0.35"/>
        <circle cx="${x}" cy="${f(y+78)}" r="78" fill="${c}" opacity="${0.16+0.14*Math.abs(Math.sin(t*2.4+i+r))}"/>`}).join("")).join("")}
    ${skyline(1520, ["#140f33","#1c1440"], 0.75, 360, 460, 1000)}
    ${ground(1520, "#140f33")}
    ${[220,540,860].map(x=>`<g transform="translate(${x} 1660)"><path d="M-84 60 H84 L58 150 H-58Z" fill="#c9573f"/>
      <ellipse cx="0" cy="20" rx="34" ry="48" fill="#FFD166"/><circle cx="0" cy="20" r="86" fill="#FFD166" opacity="${0.24+0.16*Math.abs(Math.sin(t*3+x))}"/></g>`).join("")}`;
  // ---- Expansion: abstract / stage ----
  S["gradient-waves"] = () => `${sky("#3a2a8f", "#5b3ae0", "#8b5cf6")}
    ${[["#ff5f9e",980,0.75],["#ffb020",1180,0.7],["#2ee6a8",1380,0.65],["#5bb8d9",1580,0.6]].map(([c,y,o],i)=>
      `<path d="M0 ${y} Q 270 ${y-190+Math.sin(t*1.1+i)*46} 540 ${y} T 1080 ${y-40} V1920 H0Z" fill="${c}" opacity="${o}"/>`).join("")}
    ${Array.from({length:26},(_,i)=>`<circle cx="${f(rnd(i,361)*1080)}" cy="${f(160+rnd(i,362)*760)}" r="${5+rnd(i,363)*13}" fill="#ffffff" opacity="${0.3+0.55*Math.abs(Math.sin(t*2+i))}"/>`).join("")}`;
  S["geometric-shapes"] = () => `<rect width="1080" height="1920" fill="#f7f3ea"/>
    ${Array.from({length:30},(_,i)=>{const x=90+rnd(i,364)*900,y=140+rnd(i,365)*1660,sc=0.7+rnd(i,366)*1.1;
      const c=["#ff5f6d","#ffb020","#2ee6a8","#5b8def","#8b7cf0","#ff8fb5"][i%6];const k=i%4;
      const sh=k===0?`<circle r="62" fill="${c}"/>`:k===1?`<rect x="-62" y="-62" width="124" height="124" rx="20" fill="${c}"/>`:
        k===2?`<path d="M0 -76 L76 58 H-76Z" fill="${c}"/>`:`<path d="M0 -72 L58 0 L0 72 L-58 0Z" fill="${c}"/>`;
      return `<g transform="translate(${f(x)} ${f(y+Math.sin(t*1.2+i)*18)}) rotate(${f(i*23+Math.sin(t+i)*9)}) scale(${f(sc)})" opacity="0.92">${sh}</g>`}).join("")}`;
  S["neon-grid"] = () => `${sky("#0a0620", "#160a38", "#2c0f52")}
    ${sun(540, 760, 240, "#ff2e88")}
    ${[0,1,2,3].map(i=>`<rect x="180" y="${700+i*74}" width="720" height="${16+i*10}" fill="#160a38"/>`).join("")}
    <path d="M0 1080 H1080 V1920 H0Z" fill="#0a0620"/>
    ${Array.from({length:13},(_,i)=>`<line x1="${540+(i-6)*44}" y1="1080" x2="${540+(i-6)*230}" y2="1920" stroke="#00e5ff" stroke-width="7" opacity="0.85"/>`).join("")}
    ${Array.from({length:9},(_,i)=>{const y=1080+Math.pow(i/8,1.7)*840;return `<line x1="0" y1="${f(y)}" x2="1080" y2="${f(y)}" stroke="#ff2e88" stroke-width="7" opacity="0.85"/>`}).join("")}
    ${stars(90, 700, 367)}`;
  S["retro-sun"] = () => `${sky("#f7d9b8", "#f2b8c9", "#e8a8c9")}
    <circle cx="540" cy="820" r="360" fill="#ff8a5c"/>
    <circle cx="540" cy="820" r="360" fill="none" stroke="#e06a6e" stroke-width="10"/>
    ${[0,1,2,3,4].map(i=>`<rect x="120" y="${820+i*74}" width="840" height="${18+i*9}" fill="#f2b8c9"/>`).join("")}
    <path d="M0 1320 Q 300 1160 560 1300 T 1080 1260 V1920 H0Z" fill="#7a4a6e"/>
    <path d="M0 1520 Q 360 1380 720 1500 T 1080 1480 V1920 H0Z" fill="#4a2e52"/>
    ${palm(190, 1560, 0.95)}${palm(920, 1600, 0.85)}
    ${[0,1,2].map(i=>`<path d="M${280+i*220} ${420+i*80} q30 -26 60 0 q30 -26 60 0" stroke="#5a3a52" stroke-width="9" fill="none" stroke-linecap="round"/>`).join("")}`;
  S["chalkboard"] = () => `<rect width="1080" height="1920" fill="#8a6a45"/>
    <rect x="64" y="120" width="952" height="1560" rx="26" fill="#1f4a3a"/>
    <rect x="64" y="120" width="952" height="1560" rx="26" fill="none" stroke="#6e5436" stroke-width="22"/>
    ${signText(540, 430, "TODAY'S LESSON", 88, "#ffffff")}
    <path d="M190 500 h700" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity="0.85"/>
    ${[0,1,2,3].map(i=>`<path d="M210 ${680+i*170} h${560-i*70}" stroke="#ffffff" stroke-width="13" stroke-linecap="round" opacity="0.75"/>`).join("")}
    <circle cx="820" cy="1180" r="104" fill="none" stroke="#ffe95c" stroke-width="11"/>
    <path d="M748 1252 L892 1108 M748 1108 L892 1252" stroke="#ffe95c" stroke-width="9" opacity="0.8"/>
    <path d="M240 1420 l90 -120 l90 76 l120 -170" stroke="#ffb3d1" stroke-width="13" fill="none" stroke-linecap="round"/>
    <rect x="120" y="1740" width="840" height="34" rx="16" fill="#6e5436"/>
    <rect x="760" y="1696" width="150" height="46" rx="14" fill="#ffffff"/>
    <rect x="200" y="1688" width="190" height="54" rx="16" fill="#5a4632"/>`;
  S["whiteboard"] = () => `<rect width="1080" height="1920" fill="#dfe6f2"/>
    <rect x="64" y="140" width="952" height="1500" rx="30" fill="#ffffff"/>
    <rect x="64" y="140" width="952" height="1500" rx="30" fill="none" stroke="#b8c7e6" stroke-width="18"/>
    ${signText(540, 420, "THE PLAN", 104, "#23233a")}
    ${[0,1,2].map(i=>`<g transform="translate(240 ${660+i*300})">
      <rect x="-62" y="-62" width="124" height="124" rx="28" fill="${["#e63b4e","#ffb020","#2ee6a8"][i]}"/>
      ${signText(0, 42, String(i+1), 86, "#ffffff")}
      <path d="M120 -26 h470 M120 40 h330" stroke="#33415e" stroke-width="17" stroke-linecap="round" opacity="0.8"/></g>`).join("")}
    <path d="M300 1520 L480 1400 L640 1470 L820 1330" stroke="#1c9e57" stroke-width="16" fill="none" stroke-linecap="round"/>
    <rect x="300" y="1740" width="480" height="36" rx="18" fill="#b8c7e6"/>
    ${[380,540,700].map((x,i)=>`<rect x="${x-66}" y="1680" width="132" height="42" rx="20" fill="${["#e63b4e","#2f7fe0","#1c9e57"][i]}"/>`).join("")}`;
  S["notebook-page"] = () => `<rect width="1080" height="1920" fill="#fdfaf0"/>
    ${Array.from({length:17},(_,i)=>`<line x1="0" y1="${250+i*104}" x2="1080" y2="${250+i*104}" stroke="#a8c9e8" stroke-width="6"/>`).join("")}
    <line x1="150" y1="0" x2="150" y2="1920" stroke="#ff8fb5" stroke-width="8"/>
    ${Array.from({length:12},(_,i)=>`<circle cx="72" cy="${180+i*150}" r="30" fill="#fdfaf0" stroke="#c9bfa4" stroke-width="10"/>`).join("")}
    ${signText(580, 420, "NOTES", 118, "#33415e")}
    ${[0,1,2,3,4].map(i=>`<path d="M230 ${640+i*208} q 90 -34 180 0 t 180 0 t ${300-i*40} 0" stroke="#33415e" stroke-width="13" fill="none" stroke-linecap="round" opacity="0.78"/>`).join("")}
    <path d="M780 1420 l44 92 l100 14 l-72 70 l17 100 l-89 -47 l-89 47 l17 -100 l-72 -70 l100 -14Z" fill="#FFD166"/>
    <g transform="translate(880 1640) rotate(38)"><rect x="-30" y="-260" width="60" height="420" rx="18" fill="#ffb020"/>
      <path d="M-30 160 L0 270 L30 160Z" fill="#f2d9b8"/><path d="M-11 224 L0 270 L11 224Z" fill="#23233a"/></g>`;
  S["comic-halftone"] = () => `<rect width="1080" height="1920" fill="#ffe95c"/>
    ${Array.from({length:14},(_,r)=>Array.from({length:8},(_,c)=>`<circle cx="${70+c*136+(r%2)*62}" cy="${80+r*140}" r="${14+((r+c)%3)*9}" fill="#ffb020" opacity="0.75"/>`).join("")).join("")}
    <path d="M540 300 L640 560 L920 470 L760 710 L1040 760 L790 930 L980 1160 L700 1120 L720 1420 L540 1200 L360 1420 L380 1120 L100 1160 L290 930 L40 760 L320 710 L160 470 L440 560Z" fill="#e63b4e"/>
    <path d="M540 400 L622 612 L848 540 L716 738 L942 780 L740 918 L894 1106 L668 1074 L686 1318 L540 1138 L394 1318 L412 1074 L186 1106 L340 918 L138 780 L364 738 L232 540 L458 612Z" fill="#ffffff"/>
    ${signText(540, 880, "WOW!", 250, "#23233a")}
    <path d="M120 1560 h840" stroke="#23233a" stroke-width="16" stroke-linecap="round"/>
    ${signText(540, 1700, "AMAZING", 110, "#23233a")}`;
  S["spotlight-stage"] = () => `${sky("#0d0a1e", "#17142c", "#241a3e")}
    <path d="M540 120 L180 1500 L900 1500Z" fill="#fff6cf" opacity="0.3"/>
    <path d="M540 120 L330 1500 L750 1500Z" fill="#fff6cf" opacity="0.32"/>
    <circle cx="540" cy="140" r="66" fill="#fff6cf"/><circle cx="540" cy="140" r="130" fill="#fff6cf" opacity="0.3"/>
    ${[90,990].map(x=>`<path d="M${x} 0 h130 V1560 q-65 -90 -130 0Z" fill="#8a1c33"/>
      ${[0,1,2].map(i=>`<path d="M${x+30+i*38} 0 V1500" stroke="#6e1428" stroke-width="17"/>`).join("")}`).join("")}
    <rect x="90" y="0" width="900" height="120" fill="#8a1c33"/>
    ${Array.from({length:12},(_,i)=>`<path d="M${120+i*76} 118 q38 66 76 0Z" fill="#6e1428"/>`).join("")}
    <ellipse cx="540" cy="1520" rx="420" ry="110" fill="#fff6cf" opacity="0.9"/>
    <path d="M0 1520 H1080 V1920 H0Z" fill="#2c1c33"/>
    ${[0,1,2,3].map(i=>`<line x1="0" y1="${1600+i*88}" x2="1080" y2="${1600+i*88}" stroke="#3d2a45" stroke-width="12"/>`).join("")}`;
  S["studio-backdrop"] = () => `${sky("#e8ecf7", "#f2f5fc", "#ffffff")}
    <path d="M0 1500 Q 540 1420 1080 1500 V1920 H0Z" fill="#dfe6f5"/>
    <circle cx="540" cy="820" r="430" fill="#c9d8f7"/>
    <circle cx="540" cy="820" r="330" fill="#dbe7fc"/>
    ${[170,910].map(x=>`<g transform="translate(${x} 1180)">
      <path d="M0 -330 L-120 190 M0 -330 L120 190 M0 -330 V190" stroke="#33415e" stroke-width="20" stroke-linecap="round"/>
      <rect x="-118" y="-540" width="236" height="230" rx="34" fill="#23233a"/>
      <rect x="-92" y="-514" width="184" height="178" rx="24" fill="#fff6cf"/>
      <circle cx="0" cy="-425" r="150" fill="#fff6cf" opacity="0.34"/></g>`).join("")}
    <ellipse cx="540" cy="1560" rx="400" ry="96" fill="#c9d8f7"/>`;

  // ---- 1000+ expansion: generated parametric scenes (specs in
  // background-families/*.mjs via BG_GEN_MAP; templates embed only the
  // specs a plan actually uses). Each spec is a distinct combination of
  // scene form + layout/feature + props/sign/icon + time/weather + palette.
  Object.assign(ICONS, {
    pizza:(c)=>`<circle cx="0" cy="0" r="126" fill="#f2c14e"/><circle cx="0" cy="0" r="104" fill="#f7d774"/>${[[-48,-42],[44,-58],[8,16],[-62,52],[66,48]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="27" fill="#c22e3e"/>`).join("")}<path d="M-80 6 q40 -34 80 0 M-30 84 q44 -30 88 0" stroke="#2e9e4f" stroke-width="15" fill="none" stroke-linecap="round"/>`,
    burger:(c)=>`<path d="M-128 -18 a128 96 0 0 1 256 0Z" fill="#f2a83b"/>${[[-64,-66],[0,-88],[64,-66],[-30,-40],[38,-38]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="13" ry="8" fill="#fff3d6"/>`).join("")}<path d="M-132 6 q44 40 88 0 q44 40 88 0 q44 40 88 0" stroke="#2e9e4f" stroke-width="26" fill="none"/><rect x="-126" y="34" width="252" height="34" rx="16" fill="#8a4a2b"/><path d="M-128 76 h256 a34 44 0 0 1 -34 44 h-188 a34 44 0 0 1 -34 -44Z" fill="#f2a83b"/>`,
    icecream:(c)=>`<path d="M-62 6 H62 L0 150Z" fill="#e0aa6e"/><path d="M-44 52 H44 M-26 96 H26" stroke="#b07a45" stroke-width="9"/><circle cx="0" cy="-52" r="78" fill="${c}"/><circle cx="-56" cy="-8" r="42" fill="#fff3d6"/><circle cx="56" cy="-8" r="42" fill="#b8e6c9"/><circle cx="0" cy="-132" r="22" fill="#e63b4e"/>`,
    cake:(c)=>`<rect x="-122" y="6" width="244" height="104" rx="18" fill="${c}"/><rect x="-122" y="6" width="244" height="38" rx="18" fill="#ffffff"/><rect x="-88" y="-72" width="176" height="84" rx="16" fill="${c}" opacity="0.82"/><rect x="-88" y="-72" width="176" height="32" rx="16" fill="#ffffff"/>${[-52,0,52].map(x=>`<rect x="${x-7}" y="-126" width="14" height="52" fill="#8fd4f7"/><circle cx="${x}" cy="-140" r="15" fill="#ffb020"/>`).join("")}`,
    bread:(c)=>`<ellipse cx="0" cy="6" rx="142" ry="96" fill="#e0a34e"/><path d="M-142 6 a142 96 0 0 1 284 0Z" fill="#f2c14e"/><path d="M-84 -52 q30 -26 62 -8 M-8 -70 q32 -24 62 -4 M58 -48 q28 -20 52 -2" stroke="#b26a1f" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    fruit:(c)=>`<circle cx="-42" cy="34" r="72" fill="#e63b4e"/><circle cx="58" cy="44" r="62" fill="#ffb020"/><path d="M-42 -36 q-6 -52 26 -78 M58 -14 q4 -44 34 -62" stroke="#7a4a2b" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M-16 -112 q52 -30 84 6 q-44 34 -84 -6Z" fill="#2e9e4f"/>`,
    heart:(c)=>`<path d="M0 126 Q-156 22 -132 -62 Q-116 -136 -40 -128 Q0 -122 0 -76 Q0 -122 40 -128 Q116 -136 132 -62 Q156 22 0 126Z" fill="${c}"/><ellipse cx="-58" cy="-62" rx="30" ry="20" fill="#ffffff" opacity="0.55" transform="rotate(-24 -58 -62)"/>`,
    crown:(c)=>`<path d="M-132 88 L-108 -72 L-38 6 L0 -108 L38 6 L108 -72 L132 88Z" fill="#FFD166"/><rect x="-132" y="88" width="264" height="40" rx="16" fill="#f2a83b"/>${[-72,0,72].map(x=>`<circle cx="${x}" cy="42" r="19" fill="${c}"/>`).join("")}<circle cx="0" cy="-126" r="19" fill="${c}"/>`,
    trophy:(c)=>`<path d="M-84 -118 H84 V-30 Q84 52 0 62 Q-84 52 -84 -30Z" fill="#FFD166"/><path d="M-84 -92 Q-160 -92 -146 -22 Q-134 34 -62 30 M84 -92 Q160 -92 146 -22 Q134 34 62 30" stroke="#f2a83b" stroke-width="24" fill="none"/><rect x="-22" y="58" width="44" height="58" fill="#f2a83b"/><rect x="-76" y="112" width="152" height="36" rx="14" fill="${c}"/><path d="M0 -84 L18 -38 L66 -34 L30 -6 L42 42 L0 14 L-42 42 L-30 -6 L-66 -34 L-18 -38Z" fill="#fff3cf"/>`,
    dumbbell:(c)=>`<rect x="-96" y="-17" width="192" height="34" rx="17" fill="#8d99b5"/><rect x="-142" y="-76" width="48" height="152" rx="20" fill="${c}"/><rect x="94" y="-76" width="48" height="152" rx="20" fill="${c}"/><rect x="-96" y="-54" width="34" height="108" rx="16" fill="${c}" opacity="0.75"/><rect x="62" y="-54" width="34" height="108" rx="16" fill="${c}" opacity="0.75"/>`,
    bag:(c)=>`<path d="M-104 -52 H104 L88 132 H-88Z" fill="${c}"/><path d="M-52 -52 v-26 a52 52 0 0 1 104 0 v26" stroke="#8a5a3b" stroke-width="17" fill="none"/><circle cx="0" cy="36" r="34" fill="#ffffff" opacity="0.85"/>`,
    shirt:(c)=>`<path d="M-46 -112 L-138 -58 L-96 22 L-62 2 V128 H62 V2 L96 22 L138 -58 L46 -112 Q0 -74 -46 -112Z" fill="${c}"/><path d="M-46 -112 Q0 -74 46 -112 Q0 -40 -46 -112Z" fill="#ffffff" opacity="0.35"/>`,
    gem:(c)=>`<path d="M-70 -96 H70 L128 -22 L0 132 L-128 -22Z" fill="${c}"/><path d="M-128 -22 H128 M-70 -96 L-34 -22 L0 132 L34 -22 L70 -96 M-34 -22 H34" stroke="#ffffff" stroke-width="10" fill="none" opacity="0.75"/>`,
    toy:(c)=>`<circle cx="0" cy="-34" r="66" fill="#f2c9a0"/><circle cx="-56" cy="-88" r="30" fill="#f2c9a0"/><circle cx="56" cy="-88" r="30" fill="#f2c9a0"/><circle cx="-56" cy="-88" r="14" fill="#ff8fb5"/><circle cx="56" cy="-88" r="14" fill="#ff8fb5"/><ellipse cx="0" cy="78" rx="76" ry="62" fill="${c}"/><circle cx="-24" cy="-44" r="10" fill="#23233a"/><circle cx="24" cy="-44" r="10" fill="#23233a"/><ellipse cx="0" cy="-16" rx="20" ry="14" fill="#ff8fb5"/>`,
    umbrella:(c)=>`<path d="M-150 6 a150 128 0 0 1 300 0 Q112 -34 75 6 Q38 -34 0 6 Q-38 -34 -75 6 Q-112 -34 -150 6Z" fill="${c}"/><path d="M0 -122 V104 q0 44 -44 40" stroke="#5a4632" stroke-width="17" fill="none" stroke-linecap="round"/>`,
    leaf:(c)=>`<path d="M96 -126 Q-110 -96 -104 62 Q-100 138 -24 132 Q96 122 96 -126Z" fill="${c}"/><path d="M82 -104 Q-30 0 -76 108" stroke="#ffffff" stroke-width="12" fill="none" opacity="0.7"/>`,
    key:(c)=>`<circle cx="-62" cy="-42" r="66" fill="none" stroke="#f2b705" stroke-width="30"/><path d="M-14 6 L112 118 M62 66 l44 -14 M92 96 l42 -12" stroke="#f2b705" stroke-width="30" stroke-linecap="round"/>`,
    bulb:(c)=>`<circle cx="0" cy="-34" r="92" fill="#FFD166"/><path d="M-34 44 h68 l-10 62 h-48Z" fill="#8d99b5"/><path d="M-30 78 h60 M-26 104 h52" stroke="#5a6a85" stroke-width="11"/><path d="M-30 -64 q30 -34 60 0 q-30 30 -60 0Z" fill="#fff3cf"/>`,
    graduation:(c)=>`<path d="M0 -96 L168 -28 L0 42 L-168 -28Z" fill="#23233a"/><path d="M-84 4 V84 Q0 132 84 84 V4 L0 42Z" fill="${c}"/><path d="M168 -28 V72" stroke="#FFD166" stroke-width="15" stroke-linecap="round"/><circle cx="168" cy="92" r="20" fill="#FFD166"/>`,
  });
  const iconAt = (k, x, y, s, c) => `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${(ICONS[k] || ICONS.star)(c)}</g>`;
  const vegAt = (type, x, y, s, ac) => {
    if (type === "pine") return pine(x, y, s, "#17614a");
    if (type === "palm") return palm(x, y, s * 0.92);
    if (type === "blossom") return tree(x, y, s, "#ff8fb5");
    if (type === "autumn") return tree(x, y, s, "#e08a3b");
    if (type === "cactus") return `<g transform="translate(${x} ${y}) scale(${s})" fill="#1c9e57"><rect x="-30" y="-280" width="60" height="280" rx="30"/><path d="M-30 -190 h-66 v-96 M30 -150 h66 v-110" stroke="#1c9e57" stroke-width="46" fill="none" stroke-linecap="round"/><circle cx="0" cy="-292" r="20" fill="#ff8fb5"/></g>`;
    if (type === "bamboo") return [0, 1, 2].map((i) => `<g transform="translate(${x - 52 + i * 52} ${y}) scale(${s})"><rect x="-15" y="-430" width="30" height="430" rx="14" fill="#2e9e57"/>${[0, 1, 2, 3].map((j) => `<rect x="-17" y="${-360 + j * 104}" width="34" height="13" fill="#1c7a43"/>`).join("")}<path d="M0 -400 q72 -44 128 -22 q-52 52 -128 22 M0 -300 q-72 -40 -124 -16 q48 48 124 16" fill="#57b47e"/></g>`).join("");
    if (type === "none") return "";
    return tree(x, y, s, ac && ac.length === 7 ? "#1f9d6c" : "#1f9d6c");
  };
  const vegRow = (type, base, seed, n = 5, sMin = 0.62, sMax = 1.0) =>
    type === "none" ? "" : Array.from({ length: n }, (_, i) => {
      const x = 70 + i * (940 / Math.max(1, n - 1)) + (rnd(i, seed) - 0.5) * 90;
      return vegAt(type, f(x), base + (i % 2) * 36, sMin + rnd(i, seed + 3) * (sMax - sMin));
    }).join("");
  const celestial = (g) => {
    if (g.time === "night") return stars(110, 1050, g.seed) + moon(880, 310, 62);
    if (g.time === "sunset") return sun(540, 1080, 104, "#FF9E5C") + clouds("#ffd9c2", 0.8, g.seed, 3);
    if (g.time === "dawn") return sun(220, 760, 84, "#FFC98A") + clouds("#ffe9d6", 0.85, g.seed, 3);
    return sun(890, 300, 70) + clouds("#ffffff", 0.9, g.seed, 3);
  };
  const litFor = (g) => g.time === "night" ? 0.82 : g.time === "sunset" ? 0.62 : g.time === "dawn" ? 0.42 : 0.22;
  const signBoard = (x, y, w, text, bg, fg) => text ?
    `<rect x="${x - w / 2}" y="${y - 52}" width="${w}" height="104" rx="26" fill="${bg}"/>${signText(x, y + 24, text, text.length > 11 ? 50 : text.length > 8 ? 60 : 72, fg)}` : "";
  const lampAt = (x, base, s = 1, on = true) =>
    `<g transform="translate(${x} ${base}) scale(${s})"><rect x="-8" y="-300" width="16" height="300" fill="#33415e"/><circle cx="0" cy="-326" r="30" fill="${on ? "#FFD166" : "#e8ecf7"}"/>${on ? `<circle cx="0" cy="-326" r="66" fill="#FFD166" opacity="0.26"/>` : ""}</g>`;
  const genBunting = (y, seed, cols) =>
    `<path d="M-20 ${y} Q540 ${y + 190} 1100 ${y}" stroke="#5a4632" stroke-width="8" fill="none"/>` +
    Array.from({ length: 11 }, (_, i) => {
      const x = 60 + i * 96, yy = y + Math.sin(i / 10 * Math.PI) * 128 + 12;
      return `<path d="M${x - 40} ${f(yy)} H${x + 40} L${x} ${f(yy + 92)}Z" fill="${cols[i % cols.length]}"/>`;
    }).join("");
  const balloons = (seed, cols, n = 9) => Array.from({ length: n }, (_, i) => {
    const x = 90 + rnd(i, seed) * 900, y = 300 + rnd(i, seed + 2) * 620 + Math.sin(t * 1.2 + i) * 22;
    return `<g transform="translate(${f(x)} ${f(y)})"><ellipse rx="56" ry="70" fill="${cols[i % cols.length]}"/><path d="M0 70 q-16 70 8 128" stroke="#8d99b5" stroke-width="6" fill="none"/><ellipse cx="-20" cy="-26" rx="16" ry="24" fill="#ffffff" opacity="0.55"/></g>`;
  }).join("");
  const genConfetti = (seed, cols, n = 46) => Array.from({ length: n }, (_, i) => {
    const x = rnd(i, seed) * 1080, y = (rnd(i, seed + 4) * 1920 + t * (46 + rnd(i, seed + 5) * 60)) % 1920;
    return `<rect x="${f(x)}" y="${f(y)}" width="22" height="13" rx="4" fill="${cols[i % cols.length]}" transform="rotate(${f(t * 70 + i * 37)} ${f(x)} ${f(y)})" opacity="0.92"/>`;
  }).join("");
  const fireworksAt = (seed, cols) => [0, 1, 2].map((k) => {
    const cx = 240 + k * 300 + (rnd(k, seed) - 0.5) * 90, cy = 420 + (k % 2) * 260;
    const p = 0.55 + 0.45 * Math.abs(Math.sin(t * 0.9 + k * 2.1));
    return Array.from({ length: 14 }, (_, i) => {
      const a = i / 14 * Math.PI * 2, r = 190 * p;
      return `<line x1="${f(cx + Math.cos(a) * r * 0.32)}" y1="${f(cy + Math.sin(a) * r * 0.32)}" x2="${f(cx + Math.cos(a) * r)}" y2="${f(cy + Math.sin(a) * r)}" stroke="${cols[(i + k) % cols.length]}" stroke-width="11" stroke-linecap="round" opacity="${0.45 + 0.5 * p}"/>`;
    }).join("") + `<circle cx="${f(cx)}" cy="${cy}" r="17" fill="#ffffff"/>`;
  }).join("");
  const weatherFx = (g) => {
    if (g.weather === "rain") return Array.from({ length: 54 }, (_, i) => {
      const x = rnd(i, g.seed) * 1160 - 40, y = (rnd(i, g.seed + 6) * 1920 + t * 620) % 1920;
      return `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x - 22)}" y2="${f(y + 72)}" stroke="#cfe9ff" stroke-width="7" stroke-linecap="round" opacity="0.65"/>`;
    }).join("");
    if (g.weather === "snow") return Array.from({ length: 60 }, (_, i) => {
      const x = (rnd(i, g.seed) * 1080 + Math.sin(t + i) * 34 + 1080) % 1080, y = (rnd(i, g.seed + 6) * 1920 + t * 92) % 1920;
      return `<circle cx="${f(x)}" cy="${f(y)}" r="${5 + rnd(i, g.seed + 7) * 8}" fill="#ffffff" opacity="0.9"/>`;
    }).join("");
    if (g.weather === "mist") return [0, 1, 2, 3].map((i) =>
      `<ellipse cx="${f(540 + Math.sin(t * 0.4 + i * 1.7) * 90)}" cy="${760 + i * 270}" rx="640" ry="86" fill="#ffffff" opacity="${0.20 + i * 0.05}"/>`).join("");
    if (g.weather === "stars") return stars(130, 1150, g.seed + 8);
    return "";
  };
  const wavesOn = (y, seed, col = "#ffffff", n = 4) => Array.from({ length: n }, (_, i) =>
    `<path d="M${f(50 + (i % 2) * 260 + Math.sin(t * 1.4 + i + seed) * 24)} ${y + i * 118} q84 -30 168 0" stroke="${col}" stroke-width="10" fill="none" opacity="0.78"/>`).join("");
  const birds = (seed, col = "#33415e") => [0, 1, 2, 3].map((i) => {
    const x = 180 + i * 230 + Math.sin(t * 0.8 + i) * 26, y = 330 + (i % 2) * 110;
    return `<path d="M${f(x - 42)} ${y} q42 -34 84 0 q42 -34 84 0" stroke="${col}" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  }).join("");
  const vehicleDraw = (type, x, y, s, ac, ac2) => {
    if (type === "car" || type === "truck") return carShape(x, y, s, ac);
    if (type === "bus") return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-300" y="-250" width="600" height="280" rx="46" fill="${ac}"/><rect x="-300" y="-250" width="600" height="76" rx="38" fill="${ac2}"/>${windows(-264, -150, 528, 96, 5, 1, 0.92, 77)}<circle cx="-190" cy="52" r="50" fill="#1c1e2e"/><circle cx="190" cy="52" r="50" fill="#1c1e2e"/></g>`;
    if (type === "train" || type === "tram") return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-360" y="-240" width="720" height="270" rx="52" fill="${ac}"/><rect x="-360" y="-240" width="720" height="70" rx="35" fill="${ac2}"/>${windows(-320, -142, 640, 104, 6, 1, 0.92, 78)}<rect x="-360" y="-8" width="720" height="38" fill="#23233a"/><circle cx="-240" cy="58" r="40" fill="#1c1e2e"/><circle cx="240" cy="58" r="40" fill="#1c1e2e"/><circle cx="-320" cy="8" r="20" fill="#FFD166"/><circle cx="320" cy="8" r="20" fill="#FFD166"/></g>`;
    if (type === "bike") return iconAt("bike", x, y - 60 * s, s * 1.15, ac);
    if (type === "plane") return `<g transform="translate(${x} ${y}) scale(${s}) rotate(-8)"><path d="M-330 30 Q-320 -26 -180 -34 L300 -44 Q400 -42 430 0 Q400 40 290 44 L-190 52 Q-310 54 -330 30Z" fill="#f2f6fd"/><path d="M-40 30 L-170 190 L-60 196 L90 44Z" fill="${ac}"/><path d="M-300 -30 L-380 -150 L-300 -156 L-220 -40Z" fill="${ac2}"/>${windows(-240, -22, 470, 34, 12, 1, 0.9, 79)}</g>`;
    if (type === "boat") return boat(x, y, s, ac);
    return "";
  };
  const landmarkDraw = (type, g, base = 1460) => {
    const ac = g.pal[3], ac2 = g.pal[4];
    if (type === "tower") return `<g stroke="#2c3550" stroke-width="19" fill="none"><path d="M400 ${base} Q480 ${base - 560} 524 ${base - 1020}"/><path d="M680 ${base} Q600 ${base - 560} 556 ${base - 1020}"/><path d="M438 ${base - 300} H642 M470 ${base - 560} H610 M500 ${base - 800} H580"/></g><rect x="518" y="${base - 1110}" width="44" height="100" fill="#2c3550"/><circle cx="540" cy="${base - 1126}" r="19" fill="#FFD166"/>`;
    if (type === "wheel") return `<g transform="translate(540 ${base - 560})"><circle r="360" fill="none" stroke="${ac}" stroke-width="24"/><circle r="268" fill="none" stroke="${ac2}" stroke-width="12" opacity="0.8"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2 + t * 0.12; const x = Math.cos(a) * 360, y = Math.sin(a) * 360; return `<line x1="0" y1="0" x2="${f(x)}" y2="${f(y)}" stroke="#8d99b5" stroke-width="9"/><rect x="${f(x - 42)}" y="${f(y - 8)}" width="84" height="76" rx="22" fill="${[ac, ac2, "#FFD166"][i % 3]}"/>`; }).join("")}<circle r="42" fill="#FFD166"/></g><path d="M400 ${base} L540 ${base - 560} L680 ${base}" stroke="#5a6a85" stroke-width="26" fill="none"/>`;
    if (type === "bridge") return `<rect x="0" y="${base - 260}" width="1080" height="42" fill="#2c2c44"/>${[240, 840].map((x) => `<rect x="${x - 25}" y="${base - 900}" width="50" height="684" fill="#3d3d5c"/>`).join("")}<path d="M0 ${base - 700} Q240 ${base - 900} 240 ${base - 900} Q540 ${base - 380} 840 ${base - 900} Q960 ${base - 820} 1080 ${base - 700}" stroke="#e8ecf7" stroke-width="13" fill="none"/>`;
    if (type === "lighthouse") return `<g transform="translate(850 ${base})"><path d="M-84 0 L-56 -520 L56 -520 L84 0Z" fill="#ffffff"/><path d="M-74 -170 L74 -170 L82 -60 L-82 -60Z" fill="#e63b4e"/><path d="M-64 -380 L64 -380 L70 -282 L-70 -282Z" fill="#e63b4e"/><rect x="-62" y="-612" width="124" height="94" rx="14" fill="#23233a"/><circle cx="0" cy="-565" r="34" fill="#FFD166"/><path d="M-76 -608 L0 -692 L76 -608Z" fill="#c22e3e"/><path d="M-40 -565 L-760 ${f(-430 + Math.sin(t * 0.7) * 70)} L-760 ${f(-190 + Math.sin(t * 0.7) * 70)}Z" fill="#FFD166" opacity="0.20"/></g>`;
    if (type === "castle") return [270, 540, 810].map((x, i) => `<rect x="${x - 92}" y="${base - 620 - (i === 1 ? 150 : 0)}" width="184" height="${620 + (i === 1 ? 150 : 0)}" fill="#c9c2d9"/><path d="M${x - 116} ${base - 600 - (i === 1 ? 150 : 0)} L${x} ${base - 820 - (i === 1 ? 150 : 0)} L${x + 116} ${base - 600 - (i === 1 ? 150 : 0)}Z" fill="${ac}"/><path d="M${x} ${base - 820 - (i === 1 ? 150 : 0)} v-64 l68 20 l-68 22Z" fill="${ac2}"/>`).join("") + `<rect x="270" y="${base - 360}" width="540" height="360" fill="#b8b0cc"/><path d="M466 ${base} v-210 a74 88 0 0 1 148 0 v210Z" fill="#4a3566"/>`;
    if (type === "dome") return `<rect x="300" y="${base - 470}" width="480" height="470" rx="18" fill="#f2e8d8"/><path d="M540 ${base - 930} C680 ${base - 780} 716 ${base - 630} 700 ${base - 470} L380 ${base - 470} C364 ${base - 630} 400 ${base - 780} 540 ${base - 930}Z" fill="${ac}"/><rect x="532" y="${base - 1010}" width="16" height="96" fill="#c9a83b"/><circle cx="540" cy="${base - 1028}" r="24" fill="#FFD166"/>${[380, 505, 630].map((x) => `<path d="M${x} ${base} v-200 a48 58 0 0 1 96 0 v200Z" fill="#FFD166" opacity="0.92"/>`).join("")}`;
    if (type === "arch") return `<path d="M300 ${base} V${base - 620} a240 240 0 0 1 480 0 V${base}" stroke="${ac}" stroke-width="86" fill="none"/><path d="M300 ${base} V${base - 620} a240 240 0 0 1 480 0 V${base}" stroke="${ac2}" stroke-width="30" fill="none" opacity="0.75"/>`;
    if (type === "crane") return `<g stroke="#e08a00" stroke-width="22"><line x1="830" y1="${base}" x2="830" y2="${base - 900}"/><line x1="180" y1="${base - 860}" x2="980" y2="${base - 860}"/><line x1="830" y1="${base - 900}" x2="180" y2="${base - 860}"/></g><line x1="360" y1="${base - 860}" x2="360" y2="${base - 620}" stroke="#5a4632" stroke-width="9"/><rect x="278" y="${base - 620}" width="164" height="112" fill="${ac}"/>`;
    if (type === "windmill") return `<g transform="translate(540 ${base})"><path d="M-150 0 L-84 -620 H84 L150 0Z" fill="#f2e8d8"/><path d="M-104 -620 L0 -740 L104 -620Z" fill="${ac}"/><g transform="translate(0 -560) rotate(${f(t * 14)})">${[0, 1, 2, 3].map((i) => `<path d="M0 0 L42 -300 L118 -282 L44 0Z" fill="#ffffff" stroke="#c9bfa4" stroke-width="8" transform="rotate(${i * 90})"/>`).join("")}<circle r="34" fill="${ac2}"/></g><rect x="-52" y="-220" width="104" height="220" rx="48" fill="#7a4a2b"/></g>`;
    if (type === "clock") return `<rect x="452" y="${base - 860}" width="176" height="860" fill="#e8d9b8"/><path d="M424 ${base - 840} L540 ${base - 1060} L656 ${base - 840}Z" fill="${ac}"/><circle cx="540" cy="${base - 690}" r="86" fill="#ffffff" stroke="#8a5a3b" stroke-width="14"/><path d="M540 ${base - 690} V${base - 752} M540 ${base - 690} L592 ${base - 656}" stroke="#23233a" stroke-width="13" stroke-linecap="round"/><path d="M492 ${base} v-190 a48 58 0 0 1 96 0 v190Z" fill="#7a4a2b"/>`;
    return "";
  };
  const displayDraw = (g, x, y, w, h) => {
    const ac = g.pal[3], ac2 = g.pal[4], cx = x + w / 2, cy = y + h / 2;
    if (g.display === "shelves") return [0, 1, 2].map((r) => `<rect x="${x + 26}" y="${y + 92 + r * 104}" width="${w - 52}" height="17" fill="#8a5a3b"/>` +
      Array.from({ length: 5 }, (_, i) => `<rect x="${x + 44 + i * ((w - 110) / 5)}" y="${y + 30 + r * 104}" width="46" height="62" rx="10" fill="${[ac, ac2, "#FFD166", "#ffffff"][(i + r) % 4]}"/>`).join("")).join("") + iconAt(g.icon, cx, cy + 118, 0.52, ac);
    if (g.display === "counter") return `<rect x="${x + 30}" y="${y + h - 128}" width="${w - 60}" height="104" rx="18" fill="#8a5a3b"/><rect x="${x + 18}" y="${y + h - 150}" width="${w - 36}" height="34" rx="16" fill="#b07a45"/>` + iconAt(g.icon, cx, cy - 42, 0.86, ac) + [0, 1, 2].map((i) => `<circle cx="${cx - 110 + i * 110}" cy="${y + h - 176}" r="27" fill="${[ac2, "#FFD166", ac][i]}"/>`).join("");
    if (g.display === "mannequin") return [0, 1].map((i) => `<g transform="translate(${cx - 104 + i * 208} ${y + 92})"><circle cx="0" cy="0" r="34" fill="#f2c9a0"/><path d="M-52 252 L-30 48 Q0 30 30 48 L52 252Z" fill="${i ? ac2 : ac}"/><rect x="-58" y="252" width="116" height="16" fill="#8a5a3b"/></g>`).join("") + iconAt(g.icon, cx, y + h - 54, 0.4, ac);
    if (g.display === "tables") return [0, 1].map((i) => `<g transform="translate(${cx - 118 + i * 236} ${y + h - 150})"><ellipse cx="0" cy="0" rx="104" ry="28" fill="#ffffff"/><rect x="-12" y="0" width="24" height="118" fill="#8a5a3b"/><circle cx="-34" cy="-42" r="24" fill="${ac}"/></g>`).join("") + iconAt(g.icon, cx, cy - 66, 0.8, ac);
    if (g.display === "crates") return [0, 1, 2].map((i) => `<g transform="translate(${x + 84 + i * ((w - 168) / 2)} ${y + h - 96})"><rect x="-72" y="-58" width="144" height="104" rx="14" fill="#b07a45"/>${[0, 1, 2, 3].map((j) => `<circle cx="${-36 + (j % 2) * 72}" cy="${-78 - Math.floor(j / 2) * 44}" r="30" fill="${[ac, ac2, "#FFD166"][i % 3]}"/>`).join("")}</g>`).join("") + iconAt(g.icon, cx, cy - 88, 0.72, ac);
    return iconAt(g.icon, cx, cy, 1.28, ac) + `<ellipse cx="${cx}" cy="${y + h - 34}" rx="${w * 0.34}" ry="17" fill="${ac2}" opacity="0.55"/>`;
  };
  const propDraw = (g, base) => {
    const ac = g.pal[3], ac2 = g.pal[4], on = g.time === "night" || g.time === "sunset";
    if (g.prop === "plant") return [110, 970].map((x) => `<g transform="translate(${x} ${base + 120})"><path d="M-66 0 H66 L48 112 H-48Z" fill="#c9573f"/>${tree(0, 8, 0.78)}</g>`).join("");
    if (g.prop === "bench") return [220, 860].map((x) => `<g transform="translate(${x} ${base + 150})"><rect x="-130" y="-58" width="260" height="30" rx="14" fill="#8a5a3b"/><rect x="-130" y="6" width="260" height="30" rx="14" fill="#8a5a3b"/><rect x="-104" y="36" width="24" height="74" fill="#5a4632"/><rect x="80" y="36" width="24" height="74" fill="#5a4632"/></g>`).join("");
    if (g.prop === "lamp") return lampAt(104, base + 190, 0.92, on) + lampAt(976, base + 190, 0.92, on);
    if (g.prop === "bike") return iconAt("bike", 210, base + 96, 0.92, ac) + iconAt("bike", 884, base + 110, 0.78, ac2);
    if (g.prop === "crates") return [150, 930].map((x, k) => [0, 1].map((i) => `<rect x="${x - 76}" y="${base + 62 - i * 96}" width="152" height="92" rx="13" fill="${i ? ac2 : "#b07a45"}"/><circle cx="${x - 34}" cy="${base + 40 - i * 96}" r="27" fill="${ac}"/><circle cx="${x + 36}" cy="${base + 40 - i * 96}" r="27" fill="#FFD166"/>`).join("")).join("");
    if (g.prop === "balloons") return balloons(g.seed, [ac, ac2, "#FFD166", "#ff8fb5"], 7);
    if (g.prop === "signboard") return `<g transform="translate(170 ${base + 150})"><path d="M-92 110 L-62 -92 H92 L62 110Z" fill="#fff3d6" stroke="${ac}" stroke-width="12"/>${iconAt(g.icon, 0, -6, 0.52, ac)}</g><g transform="translate(912 ${base + 150})"><path d="M-92 110 L-62 -92 H92 L62 110Z" fill="#fff3d6" stroke="${ac2}" stroke-width="12"/>${iconAt(g.icon, 0, -6, 0.52, ac2)}</g>`;
    if (g.prop === "umbrella") return [240, 840].map((x, i) => `<g transform="translate(${x} ${base + 66})"><path d="M-176 0 L0 -176 L176 0 Q88 -48 0 0 Q-88 -48 -176 0Z" fill="${i ? ac2 : ac}"/><rect x="-8" y="-176" width="16" height="276" fill="#8a5a3b"/><ellipse cx="0" cy="138" rx="126" ry="32" fill="#ffffff"/><rect x="-12" y="138" width="24" height="112" fill="#8a5a3b"/></g>`).join("");
    return tree(92, base + 90, 0.82) + tree(992, base + 90, 0.78);
  };
  const genSpace = (g) => {
    const [s1, s2, s3, ac, ac2, groundC] = g.pal;
    let out = sky(s1, s2, s3) + stars(150, 1750, g.seed);
    if (g.form === "planet") {
      if (g.feature === "rings") out += `<ellipse cx="540" cy="880" rx="520" ry="126" fill="none" stroke="${ac2}" stroke-width="44" opacity="0.72" transform="rotate(-13 540 880)"/>`;
      out += planetBall(540, 840, 322, ac, ac2, g.feature === "bands" || g.feature === "gas");
      if (g.feature === "craters") out += [[420, 700, 54], [668, 900, 72], [520, 1010, 42], [716, 640, 36]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ac2}" opacity="0.75"/><circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="${s2}" opacity="0.55"/>`).join("");
      if (g.feature === "ocean" || g.feature === "forest") out += `<path d="M300 680 Q430 570 570 650 Q710 730 800 630 Q870 790 720 900 Q560 1000 400 920 Q260 840 300 680Z" fill="${g.feature === "ocean" ? "#2ee6a8" : "#1c9e57"}" opacity="0.88"/><path d="M390 1060 Q530 990 690 1070 Q610 1170 470 1150 Q370 1130 390 1060Z" fill="${ac2}" opacity="0.85"/>`;
      if (g.feature === "ice") out += `<path d="M330 640 Q540 470 750 640 Q640 720 540 680 Q440 720 330 640Z" fill="#ffffff" opacity="0.95"/><path d="M380 1080 Q540 1180 700 1080 Q620 1160 540 1140 Q460 1160 380 1080Z" fill="#eaf6ff" opacity="0.9"/>`;
      if (g.feature === "lava") out += [[430, 760], [640, 940], [540, 640]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="52" fill="#ffb020"/><circle cx="${x}" cy="${y}" r="86" fill="#ff7a3d" opacity="0.4"/>`).join("") + `<path d="M340 980 Q540 880 740 980" stroke="#ffb020" stroke-width="22" fill="none"/>`;
      if (g.feature === "city-lights") out += Array.from({ length: 54 }, (_, i) => { const a = rnd(i, g.seed) * Math.PI * 2, r = Math.sqrt(rnd(i, g.seed + 2)) * 292; return `<circle cx="${f(540 + Math.cos(a) * r)}" cy="${f(840 + Math.sin(a) * r)}" r="${4 + rnd(i, g.seed + 3) * 6}" fill="#FFD166" opacity="${0.55 + 0.45 * Math.abs(Math.sin(t * 1.7 + i))}"/>`; }).join("");
      if (g.feature === "crystal") out += [360, 540, 720].map((x, i) => `<path d="M${x} ${1080 - i * 60} l52 -190 l52 190Z" fill="${ac2}" opacity="0.88"/><path d="M${x + 52} ${890 - i * 60} V${1080 - i * 60}" stroke="#ffffff" stroke-width="8" opacity="0.7"/>`).join("");
      if (g.feature === "desert") out += `<path d="M250 980 Q440 880 630 970 T840 950" stroke="${ac2}" stroke-width="34" fill="none" opacity="0.8"/><path d="M290 1080 Q500 990 790 1070" stroke="#ffffff" stroke-width="18" fill="none" opacity="0.4"/>`;
      if (g.feature === "rings") out += `<path d="M70 1000 Q540 1170 1010 740" stroke="${ac2}" stroke-width="32" fill="none" opacity="0.9"/>`;
      if (g.feature === "moons") out += moon(190, 420, 66) + moon(890, 560, 46) + planetBall(880, 1560, 72, ac2, "#ffffff", false);
      out += planetBall(170, 1640, 78, ac2, "#ffffff", false) + moon(922, 1580, 54);
    } else if (g.form === "nebula" || g.form === "galaxy") {
      out += [[ac, 310, 580, 350], [ac2, 760, 860, 390], ["#ffb020", 400, 1260, 300]].map(([c, x, y, r], i) =>
        `<ellipse cx="${f(x + Math.sin(t * 0.3 + i) * 24)}" cy="${y}" rx="${r}" ry="${r * 0.55}" fill="${c}" opacity="0.17"/><ellipse cx="${x}" cy="${y}" rx="${r * 0.6}" ry="${r * 0.33}" fill="${c}" opacity="0.21"/>`).join("");
      if (g.form === "galaxy") out += `<g transform="rotate(${f(t * 2.4)} 540 900)">${[0, 1, 2].map((arm) => Array.from({ length: 40 }, (_, i) => { const a = arm * 2.1 + i * 0.17, r = 42 + i * 11; return `<circle cx="${f(540 + Math.cos(a) * r * 1.22)}" cy="${f(900 + Math.sin(a) * r * 0.6)}" r="${f(3 + rnd(i, arm + g.seed) * 9)}" fill="${[ac, ac2, "#ffffff", "#ffd9a0"][i % 4]}" opacity="${0.4 + rnd(i, arm + 3) * 0.55}"/>`; }).join("")).join("")}</g><circle cx="540" cy="900" r="104" fill="#fff3cf" opacity="0.92"/>`;
      out += planetBall(850, 1600, 100, ac, ac2);
    } else if (g.form === "station") {
      out += `<path d="M-120 1920 Q540 1400 1200 1920Z" fill="${ac}"/><path d="M80 1840 Q440 1590 780 1750 Q440 1890 80 1840Z" fill="${ac2}" opacity="0.85"/>`
        + `<g transform="translate(540 ${f(790 + Math.sin(t * 0.8) * 18)})"><rect x="-452" y="-62" width="310" height="124" rx="15" fill="#2f4a8f"/>${windows(-434, -46, 274, 92, 6, 2, 0.75, g.seed)}<rect x="142" y="-62" width="310" height="124" rx="15" fill="#2f4a8f"/>${windows(160, -46, 274, 92, 6, 2, 0.75, g.seed + 1)}<rect x="-146" y="-27" width="292" height="54" rx="27" fill="#c7d2ea"/><rect x="-96" y="-132" width="192" height="264" rx="62" fill="#e8ecf7"/><circle cx="0" cy="-44" r="44" fill="${ac}" stroke="#c7d2ea" stroke-width="10"/><rect x="-62" y="62" width="124" height="96" rx="24" fill="${ac2}"/><circle cx="0" cy="-164" r="12" fill="#ff6b6b" opacity="${0.4 + 0.6 * Math.abs(Math.sin(t * 2.4))}"/></g>`;
    } else if (g.form === "surface") {
      out += planetBall(830, 350, 118, ac, ac2, false) + moon(190, 330, 52)
        + `<path d="M0 1220 Q320 1120 640 1200 T1080 1170 V1920 H0Z" fill="${groundC}"/><path d="M0 1460 Q380 1360 760 1440 T1080 1420 V1920 H0Z" fill="${ac}" opacity="0.55"/>`;
      if (g.feature === "crystal") out += [180, 420, 760, 950].map((x, i) => `<path d="M${x} 1620 l56 -260 l56 260Z" fill="${ac2}" opacity="0.9"/><path d="M${x + 56} 1360 V1620" stroke="#ffffff" stroke-width="8" opacity="0.65"/>`).join("");
      else if (g.feature === "forest") out += vegRow("pine", 1620, g.seed, 6, 0.8, 1.25);
      else if (g.feature === "lava") out += `<path d="M380 1920 Q520 1640 470 1460 Q440 1340 580 1260" stroke="#ffb020" stroke-width="72" fill="none" stroke-linecap="round"/><path d="M380 1920 Q520 1640 470 1460" stroke="#ff7a3d" stroke-width="30" fill="none" stroke-linecap="round"/>`;
      else if (g.feature === "ice") out += [220, 560, 880].map((x) => `<path d="M${x - 130} 1640 L${x} 1360 L${x + 130} 1640Z" fill="#eaf6ff" opacity="0.94"/>`).join("");
      else out += [[220, 1540, 104], [760, 1640, 142], [480, 1800, 86]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.33}" fill="${s2}" opacity="0.65"/><ellipse cx="${x}" cy="${y - 8}" rx="${r * 0.68}" ry="${r * 0.21}" fill="${groundC}"/>`).join("")
        + [320, 700].map((x) => `<path d="M${x - 156} 1460 a156 156 0 0 1 312 0Z" fill="#eef3fa" opacity="0.94"/><rect x="${x - 156}" y="1446" width="312" height="28" fill="#c7d2ea"/><circle cx="${x}" cy="1372" r="34" fill="${ac2}"/>`).join("");
    } else if (g.form === "eclipse") {
      out += Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return `<path d="M${f(540 + Math.cos(a) * 252)} ${f(850 + Math.sin(a) * 252)} L${f(540 + Math.cos(a + 0.12) * (420 + (i * 37) % 130))} ${f(850 + Math.sin(a + 0.12) * (420 + (i * 37) % 130))} L${f(540 + Math.cos(a + 0.24) * 252)} ${f(850 + Math.sin(a + 0.24) * 252)}Z" fill="${ac2}" opacity="${0.35 + 0.3 * Math.abs(Math.sin(t + i))}"/>`; }).join("")
        + `<circle cx="540" cy="850" r="302" fill="${ac}" opacity="0.32"/><circle cx="540" cy="850" r="238" fill="#05050f"/><circle cx="540" cy="850" r="238" fill="none" stroke="#ffffff" stroke-width="10"/>` + hills(1660, s2, s1);
    } else if (g.form === "comet") {
      const p = (t * 52) % 300;
      out += `<g transform="translate(${f(740 - p)} ${f(540 + p * 0.55)})"><path d="M0 0 L580 -310 L622 -244 L92 72Z" fill="${ac}" opacity="0.34"/><path d="M0 0 L500 -216 L522 -164 L72 62Z" fill="#dff6ff" opacity="0.55"/><circle r="88" fill="#dff6ff"/><circle r="154" fill="${ac}" opacity="0.27"/></g>`
        + planetBall(200, 1640, 96, ac, ac2) + moon(920, 1580, 56);
    } else if (g.form === "aurora") {
      out += [0, 1, 2].map((i) => `<path d="M-60 ${430 + i * 150} Q300 ${250 + i * 150 + Math.sin(t * 0.7 + i) * 46} 560 ${440 + i * 150} T1140 ${340 + i * 150}" stroke="${[ac, ac2, "#8b7cf0"][i]}" stroke-width="${92 - i * 18}" fill="none" opacity="${0.34 - i * 0.07}" stroke-linecap="round"/>`).join("")
        + `<path d="M-80 1440 L280 920 L520 1280 L760 960 L1160 1440Z" fill="${s2}"/>` + vegRow("pine", 1580, g.seed, 5, 0.9, 1.2) + ground(1520, groundC);
    } else if (g.form === "blackhole") {
      out += `<ellipse cx="540" cy="890" rx="500" ry="150" fill="none" stroke="${ac}" stroke-width="68" opacity="0.55" transform="rotate(-10 540 890)"/><ellipse cx="540" cy="890" rx="428" ry="116" fill="none" stroke="${ac2}" stroke-width="42" opacity="0.82" transform="rotate(-10 540 890)"/><circle cx="540" cy="890" r="214" fill="#000000"/><circle cx="540" cy="890" r="228" fill="none" stroke="#fff3cf" stroke-width="12" opacity="0.9"/><path d="M120 1020 Q540 1190 960 770" stroke="${ac2}" stroke-width="30" fill="none" opacity="0.85"/>` + planetBall(170, 1640, 72, ac, "#ffffff");
    } else { // asteroids
      out += Array.from({ length: 16 }, (_, i) => {
        const x = ((rnd(i, g.seed) * 1250 + t * (14 + rnd(i, g.seed + 1) * 30)) % 1350) - 140;
        const y = 170 + rnd(i, g.seed + 2) * 1480, r = 34 + rnd(i, g.seed + 3) * 94;
        return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(t * (4 + i % 5) + i * 40)})"><path d="M${-r} ${-r * 0.3} L${-r * 0.4} ${-r} L${r * 0.6} ${-r * 0.8} L${r} ${r * 0.2} L${r * 0.4} ${r} L${-r * 0.6} ${r * 0.8}Z" fill="${groundC}"/><circle cx="${-r * 0.25}" cy="${-r * 0.2}" r="${r * 0.2}" fill="${s2}"/><circle cx="${r * 0.3}" cy="${r * 0.3}" r="${r * 0.15}" fill="${ac}" opacity="0.7"/></g>`;
      }).join("") + planetBall(900, 330, 84, ac, ac2);
    }
    if (!["planet", "surface"].includes(g.form)) {
      if (g.feature === "moons") out += moon(180, 380, 58) + moon(905, 520, 42);
      else if (g.feature === "crystal") out += [170, 880].map((x, i) => `<path d="M${x} 1620 l52 -240 l52 240Z" fill="${ac2}" opacity="0.9"/>`).join("");
      else if (g.feature === "ice") out += [200, 850].map((x) => `<path d="M${x - 120} 1660 L${x} 1400 L${x + 120} 1660Z" fill="#eaf6ff" opacity="0.92"/>`).join("");
      else if (g.feature === "lava") out += [[210, 1560], [870, 1480]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="46" fill="#ffb020"/><circle cx="${x}" cy="${y}" r="82" fill="#ff7a3d" opacity="0.38"/>`).join("");
      else if (g.feature === "city-lights") out += Array.from({ length: 36 }, (_, i) => `<circle cx="${f(rnd(i, g.seed + 21) * 1080)}" cy="${f(1420 + rnd(i, g.seed + 22) * 360)}" r="${4 + rnd(i, g.seed + 23) * 6}" fill="#FFD166" opacity="${0.5 + 0.5 * Math.abs(Math.sin(t * 1.9 + i))}"/>`).join("");
      else if (g.feature === "rings") out += `<ellipse cx="540" cy="900" rx="500" ry="118" fill="none" stroke="${ac2}" stroke-width="30" opacity="0.55" transform="rotate(-11 540 900)"/>`;
      else if (g.feature === "forest") out += vegRow("pine", 1700, g.seed + 24, 5, 0.85, 1.15);
      else if (g.feature === "ocean") out += `<path d="M0 1560 Q270 1490 540 1560 T1080 1540 V1920 H0Z" fill="#1273a8" opacity="0.85"/>` + wavesOn(1640, g.seed);
      else if (g.feature === "desert") out += hills(1540, "#e8c95c", groundC);
      else if (g.feature === "craters") out += [[220, 1580, 84], [820, 1660, 110]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.34}" fill="#000000" opacity="0.35"/>`).join("");
    }
    return out;
  };
  const genPlace = (g) => {
    const [s1, s2, s3, ac, ac2, groundC] = g.pal;
    let out = sky(s1, s2, s3) + celestial(g);
    const base = g.water ? 1330 : 1480;
    if (g.form === "skyline" || g.form === "industrial") {
      out += skyline(base - 60, [s2, ac, s1], litFor(g), g.seed, 460, 1020);
      if (g.form === "industrial") out += [210, 540, 850].map((x, i) => `<rect x="${x - 50}" y="${base - 760 - i * 50}" width="100" height="${700 + i * 50}" fill="#8d99b5"/><rect x="${x - 64}" y="${base - 788 - i * 50}" width="128" height="38" rx="13" fill="#c22e3e"/>` + cloud(x + 40, base - 880 - i * 50, 0.5, "#eef3fa", 0.9)).join("");
      out += skyline(base, [ac, s2, ac2], litFor(g), g.seed + 5, 280, 680);
    } else if (g.form === "harbour") {
      out += skyline(base - 40, ["#9db8d6", "#b8c7e6", ac2], litFor(g), g.seed, 320, 700);
    } else if (g.form === "campus") {
      out += building(90, base, 380, 620, "#f2e8d8", litFor(g), g.seed) + building(610, base, 380, 700, "#e8dcc4", litFor(g), g.seed + 1)
        + `<path d="M380 ${base} L470 ${base - 560} H610 L700 ${base}Z" fill="#c9573f"/><rect x="512" y="${base - 760}" width="14" height="210" fill="#8a5a3b"/><path d="M526 ${base - 754} q66 -22 122 0 v60 q-56 -22 -122 0Z" fill="${ac}"/>`;
    } else if (g.form === "resort") {
      out += building(240, base - 120, 600, 640, "#ffffff", litFor(g), g.seed)
        + `<path d="M210 ${base - 740} L540 ${base - 920} L870 ${base - 740}Z" fill="${ac}"/>` + signBoard(540, base - 640, 360, "RESORT", ac, "#ffffff");
    } else if (g.form === "market-street") {
      out += skyline(base - 160, ["#c9b8a8", "#b8a898"], litFor(g), g.seed, 340, 640);
      out += [0, 1, 2].map((i) => { const x = 50 + i * 350, c = [ac, ac2, "#ffb020"][i % 3]; return `<g transform="translate(${x} ${base})"><path d="M-16 -300 L160 -392 L336 -300 L306 -238 L14 -238Z" fill="${c}"/><rect x="18" y="-238" width="284" height="238" fill="#fff3d6"/>${[0, 1, 2, 3].map((j) => `<circle cx="${66 + j * 64}" cy="-128" r="29" fill="${[ac2, "#ffb020", ac, "#ff8fb5"][(i + j) % 4]}"/>`).join("")}<rect x="8" y="-52" width="304" height="30" fill="#8a5a3b"/></g>`; }).join("");
    } else { // town / village / oldtown
      const walls = ["#fff3d6", "#ffe3e3", "#e3f0ff", "#ffffff"], roofs = [ac, "#8a5a3b", ac2, "#5a4a7a"];
      out += hills(base - 330, ac2, groundC);
      out += [0, 1, 2, 3].map((i) => houseShape(20 + i * 268, base - (i % 2) * 56, 238, walls[(i + g.seed) % 4], roofs[(i + g.seed) % 4])).join("");
      if (g.form === "village") out += `<path d="M0 ${base + 190} Q360 ${base + 110} 720 ${base + 180} T1080 ${base + 160} V1920 H0Z" fill="${ac2}" opacity="0.75"/>`;
    }
    if (g.landmark && g.landmark !== "none" && g.form !== "market-street") out += landmarkDraw(g.landmark, g, base);
    if (g.water) {
      out += `<path d="M0 ${base + 60} Q270 ${base} 540 ${base + 60} T1080 ${base + 40} V1920 H0Z" fill="#1c8fd9"/>` + wavesOn(base + 190, g.seed)
        + boat(300 + Math.sin(t * 0.7) * 26, base + 210, 0.92, ac) + boat(770, base + 300, 0.74, ac2, "#ffe9a8");
    } else {
      out += ground(base, groundC) + `<path d="M400 1920 L505 ${base} H575 L700 1920Z" fill="#00000022"/>`;
    }
    out += vegRow(g.veg, g.water ? base + 30 : base + 150, g.seed + 9, 4, 0.66, 0.95);
    if (g.time !== "night") out += birds(g.seed);
    return out;
  };
  const genRoad = (g) => {
    const [s1, s2, s3, ac, ac2, groundC] = g.pal;
    let out = sky(s1, s2, s3) + celestial(g);
    const sur = g.surroundings;
    if (sur === "city" || sur === "night-city") out += skyline(1240, [s2, ac, s1], litFor(g), g.seed, 420, 900);
    else if (sur === "mountain" || sur === "snow") out += `<path d="M-80 1260 L300 470 L560 980 L760 540 L1160 1260Z" fill="${sur === "snow" ? "#8fb6d9" : "#5b7fb8"}"/><path d="M300 470 L392 640 L330 682 L272 616 L218 662Z" fill="#ffffff"/><path d="M760 540 L842 686 L782 728 L724 664 L682 706Z" fill="#ffffff"/>` + hills(1240, sur === "snow" ? "#dff2ff" : "#3f9e57", groundC);
    else if (sur === "desert") out += hills(1120, "#e8c95c", groundC) + vegRow("cactus", 1420, g.seed, 4, 0.8, 1.1);
    else if (sur === "coast") out += `<path d="M620 900 H1080 V1920 H820 Q940 1400 760 1080 Q660 940 620 900Z" fill="#1c9ed9"/>` + wavesOn(1240, g.seed) + hills(1160, "#f2ddab", groundC);
    else if (sur === "forest") out += hills(1120, "#2e7a4d", groundC) + vegRow("pine", 1300, g.seed, 6, 1.0, 1.45);
    else out += hills(1100, ac2, groundC);
    if (g.form === "bridge") {
      out += `<path d="M0 1420 H1080 V1920 H0Z" fill="#1c6ea8"/>` + wavesOn(1540, g.seed, "#ffb37a", 3)
        + `<rect x="0" y="1240" width="1080" height="46" fill="#2c2c44"/>${[240, 840].map((x) => `<rect x="${x - 26}" y="580" width="52" height="704" fill="#3d3d5c"/>`).join("")}<path d="M0 780 Q240 580 240 580 Q540 1080 840 580 Q960 660 1080 780" stroke="#e8ecf7" stroke-width="14" fill="none"/>`
        + vehicleDraw(g.vehicle === "none" ? "car" : g.vehicle, ((t * 140) % 1400) - 170, 1206, 0.72, ac, ac2);
    } else if (g.form === "tunnel") {
      out += `<path d="M0 1920 V640 Q540 400 1080 640 V1920Z" fill="${groundC}"/>` + vegRow(sur === "snow" ? "pine" : "tree", 800, g.seed, 4, 0.8, 1.0)
        + `<path d="M210 1920 V1080 a330 330 0 0 1 660 0 V1920Z" fill="#17142c"/><path d="M272 1920 V1120 a268 268 0 0 1 536 0 V1920Z" fill="#23233a"/>`
        + [0, 1, 2, 3].map((i) => `<ellipse cx="540" cy="${1120 + i * 190}" rx="${248 - i * 38}" ry="${64 - i * 8}" fill="none" stroke="#FFD166" stroke-width="10" opacity="${0.85 - i * 0.16}"/>`).join("")
        + vehicleDraw(g.vehicle === "none" ? "car" : g.vehicle, 540, 1640, 1.05, ac, ac2);
    } else if (g.form === "station" || g.form === "platform") {
      out = `<rect width="1080" height="1920" fill="${s2}"/><path d="M0 420 Q540 240 1080 420 V560 Q540 400 0 560Z" fill="${s1}"/>`
        + [140, 400, 680, 940].map((x) => `<rect x="${x - 14}" y="470" width="28" height="760" fill="#5a6a85"/>`).join("")
        + signBoard(540, 640, 520, g.sign || "STATION", ac, "#ffffff")
        + `<circle cx="540" cy="850" r="74" fill="#ffffff" stroke="#33415e" stroke-width="13"/><path d="M540 850 V796 M540 850 L588 880" stroke="#23233a" stroke-width="12" stroke-linecap="round"/>`
        + ground(1230, groundC) + `<rect y="1230" width="1080" height="44" fill="#FFD166"/>`
        + vehicleDraw(g.vehicle === "none" ? "train" : g.vehicle, 540, 1460, 1.18, ac, ac2)
        + `<path d="M0 1620 H1080 M0 1720 H1080" stroke="#4a4a5a" stroke-width="16"/>`
        + [220, 860].map((x) => `<g transform="translate(${x} 1080)"><rect x="-120" y="0" width="240" height="28" rx="13" fill="#8a5a3b"/><rect x="-96" y="28" width="22" height="66" fill="#5a4632"/><rect x="74" y="28" width="22" height="66" fill="#5a4632"/></g>`).join("");
    } else if (g.form === "airport") {
      out += `<rect x="60" y="1020" width="430" height="210" rx="16" fill="#dfe8f7"/>${windows(96, 1060, 358, 130, 5, 2, 0.6, g.seed)}<rect x="780" y="760" width="88" height="470" fill="#c7d2ea"/><path d="M740 760 h168 l-30 -92 h-108Z" fill="${ac}"/>`
        + ground(1230, groundC) + `<path d="M330 1230 L750 1230 L1080 1920 L0 1920Z" fill="#33384d"/>`
        + [0, 1, 2, 3].map((i) => { const p = i / 3, y = 1290 + p * p * 540; return `<rect x="${528 - p * 20}" y="${f(y)}" width="${24 + p * 40}" height="${40 + p * 104}" fill="#ffffff" opacity="0.9"/>`; }).join("")
        + vehicleDraw("plane", 560 + Math.sin(t * 0.6) * 34, 720 - Math.sin(t * 0.6) * 20, 0.92, ac, ac2);
    } else if (g.form === "port") {
      out += `<path d="M0 1260 H1080 V1920 H0Z" fill="#1c7ab8"/>` + wavesOn(1500, g.seed)
        + `<g transform="translate(540 1420)"><path d="M-430 60 L430 60 L340 190 L-340 190Z" fill="${ac}"/>${[0, 1, 2, 3].map((i) => `<rect x="${-360 + i * 190}" y="${-90 - (i % 2) * 96}" width="176" height="92" rx="10" fill="${[ac2, "#ffb020", "#2ee6a8", "#5bb8d9"][i]}"/>`).join("")}<rect x="300" y="-240" width="104" height="170" fill="#f2f6fd"/></g>`
        + landmarkDraw("crane", g, 1260) + `<rect y="1200" width="1080" height="60" fill="#8d99b5"/>`;
    } else { // highway / street / crossing / mountain-pass
      const yTop = g.form === "mountain-pass" ? 1260 : 1160;
      out += ground(yTop - 40, groundC);
      if (g.form === "mountain-pass") out += `<path d="M120 1920 Q760 1680 420 1480 Q180 1340 620 1260" stroke="#33384d" stroke-width="150" fill="none" stroke-linecap="round"/><path d="M120 1920 Q760 1680 420 1480 Q180 1340 620 1260" stroke="#FFD166" stroke-width="12" stroke-dasharray="54 42" fill="none"/>`;
      else out += roadPerspective(yTop, sur === "snow" ? "#4a5568" : "#33384d");
      if (g.form === "crossing") out += [0, 1, 2, 3, 4].map((i) => `<rect x="${80 + i * 205}" y="1640" width="126" height="36" rx="9" fill="#ffffff" opacity="0.92"/>`).join("")
        + `<rect x="892" y="780" width="18" height="470" fill="#23233a"/><rect x="840" y="580" width="122" height="280" rx="34" fill="#17142c"/>`
        + [["#ff4d4d", 0], ["#ffb020", 1], ["#2ee6a8", 2]].map(([c, i]) => `<circle cx="901" cy="${656 + i * 82}" r="34" fill="${c}" opacity="${Math.floor(t / 2.2) % 3 === i ? 1 : 0.28}"/>`).join("");
      if (g.form === "street") out += lampAt(150, 1560, 1, g.time === "night" || g.time === "sunset") + lampAt(930, 1560, 1, g.time === "night" || g.time === "sunset") + vegRow("tree", 1500, g.seed + 4, 3, 0.7, 0.9);
      out += vehicleDraw(g.vehicle, 400, 1600, g.vehicle === "bus" || g.vehicle === "train" || g.vehicle === "tram" ? 0.86 : 1.12, ac, ac2)
        + (g.vehicle === "car" || g.vehicle === "truck" ? carShape(760, 1460, 0.8, ac2) : "");
      if (g.sign) out += `<rect x="820" y="850" width="16" height="300" fill="#5a6a85"/>` + signBoard(828, 790, 300, g.sign, "#1c7a4d", "#ffffff");
    }
    if (sur === "snow" || g.weather === "snow") out += weatherFx({ ...g, weather: "snow" });
    return out;
  };
  const genBuilding = (g) => {
    const [s1, s2, s3, ac, ac2, groundC] = g.pal;
    let out = sky(s1, s2, s3) + celestial(g);
    const base = 1480, lit = litFor(g);
    out += skyline(base - 120, [s2, "#b8c7e6"], lit, g.seed, 300, 620);
    if (g.form === "tower") {
      out += `<path d="M300 ${base} L362 320 Q540 230 718 320 L780 ${base}Z" fill="${ac}"/>` + windows(376, 400, 328, 980, 5, 11, lit, g.seed + 1)
        + `<path d="M362 320 Q540 230 718 320 L698 440 Q540 362 382 440Z" fill="${ac2}" opacity="0.85"/>`;
    } else if (g.form === "dome" || g.form === "pagoda" || g.form === "castle" || g.form === "lighthouse") {
      out += landmarkDraw(g.form === "pagoda" ? "dome" : g.form, g, base);
      if (g.form === "pagoda") out += [0, 1, 2].map((i) => { const w = 620 - i * 150, y = base - 260 - i * 230; return `<path d="M${540 - w / 2 - 46} ${y} Q540 ${y - 110} ${540 + w / 2 + 46} ${y} L${540 + w / 2 - 16} ${y + 34} Q540 ${y - 44} ${540 - w / 2 + 16} ${y + 34}Z" fill="${ac}"/>`; }).join("");
    } else if (g.form === "stadium") {
      out += `<ellipse cx="540" cy="1060" rx="560" ry="330" fill="${s2}"/><ellipse cx="540" cy="1020" rx="560" ry="318" fill="${ac}"/>`
        + Array.from({ length: 80 }, (_, i) => { const a = rnd(i, g.seed) * Math.PI * 2, r = 0.56 + rnd(i, g.seed + 2) * 0.38; return `<circle cx="${f(540 + Math.cos(a) * 520 * r)}" cy="${f(1020 + Math.sin(a) * 288 * r)}" r="9" fill="${["#ffd9a0", "#ff8fb5", "#8fd4f7", "#ffffff"][i % 4]}" opacity="0.85"/>`; }).join("")
        + `<ellipse cx="540" cy="1160" rx="398" ry="198" fill="#2e9e4f"/><ellipse cx="540" cy="1160" rx="398" ry="198" fill="none" stroke="#ffffff" stroke-width="10"/><ellipse cx="540" cy="1160" rx="118" ry="60" fill="none" stroke="#ffffff" stroke-width="8"/>`
        + [120, 960].map((x) => `<rect x="${x - 10}" y="430" width="20" height="410" fill="#8d99b5"/><circle cx="${x}" cy="400" r="54" fill="#fff6cf"/><circle cx="${x}" cy="400" r="118" fill="#fff6cf" opacity="0.24"/>`).join("");
    } else if (g.form === "factory" || g.form === "warehouse") {
      out += [230, 540, 830].map((x, i) => `<rect x="${x - 48}" y="${base - 820 - i * 44}" width="96" height="${520 + i * 44}" fill="#8d99b5"/><rect x="${x - 62}" y="${base - 848 - i * 44}" width="124" height="38" rx="13" fill="#c22e3e"/>` + cloud(x + 38, base - 930 - i * 44, 0.48, "#eef3fa", 0.9)).join("")
        + `<rect x="90" y="${base - 470}" width="900" height="470" rx="22" fill="${s3}"/><path d="M90 ${base - 470} L330 ${base - 620} L570 ${base - 470} L810 ${base - 620} L990 ${base - 470}Z" fill="${ac}"/>`
        + windows(150, base - 400, 780, 250, 7, 2, lit, g.seed + 2)
        + `<rect x="440" y="${base - 240}" width="200" height="240" rx="14" fill="#5a6a85"/>`;
    } else if (g.form === "columns") {
      out += `<path d="M90 660 L540 440 L990 660Z" fill="#e8e0cc"/><rect x="120" y="660" width="840" height="88" fill="#d9cfb2"/>`
        + [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${172 + i * 140}" y="748" width="62" height="540" rx="16" fill="#f2ead8"/>`).join("")
        + `<rect x="120" y="1288" width="840" height="78" fill="#d9cfb2"/><rect x="470" y="980" width="140" height="308" rx="14" fill="#5a4632"/>`
        + [0, 1, 2].map((i) => `<rect x="${180 - i * 56}" y="${1366 + i * 38}" width="${720 + i * 112}" height="38" fill="#c9bfa4"/>`).join("");
    } else if (g.form === "greenhouse") {
      out += `<path d="M190 ${base} V900 a350 350 0 0 1 700 0 V${base}Z" fill="#dff6ff" opacity="0.82" stroke="${ac}" stroke-width="16"/>`
        + [0, 1, 2, 3].map((i) => `<path d="M${330 + i * 140} ${base} V${760 + Math.abs(i - 1.5) * 90}" stroke="${ac}" stroke-width="10" opacity="0.65"/>`).join("")
        + vegRow("tree", base - 40, g.seed, 4, 0.9, 1.25) + `<rect x="472" y="${base - 300}" width="136" height="300" rx="62" fill="${ac}" opacity="0.85"/>`;
    } else if (g.form === "barn") {
      out += `<rect x="240" y="900" width="600" height="580" rx="18" fill="${ac}"/><path d="M200 920 L540 640 L880 920Z" fill="#7a3a2e"/>`
        + `<rect x="430" y="1120" width="220" height="360" fill="#8a4a3b"/><path d="M430 1120 L650 1480 M650 1120 L430 1480" stroke="#ffffff" stroke-width="20"/>`
        + `<rect x="806" y="760" width="110" height="720" rx="44" fill="#c7d2ea"/><path d="M806 804 a55 55 0 0 1 110 0Z" fill="#8d99b5"/>`
        + `<rect x="330" y="980" width="110" height="110" rx="14" fill="#ffe9a8"/>`;
    } else { // facade
      out += `<rect x="150" y="640" width="780" height="840" rx="24" fill="${s3}"/><path d="M110 660 L540 470 L970 660Z" fill="${ac}"/>`
        + windows(220, 900, 640, 340, 5, 3, lit, g.seed + 3)
        + `<rect x="452" y="1180" width="176" height="300" rx="16" fill="#5a4632"/><rect x="482" y="1220" width="116" height="150" rx="12" fill="#cfe6ff"/>`;
    }
    out += ground(base, groundC) + `<path d="M410 1920 L500 ${base} H580 L690 1920Z" fill="#00000020"/>`;
    if (g.sign) out += signBoard(540, g.form === "tower" ? 560 : 700, Math.min(760, 300 + g.sign.length * 44), g.sign, ac, "#ffffff");
    if (g.icon) out += `<circle cx="540" cy="${g.form === "tower" ? 760 : 880}" r="96" fill="#ffffff" opacity="0.94"/>` + iconAt(g.icon, 540, g.form === "tower" ? 760 : 880, 0.58, ac);
    out += vegRow(g.veg, base + 150, g.seed + 7, 4, 0.7, 0.98);
    return out;
  };
  const genShop = (g) => {
    const [s1, s2, s3, ac, ac2, groundC] = g.pal;
    const wall = g.time === "night" ? "#3d3550" : s3;
    let out = sky(s1, s2, s3) + celestial(g);
    out += building(-46, 1420, 216, 760, s2, litFor(g), g.seed) + building(910, 1420, 216, 820, s2, litFor(g), g.seed + 1);
    const winGlow = g.time === "night" || g.time === "sunset" ? "#ffe9a8" : "#dff3ff";
    if (g.layout === 3) { // kiosk / stall
      out += `<rect x="190" y="820" width="700" height="600" rx="22" fill="${wall}"/>`
        + `<path d="M140 850 L540 560 L940 850Z" fill="${ac}"/><path d="M140 850 L540 560 L940 850 L880 850 L540 640 L200 850Z" fill="${ac2}" opacity="0.8"/>`
        + signBoard(540, 790, Math.min(700, 280 + (g.sign || "").length * 42), g.sign, ac, "#ffffff")
        + `<rect x="250" y="920" width="580" height="330" rx="18" fill="${winGlow}" stroke="#8fb6d9" stroke-width="10"/>`
        + displayDraw(g, 250, 920, 580, 330)
        + `<rect x="220" y="1250" width="640" height="52" rx="20" fill="#8a5a3b"/>`;
    } else if (g.layout === 2) { // wide glass front
      out += `<rect x="130" y="540" width="820" height="880" rx="22" fill="${wall}"/>`
        + `<rect x="100" y="452" width="880" height="132" rx="28" fill="${ac}"/>`
        + signText(540, 540, g.sign || "", (g.sign || "").length > 10 ? 58 : 74, "#ffffff")
        + `<rect x="180" y="660" width="720" height="560" rx="18" fill="${winGlow}" stroke="#8fb6d9" stroke-width="10"/>`
        + displayDraw(g, 180, 660, 720, 560)
        + `<rect x="452" y="1220" width="176" height="200" rx="14" fill="#5a4632"/><rect x="480" y="1248" width="120" height="110" rx="10" fill="#cfe6ff"/>`
        + [0, 1, 2, 3, 4, 5].map((i) => `<rect x="${180 + i * 120}" y="660" width="14" height="560" fill="#8fb6d9" opacity="0.7"/>`).join("");
    } else { // 0 classic / 1 mirrored
      const mir = g.layout === 1;
      const winX = mir ? 452 : 205, doorX = mir ? 205 : 680;
      out += `<rect x="150" y="560" width="780" height="860" rx="18" fill="${wall}"/>`
        + `<rect x="120" y="470" width="840" height="130" rx="26" fill="${ac}"/>`
        + signText(540, 560, g.sign || "", (g.sign || "").length > 10 ? 58 : 76, "#ffffff")
        + `<path d="M150 760 L930 760 L880 884 L200 884Z" fill="${ac}"/>`
        + Array.from({ length: 8 }, (_, i) => `<path d="M${200 + i * 85} 884 a42 34 0 0 0 85 0Z" fill="${i % 2 ? "#ffffff" : ac2}" opacity="0.94"/>`).join("")
        + `<rect x="${winX}" y="924" width="423" height="396" rx="16" fill="${winGlow}" stroke="#8fb6d9" stroke-width="10"/>`
        + displayDraw(g, winX, 924, 423, 396)
        + `<rect x="${doorX}" y="924" width="196" height="496" rx="16" fill="#5a4632"/><rect x="${doorX + 32}" y="964" width="132" height="216" rx="12" fill="#cfe6ff" opacity="0.88"/><circle cx="${doorX + 164}" cy="1200" r="13" fill="#FFD166"/>`;
    }
    out += ground(1420, groundC) + `<rect y="1420" width="1080" height="26" fill="#ffffff33"/>`;
    out += propDraw(g, 1420);
    if (g.time === "night") out += [240, 540, 840].map((x) => `<circle cx="${x}" cy="640" r="17" fill="#FFD166"/><circle cx="${x}" cy="640" r="44" fill="#FFD166" opacity="0.28"/>`).join("");
    return out;
  };
  const furnitureDraw = (g) => {
    const ac = g.pal[3], ac2 = g.pal[4], room = g.room;
    const tableSet = (n = 3) => [0, 1, 2].slice(0, n).map((i) => `<g transform="translate(${240 + i * 300} 1260)"><ellipse cx="0" cy="0" rx="126" ry="34" fill="#ffffff"/><rect x="-13" y="0" width="26" height="160" fill="#8a5a3b"/><circle cx="-38" cy="-46" r="26" fill="${ac}"/><rect x="-150" y="-70" width="52" height="150" rx="22" fill="${ac2}"/><rect x="98" y="-70" width="52" height="150" rx="22" fill="${ac2}"/></g>`).join("");
    const shelves = (x = 90, w = 430) => [0, 1, 2].map((r) => `<rect x="${x}" y="${380 + r * 230}" width="${w}" height="24" fill="#8a5a3b"/>` + Array.from({ length: 6 }, (_, i) => `<rect x="${x + 22 + i * ((w - 60) / 6)}" y="${298 + r * 230}" width="48" height="82" rx="8" fill="${[ac, ac2, "#FFD166", "#ff8fb5", "#5bb8d9", "#2ee6a8"][(i + r) % 6]}"/>`).join("")).join("");
    const desks = () => [0, 1].map((r) => [0, 1, 2].map((c) => `<g transform="translate(${220 + c * 330} ${1060 + r * 330})"><rect x="-148" y="40" width="296" height="40" rx="16" fill="#8a5a3b"/><rect x="-100" y="-96" width="200" height="128" rx="16" fill="#23233a"/><rect x="-84" y="-80" width="168" height="96" fill="${[ac, ac2, "#8fd4f7"][(c + r) % 3]}"/><rect x="-60" y="96" width="120" height="90" rx="26" fill="${ac2}"/></g>`).join("")).join("");
    const sofaSet = () => `<rect x="170" y="1080" width="740" height="300" rx="72" fill="${ac}"/><rect x="130" y="1000" width="820" height="176" rx="72" fill="${ac}" opacity="0.85"/><rect x="250" y="1032" width="150" height="130" rx="36" fill="#FFD166"/><rect x="680" y="1032" width="150" height="130" rx="36" fill="${ac2}"/><rect x="330" y="1430" width="420" height="44" rx="20" fill="#8a5a3b"/><ellipse cx="540" cy="1620" rx="400" ry="92" fill="${ac2}" opacity="0.5"/>`;
    const bedSet = () => `<rect x="140" y="1120" width="800" height="300" rx="58" fill="#ffffff"/><rect x="140" y="1120" width="800" height="116" rx="58" fill="#f7f0dd"/><rect x="200" y="1036" width="280" height="140" rx="48" fill="#ffffff"/><rect x="600" y="1036" width="280" height="140" rx="48" fill="#ffffff"/><path d="M140 1300 Q540 1200 940 1300 V1420 H140Z" fill="${ac}"/><ellipse cx="540" cy="1620" rx="400" ry="92" fill="${ac2}" opacity="0.45"/>`;
    if (room === "cafe" || room === "restaurant") return tableSet(3) + `<rect x="120" y="820" width="840" height="60" rx="24" fill="#8a5a3b"/>` + [0, 1, 2, 3, 4].map((i) => `<circle cx="${220 + i * 160}" cy="770" r="34" fill="${[ac, ac2, "#FFD166"][i % 3]}"/>`).join("");
    if (room === "salon") return [240, 540, 840].map((x) => `<rect x="${x - 92}" y="760" width="184" height="330" rx="92" fill="#ffe3f2" stroke="${ac}" stroke-width="13"/><rect x="${x - 72}" y="1130" width="144" height="62" rx="28" fill="${ac}"/><rect x="${x - 56}" y="1260" width="112" height="150" rx="40" fill="${ac2}"/>`).join("");
    if (room === "clinic" || room === "waiting") return [220, 540, 860].map((x) => `<g transform="translate(${x} 1180)"><rect x="-150" y="-56" width="300" height="166" rx="36" fill="#ffffff" stroke="#b8d8e8" stroke-width="10"/><rect x="-150" y="-56" width="300" height="64" rx="30" fill="#dff3ff"/><rect x="-128" y="-126" width="150" height="82" rx="34" fill="#ffffff" stroke="#b8d8e8" stroke-width="8"/><rect x="-118" y="110" width="26" height="90" fill="#8d99b5"/><rect x="92" y="110" width="26" height="90" fill="#8d99b5"/></g>`).join("") + iconAt(g.icon || "cross", 540, 620, 0.9, ac);
    if (room === "gym") return `<g transform="translate(320 1180)"><rect x="-230" y="-16" width="460" height="32" rx="16" fill="#c7d2ea"/>${[-206, -158, 158, 206].map((x, i) => `<rect x="${x - 27}" y="${-88 + (i % 2) * 22}" width="54" height="${176 - (i % 2) * 44}" rx="18" fill="#23233a"/>`).join("")}</g>`
      + [0, 1, 2, 3].map((i) => `<g transform="translate(${190 + i * 235} 1520)"><rect x="-54" y="-13" width="108" height="26" rx="13" fill="#c7d2ea"/><rect x="-76" y="-44" width="36" height="88" rx="14" fill="${ac}"/><rect x="40" y="-44" width="36" height="88" rx="14" fill="${ac}"/></g>`).join("")
      + `<circle cx="860" cy="1080" r="86" fill="${ac2}"/><path d="M796 1030 a74 74 0 0 1 128 0" stroke="#5a4632" stroke-width="20" fill="none"/>`;
    if (room === "shop") return shelves(90, 900) + `<rect x="240" y="1240" width="600" height="190" rx="24" fill="${ac}"/><rect x="240" y="1240" width="600" height="52" rx="24" fill="#ffffff" opacity="0.85"/>` + iconAt(g.icon, 540, 1360, 0.52, "#ffffff");
    if (room === "office" || room === "meeting" || room === "classroom") return (room === "classroom" ? `<rect x="190" y="330" width="700" height="400" rx="24" fill="#1f4a3a" stroke="#8a6a45" stroke-width="18"/>${signText(540, 500, g.sign || "CLASS", 76, "#ffffff")}<path d="M300 590 h480 M340 660 h400" stroke="#ffffff" stroke-width="13" stroke-linecap="round" opacity="0.8"/>` : "") + desks();
    if (room === "library") return shelves(70, 440) + shelves(570, 440) + tableSet(2);
    if (room === "lab") return [220, 540, 860].map((x, i) => `<g transform="translate(${x} 1080)"><path d="M-34 -240 h68 v110 l92 210 q14 44 -34 44 h-184 q-48 0 -34 -44 l92 -210Z" fill="#dff6ff" stroke="#8fd4c9" stroke-width="11"/><path d="M-84 30 Q0 -22 84 30 L112 96 Q124 124 92 124 H-92 Q-124 124 -112 96Z" fill="${[ac, ac2, "#5bb8d9"][i]}" opacity="0.88"/>${[0, 1, 2].map((j) => `<circle cx="${-40 + j * 42}" cy="${66 - ((t * 44 + j * 36) % 70)}" r="${11 + j * 4}" fill="#ffffff" opacity="0.85"/>`).join("")}</g>`).join("") + `<rect x="90" y="1260" width="900" height="52" rx="20" fill="#5a7a6e"/>`;
    if (room === "studio") return `<rect x="240" y="420" width="600" height="520" rx="24" fill="#ffffff" stroke="${ac}" stroke-width="14"/>` + iconAt(g.icon, 540, 680, 1.15, ac)
      + [170, 910].map((x) => `<g transform="translate(${x} 1280)"><path d="M0 -260 L-100 170 M0 -260 L100 170 M0 -260 V170" stroke="#33415e" stroke-width="18" stroke-linecap="round"/><rect x="-96" y="-440" width="192" height="190" rx="30" fill="#23233a"/><rect x="-74" y="-418" width="148" height="146" rx="20" fill="#fff6cf"/></g>`).join("");
    if (room === "workshop") return shelves(90, 430) + `<rect x="180" y="1220" width="720" height="56" rx="20" fill="#8a5a3b"/><rect x="240" y="1276" width="44" height="190" fill="#5a4632"/><rect x="796" y="1276" width="44" height="190" fill="#5a4632"/>` + iconAt(g.icon || "wrench", 540, 1040, 0.95, ac) + [320, 760].map((x) => `<circle cx="${x}" cy="1560" r="62" fill="#23233a"/><circle cx="${x}" cy="1560" r="28" fill="#8d99b5"/>`).join("");
    if (room === "kitchen") return `<rect x="90" y="760" width="900" height="130" rx="20" fill="${ac}"/>${[0, 1, 2, 3].map((i) => `<rect x="${130 + i * 220}" y="890" width="190" height="330" rx="16" fill="#ffffff" stroke="#d9e2f0" stroke-width="9"/>`).join("")}<rect x="430" y="920" width="220" height="300" rx="18" fill="#33415e"/>${[0, 1, 2, 3].map((i) => `<circle cx="${486 + (i % 2) * 108}" cy="${986 + Math.floor(i / 2) * 104}" r="34" fill="#17142c"/>`).join("")}<g transform="translate(540 760)"><ellipse cx="0" cy="-64" rx="86" ry="34" fill="#8d99b5"/><path d="M-86 -64 h172 l-22 64 h-128Z" fill="#5a6a85"/></g>`
      + `<rect x="140" y="560" width="800" height="24" fill="#8a5a3b"/>` + Array.from({ length: 7 }, (_, i) => `<rect x="${180 + i * 112}" y="478" width="58" height="82" rx="10" fill="${[ac, ac2, "#FFD166", "#ff8fb5"][i % 4]}"/>`).join("");
    if (room === "bathroom") return `<rect x="620" y="330" width="340" height="430" rx="170" fill="#dff3ff" stroke="${ac}" stroke-width="16"/><rect x="130" y="1080" width="820" height="260" rx="120" fill="#ffffff" stroke="#b8d8e8" stroke-width="13"/><ellipse cx="540" cy="1120" rx="360" ry="66" fill="#a8e0f7"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${330 + i * 110}" cy="${1086 - (i % 2) * 34 + Math.sin(t * 2 + i) * 8}" r="${26 + (i % 3) * 9}" fill="#ffffff" opacity="0.92"/>`).join("")}<path d="M850 760 v190 M790 950 h120" stroke="#8d99b5" stroke-width="20" stroke-linecap="round"/>`;
    if (room === "kids") return bedSet() + balloons(g.seed, [ac, ac2, "#FFD166"], 6) + [220, 860].map((x, i) => iconAt(i ? "ball" : "toy", x, 1560, 0.72, i ? ac2 : ac)).join("") + genBunting(300, g.seed, [ac, ac2, "#FFD166", "#ff8fb5"]);
    if (room === "bedroom" || room === "hotel") return bedSet() + [150, 930].map((x) => `<g transform="translate(${x} 1120)"><rect x="-64" y="150" width="128" height="170" fill="#5a4632"/><path d="M-60 160 L60 160 L34 46 L-34 46Z" fill="#FFD166"/><circle cx="0" cy="112" r="80" fill="#FFD166" opacity="0.25"/></g>`).join("");
    return sofaSet() + `<rect x="600" y="380" width="390" height="250" rx="22" fill="#23233a"/><rect x="622" y="402" width="346" height="206" fill="${ac2}"/><circle cx="795" cy="505" r="54" fill="#FFD166"/>`;
  };
  const genInterior = (g) => {
    const [s1, s2, s3, ac, ac2, floor] = g.pal;
    const wall = g.time === "night" ? s2 : s3;
    let out = `<rect width="1080" height="1920" fill="${wall}"/>`
      + `<path d="M0 1380 L1080 1380 L1080 1920 L0 1920Z" fill="${floor}"/><path d="M0 1380 L240 1080 L840 1080 L1080 1380Z" fill="${floor}" opacity="0.5"/>`;
    const wx = g.layout === 0 ? 90 : g.layout === 1 ? 570 : 300;
    if (g.window && g.window !== "none" && g.room !== "classroom") {
      const night = g.window === "night" || g.time === "night";
      out += bigWindow(wx, 300, 420, 540, g.window === "sea" ? "#8fe0f7" : "#aee3ff", night);
      if (g.window === "city") out += building(wx + 36, 840, 120, 300, s2, litFor(g), g.seed) + building(wx + 176, 840, 104, 400, ac, litFor(g), g.seed + 1) + building(wx + 296, 840, 96, 250, s2, litFor(g), g.seed + 2);
      if (g.window === "sea") out += wavesOn(700, g.seed, "#ffffff", 2);
    }
    out += [270, 540, 810].map((x) => `<line x1="${x}" y1="0" x2="${x}" y2="210" stroke="#5a4632" stroke-width="9"/><path d="M${x - 72} 300 L${x + 72} 300 L${x + 38} 204 H${x - 38}Z" fill="#FFD166"/><circle cx="${x}" cy="322" r="76" fill="#FFD166" opacity="${g.time === "night" ? 0.34 : 0.18}"/>`).join("");
    if (g.sign) out += signBoard(g.layout === 2 ? 540 : (g.layout === 0 ? 760 : 320), 300, Math.min(560, 240 + g.sign.length * 40), g.sign, ac, "#ffffff");
    else if (g.icon && g.room !== "clinic") out += iconAt(g.icon, g.layout === 0 ? 790 : 290, 430, 0.78, ac);
    const furn = furnitureDraw(g);
    out += g.layout === 1 ? `<g transform="translate(1080 0) scale(-1 1)">${furn}</g>` : furn;
    out += `<ellipse cx="540" cy="1700" rx="430" ry="96" fill="${ac}" opacity="0.28"/>`;
    return out;
  };
  const genNature = (g) => {
    const [s1, s2, s3, ac, ac2, groundC] = g.pal;
    let out = sky(s1, s2, s3) + (g.biome === "underwater" || g.biome === "cave" ? "" : celestial(g));
    const b = g.biome;
    if (b === "underwater") {
      out = sky("#0a4a7a", "#1273a8", "#1c9ed9") + [0, 1, 2].map((i) => `<path d="M${180 + i * 330} 0 L${300 + i * 330} 1180 L${470 + i * 330} 1180 L${360 + i * 330} 0Z" fill="#ffffff" opacity="0.13"/>`).join("");
      out += Array.from({ length: 11 }, (_, i) => { const x = ((rnd(i, g.seed) * 1200 + t * (26 + i * 4)) % 1280) - 100, y = 340 + rnd(i, g.seed + 2) * 980; return `<g transform="translate(${f(x)} ${f(y)}) scale(${0.62 + rnd(i, g.seed + 3) * 0.6})">${ICONS.fish([ac, ac2, "#FFD166", "#ff8fb5"][i % 4])}</g>`; }).join("");
      out += Array.from({ length: 34 }, (_, i) => { const x = rnd(i, g.seed + 5) * 1080, y = 1920 - ((rnd(i, g.seed + 6) * 1920 + t * (54 + rnd(i, g.seed + 7) * 60)) % 1920); return `<circle cx="${f(x)}" cy="${f(y)}" r="${5 + rnd(i, g.seed + 8) * 13}" fill="#ffffff" opacity="0.55"/>`; }).join("");
      out += `<path d="M0 1560 Q360 1460 720 1540 T1080 1520 V1920 H0Z" fill="#e8d9a8"/>`
        + [140, 420, 720, 950].map((x, i) => `<g transform="translate(${x} 1620)"><path d="M0 0 Q-70 -130 -120 -150 M0 0 Q-24 -170 10 -240 M0 0 Q60 -140 118 -168" stroke="${[ac, ac2, "#ff8fb5"][i % 3]}" stroke-width="34" fill="none" stroke-linecap="round"/><circle cx="-120" cy="-150" r="26" fill="${ac2}"/><circle cx="10" cy="-240" r="26" fill="${ac}"/><circle cx="118" cy="-168" r="26" fill="#FFD166"/></g>`).join("");
      return out + weatherFx(g);
    }
    if (b === "cave") {
      out = `<rect width="1080" height="1920" fill="${s1}"/><path d="M120 1920 V760 a420 520 0 0 1 840 0 V1920Z" fill="${s2}"/>`
        + [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${190 + i * 140} 420 l44 230 l44 -230Z" fill="${groundC}"/>`).join("")
        + [200, 470, 760, 940].map((x, i) => `<path d="M${x} 1700 l54 -300 l54 300Z" fill="${i % 2 ? ac : ac2}" opacity="0.92"/><path d="M${x + 54} 1400 V1700" stroke="#ffffff" stroke-width="8" opacity="0.6"/>`).join("")
        + `<ellipse cx="540" cy="1760" rx="400" ry="104" fill="${ac}" opacity="0.55"/>` + wavesOn(1700, g.seed, "#ffffff", 2)
        + Array.from({ length: 30 }, (_, i) => `<circle cx="${f(rnd(i, g.seed) * 1080)}" cy="${f(500 + rnd(i, g.seed + 2) * 1100)}" r="${4 + rnd(i, g.seed + 3) * 7}" fill="#FFD166" opacity="${0.35 + 0.55 * Math.abs(Math.sin(t * 1.8 + i))}"/>`).join("");
      return out;
    }
    if (b === "mountain" || b === "cliff" || b === "canyon") {
      out += `<path d="M-80 1280 L300 450 L560 970 L760 530 L1160 1280Z" fill="${b === "canyon" ? ac : "#5b7fb8"}"/>`
        + (b === "canyon" ? [[ac2, 980], [groundC, 1240]].map(([c, y], i) => `<path d="M0 ${y} L${320 + i * 40} ${y - 90} L560 ${y - 30} L820 ${y - 110} L1080 ${y - 40} V1920 H0Z" fill="${c}"/>`).join("")
          : `<path d="M300 450 L394 624 L332 666 L274 600 L220 646Z" fill="#ffffff"/><path d="M760 530 L844 678 L784 720 L726 656 L684 698Z" fill="#ffffff"/>`);
      out += hills(1280, ac2, groundC);
    } else if (b === "desert" || b === "island" || b === "beach") {
      out += `<path d="M0 1160 Q270 1100 540 1160 T1080 1140 V1920 H0Z" fill="#1c9ed9"/>` + wavesOn(1280, g.seed);
      if (b === "desert") out = sky(s1, s2, s3) + celestial(g) + hills(1160, "#e8c95c", groundC) + `<path d="M0 1480 Q400 1380 1080 1460 V1920 H0Z" fill="${ac2}" opacity="0.7"/>`;
      else out += `<ellipse cx="540" cy="1620" rx="560" ry="250" fill="#f2ddab"/><ellipse cx="540" cy="1560" rx="450" ry="180" fill="#f7e8c0"/>`;
    } else if (b === "waterfall" || b === "river" || b === "lake" || b === "wetland") {
      out += hills(1080, ac2, groundC);
      if (b === "waterfall") out += `<path d="M240 560 H840 L900 1420 H180Z" fill="#5a6a7a"/><path d="M420 560 H660 L700 1420 H380Z" fill="#a8e0f7"/><path d="M470 560 H540 L560 1420 H450Z M570 560 H630 L660 1420 H590Z" stroke="#ffffff" stroke-width="26" opacity="0.85"/>`
        + [0, 1, 2].map((i) => cloud(400 + i * 150, 1460 + (i % 2) * 50, 0.62, "#ffffff", 0.88)).join("");
      out += `<path d="M0 1460 Q360 1380 720 1450 T1080 1430 V1920 H0Z" fill="#1c8fd9"/>` + wavesOn(1560, g.seed);
      if (b === "river") out += `<path d="M430 1920 Q560 1680 500 1500" stroke="#8fd4f7" stroke-width="90" fill="none" stroke-linecap="round" opacity="0.8"/>`;
    } else if (b === "volcano") {
      out += `<path d="M120 1500 L420 700 H660 L960 1500Z" fill="#4a3a52"/><path d="M420 700 H660 L620 820 H460Z" fill="#2c2140"/>`
        + `<path d="M540 760 Q500 1020 560 1240 Q610 1420 540 1620" stroke="#ff7a3d" stroke-width="64" fill="none" stroke-linecap="round"/><path d="M540 760 Q500 1020 560 1240" stroke="#ffb020" stroke-width="28" fill="none" stroke-linecap="round"/>`
        + [0, 1, 2].map((i) => cloud(470 + i * 80, 560 - i * 120, 0.62 + i * 0.16, "#8d99b5", 0.88)).join("")
        + hills(1460, groundC, s2);
    } else if (b === "snow") {
      out += `<path d="M-80 1240 L320 540 L600 1020 L800 600 L1160 1240Z" fill="#8fb6d9"/><path d="M320 540 L410 700 L348 742 L296 676 L244 720Z" fill="#ffffff"/>`
        + hills(1280, "#eaf6ff", "#dff2ff")
        + `<g transform="translate(800 1560)"><circle cy="60" r="104" fill="#ffffff"/><circle cy="-96" r="72" fill="#ffffff"/><circle cx="-24" cy="-112" r="10" fill="#23233a"/><circle cx="24" cy="-112" r="10" fill="#23233a"/><path d="M0 -96 L74 -82 L0 -66Z" fill="#f27805"/><rect x="-52" y="-196" width="104" height="34" rx="14" fill="${ac}"/><rect x="-36" y="-262" width="72" height="72" rx="12" fill="${ac}"/></g>`;
    } else if (b === "field" || b === "meadow") {
      out += hills(1120, ac2, groundC) + `<path d="M0 1500 Q360 1400 720 1480 T1080 1460 V1920 H0Z" fill="${ac}" opacity="0.65"/>`
        + [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${i * 200 - 60} 1920 Q${360 + i * 60} 1640 540 1520" stroke="${ac2}" stroke-width="11" fill="none" opacity="0.75"/>`).join("");
    } else { // forest / jungle
      out += hills(1180, ac2, groundC);
      out += [0, 1, 2, 3, 4, 5].map((i) => vegAt(g.veg === "none" ? "pine" : g.veg, 60 + i * 196, 1400 + (i % 2) * 90, 1.25)).join("");
      if (b === "jungle") out += [120, 540, 960].map((x) => `<path d="M${x} 0 q30 320 -18 560" stroke="#1c7a43" stroke-width="17" fill="none"/>`).join("")
        + [180, 900].map((x) => `<ellipse cx="${x}" cy="420" rx="170" ry="72" fill="#1c9e57" transform="rotate(${x < 540 ? -28 : 28} ${x} 420)"/>`).join("");
    }
    if (g.feature === "rainbow") out += [0, 1, 2, 3].map((i) => `<path d="M${120 + i * 44} 1240 a${420 - i * 44} ${420 - i * 44} 0 0 1 ${840 - i * 88} 0" stroke="${["#e63b4e", "#ffb020", "#2ee6a8", "#5bb8d9"][i]}" stroke-width="40" fill="none" opacity="0.85"/>`).join("");
    if (g.feature === "flowers" || b === "meadow" || b === "field") out += Array.from({ length: 42 }, (_, i) => { const x = rnd(i, g.seed + 11) * 1080, y = 1480 + rnd(i, g.seed + 12) * 400; return `<circle cx="${f(x)}" cy="${f(y)}" r="${13 + rnd(i, g.seed + 13) * 12}" fill="${[ac, ac2, "#FFD166", "#ff8fb5", "#ffffff"][i % 5]}"/><circle cx="${f(x)}" cy="${f(y)}" r="6" fill="#fff3cf"/>`; }).join("");
    if (g.feature === "boat") out += boat(700 + Math.sin(t * 0.7) * 24, 1560, 0.9, ac);
    if (g.feature === "tent") out += `<g transform="translate(300 1620)"><path d="M0 -280 L260 60 H-260Z" fill="${ac}"/><path d="M0 -280 L96 60 H-96Z" fill="${ac2}"/><path d="M0 -120 L64 60 H-64Z" fill="#2c2140"/></g>` + `<circle cx="820" cy="1660" r="54" fill="#ffb020"/><circle cx="820" cy="1660" r="96" fill="#ff7a3d" opacity="0.4"/>`;
    if (g.feature === "bridge") out += `<path d="M0 1420 Q540 1260 1080 1420" stroke="#8a5a3b" stroke-width="54" fill="none"/>` + [0, 1, 2, 3, 4, 5, 6].map((i) => `<line x1="${90 + i * 150}" y1="${1400 - Math.sin(i / 6 * Math.PI) * 92}" x2="${90 + i * 150}" y2="1540" stroke="#8a5a3b" stroke-width="15"/>`).join("");
    if (g.feature === "rocks" || g.feature === "ice") out += [180, 540, 900].map((x, i) => `<path d="M${x - 140} 1680 L${x - 40} ${1460 - i * 40} L${x + 70} 1560 L${x + 140} 1680Z" fill="${g.feature === "ice" ? "#eaf6ff" : "#8d99b5"}"/>`).join("");
    if (g.feature === "lava" && b !== "volcano") out += `<path d="M420 1920 Q540 1660 480 1480" stroke="#ff7a3d" stroke-width="66" fill="none" stroke-linecap="round"/><path d="M420 1920 Q540 1660 480 1480" stroke="#ffb020" stroke-width="28" fill="none" stroke-linecap="round"/>`;
    out += vegRow(g.veg, b === "beach" || b === "island" ? 1580 : 1660, g.seed + 15, b === "forest" || b === "jungle" ? 3 : 5, 0.78, 1.12);
    out += weatherFx(g);
    if (g.time !== "night" && b !== "underwater") out += birds(g.seed + 3);
    return out;
  };
  const genEvent = (g) => {
    const [s1, s2, s3, ac, ac2, groundC] = g.pal;
    const cols = [ac, ac2, "#FFD166", "#ff8fb5", "#5bb8d9"];
    let out = "";
    if (g.form === "stage" || g.form === "concert" || g.form === "ceremony") {
      out = sky(s1, s2, s3) + (g.time === "night" ? stars(80, 800, g.seed) : celestial(g));
      out += `<path d="M300 1420 V820 a240 240 0 0 1 480 0 v600" stroke="${ac}" stroke-width="42" fill="none"/>`
        + [0, 1, 2, 3, 4, 5, 6].map((i) => { const a = Math.PI * i / 6; return `<circle cx="${f(540 - Math.cos(a) * 240)}" cy="${f(820 - Math.sin(a) * 240)}" r="36" fill="${cols[i % cols.length]}"/>`; }).join("");
      out += [180, 900].map((x) => `<path d="M${x} 180 L${x < 540 ? 430 : 650} 1420 L${x < 540 ? 650 : 430} 1420Z" fill="#fff6cf" opacity="0.20"/>`).join("");
      out += ground(1420, groundC) + `<ellipse cx="540" cy="1500" rx="430" ry="104" fill="${ac}" opacity="0.5"/>`;
      if (g.sign) out += signBoard(540, 430, Math.min(760, 300 + g.sign.length * 44), g.sign, ac, "#ffffff");
      if (g.icon) out += iconAt(g.icon, 540, 1060, 1.25, ac);
    } else if (g.form === "sports") {
      out = sky(s1, s2, s3) + celestial(g);
      out += `<ellipse cx="540" cy="1000" rx="570" ry="310" fill="${s2}"/>`
        + Array.from({ length: 70 }, (_, i) => { const a = rnd(i, g.seed) * Math.PI * 2, r = 0.58 + rnd(i, g.seed + 2) * 0.36; return `<circle cx="${f(540 + Math.cos(a) * 530 * r)}" cy="${f(1000 + Math.sin(a) * 272 * r)}" r="9" fill="${cols[i % cols.length]}" opacity="0.88"/>`; }).join("")
        + `<path d="M0 1240 H1080 V1920 H0Z" fill="#2e9e4f"/><ellipse cx="540" cy="1560" rx="300" ry="150" fill="none" stroke="#ffffff" stroke-width="12"/><line x1="0" y1="1560" x2="1080" y2="1560" stroke="#ffffff" stroke-width="10"/>`
        + [120, 960].map((x) => `<rect x="${x - 10}" y="420" width="20" height="420" fill="#8d99b5"/><circle cx="${x}" cy="392" r="52" fill="#fff6cf"/><circle cx="${x}" cy="392" r="112" fill="#fff6cf" opacity="0.24"/>`).join("");
      if (g.sign) out += signBoard(540, 560, Math.min(720, 280 + g.sign.length * 42), g.sign, ac, "#ffffff");
      if (g.icon) out += iconAt(g.icon, 540, 1560, 0.95, ac);
    } else if (g.form === "picnic") {
      out = sky(s1, s2, s3) + celestial(g) + hills(1180, ac2, groundC);
      out += tree(180, 1420, 1.3) + tree(920, 1460, 1.05);
      out += `<g transform="translate(540 1620)"><path d="M-360 120 L-240 -90 H240 L360 120Z" fill="#ffffff"/>${[0, 1, 2, 3].map((i) => `<path d="M${-300 + i * 150} 92 L${-240 + i * 150} -62 H${-150 + i * 150} L${-210 + i * 150} 92Z" fill="${i % 2 ? ac : ac2}" opacity="0.85"/>`).join("")}</g>`
        + iconAt(g.icon || "cake", 540, 1480, 0.72, ac)
        + `<g transform="translate(820 1560)"><path d="M-170 0 L0 -170 L170 0 Q85 -46 0 0 Q-85 -46 -170 0Z" fill="${ac2}"/><rect x="-8" y="-170" width="16" height="270" fill="#8a5a3b"/></g>`;
      if (g.sign) out += signBoard(540, 520, Math.min(680, 260 + g.sign.length * 42), g.sign, ac, "#ffffff");
    } else if (g.form === "festival" || g.form === "market-fair") {
      out = sky(s1, s2, s3) + celestial(g) + skyline(1220, [s2, ac], litFor(g), g.seed, 300, 620);
      out += [0, 1, 2].map((i) => { const x = 50 + i * 350, c = cols[i % cols.length]; return `<g transform="translate(${x} 1500)"><path d="M-16 -300 L160 -392 L336 -300 L306 -238 L14 -238Z" fill="${c}"/><rect x="18" y="-238" width="284" height="238" fill="#fff3d6"/>${[0, 1, 2, 3].map((j) => `<circle cx="${66 + j * 64}" cy="-128" r="29" fill="${cols[(i + j) % cols.length]}"/>`).join("")}<rect x="8" y="-52" width="304" height="30" fill="#8a5a3b"/></g>`; }).join("");
      out += ground(1500, groundC);
      if (g.sign) out += signBoard(540, 500, Math.min(760, 300 + g.sign.length * 44), g.sign, ac, "#ffffff");
      if (g.icon) out += iconAt(g.icon, 540, 760, 0.85, ac);
    } else { // party
      out = `<rect width="1080" height="1920" fill="${s3}"/><path d="M0 1420 H1080 V1920 H0Z" fill="${groundC}"/>`
        + `<path d="M240 1420 V760 a300 300 0 0 1 600 0 v660" stroke="${ac}" stroke-width="36" fill="none"/>`;
      if (g.sign) out += signBoard(540, 396, Math.min(760, 300 + g.sign.length * 44), g.sign, ac, "#ffffff");
      out += `<rect x="220" y="1260" width="640" height="56" rx="24" fill="#8a5a3b"/><rect x="300" y="1316" width="44" height="190" fill="#5a4632"/><rect x="736" y="1316" width="44" height="190" fill="#5a4632"/>`
        + iconAt(g.icon || "cake", 540, 1080, 1.15, ac)
        + [270, 810].map((x, i) => iconAt("gift", x, 1170, 0.62, i ? ac2 : ac)).join("");
    }
    if (g.decor === "balloons") out += balloons(g.seed, cols, 10);
    else if (g.decor === "bunting" || g.decor === "flags") out += genBunting(240, g.seed, cols) + genBunting(480, g.seed + 2, cols);
    else if (g.decor === "lanterns") out += [0, 1].map((r) => `<path d="M-20 ${300 + r * 260} Q540 ${470 + r * 260} 1100 ${300 + r * 260}" stroke="#5a4632" stroke-width="7" fill="none"/>` + Array.from({ length: 7 }, (_, i) => { const x = 100 + i * 148, y = 330 + r * 260 + Math.sin(i / 6 * Math.PI) * 108; return iconAt("lantern", x, f(y + 60), 0.42, cols[(i + r) % cols.length]); }).join("")).join("");
    else if (g.decor === "lights") out += [0, 1, 2].map((r) => `<path d="M-20 ${280 + r * 240} Q540 ${440 + r * 240} 1100 ${280 + r * 240}" stroke="#5a4632" stroke-width="7" fill="none"/>` + Array.from({ length: 11 }, (_, i) => { const x = 60 + i * 96, y = 296 + r * 240 + Math.sin(i / 10 * Math.PI) * 104; return `<circle cx="${x}" cy="${f(y)}" r="19" fill="${cols[(i + r) % cols.length]}" opacity="${0.55 + 0.45 * Math.abs(Math.sin(t * 2.6 + i + r))}"/><circle cx="${x}" cy="${f(y)}" r="42" fill="${cols[(i + r) % cols.length]}" opacity="0.22"/>`; }).join("")).join("");
    else if (g.decor === "confetti") out += genConfetti(g.seed, cols, 54);
    else if (g.decor === "fireworks") out += fireworksAt(g.seed, cols);
    else if (g.decor === "flowers") out += Array.from({ length: 36 }, (_, i) => { const x = rnd(i, g.seed) * 1080, y = 1500 + rnd(i, g.seed + 2) * 380; return `<circle cx="${f(x)}" cy="${f(y)}" r="${15 + rnd(i, g.seed + 3) * 13}" fill="${cols[i % cols.length]}"/><circle cx="${f(x)}" cy="${f(y)}" r="6" fill="#fff3cf"/>`; }).join("");
    return out;
  };
  const genAbstract = (g) => {
    const [s1, s2, s3, ac, ac2, groundC] = g.pal;
    const cols = [ac, ac2, "#FFD166", "#ff8fb5", "#5bb8d9", "#2ee6a8"];
    let out = sky(s1, s2, s3);
    const p = g.pattern;
    if (p === "waves") out += cols.slice(0, 4).map((c, i) => `<path d="M0 ${900 + i * 210} Q270 ${710 + i * 210 + Math.sin(t * 1.1 + i) * 44} 540 ${900 + i * 210} T1080 ${860 + i * 210} V1920 H0Z" fill="${c}" opacity="${0.72 - i * 0.08}"/>`).join("");
    else if (p === "dots" || p === "halftone") out += Array.from({ length: 15 }, (_, r) => Array.from({ length: 8 }, (_, c) => `<circle cx="${70 + c * 136 + (r % 2) * 62}" cy="${84 + r * 132}" r="${p === "halftone" ? 10 + ((r + c) % 4) * 9 : 24 + ((r * 7 + c) % 3) * 8}" fill="${cols[(r + c) % cols.length]}" opacity="0.82"/>`).join("")).join("");
    else if (p === "grid") out += `<circle cx="540" cy="720" r="250" fill="${ac}"/>` + [0, 1, 2, 3].map((i) => `<rect x="240" y="${660 + i * 72}" width="600" height="${15 + i * 10}" fill="${s2}"/>`).join("")
      + `<path d="M0 1080 H1080 V1920 H0Z" fill="${s1}"/>` + Array.from({ length: 13 }, (_, i) => `<line x1="${540 + (i - 6) * 44}" y1="1080" x2="${540 + (i - 6) * 232}" y2="1920" stroke="${ac2}" stroke-width="7" opacity="0.85"/>`).join("")
      + Array.from({ length: 9 }, (_, i) => { const y = 1080 + Math.pow(i / 8, 1.7) * 840; return `<line x1="0" y1="${f(y)}" x2="1080" y2="${f(y)}" stroke="${ac}" stroke-width="7" opacity="0.85"/>`; }).join("");
    else if (p === "geometric" || p === "triangles") out += Array.from({ length: 30 }, (_, i) => {
      const x = 90 + rnd(i, g.seed) * 900, y = 140 + rnd(i, g.seed + 2) * 1640, sc = 0.65 + rnd(i, g.seed + 3) * 1.05, c = cols[i % cols.length];
      const sh = p === "triangles" || i % 4 === 2 ? `<path d="M0 -78 L78 60 H-78Z" fill="${c}"/>` : i % 4 === 0 ? `<circle r="62" fill="${c}"/>` : i % 4 === 1 ? `<rect x="-62" y="-62" width="124" height="124" rx="20" fill="${c}"/>` : `<path d="M0 -74 L60 0 L0 74 L-60 0Z" fill="${c}"/>`;
      return `<g transform="translate(${f(x)} ${f(y + Math.sin(t * 1.2 + i) * 18)}) rotate(${f(i * 23 + Math.sin(t + i) * 9)}) scale(${f(sc)})" opacity="0.92">${sh}</g>`;
    }).join("");
    else if (p === "bokeh" || p === "orbs") out += Array.from({ length: 34 }, (_, i) => {
      const x = rnd(i, g.seed) * 1080, y = rnd(i, g.seed + 2) * 1920, r = 36 + rnd(i, g.seed + 3) * 130;
      return `<circle cx="${f(x)}" cy="${f(y + Math.sin(t * 0.8 + i) * 20)}" r="${f(r)}" fill="${cols[i % cols.length]}" opacity="${p === "bokeh" ? 0.20 + rnd(i, g.seed + 4) * 0.22 : 0.5}"/>`;
    }).join("");
    else if (p === "rays") out += Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2 + t * 0.05; return `<path d="M540 900 L${f(540 + Math.cos(a) * 1250)} ${f(900 + Math.sin(a) * 1250)} L${f(540 + Math.cos(a + 0.16) * 1250)} ${f(900 + Math.sin(a + 0.16) * 1250)}Z" fill="${i % 2 ? ac : ac2}" opacity="0.5"/>`; }).join("") + `<circle cx="540" cy="900" r="190" fill="${s3}"/>`;
    else if (p === "checker") out += Array.from({ length: 16 }, (_, r) => Array.from({ length: 9 }, (_, c) => (r + c) % 2 ? `<rect x="${c * 120}" y="${r * 120}" width="120" height="120" fill="${ac}" opacity="0.82"/>` : "").join("")).join("");
    else if (p === "stripes") out += Array.from({ length: 14 }, (_, i) => `<rect x="${-300 + i * 130}" y="-200" width="66" height="2400" fill="${cols[i % cols.length]}" opacity="0.78" transform="rotate(24 540 960)"/>`).join("");
    else if (p === "confetti") out += genConfetti(g.seed, cols, 90);
    else if (p === "rings") out += [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="540" cy="900" r="${470 - i * 72}" fill="none" stroke="${cols[i % cols.length]}" stroke-width="42" opacity="${0.9 - i * 0.08}"/>`).join("");
    else if (p === "arches") out += [0, 1, 2, 3].map((i) => `<path d="M${120 + i * 110} 1720 V${760 + i * 40} a${420 - i * 110} ${420 - i * 110} 0 0 1 ${840 - i * 220} 0 V1720" stroke="${cols[i % cols.length]}" stroke-width="64" fill="none" opacity="0.88"/>`).join("");
    else if (p === "stars") out += stars(190, 1850, g.seed) + Array.from({ length: 9 }, (_, i) => { const x = 130 + rnd(i, g.seed + 5) * 820, y = 220 + rnd(i, g.seed + 6) * 1400; return iconAt("star", x, y, 0.42 + rnd(i, g.seed + 7) * 0.4, cols[i % cols.length]); }).join("");
    else if (p === "marble") out += Array.from({ length: 12 }, (_, i) => `<path d="M-80 ${120 + i * 160} Q300 ${40 + i * 160 + Math.sin(t * 0.6 + i) * 36} 560 ${170 + i * 150} T1160 ${90 + i * 160}" stroke="${cols[i % cols.length]}" stroke-width="${26 + (i % 3) * 18}" fill="none" opacity="0.42" stroke-linecap="round"/>`).join("");
    if (g.motif === "circle") out += `<circle cx="540" cy="900" r="300" fill="${ac}" opacity="0.9"/><circle cx="540" cy="900" r="216" fill="${s3}" opacity="0.92"/><circle cx="540" cy="900" r="132" fill="none" stroke="${ac2}" stroke-width="34" opacity="0.9"/><circle cx="540" cy="900" r="46" fill="${ac}"/>`;
    else if (g.motif === "star") out += iconAt("star", 540, 900, 2.15, ac);
    else if (g.motif === "heart") out += iconAt("heart", 540, 900, 2.0, ac);
    else if (g.motif === "diamond") out += `<path d="M540 560 L820 900 L540 1240 L260 900Z" fill="${ac}" opacity="0.92"/><path d="M540 680 L700 900 L540 1120 L380 900Z" fill="${s3}" opacity="0.9"/>`;
    return out;
  };
  const genScene = (g) => {
    if (g.kind === "space") return genSpace(g);
    if (g.kind === "place") return genPlace(g);
    if (g.kind === "road") return genRoad(g);
    if (g.kind === "building") return genBuilding(g);
    if (g.kind === "shop") return genShop(g);
    if (g.kind === "interior") return genInterior(g);
    if (g.kind === "nature") return genNature(g);
    if (g.kind === "event") return genEvent(g);
    return genAbstract(g);
  };

  const builder = S[id];
  const gen = (typeof BG_GEN_MAP !== "undefined" && BG_GEN_MAP[id]) || null;
  if (!builder && !gen)
    throw new Error(`unknown background "${id}" — list ids with: node scripts/list.mjs backgrounds`);
  let scene = builder ? builder() : genScene(gen);
  // Gentle drifting motes for otherwise-static stage/board scenes.
  const STILL = ["mall-inside","gym","classroom","library","metro-station","art-gallery","concert-hall","hotel-room","wedding-stage","retro-sun","chalkboard","whiteboard","notebook-page","comic-halftone","spotlight-stage","studio-backdrop","prayer-room"];
  if (STILL.includes(id)) {
    scene += Array.from({ length: 22 }, (_, i) => {
      const genX = (rnd(i, 401) * 1080 + Math.sin(t * 0.7 + i) * 36 + 1080) % 1080;
      const genY = 1920 - ((rnd(i, 402) * 1920 + t * (26 + rnd(i, 403) * 34)) % 1920);
      return `<circle cx="${f(genX)}" cy="${f(genY)}" r="${4 + rnd(i, 404) * 7}" fill="#ffffff" opacity="${0.16 + 0.3 * Math.abs(Math.sin(t * 1.6 + i))}"/>`;
    }).join("");
  }
  // Readability finish: soft bottom shade (captions/character zone) + vignette.
  const shade = `<defs><linearGradient id="shade${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.52" stop-color="#0a0a24" stop-opacity="0"/>
      <stop offset="0.82" stop-color="#0a0a24" stop-opacity="0.30"/>
      <stop offset="1" stop-color="#0a0a24" stop-opacity="0.46"/></linearGradient>
    <radialGradient id="vig${uid}" cx="0.5" cy="0.44" r="0.85">
      <stop offset="0.62" stop-color="#000000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000000" stop-opacity="0.26"/></radialGradient></defs>
    <rect width="1080" height="1920" fill="url(#shade${uid})"/>
    <rect width="1080" height="1920" fill="url(#vig${uid})"/>`;
  return `<svg width="${W}" height="${H}" viewBox="0 0 1080 1920" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${id} background">${scene}${shade}</svg>`;
}

export function isValidBackground(id) {
  return BACKGROUNDS.some((b) => b.id === id);
}
