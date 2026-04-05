const db = require("../db");
const axios = require("axios");

// -----------------------------
// helpers
// -----------------------------
function cleanText(value) {
  return value ? String(value).trim() : "";
}

// -----------------------------
// Fetch 2 nearest hospitals using OpenStreetMap Overpass API
// No API key needed — completely free
// -----------------------------
async function getNearestHospitals(latitude, longitude) {
  try {
    // Search within 10km radius for hospitals/clinics
    const query = `
      [out:json][timeout:10];
      (
        node["amenity"="hospital"](around:10000,${latitude},${longitude});
        way["amenity"="hospital"](around:10000,${latitude},${longitude});
        node["amenity"="clinic"](around:10000,${latitude},${longitude});
      );
      out body 5;
    `;

    const response = await axios.post(
      "https://overpass-api.de/api/interpreter",
      query,
      {
        headers: { "Content-Type": "text/plain" },
        timeout: 12000
      }
    );

    const elements = response.data.elements || [];

    if (elements.length === 0) {
      return getFallbackHospitals();
    }

    // Map results and pick best 2
    const hospitals = elements
      .filter(el => el.tags && el.tags.name)
      .slice(0, 2)
      .map(el => {
        const tags = el.tags || {};
        const phone =
          tags["contact:phone"] ||
          tags["phone"] ||
          tags["contact:mobile"] ||
          "Not available";

        return {
          name: tags.name || "Nearby Hospital",
          address: buildAddress(tags),
          phone: phone,
          alternatePhones: [],
          distance: "Nearby"
        };
      });

    // If we got less than 2 with names, pad with fallback
    while (hospitals.length < 2) {
      hospitals.push(getFallbackHospitals()[hospitals.length] || getFallbackHospitals()[0]);
    }

    return hospitals;

  } catch (error) {
    console.error("Overpass API error:", error.message);
    return getFallbackHospitals();
  }
}

function buildAddress(tags) {
  const parts = [
    tags["addr:housenumber"],
    tags["addr:street"],
    tags["addr:suburb"],
    tags["addr:city"] || tags["addr:town"],
    tags["addr:state"]
  ].filter(Boolean);

  return parts.length > 0 ? parts.join(", ") : "Address not available";
}

function getFallbackHospitals() {
  return [
    {
      name: "Government General Hospital",
      address: "Contact local authorities for address",
      phone: "104",
      alternatePhones: ["108"],
      distance: "Call for directions"
    },
    {
      name: "Emergency Medical Services",
      address: "Dial 108 for nearest ambulance",
      phone: "108",
      alternatePhones: ["112"],
      distance: "Call for directions"
    }
  ];
}

