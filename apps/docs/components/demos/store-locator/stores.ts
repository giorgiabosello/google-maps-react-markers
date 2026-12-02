import { createRandom } from '@/lib/random'

export interface Store {
	id: string
	name: string
	address: string
	city: string
	country: string
	phone: string
	email: string
	lat: number
	lng: number
}

/** [city, country, lat, lng, weight]: bigger cities get more stores. */
const CITIES: [string, string, number, number, number][] = [
	['London', 'United Kingdom', 51.5072, -0.1276, 9],
	['Manchester', 'United Kingdom', 53.4808, -2.2426, 3],
	['Birmingham', 'United Kingdom', 52.4862, -1.8904, 3],
	['Glasgow', 'United Kingdom', 55.8642, -4.2518, 2],
	['Bristol', 'United Kingdom', 51.4545, -2.5879, 2],
	['Dublin', 'Ireland', 53.3498, -6.2603, 3],
	['Cork', 'Ireland', 51.8985, -8.4756, 1],
	['Paris', 'France', 48.8566, 2.3522, 9],
	['Lyon', 'France', 45.764, 4.8357, 3],
	['Marseille', 'France', 43.2965, 5.3698, 3],
	['Bordeaux', 'France', 44.8378, -0.5792, 2],
	['Lille', 'France', 50.6292, 3.0573, 2],
	['Nantes', 'France', 47.2184, -1.5536, 2],
	['Toulouse', 'France', 43.6047, 1.4442, 2],
	['Nice', 'France', 43.7102, 7.262, 2],
	['Milan', 'Italy', 45.4642, 9.19, 7],
	['Rome', 'Italy', 41.9028, 12.4964, 6],
	['Turin', 'Italy', 45.0703, 7.6869, 3],
	['Venice', 'Italy', 45.4408, 12.3155, 2],
	['Verona', 'Italy', 45.4384, 10.9916, 2],
	['Bologna', 'Italy', 44.4949, 11.3426, 3],
	['Florence', 'Italy', 43.7696, 11.2558, 3],
	['Naples', 'Italy', 40.8518, 14.2681, 3],
	['Bari', 'Italy', 41.1171, 16.8719, 2],
	['Palermo', 'Italy', 38.1157, 13.3615, 2],
	['Madrid', 'Spain', 40.4168, -3.7038, 7],
	['Barcelona', 'Spain', 41.3874, 2.1686, 6],
	['Valencia', 'Spain', 39.4699, -0.3763, 3],
	['Seville', 'Spain', 37.3891, -5.9845, 2],
	['Bilbao', 'Spain', 43.263, -2.935, 2],
	['Malaga', 'Spain', 36.7213, -4.4214, 2],
	['Lisbon', 'Portugal', 38.7223, -9.1393, 4],
	['Porto', 'Portugal', 41.1579, -8.6291, 2],
	['Berlin', 'Germany', 52.52, 13.405, 7],
	['Munich', 'Germany', 48.1351, 11.582, 5],
	['Hamburg', 'Germany', 53.5511, 9.9937, 4],
	['Cologne', 'Germany', 50.9375, 6.9603, 3],
	['Frankfurt', 'Germany', 50.1109, 8.6821, 3],
	['Stuttgart', 'Germany', 48.7758, 9.1829, 2],
	['Leipzig', 'Germany', 51.3397, 12.3731, 2],
	['Vienna', 'Austria', 48.2082, 16.3738, 4],
	['Salzburg', 'Austria', 47.8095, 13.055, 1],
	['Zurich', 'Switzerland', 47.3769, 8.5417, 3],
	['Geneva', 'Switzerland', 46.2044, 6.1432, 2],
	['Amsterdam', 'Netherlands', 52.3676, 4.9041, 4],
	['Rotterdam', 'Netherlands', 51.9244, 4.4777, 2],
	['Brussels', 'Belgium', 50.8503, 4.3517, 3],
	['Antwerp', 'Belgium', 51.2194, 4.4025, 2],
	['Copenhagen', 'Denmark', 55.6761, 12.5683, 3],
	['Stockholm', 'Sweden', 59.3293, 18.0686, 3],
	['Gothenburg', 'Sweden', 57.7089, 11.9746, 2],
	['Oslo', 'Norway', 59.9139, 10.7522, 2],
	['Helsinki', 'Finland', 60.1699, 24.9384, 2],
	['Warsaw', 'Poland', 52.2297, 21.0122, 4],
	['Krakow', 'Poland', 50.0647, 19.945, 2],
	['Prague', 'Czechia', 50.0755, 14.4378, 3],
	['Budapest', 'Hungary', 47.4979, 19.0402, 3],
	['Bucharest', 'Romania', 44.4268, 26.1025, 2],
	['Athens', 'Greece', 37.9838, 23.7275, 3],
	['Thessaloniki', 'Greece', 40.6401, 22.9444, 1],
	['Istanbul', 'Türkiye', 41.0082, 28.9784, 5],
	['New York', 'United States', 40.7128, -74.006, 9],
	['Boston', 'United States', 42.3601, -71.0589, 3],
	['Philadelphia', 'United States', 39.9526, -75.1652, 3],
	['Washington', 'United States', 38.9072, -77.0369, 3],
	['Atlanta', 'United States', 33.749, -84.388, 3],
	['Miami', 'United States', 25.7617, -80.1918, 4],
	['Chicago', 'United States', 41.8781, -87.6298, 6],
	['Detroit', 'United States', 42.3314, -83.0458, 2],
	['Minneapolis', 'United States', 44.9778, -93.265, 2],
	['Dallas', 'United States', 32.7767, -96.797, 4],
	['Houston', 'United States', 29.7604, -95.3698, 4],
	['Austin', 'United States', 30.2672, -97.7431, 2],
	['Denver', 'United States', 39.7392, -104.9903, 3],
	['Phoenix', 'United States', 33.4484, -112.074, 3],
	['Las Vegas', 'United States', 36.1699, -115.1398, 2],
	['Los Angeles', 'United States', 34.0522, -118.2437, 8],
	['San Diego', 'United States', 32.7157, -117.1611, 3],
	['San Francisco', 'United States', 37.7749, -122.4194, 5],
	['Seattle', 'United States', 47.6062, -122.3321, 3],
	['Portland', 'United States', 45.5152, -122.6784, 2],
	['Toronto', 'Canada', 43.6532, -79.3832, 5],
	['Montreal', 'Canada', 45.5019, -73.5674, 3],
	['Vancouver', 'Canada', 49.2827, -123.1207, 3],
	['Calgary', 'Canada', 51.0447, -114.0719, 2],
	['Mexico City', 'Mexico', 19.4326, -99.1332, 5],
	['Guadalajara', 'Mexico', 20.6597, -103.3496, 2],
	['Bogotá', 'Colombia', 4.711, -74.0721, 2],
	['Lima', 'Peru', -12.0464, -77.0428, 2],
	['São Paulo', 'Brazil', -23.5558, -46.6396, 5],
	['Rio de Janeiro', 'Brazil', -22.9068, -43.1729, 3],
	['Buenos Aires', 'Argentina', -34.6037, -58.3816, 4],
	['Santiago', 'Chile', -33.4489, -70.6693, 2],
	['Casablanca', 'Morocco', 33.5731, -7.5898, 2],
	['Cairo', 'Egypt', 30.0444, 31.2357, 2],
	['Lagos', 'Nigeria', 6.5244, 3.3792, 2],
	['Nairobi', 'Kenya', -1.2921, 36.8219, 1],
	['Johannesburg', 'South Africa', -26.2041, 28.0473, 2],
	['Cape Town', 'South Africa', -33.9249, 18.4241, 2],
	['Dubai', 'United Arab Emirates', 25.2048, 55.2708, 4],
	['Riyadh', 'Saudi Arabia', 24.7136, 46.6753, 2],
	['Tel Aviv', 'Israel', 32.0853, 34.7818, 2],
	['Mumbai', 'India', 19.076, 72.8777, 4],
	['Delhi', 'India', 28.7041, 77.1025, 4],
	['Bangalore', 'India', 12.9716, 77.5946, 3],
	['Bangkok', 'Thailand', 13.7563, 100.5018, 3],
	['Singapore', 'Singapore', 1.3521, 103.8198, 4],
	['Kuala Lumpur', 'Malaysia', 3.139, 101.6869, 2],
	['Jakarta', 'Indonesia', -6.2088, 106.8456, 3],
	['Manila', 'Philippines', 14.5995, 120.9842, 2],
	['Hong Kong', 'China', 22.3193, 114.1694, 4],
	['Shanghai', 'China', 31.2304, 121.4737, 5],
	['Beijing', 'China', 39.9042, 116.4074, 4],
	['Seoul', 'South Korea', 37.5665, 126.978, 5],
	['Tokyo', 'Japan', 35.6762, 139.6503, 8],
	['Osaka', 'Japan', 34.6937, 135.5023, 4],
	['Sydney', 'Australia', -33.8688, 151.2093, 5],
	['Melbourne', 'Australia', -37.8136, 144.9631, 4],
	['Brisbane', 'Australia', -27.4698, 153.0251, 2],
	['Perth', 'Australia', -31.9505, 115.8605, 2],
	['Auckland', 'New Zealand', -36.8485, 174.7633, 2],
]

