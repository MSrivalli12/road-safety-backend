const express = require("express");
const router = express.Router();

const {
  checkRisk,
  getCities,
  getDashboardData,
  getEmergencyContacts,
  getHospitalsByCoords,
  reverseGeocodeLocation
} = require("../controllers/locationController");

router.post("/check-risk", checkRisk);
router.get("/cities", getCities);
router.get("/dashboard-data", getDashboardData);
router.get("/emergency-contacts", getEmergencyContacts);
router.get("/hospitals-by-coords", getHospitalsByCoords);
router.get("/reverse-geocode", reverseGeocodeLocation);

module.exports = router;