// -----------------------------
// State emergency data
// -----------------------------
function getStateEmergencyData(stateName) {
  const generic = {
    emergency_services: [
      { name: "Police Emergency", number: "100", timing: "24/7" },
      { name: "Ambulance", number: "108", timing: "24/7" },
      { name: "Fire Service", number: "101", timing: "24/7" },
      { name: "Women Helpline", number: "1091", timing: "24/7" }
    ],
    road_helplines: [
      { name: "National Highway Helpline", number: "1033", timing: "24/7" },
      { name: "Emergency Response Support", number: "112", timing: "24/7" },
      { name: "Road Safety Support", number: "1073", timing: "24/7" }
    ],
    safety_tips: [
      "Keep emergency numbers saved in your phone.",
      "Wear helmet and seat belt at all times.",
      "Avoid overspeeding in accident-prone areas.",
      "Share your location during late-night travel.",
      "Call 108 immediately for medical emergencies."
    ]
  };

  const byState = {
    "Tamil Nadu": {
      emergency_services: [
        { name: "Police Emergency", number: "100", timing: "24/7" },
        { name: "Ambulance", number: "108", timing: "24/7" },
        { name: "Fire Service", number: "101", timing: "24/7" },
        { name: "Women Helpline", number: "1091", timing: "24/7" }
      ],
      road_helplines: [
        { name: "National Highway Authority", number: "1033", timing: "24/7" },
        { name: "State Emergency Response", number: "112", timing: "24/7" },
        { name: "Road Safety Support", number: "1073", timing: "24/7" }
      ],
      safety_tips: [
        "Drive carefully in heavy city traffic zones.",
        "Avoid sudden lane changes on highways.",
        "Use seat belts and helmets without fail.",
        "Call 108 for immediate ambulance support.",
        "Keep vehicle documents ready during emergencies."
      ]
    },
    "Andhra Pradesh": {
      emergency_services: [
        { name: "Police Emergency", number: "100", timing: "24/7" },
        { name: "Ambulance", number: "108", timing: "24/7" },
        { name: "Fire Service", number: "101", timing: "24/7" },
        { name: "Women Helpline", number: "181", timing: "24/7" }
      ],
      road_helplines: [
        { name: "National Highway Helpline", number: "1033", timing: "24/7" },
        { name: "State Emergency Response", number: "112", timing: "24/7" },
        { name: "Road Safety Support", number: "1073", timing: "24/7" }
      ],
      safety_tips: [
        "Slow down in rural and highway junctions.",
        "Avoid mobile phone usage while driving.",
        "Use hazard lights if visibility is poor.",
        "Call 108 for ambulance and 100 for police.",
        "Share live location during long-distance travel."
      ]
    },
    "Telangana": {
      emergency_services: [
        { name: "Police Emergency", number: "100", timing: "24/7" },
        { name: "Ambulance", number: "108", timing: "24/7" },
        { name: "Fire Service", number: "101", timing: "24/7" },
        { name: "Women Helpline", number: "181", timing: "24/7" }
      ],
      road_helplines: [
        { name: "National Highway Helpline", number: "1033", timing: "24/7" },
        { name: "TSRTC Helpline", number: "040-69440000", timing: "24/7" },
        { name: "Road Safety Support", number: "1073", timing: "24/7" }
      ],
      safety_tips: [
        "Be cautious at Hyderabad flyovers and ring roads.",
        "Avoid speeding in IT corridor areas.",
        "Use 108 for medical emergencies.",
        "Keep documents ready at police checkpoints.",
        "Report accidents immediately to 100."
      ]
    },
    "Maharashtra": {
      emergency_services: [
        { name: "Police Emergency", number: "100", timing: "24/7" },
        { name: "Ambulance", number: "108", timing: "24/7" },
        { name: "Fire Service", number: "101", timing: "24/7" },
        { name: "Women Helpline", number: "1091", timing: "24/7" }
      ],
      road_helplines: [
        { name: "National Highway Helpline", number: "1033", timing: "24/7" },
        { name: "Mumbai Traffic Helpline", number: "1095", timing: "24/7" },
        { name: "Road Safety Support", number: "1073", timing: "24/7" }
      ],
      safety_tips: [
        "Drive carefully on Mumbai-Pune expressway.",
        "Avoid lane cutting in heavy traffic.",
        "Use 108 for immediate ambulance support.",
        "Stay alert at toll booths and junctions.",
        "Check weather before mountain road travel."
      ]
    },
    "Karnataka": {
      emergency_services: [
        { name: "Police Emergency", number: "100", timing: "24/7" },
        { name: "Ambulance", number: "108", timing: "24/7" },
        { name: "Fire Service", number: "101", timing: "24/7" },
        { name: "Women Helpline", number: "1091", timing: "24/7" }
      ],
      road_helplines: [
        { name: "National Highway Helpline", number: "1033", timing: "24/7" },
        { name: "BMTC Helpline", number: "080-22251777", timing: "6AM-10PM" },
        { name: "Road Safety Support", number: "1073", timing: "24/7" }
      ],
      safety_tips: [
        "Be careful on Bangalore outer ring road.",
        "Avoid phone use at signal-free corridors.",
        "Use 108 for medical emergencies.",
        "Watch for two-wheelers in city traffic.",
        "Follow speed limits on NH 44 and NH 48."
      ]
    },
    "Delhi": {
      emergency_services: [
        { name: "Police Emergency", number: "100", timing: "24/7" },
        { name: "Ambulance", number: "102", timing: "24/7" },
        { name: "Fire Service", number: "101", timing: "24/7" },
        { name: "Women Helpline", number: "1091", timing: "24/7" }
      ],
      road_helplines: [
        { name: "Delhi Traffic Police", number: "1095", timing: "24/7" },
        { name: "Emergency Response", number: "112", timing: "24/7" },
        { name: "Road Accident Helpline", number: "1073", timing: "24/7" }
      ],
      safety_tips: [
        "Follow lane discipline on Delhi highways.",
        "Avoid wrong-side driving on flyovers.",
        "Use 102 for Delhi ambulance service.",
        "Be alert at busy intersections like ITO.",
        "Check odd-even rules before driving."
      ]
    },
    "Uttar Pradesh": {
      emergency_services: [
        { name: "Police Emergency", number: "100", timing: "24/7" },
        { name: "Ambulance", number: "108", timing: "24/7" },
        { name: "Fire Service", number: "101", timing: "24/7" },
        { name: "Women Helpline", number: "1090", timing: "24/7" }
      ],
      road_helplines: [
        { name: "National Highway Helpline", number: "1033", timing: "24/7" },
        { name: "UP Emergency Response", number: "112", timing: "24/7" },
        { name: "Road Safety Support", number: "1073", timing: "24/7" }
      ],
      safety_tips: [
        "Drive carefully on Yamuna and Agra expressways.",
        "Avoid night driving on state highways alone.",
        "Keep emergency contacts saved.",
        "Use 108 for medical emergencies.",
        "Wear seat belts on all expressways."
      ]
    },
    "Kerala": {
      emergency_services: [
        { name: "Police Emergency", number: "100", timing: "24/7" },
        { name: "Ambulance", number: "108", timing: "24/7" },
        { name: "Fire Service", number: "101", timing: "24/7" },
        { name: "Women Helpline", number: "1091", timing: "24/7" }
      ],
      road_helplines: [
        { name: "National Highway Helpline", number: "1033", timing: "24/7" },
        { name: "Kerala Road Safety Authority", number: "0471-2333100", timing: "Office hours" },
        { name: "Emergency Response", number: "112", timing: "24/7" }
      ],
      safety_tips: [
        "Drive carefully on narrow Kerala roads.",
        "Be cautious during monsoon season.",
        "Avoid speeding on hilly terrain.",
        "Use 108 for immediate ambulance.",
        "Share location during long trips."
      ]
    }
  };

  return byState[stateName] || generic;
}