const STREETS = [
	'Market Street',
	'Station Road',
	'Park Avenue',
	'Mill Lane',
	'Harbour Way',
	'Garden Row',
	'High Street',
	'Bridge Street',
	'Church Lane',
	'River Walk',
	'King Street',
	'Queen Square',
	'Orchard Road',
	'Victoria Avenue',
	'Castle Hill',
	'Union Street',
]

const random = createRandom(7)

/** A normal-ish random number, so stores thin out from the city center. */
const spread = () => (random() + random() + random() - 1.5) / 1.5

const totalWeight = CITIES.reduce((sum, city) => sum + city[4], 0)
const pickCity = () => {
	let target = random() * totalWeight
	for (const city of CITIES) {
		target -= city[4]
		if (target <= 0) return city
	}
	return CITIES[0]
}

const names = new Map<string, number>()

/** 3,000 fake stores in 123 cities: same names and positions on every load. */
export const stores: Store[] = Array.from({ length: 3000 }, (_, index) => {
	const [city, country, lat, lng, weight] = pickCity()
	const street = STREETS[Math.floor(random() * STREETS.length)]
	const base = `${city}, ${street}`
	const seen = (names.get(base) ?? 0) + 1
	names.set(base, seen)
	const number = String(index + 1).padStart(4, '0')
	// Bigger cities spread further: up to about 60 km from the center.
	const radius = 0.15 + weight * 0.06
	return {
		id: `store-${number}`,
		name: seen === 1 ? base : `${base} ${seen}`,
		address: `${1 + Math.floor(random() * 240)} ${street}`,
		city,
		country,
		phone: `+00 555 01${number}`,
		email: `store-${number}@example.com`,
		lat: lat + spread() * radius,
		lng: lng + (spread() * radius) / Math.cos((lat * Math.PI) / 180),
	}
}).sort((a, b) => a.country.localeCompare(b.country) || a.city.localeCompare(b.city) || a.name.localeCompare(b.name))

/** How many countries the stores are in, computed once. */
export const countryCount = new Set(stores.map((store) => store.country)).size
