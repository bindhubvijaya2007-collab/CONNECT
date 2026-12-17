/**
 * Local skill directory dataset.
 *
 * Descriptions are written for this project from public information about each
 * trade. Materials, tools, typical learning duration and skill level are
 * indicative training guidance, not a certification standard. Related courses
 * are matched by course category at render time.
 */
import { INDIA_SKILLS } from './skillsIndia'

export type LocalSkill = {
  id: string
  name: string
  category: string
  region: string
  /** States and union territories where the skill is common. Empty = all India. */
  states?: string[]
  description: string
  importance: string
  applications: string[]
  materials: string[]
  tools: string[]
  duration: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  relatedCategory: string
}

const CORE_SKILLS: LocalSkill[] = [
  {
    id: 'handloom-weaving',
    name: 'Handloom and Weaving',
    category: 'Handloom and Weaving',
    region: 'West Bengal, Tamil Nadu, Uttar Pradesh, Assam',
    description:
      'Preparing a loom, winding yarn, drafting a pattern and weaving cloth on a handloom, from simple cotton to patterned sarees and stoles.',
    importance:
      'Handloom clusters support weaving households and cooperatives, and the cloth carries regional identity and design knowledge.',
    applications: ['Sarees and stoles', 'Home furnishings', 'Cooperative production', 'Direct online sales'],
    materials: ['Cotton, silk or blended yarn', 'Starch and sizing agents', 'Dye', 'Warp and weft thread'],
    tools: ['Handloom or frame loom', 'Shuttle', 'Reed and heddle', 'Bobbin winder', 'Measuring tape'],
    duration: '3 to 6 months for basic cloth; 1 to 2 years for patterned work',
    level: 'Intermediate',
    relatedCategory: 'Handloom and Weaving',
  },
  {
    id: 'tailoring',
    name: 'Tailoring and Stitching',
    category: 'Tailoring and Stitching',
    region: 'All states',
    description:
      'Taking measurements, drafting a pattern, cutting fabric, operating a sewing machine and finishing garments to a wearable standard.',
    importance:
      'A steady local income for women and men, with low entry cost and demand for school uniforms, blouses, alterations and boutique orders.',
    applications: ['Boutique and alteration shops', 'School and hospital uniforms', 'Home-based orders', 'Small-batch production'],
    materials: ['Fabric', 'Thread', 'Interfacing', 'Zip, buttons, hooks', 'Lining'],
    tools: ['Sewing machine', 'Overlock machine', 'Cutting table and shears', 'Measuring tape', 'Iron'],
    duration: '2 to 4 months for basics; 6 to 12 months for boutique finishing',
    level: 'Beginner',
    relatedCategory: 'Tailoring and Stitching',
  },
  {
    id: 'embroidery',
    name: 'Embroidery and Hand Work',
    category: 'Embroidery',
    region: 'Uttar Pradesh, Gujarat, Rajasthan, Punjab, Karnataka',
    description:
      'Hand stitches, motif transfer, tension control and finishing for traditional and contemporary embroidery on garments and home textiles.',
    importance:
      'Adds value to plain fabric, supports home-based work and keeps regional stitch traditions such as chikankari, kantha and mirror work alive.',
    applications: ['Bridal and festive wear', 'Cushion covers and bedsheets', 'Export orders', 'Designer collaborations'],
    materials: ['Cotton, silk or zari thread', 'Fabric base', 'Tracing paper', 'Beads, sequins, mirrors'],
    tools: ['Embroidery needles and frame', 'Scissors', 'Awl', 'Iron'],
    duration: '1 to 3 months for basic stitches; 6 months for a regional style',
    level: 'Beginner',
    relatedCategory: 'Embroidery',
  },
  {
    id: 'pottery',
    name: 'Pottery and Ceramics',
    category: 'Pottery',
    region: 'West Bengal, Rajasthan, Gujarat, Tamil Nadu',
    description:
      'Clay preparation, wheel throwing or hand building, drying, glazing and firing utility and decorative pieces.',
    importance:
      'Pottery clusters supply kitchens, gardens and festival markets, and the work uses local clay and low capital equipment.',
    applications: ['Cookware and planters', 'Terracotta decor', 'Tiles and tableware', 'Workshops and tourism'],
    materials: ['Local clay', 'Grog and sand', 'Glaze', 'Water'],
    tools: ['Potter’s wheel', 'Kiln', 'Wedging board', 'Calipers', 'Ribs and trimming tools'],
    duration: '2 to 4 months for wheel basics; 1 year for glazing and firing control',
    level: 'Intermediate',
    relatedCategory: 'Pottery',
  },
  {
    id: 'handicrafts',
    name: 'Handicrafts and Cane Work',
    category: 'Handicrafts',
    region: 'Assam, Tripura, Odisha, Uttar Pradesh',
    description:
      'Shaping bamboo, cane, palm leaf or wood into baskets, furniture, lamps and utility items with joinery and finish work.',
    importance:
      'Uses renewable local material, provides off-season income for farming households and sells through craft fairs and online marketplaces.',
    applications: ['Baskets and storage', 'Furniture and lamps', 'Gift and decor items', 'Craft exports'],
    materials: ['Bamboo, cane or palm leaf', 'Binding wire or twine', 'Natural polish or lacquer'],
    tools: ['Splitting knife', 'Saw', 'Drill and awl', 'Measuring tape', 'Sander'],
    duration: '1 to 3 months for basic products; 6 months for furniture',
    level: 'Beginner',
    relatedCategory: 'Handicrafts',
  },
  {
    id: 'agriculture',
    name: 'Agriculture and Crop Practice',
    category: 'Agriculture and Organic Farming',
    region: 'All states',
    description:
      'Soil preparation, seed selection, nursery raising, irrigation scheduling, pest observation and record keeping across a crop season.',
    importance:
      'The largest local employer; better practice directly increases yield, reduces input cost and supports food security.',
    applications: ['Field crops', 'Vegetables and horticulture', 'Contract farming', 'Farm supervision work'],
    materials: ['Seed and seedlings', 'Compost or fertiliser', 'Mulch', 'Plant protection inputs'],
    tools: ['Spade and hoe', 'Seed drill', 'Sprayer', 'Moisture meter', 'Crop diary'],
    duration: 'One crop season of guided practice',
    level: 'Beginner',
    relatedCategory: 'Agriculture and Organic Farming',
  },
  {
    id: 'dairy',
    name: 'Dairy Farming',
    category: 'Dairy Farming',
    region: 'Gujarat, Punjab, Uttar Pradesh, Karnataka, Kerala',
    description:
      'Animal care, feeding schedules, clean milking, milk handling and basic record keeping for a small dairy unit.',
    importance:
      'Daily income for rural households, with strong demand for clean milk and local dairy cooperatives.',
    applications: ['Milk supply to cooperatives', 'Curd, paneer and ghee', 'Calf rearing', 'Fodder production'],
    materials: ['Balanced feed and fodder', 'Clean water', 'Milk cans', 'Veterinary supplies'],
    tools: ['Milking machine or clean buckets', 'Chaff cutter', 'Weighing scale', 'Record book'],
    duration: '1 to 3 months with practical farm work',
    level: 'Beginner',
    relatedCategory: 'Dairy Farming',
  },
  {
    id: 'food-processing',
    name: 'Food Processing and Preservation',
    category: 'Food Processing',
    region: 'Maharashtra, Karnataka, Punjab, Tamil Nadu',
    description:
      'Cleaning, grading, drying, pickling, packaging and labelling of local produce under safe hygiene practice.',
    importance:
      'Cuts post-harvest loss, extends shelf life and lets producers sell a branded product instead of raw material.',
    applications: ['Pickles and masalas', 'Fruit pulp and jam', 'Millet and snack products', 'Packaged staples'],
    materials: ['Fresh produce', 'Salt, sugar, oil, spices', 'Food-grade packaging', 'Labels'],
    tools: ['Dryer or dehydrator', 'Grinder', 'Sealer', 'Weighing scale', 'Steel utensils'],
    duration: '2 to 8 weeks per product line',
    level: 'Beginner',
    relatedCategory: 'Food Processing',
  },
  {
    id: 'bakery',
    name: 'Cooking and Bakery',
    category: 'Cooking and Bakery',
    region: 'All states',
    description:
      'Hygiene, weighing, mixing, baking and costing for bread, biscuits, cakes and local snacks at small-batch scale.',
    importance:
      'Low startup cost, steady neighbourhood demand and a clear path to a home-based or shop-based food business.',
    applications: ['Home bakery', 'Tea-shop snacks', 'Catering orders', 'Festival sweets'],
    materials: ['Flour, sugar, fat, yeast', 'Milk and eggs', 'Packaging', 'Filling and icing'],
    tools: ['Oven', 'Mixer', 'Weighing scale', 'Moulds and trays', 'Cooling rack'],
    duration: '1 to 2 months for a core product range',
    level: 'Beginner',
    relatedCategory: 'Cooking and Bakery',
  },
  {
    id: 'electrical',
    name: 'Electrical Repair and Wiring',
    category: 'Electrical Repair',
    region: 'All states',
    description:
      'Safety isolation, cable selection, domestic circuits, earthing, testing and fault finding on lights, sockets and appliances.',
    importance:
      'Constant local demand for safe wiring and repair, and a recognised path to self-employment or apprenticeship.',
    applications: ['House wiring', 'Appliance repair', 'Shop and office maintenance', 'Solar installations'],
    materials: ['Cable and conduit', 'Switches and sockets', 'MCBs and boards', 'Earthing material'],
    tools: ['Multimeter', 'Insulation tester', 'Screwdrivers and pliers', 'Crimping tool', 'Safety PPE'],
    duration: '3 to 6 months plus supervised practice',
    level: 'Intermediate',
    relatedCategory: 'Electrical Repair',
  },
  {
    id: 'plumbing',
    name: 'Plumbing',
    category: 'Plumbing',
    region: 'All states',
    description:
      'Pipe measurement, cutting, jointing, tap and sanitary fitting, leak testing and simple drainage layout.',
    importance:
      'Every home and building needs plumbing; repair work is regular and can be started with a modest tool kit.',
    applications: ['Household repairs', 'New building fit-out', 'Water tank and pump work', 'Maintenance contracts'],
    materials: ['CPVC/PVC pipes and fittings', 'Solvent cement', 'Teflon tape', 'Taps and valves'],
    tools: ['Pipe cutter', 'Wrench set', 'Threading die', 'Pressure test pump', 'Measuring tape'],
    duration: '2 to 4 months',
    level: 'Beginner',
    relatedCategory: 'Plumbing',
  },
  {
    id: 'welding',
    name: 'Welding and Fabrication',
    category: 'Welding',
    region: 'Punjab, Gujarat, Maharashtra, Tamil Nadu',
    description:
      'Safety, joint preparation, arc and gas welding, grinding and finishing for gates, grills, frames and repairs.',
    importance:
      'Workshop and site work with steady demand from construction, vehicles and local fabrication units.',
    applications: ['Gates, grills and railings', 'Repair work', 'Agricultural implements', 'Fabrication workshops'],
    materials: ['MS plates and sections', 'Electrodes', 'Filler rod', 'Anti-rust primer'],
    tools: ['Arc welding set', 'Angle grinder', 'Welding helmet and gloves', 'Chipping hammer', 'Measuring tools'],
    duration: '3 to 6 months with workshop practice',
    level: 'Intermediate',
    relatedCategory: 'Welding',
  },
  {
    id: 'carpentry',
    name: 'Carpentry and Furniture',
    category: 'Carpentry',
    region: 'All states',
    description:
      'Timber selection, measurement, sawing, joinery, assembly, sanding and finishing for furniture and fittings.',
    importance:
      'Local furniture demand, repair work and fit-out contracts give steady self-employment in every district.',
    applications: ['Household furniture', 'Shop fit-out', 'Door and window work', 'Repair and polish'],
    materials: ['Timber or plywood', 'Adhesive', 'Nails and screws', 'Polish and paint'],
    tools: ['Saw', 'Chisel set', 'Drill', 'Plane', 'Sanding and measuring tools'],
    duration: '3 to 6 months',
    level: 'Intermediate',
    relatedCategory: 'Carpentry',
  },
  {
    id: 'mobile-repair',
    name: 'Mobile and Small Appliance Repair',
    category: 'Mobile Repair',
    region: 'All states',
    description:
      'Safe disassembly, battery and charging faults, screen replacement, software reset and customer handover.',
    importance:
      'High device use in every town; repair skills support a small counter or a doorstep service.',
    applications: ['Screen and battery replacement', 'Charging port repair', 'Software recovery', 'Accessory sales'],
    materials: ['Spare screens and batteries', 'Adhesive and tape', 'Cleaning agents', 'Packaging'],
    tools: ['Precision screwdriver set', 'Hot air station', 'Soldering iron', 'Multimeter', 'Anti-static mat'],
    duration: '2 to 4 months',
    level: 'Intermediate',
    relatedCategory: 'Mobile Repair',
  },
  {
    id: 'beauty-wellness',
    name: 'Beauty and Wellness',
    category: 'Beauty and Wellness',
    region: 'All states',
    description:
      'Hygiene, skin and hair care basics, threading, simple facials and salon client handling.',
    importance:
      'A low-investment service business with regular repeat customers and scope for home visits.',
    applications: ['Home salon service', 'Bridal work', 'Salon employment', 'Product retail'],
    materials: ['Sanitised tools', 'Cosmetic products', 'Disposable linen', 'Client record cards'],
    tools: ['Salon chair and mirror', 'Steamer', 'Trimmer', 'Sanitiser', 'Towels'],
    duration: '1 to 3 months per service module',
    level: 'Beginner',
    relatedCategory: 'Beauty and Wellness',
  },
  {
    id: 'bamboo-crafts',
    name: 'Bamboo Crafts',
    category: 'Traditional and Local Crafts',
    region: 'Assam, Meghalaya, Tripura, Odisha, Kerala',
    description:
      'Selecting and treating bamboo, splitting, weaving and joining products such as trays, lamps, furniture and fencing panels.',
    importance:
      'Fast-growing local material, government-supported bamboo clusters and growing demand for sustainable products.',
    applications: ['Home decor and utility items', 'Furniture', 'Garden and farm structures', 'Eco-friendly packaging'],
    materials: ['Bamboo culms', 'Treatment solution', 'Binding material', 'Natural finish'],
    tools: ['Bamboo splitter', 'Knife', 'Drill', 'Saw', 'Measuring tape'],
    duration: '1 to 3 months for basic products',
    level: 'Beginner',
    relatedCategory: 'Traditional and Local Crafts',
  },
]