// -----------------------------
// 1) Check risk based on nearest location
// -----------------------------
const checkRisk = (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (!latitude || !longitude) {
      return res.status(400).json({
        success: false,
        error: "Latitude and longitude are required"
      });
    }

    const sql = `
      SELECT 
        city_name, state_name, accident_severity,
        weather_conditions, road_condition,
        latitude, longitude,
        (
          6371 * ACOS(
            COS(RADIANS(?)) * COS(RADIANS(latitude)) *
            COS(RADIANS(longitude) - RADIANS(?)) +
            SIN(RADIANS(?)) * SIN(RADIANS(latitude))
          )
        ) AS distance
      FROM cleaned_data
      WHERE latitude IS NOT NULL AND longitude IS NOT NULL
      ORDER BY distance ASC
      LIMIT 1
    `;

    db.query(sql, [latitude, longitude, latitude], (err, results) => {
      if (err) {
        return res.status(500).json({ success: false, error: "Database error", details: err.sqlMessage });
      }

      if (!results || results.length === 0) {
        return res.status(404).json({
          success: false,
          alertType: "safe_ride",
          message: "No nearby data found",
          city_name: "", state_name: "", distance: "0.00",
          weather_conditions: "", road_condition: "", accident_severity: ""
        });
      }

      const row = results[0];
      const city_name = cleanText(row.city_name);
      const state_name = cleanText(row.state_name);
      const weather_conditions = cleanText(row.weather_conditions).toLowerCase();
      const road_condition = cleanText(row.road_condition).toLowerCase();
      const accident_severity = cleanText(row.accident_severity).toLowerCase();
      const distance = Number(row.distance || 0);

      let alertType = "safe_ride";
      let message = `Your ride is safe near ${city_name || state_name || "this location"}`;

      if (distance <= 5) {
        alertType = "hotspot_alert";
        message = `Live alert: Accident hotspot detected near ${city_name || state_name}`;
      } else if (accident_severity.includes("fatal") || accident_severity.includes("serious") || accident_severity.includes("high") || accident_severity.includes("severe")) {
        alertType = "severity_alert";
        message = `Live alert: High accident severity detected near ${city_name || state_name}`;
      } else if (road_condition.includes("wet") || road_condition.includes("damaged") || road_condition.includes("slippery") || road_condition.includes("poor") || road_condition.includes("bad")) {
        alertType = "road_alert";
        message = `Live alert: Poor road condition detected near ${city_name || state_name}`;
      } else if (weather_conditions.includes("rain") || weather_conditions.includes("storm") || weather_conditions.includes("fog") || weather_conditions.includes("snow") || weather_conditions.includes("mist")) {
        alertType = "weather_alert";
        message = `Live alert: Unsafe weather (${row.weather_conditions}) near ${city_name || state_name}`;
      }

      return res.json({
        success: true, alertType, message, city_name, state_name,
        distance: distance.toFixed(2),
        weather_conditions: row.weather_conditions || "",
        road_condition: row.road_condition || "",
        accident_severity: row.accident_severity || ""
      });
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: "Internal server error" });
  }
};

