// Hardcoded invite list for the Stryker IT gift store (shoppers + test admin).
// Project drives invoicing (Flex vs Tenders) and one-order-per-(email, project).

export type SwagProject = 'Flex Swag Tracker' | 'Tenders Swag Tracker'

export interface AllowlistEntry {
  name: string
  email: string
  project: SwagProject
  /** Prefill for shipping when known; empty means shopper picks at checkout. */
  country: string
}

export const ALLOWLIST: AllowlistEntry[] = [
  { name: "Harry Arora", email: "harry.arora@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "India" },
  { name: "Shelly Kukreja", email: "shelly.kukreja@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "India" },
  { name: "Sathya Srinivasan", email: "sathya.srinivasan1@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "India" },
  { name: "Anand Gupta", email: "anand.gupta@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "India" },
  { name: "Bert Onodi", email: "bert.onodi@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Hungary" },
  { name: "Manoj Saklani", email: "manoj.saklani@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "India" },
  { name: "Satyam Dubey", email: "satyam.dubey1@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "India" },
  { name: "Damien Dunne", email: "damien.dunne@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "India" },
  { name: "Nikhil Raina", email: "nikhil.raina@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "India" },
  { name: "Madhusruti Das", email: "madhusruti.das@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "India" },
  { name: "Amber Skipper", email: "amber.skipper@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "USA" },
  { name: "Raluca Vicleanu", email: "raluca.vicleanu@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Poland" },
  { name: "Vaibhav Gupta", email: "vaibhav.gupta02@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "India" },
  { name: "Karla Ramirez", email: "karla.ramirez1@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Costa Rica" },
  { name: "Laura Hynes", email: "laura.hynes@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Binu Peake", email: "binu.peake@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "United Kingdom" },
  { name: "Eolann Whyte", email: "eolann.whyte@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Anna Szabon", email: "anna.szabon@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Belgium" },
  { name: "Peter Kostic", email: "peter.kostic@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "United Kingdom" },
  { name: "Julia Fortecka-Peric", email: "julia.fortecka-peric@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Poland" },
  { name: "Leo Edmundson", email: "leo.edmundson@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "France" },
  { name: "Andrea Pinna", email: "andrea.pinna1@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Camino Rodriguezcuesta", email: "camino.rodriguezcuesta@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Julia Szalmasi", email: "julia.szalmasi@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Ani Bachvarova", email: "ani.bachvarova@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "United Kingdom" },
  { name: "Margaritis Arampatzis", email: "margaritis.arampatzis@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Harry Osawaru", email: "harry.osawaru@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "France" },
  { name: "Jonathan Papenkordt", email: "jonathan.papenkordt@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Sunette Desousa", email: "sunette.desousa1@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Natalie Sancho", email: "natalie.sancho@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Janos Hegyi", email: "janos.hegyi@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Goksen Guleryuz", email: "goksen.guleryuz@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Naila Khaichounharfouch", email: "naila.khaichounharfouch@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Kiki-Narae Knoops", email: "kiki-narae.knoops@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "United Kingdom" },
  { name: "Madison Tamweber", email: "madison.tamweber@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "USA" },
  { name: "Agata Kozaczynska", email: "agata.kozaczynska@stryker.com", project: "Flex Swag Tracker" as SwagProject, country: "Poland" },
  { name: "Ajay Mamtani", email: "ajay.mamtani@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "India" },
  { name: "Rohit Sarkar", email: "rohit.sarkar@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "India" },
  { name: "Archit Sharma", email: "archit.sharma@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "India" },
  { name: "Alice Ogink", email: "alice.ogink@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Rowin Garib", email: "rowin.garib@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Remy Werf", email: "remy.werf@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "Netherlands" },
  { name: "Raluca Vicleanu", email: "raluca.vicleanu@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "Poland" },
  { name: "Somali Chowdhury", email: "somali.chowdhury@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "India" },
  { name: "Monika Gaba", email: "monika.gaba@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "India" },
  { name: "Swati Doda", email: "swati.doda@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "India" },
  { name: "Jeremy Ritchie", email: "jeremy.ritchie@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "United Kingdom" },
  { name: "Stephan Neubert", email: "stephan.neubert@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "Germany" },
  { name: "David Bouda", email: "david.bouda@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "Germany" },
  { name: "Marius Urcel", email: "marius.urcel@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "France" },
  { name: "Schahin Behboudi", email: "schahin.behboudi@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "Germany" },
  { name: "Alberto Brey", email: "alberto.brey@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "Spain" },
  { name: "Linnea Hogg", email: "linnea.hogg@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "Sweden" },
  { name: "Guillermo Demiguel", email: "guillermo.demiguel@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "" },
  { name: "Alexandra Horn", email: "alexandra.horn@stryker.com", project: "Tenders Swag Tracker" as SwagProject, country: "" },
  { name: "Josh Rakosky", email: "josh.rakosky@proforma.com", project: "Flex Swag Tracker" as SwagProject, country: "USA" },
]

export function normalizeEmail(email: string): string {
  return String(email).toLowerCase().trim()
}

export function isAllowlistedEmail(email: string): boolean {
  const normalized = normalizeEmail(email)
  return ALLOWLIST.some((entry) => entry.email === normalized)
}

export function getAllowlistEntries(email: string): AllowlistEntry[] {
  const normalized = normalizeEmail(email)
  return ALLOWLIST.filter((entry) => entry.email === normalized)
}

export function getAllowlistEntry(email: string, project?: string): AllowlistEntry | undefined {
  const matches = getAllowlistEntries(email)
  if (!matches.length) return undefined
  if (project) return matches.find((e) => e.project === project)
  return matches[0]
}

export function isValidProjectForEmail(email: string, project: string): boolean {
  return getAllowlistEntries(email).some((e) => e.project === project)
}

/** Internal test emails may place more than one order (one-order rule still applies to invitees). */
const MULTI_ORDER_TEST_EMAILS = new Set(['josh.rakosky@proforma.com'])

export function allowsMultipleOrders(email: string): boolean {
  return MULTI_ORDER_TEST_EMAILS.has(normalizeEmail(email))
}
