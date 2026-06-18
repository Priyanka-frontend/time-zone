const API_KEY = "41f53b858b6b4db791455fc1d809c746";

const currentTimezone = document.getElementById("current-timezone");
const resultContainer = document.getElementById("result-container");
const result = document.getElementById("result");
const errorDiv = document.getElementById("error");
const btn = document.getElementById("btn");
const addressInput = document.getElementById("address");

// Display data in card
function createCard(data) {
  return `
    <p>Name Of Time Zone: ${data.timezone.name}</p>

    <div class="coord-row">
      <p>Lat: ${data.lat}</p>
      <p>Long: ${data.lon}</p>
    </div>

    <p>Offset STD: ${data.timezone.offset_STD}</p>
    <p>Offset STD Seconds: ${data.timezone.offset_STD_seconds}</p>
    <p>Offset DST: ${data.timezone.offset_DST}</p>
    <p>Offset DST Seconds: ${data.timezone.offset_DST_seconds}</p>
    <p>Country: ${data.country}</p>
    <p>Postcode: ${data.postcode || "N/A"}</p>
    <p>City: ${data.city || "N/A"}</p>
  `;
}

// Current timezone
function displayCurrentTimezone(data) {
  currentTimezone.innerHTML = createCard(data);
}

// Address result
function showResult(data) {
  errorDiv.textContent = "";
  resultContainer.style.display = "block";
  result.innerHTML = createCard(data);
}

// Error
function showError(message) {
  resultContainer.style.display = "none";
  errorDiv.textContent = message;
}

// Fetch timezone using coordinates
async function getTimezoneByCoords(lat, lon) {
  const response = await fetch(
    `https://api.geoapify.com/v1/geocode/search?text=38%20Upper%20Montagu%20Street%2C%20Westminster%20W1H%201LJ%2C%20United%20Kingdom&apiKey=41f53b858b6b4db791455fc1d809c746`
  );

  const data = await response.json();

  if (!data.features.length) {
    throw new Error("Timezone not found");
  }

  return data.features[0].properties;
}

// Current Location
async function getCurrentLocationTimezone() {
  if (!navigator.geolocation) {
    currentTimezone.innerHTML = "Geolocation not supported";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        const timezoneData = await getTimezoneByCoords(lat, lon);

        displayCurrentTimezone(timezoneData);
      } catch (error) {
        currentTimezone.innerHTML =
          "<p style='color:red'>Unable to fetch timezone</p>";
      }
    },
    () => {
      currentTimezone.innerHTML =
        "<p style='color:red'>Location permission denied</p>";
    }
  );
}

// Address Search
btn.addEventListener("click", async () => {
  const address = addressInput.value.trim();

  if (!address) {
    showError("Please enter an address");
    return;
  }

  try {
    const geoResponse = await fetch(
      `https://api.geoapify.com/v1/geocode/search?text=38%20Upper%20Montagu%20Street%2C%20Westminster%20W1H%201LJ%2C%20United%20Kingdom&apiKey=41f53b858b6b4db791455fc1d809c746`
    );

    const geoData = await geoResponse.json();

    if (!geoData.features.length) {
      showError("Timezone could not be found");
      return;
    }

    const lat = geoData.features[0].properties.lat;
    const lon = geoData.features[0].properties.lon;

    const timezoneData = await getTimezoneByCoords(lat, lon);

    showResult(timezoneData);
  } catch (error) {
    showError("Timezone could not be found");
  }
});

// Load current timezone automatically
getCurrentLocationTimezone();