// -----------------------------
// 2) Get all cities for dropdown
// -----------------------------
const getCities = (req, res) => {
  const sql = `
    SELECT DISTINCT TRIM(city_name) AS city_name, TRIM(state_name) AS state_name
    FROM cleaned_data
    WHERE city_name IS NOT NULL AND TRIM(city_name) <> ''
    ORDER BY TRIM(city_name) ASC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, error: "Database error", details: err.sqlMessage });
    }
    return res.json(results.map(row => ({
      city_name: cleanText(row.city_name),
      state_name: cleanText(row.state_name)
    })));
  });
};

// -----------------------------
// 3) Get dashboard data by city or state
// -----------------------------
const getDashboardData = (req, res) => {
  const city = req.query.city ? String(req.query.city).trim() : "";
  const state = req.query.state ? String(req.query.state).trim() : "";

  if (!city && !state) {
    return res.status(400).json({ success: false, error: "City or State is required" });
  }

  let sql = `
    SELECT city_name, state_name, accident_severity, weather_conditions,
           road_condition, accident_location_details, number_of_casualties, month
    FROM cleaned_data
  `;

  let queryValue = "";
  let selectedName = "";

  if (city) {
    sql += ` WHERE LOWER(TRIM(city_name)) = LOWER(TRIM(?)) `;
    queryValue = city;
    selectedName = city;
  } else {
    sql += ` WHERE LOWER(TRIM(state_name)) = LOWER(TRIM(?)) `;
    queryValue = state;
    selectedName = state;
  }

  db.query(sql, [queryValue], (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, error: "Database error", details: err.sqlMessage });
    }

    if (!results || results.length === 0) {
      return res.status(404).json({ success: false, error: city ? "City data not found" : "State data not found" });
    }

    const firstRow = results[0];
    const totalCases = results.length;
    let affected = 0, fatality = 0, minorCount = 0, moderateCount = 0, severeCount = 0;
    let rainyCount = 0, poorRoadCount = 0;
    const trendData = Array(12).fill(0);

    const monthMap = {
      jan: 0, january: 0, feb: 1, february: 1, mar: 2, march: 2,
      apr: 3, april: 3, may: 4, jun: 5, june: 5, jul: 6, july: 6,
      aug: 7, august: 7, sep: 8, september: 8, oct: 9, october: 9,
      nov: 10, november: 10, dec: 11, december: 11
    };

    const riskZoneMap = {};

    results.forEach(row => {
      affected += Number(row.number_of_casualties || 0);
      const severity = cleanText(row.accident_severity).toLowerCase();
      const weather = cleanText(row.weather_conditions).toLowerCase();
      const road = cleanText(row.road_condition).toLowerCase();
      const zone = cleanText(row.accident_location_details) || "Unknown Area";
      const monthValue = cleanText(row.month).toLowerCase();

      if (severity.includes("minor")) minorCount++;
      else if (severity.includes("moderate") || severity.includes("serious")) moderateCount++;
      else if (severity.includes("severe") || severity.includes("fatal") || severity.includes("high")) {
        severeCount++;
        fatality++;
      }

      if (weather.includes("rain") || weather.includes("storm") || weather.includes("fog") || weather.includes("snow") || weather.includes("mist")) rainyCount++;
      if (road.includes("wet") || road.includes("damaged") || road.includes("slippery") || road.includes("poor") || road.includes("bad")) poorRoadCount++;
      if (monthMap[monthValue] !== undefined) trendData[monthMap[monthValue]] += 1;
      riskZoneMap[zone] = (riskZoneMap[zone] || 0) + 1;
    });

    const recovery = totalCases > 0 ? Math.max(0, Math.round(((totalCases - fatality) / totalCases) * 100)) : 0;
    const severityData = {
      minor: totalCases ? Math.round((minorCount / totalCases) * 100) : 0,
      moderate: totalCases ? Math.round((moderateCount / totalCases) * 100) : 0,
      severe: totalCases ? Math.round((severeCount / totalCases) * 100) : 0
    };
    const riskZones = Object.entries(riskZoneMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count).slice(0, 5);

    let alertType = "safe_ride", alertMessage = `Safe ride conditions in ${selectedName}`;
    if (rainyCount >= poorRoadCount && rainyCount >= severeCount && rainyCount > 0) {
      alertType = "weather_alert"; alertMessage = `Weather risk detected in ${selectedName}`;
    } else if (poorRoadCount >= rainyCount && poorRoadCount >= severeCount && poorRoadCount > 0) {
      alertType = "road_alert"; alertMessage = `Road condition risk detected in ${selectedName}`;
    } else if (severeCount > 0) {
      alertType = "severity_alert"; alertMessage = `High severity accident risk in ${selectedName}`;
    }

    return res.json({
      success: true,
      city_name: city ? cleanText(firstRow.city_name) : "",
      state_name: cleanText(firstRow.state_name),
      alertType, alertMessage, totalCases, affected, fatality, recovery,
      trendLabels: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
      trendData, severity: severityData, riskZones
    });
  });
};

// -----------------------------
// 4) Get emergency contacts + hospitals by city
//    NOW uses live GPS coords from query params for real nearby hospitals
// -----------------------------
const getEmergencyContacts = async (req, res) => {
  const city = req.query.city ? String(req.query.city).trim() : "";
  const lat = req.query.lat ? parseFloat(req.query.lat) : null;
  const lng = req.query.lng ? parseFloat(req.query.lng) : null;

  if (!city) {
    return res.status(400).json({ success: false, error: "City is required" });
  }

  const sql = `
    SELECT TRIM(city_name) AS city_name, TRIM(state_name) AS state_name,
           AVG(latitude) AS avg_lat, AVG(longitude) AS avg_lng
    FROM cleaned_data
    WHERE LOWER(TRIM(city_name)) = LOWER(TRIM(?))
    GROUP BY city_name, state_name
    LIMIT 1
  `;

  db.query(sql, [city], async (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, error: "Database error", details: err.sqlMessage });
    }

    if (!results || results.length === 0) {
      return res.status(404).json({ success: false, error: "City not found" });
    }

    try {
      const cityRow = results[0];
      const city_name = cleanText(cityRow.city_name);
      const state_name = cleanText(cityRow.state_name);

      // Use GPS coords from request if available, otherwise use city's average coords from DB
      const useLat = lat || cityRow.avg_lat;
      const useLng = lng || cityRow.avg_lng;

      const stateData = getStateEmergencyData(state_name);

      // Fetch 2 real nearby hospitals from OpenStreetMap
      const hospitals = await getNearestHospitals(useLat, useLng);

      return res.json({
        success: true,
        city_name,
        state_name,
        emergency_services: stateData.emergency_services,
        road_helplines: stateData.road_helplines,
        hospitals,
        safety_tips: stateData.safety_tips
      });
    } catch (error) {
      return res.status(500).json({ success: false, error: "Failed to fetch emergency contacts" });
    }
  });
};

// -----------------------------
// 5) NEW endpoint — get hospitals by raw GPS coordinates
//    Called directly from emergency.html when user location is detected
// -----------------------------
const getHospitalsByCoords = async (req, res) => {
  const lat = parseFloat(req.query.lat);
  const lng = parseFloat(req.query.lng);

  if (!lat || !lng) {
    return res.status(400).json({ success: false, error: "lat and lng are required" });
  }

  try {
    const hospitals = await getNearestHospitals(lat, lng);
    return res.json({ success: true, hospitals });
  } catch (error) {
    return res.status(500).json({ success: false, error: "Failed to fetch hospitals" });
  }
};

// -----------------------------
// 6) Reverse geocode lat/lng to city/state
// -----------------------------
const reverseGeocodeLocation = async (req, res) => {
  try {
    const { lat, lng } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ success: false, error: "Latitude and longitude are required" });
    }

    const response = await axios.get("https://nominatim.openstreetmap.org/reverse", {
      params: { lat, lon: lng, format: "json" },
      headers: { "User-Agent": "road-safety-app" }
    });

    const address = response.data.address || {};
    const city_name = address.city || address.town || address.village || address.county || "";
    const state_name = address.state || "";

    if (!city_name) {
      return res.status(404).json({ success: false, error: "City not found from location" });
    }

    return res.json({
      success: true,
      city_name: cleanText(city_name),
      state_name: cleanText(state_name)
    });
  } catch (error) {
    return res.status(500).json({ success: false, error: "Failed to get city from coordinates" });
  }
};

module.exports = {
  checkRisk,
  getCities,
  getDashboardData,
  getEmergencyContacts,
  getHospitalsByCoords,
  reverseGeocodeLocation
};