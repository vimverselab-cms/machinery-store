/* ==========================================================================
   PRODUCT LIST — EDIT THIS FILE ONLY
   Add / remove products here. Each product needs:
     id, name, category, price (BDT number), image, specs, description, inStock
   Categories must be exactly one of:
     "Tractor", "Generator", "Dynamo", "Diesel Engine", "Gasoline Engine", "Power Tiller"
   To use your own photo, put it in assets/img/ and set image: "/assets/img/your-photo.jpg"
   ========================================================================== */

const PRODUCTS = [
  {
    id: "tractor-mahindra-575",
    name: "Mahindra 575 DI Tractor",
    category: "Tractor",
    price: 845000,
    image: "/assets/img/tractor.svg",
    specs: ["45 HP", "2WD", "Diesel"],
    description: "Balanced 45 HP workhorse for paddy, wheat and haulage work.",
    inStock: true
  },
  {
    id: "tractor-sonalika-60",
    name: "Sonalika DI 60 RX Tractor",
    category: "Tractor",
    price: 1090000,
    image: "/assets/img/tractor.svg",
    specs: ["60 HP", "4WD", "Diesel"],
    description: "Four-wheel drive pulling power for heavy soil and large fields.",
    inStock: true
  },
  {
    id: "generator-honda-eu70is",
    name: "Honda EU70is Inverter Generator",
    category: "Generator",
    price: 425000,
    image: "/assets/img/generator.svg",
    specs: ["7 kVA", "Petrol", "Silent"],
    description: "Ultra-quiet inverter generator with clean power for sensitive loads.",
    inStock: true
  },
  {
    id: "generator-cummins-c55d5",
    name: "Cummins C55D5 Diesel Generator",
    category: "Generator",
    price: 680000,
    image: "/assets/img/generator.svg",
    specs: ["55 kVA", "Diesel", "3 Phase"],
    description: "Rugged standby diesel genset for shops, factories and offices.",
    inStock: true
  },
  {
    id: "dynamo-kirloskar-15",
    name: "Kirloskar 15 kVA Alternator",
    category: "Dynamo",
    price: 245000,
    image: "/assets/img/dynamo.svg",
    specs: ["15 kVA", "415 V", "3 Phase"],
    description: "Brushless alternator with steady voltage for continuous duty.",
    inStock: true
  },
  {
    id: "dynamo-stamford-25",
    name: "Stamford 25 kVA Dynamo",
    category: "Dynamo",
    price: 390000,
    image: "/assets/img/dynamo.svg",
    specs: ["25 kVA", "1500 RPM", "Brushless"],
    description: "Heavy-duty dynamo built for generator rebuilding and backup plants.",
    inStock: true
  },
  {
    id: "engine-yanmar-tf120",
    name: "Yanmar TF120 Diesel Engine",
    category: "Diesel Engine",
    price: 135000,
    image: "/assets/img/diesel-engine.svg",
    specs: ["12 HP", "Single Cylinder", "Water Cooled"],
    description: "Fuel-thrifty single-cylinder diesel for pumps and tillers.",
    inStock: true
  },
  {
    id: "engine-kubota-rt140",
    name: "Kubota RT140 Diesel Engine",
    category: "Diesel Engine",
    price: 175000,
    image: "/assets/img/diesel-engine.svg",
    specs: ["14 HP", "Electric Start", "4-Stroke"],
    description: "Reliable 14 HP diesel with electric start and low vibration.",
    inStock: true
  },
  {
    id: "engine-honda-gx390",
    name: "Honda GX390 Petrol Engine",
    category: "Gasoline Engine",
    price: 78000,
    image: "/assets/img/gasoline-engine.svg",
    specs: ["13 HP", "4-Stroke", "Recoil Start"],
    description: "Legendary GX series petrol engine for pumps, mixers and tillers.",
    inStock: true
  },
  {
    id: "engine-briggs-2100",
    name: "Briggs & Stratton 2100 Series",
    category: "Gasoline Engine",
    price: 52000,
    image: "/assets/img/gasoline-engine.svg",
    specs: ["7 HP", "OHV", "Petrol"],
    description: "Compact OHV petrol engine with easy recoil starting.",
    inStock: true
  },
  {
    id: "tiller-kubota-smw70",
    name: "Kubota SMW-70 Power Tiller",
    category: "Power Tiller",
    price: 165000,
    image: "/assets/img/power-tiller.svg",
    specs: ["7 HP", "Diesel", "Rotary"],
    description: "Two-wheel tiller that prepares rows fast in small fields.",
    inStock: true
  },
  {
    id: "tiller-yanmar-yh80",
    name: "Yanmar YH-80 Power Tiller",
    category: "Power Tiller",
    price: 195000,
    image: "/assets/img/power-tiller.svg",
    specs: ["8 HP", "Diesel", "2+1 Gear"],
    description: "Strong 8 HP tiller with adjustable handlebars for long shifts.",
    inStock: true
  }
];