/** States where each original directory skill is common. */
const STATE_HINTS: Record<string, string[]> = {
  'handloom-weaving': ['West Bengal', 'Tamil Nadu', 'Uttar Pradesh', 'Assam', 'Andhra Pradesh'],
  embroidery: ['Uttar Pradesh', 'Gujarat', 'Rajasthan', 'Punjab', 'Karnataka', 'West Bengal'],
  pottery: ['West Bengal', 'Rajasthan', 'Gujarat', 'Tamil Nadu'],
  handicrafts: ['Assam', 'Tripura', 'Odisha', 'Uttar Pradesh'],
  dairy: ['Gujarat', 'Punjab', 'Uttar Pradesh', 'Karnataka', 'Kerala'],
  'food-processing': ['Maharashtra', 'Karnataka', 'Punjab', 'Tamil Nadu'],
  welding: ['Punjab', 'Gujarat', 'Maharashtra', 'Tamil Nadu'],
  'bamboo-crafts': ['Assam', 'Meghalaya', 'Tripura', 'Odisha', 'Kerala'],
}

/** Full local skill directory: original entries plus the India-wide skills. */
export const LOCAL_SKILLS: LocalSkill[] = [...CORE_SKILLS, ...INDIA_SKILLS].map((skill) => ({
  ...skill,
  states: skill.states ?? STATE_HINTS[skill.id] ?? [],
}))

export function skillsForState(state: string, list: LocalSkill[] = LOCAL_SKILLS): LocalSkill[] {
  if (!state) return list
  return list.filter((skill) => !skill.states?.length || skill.states.includes(state))
}

export function localSkillById(id: string): LocalSkill | undefined {
  return LOCAL_SKILLS.find((skill) => skill.id === id)
}
