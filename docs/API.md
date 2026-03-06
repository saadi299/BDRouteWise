# BDRouteWise – REST API

Base URL: `http://localhost:3000` (or your deployment URL).

All request/response bodies are JSON. The API returns only **calculated results and high-level breakdown**; pricing formulas and configuration are never exposed.

---

## Vehicle APIs

### POST /api/vehicles

Create a vehicle.

**Request body:**
```json
{
  "make": "Toyota",
  "model": "Camry",
  "year": 2022,
  "fuelType": "PETROL",
  "officialLPer100Km": 6.5
}
```

For electric:
```json
{
  "make": "Tesla",
  "model": "Model 3",
  "year": 2023,
  "fuelType": "ELECTRIC",
  "officialKwhPer100Km": 15
}
```

**Response:** `201` with vehicle object (id, make, model, year, fuelType, officialLPer100Km/officialKwhPer100Km, createdAt).

---

### GET /api/vehicles

List all vehicles.

**Response:** `200` with array of vehicle objects.

---

### GET /api/vehicles/:id

Get vehicle by id.

**Response:** `200` with vehicle object, or `404` if not found.

---

## Fuel APIs

### POST /api/fuel-prices

Create a fuel price record (country-level or region-level).

**Request body:**
```json
{
  "countryId": "<country-cuid>",
  "regionId": null,
  "fuelType": "PETROL",
  "price": 1.25
}
```

**Response:** `200` with created fuel price (id, countryId, regionId, fuelType, price, timestamp).

---

### GET /api/fuel-prices/latest?country=BD&region=DHAKA

Get latest fuel prices per fuel type for a country (and optional region).

**Query:** `country` (required), `region` (optional).

**Response:** `200` with array of `{ fuelType, price, timestamp }`. `404` if country not found or no prices.

---

## Settings APIs

### GET /api/settings?country=BD

Get pricing settings. If `country` is provided, returns country-specific settings if they exist; otherwise global default.

**Response:** `200` with settings object (enableDistancePricing, enableTimePricing, enableFuelPricing, pricePerKm, pricePerMinute, currency, etc.). `404` if no settings.

---

### PUT /api/settings

Update pricing settings.

**Request body (all fields optional):**
```json
{
  "countryId": "<cuid-or-null-for-global>",
  "enableDistancePricing": true,
  "enableTimePricing": true,
  "enableFuelPricing": false,
  "pricePerKm": 2.5,
  "pricePerMinute": 0.3,
  "currency": "BDT"
}
```

**Response:** `200` with updated settings object.

---

## Countries & Regions

### POST /api/countries

Create country.

**Request body:** `{ "code": "BD", "name": "Bangladesh", "currency": "BDT" }`

**Response:** `200` with country object.

---

### GET /api/countries

List all countries with regions.

**Response:** `200` with array of countries (each includes regions).

---

### POST /api/regions

Create region.

**Request body:** `{ "countryId": "<cuid>", "code": "DHAKA", "name": "Dhaka" }`

**Response:** `200` with region object.

---

## Trip calculation

### POST /api/calculate-trip

Calculate trip fare. All logic runs server-side; response contains only totals and breakdown.

**Request body:**
```json
{
  "vehicleId": "<vehicle-cuid>",
  "tripKm": 15,
  "pickupKm": 2,
  "durationMinutes": 35,
  "region": "DHAKA",
  "country": "BD"
}
```

**Response:** `200`
```json
{
  "distanceCost": 42.5,
  "timeCost": 10.5,
  "fuelCost": 1.38,
  "totalFare": 54.38,
  "currency": "BDT",
  "breakdown": {
    "distanceCost": 42.5,
    "timeCost": 10.5,
    "fuelCost": 1.38,
    "componentsEnabled": {
      "distance": true,
      "time": true,
      "fuel": true
    }
  }
}
```

**Errors:** `400` validation failed, `422` business error (e.g. vehicle not found, no fuel price), `500` server error.
