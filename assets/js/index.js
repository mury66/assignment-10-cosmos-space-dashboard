const consts = {
    todayInSpaceBtn: document.querySelector("#today-in-space-link"),
    launchesBtn: document.querySelector("#launches-link"),
    planetsBtn: document.querySelector("#planets-link"),

    sections: document.querySelectorAll(".app-section"),

    dateInput: document.getElementById("apod-date-input"),
    dateDisplay: document.getElementById("selected-date"),
    loadDataBtn: document.getElementById("load-date-btn"),
    todayBtn: document.getElementById("today-apod-btn"),
};



const navigation = [
    [consts.todayInSpaceBtn, "today-in-space"],
    [consts.launchesBtn, "launches"],
    [consts.planetsBtn, "planets"],
];

let planetsData = [];

function changeSection(sectionId) {

    consts.sections.forEach(section => {
        section.classList.add("hidden");
    });
    document.getElementById(sectionId).classList.remove("hidden");

    navigation.forEach(([link, id]) => {
        const isActive = id === sectionId;
        link.classList.toggle("bg-blue-500/10", isActive);
        link.classList.toggle("text-blue-400", isActive);
        link.classList.toggle("text-slate-300", !isActive);
    });
}

navigation.forEach(([button, sectionId]) => {
    button.addEventListener("click", () => {
        changeSection(sectionId);
    });
});

function showSelectedDate() {
    consts.dateDisplay.textContent = consts.dateInput.value;
}

function initDateInput() {
    const today = new Date();
    const formattedToday = today.toISOString().split("T")[0];
    consts.dateInput.value = formattedToday;
    consts.dateInput.max = formattedToday;
}

consts.dateInput.addEventListener("change", function () {
    showSelectedDate();
});

consts.loadDataBtn.addEventListener("click", function () {
    const selectedDate = consts.dateInput.value;
    showSelectedDate();
    fetchAPOD(selectedDate);
});

consts.todayBtn.addEventListener("click", function () {
    const today = new Date();
    const formattedToday = today.toISOString().split("T")[0];
    consts.dateInput.value = formattedToday;
    showSelectedDate();
    fetchAPOD(formattedToday);
});

initDateInput();
showSelectedDate();


// APOD API Call
const apodApiKey = "JPmzNtGBR8nRnHgM6BD6c6BJgFCgcWhQnhRHBWMF";

async function fetchAPOD(date = new Date().toISOString().split("T")[0]) {
    const loading = document.getElementById("apod-loading");
    const image = document.getElementById("apod-image");
    loading.classList.remove("hidden");
    image.classList.add("hidden");

    try {
        const response = await fetch(`https://science.nasa.gov/wp-json/wp/v2/apod-basic/?api_key=${apodApiKey}&start_date=${date}&end_date=${date}`);
        const data = await response.json();
        const finalResponse = data.filter(item => item.date === date)[0];
        displayAPODData(finalResponse);
        console.log("APOD Data:", finalResponse);
    } catch (error) {
        console.error("Error fetching APOD:", error);
    } finally {
        loading.classList.add("hidden");
        image.classList.remove("hidden");
    }
}

function displayAPODData(finalResponse) {
    document.getElementById("apod-image").src = finalResponse.hdurl;
    document.getElementById("apod-title").textContent = finalResponse.title;
    document.getElementById("apod-explanation").innerHTML = finalResponse.explanation;
    document.getElementById("apod-date-detail").textContent = finalResponse.date;

    document.getElementById("apod-date-info").textContent = finalResponse.date;
    document.getElementById("apod-media-type").textContent = finalResponse.media_type;
    document.getElementById("apod-credit").href = finalResponse.url || "#";


}

// launches section API calls
async function fetchLaunches() {
    const launchesGrid = document.getElementById("launches-grid");
    launchesGrid.innerHTML = `<div class="col-span-full flex items-center justify-center gap-3 py-12 text-slate-400">
        <i class="fas fa-spinner fa-spin text-blue-400"></i>
        <span>Loading upcoming launches...</span>
    </div>`;

    try {
        let response = await fetch("https://lldev.thespacedevs.com/2.3.0/launches/upcoming/?limit=10")
        let data = await response.json();
        let finalResponse = data.results;
        console.log("Launches Data:", finalResponse);
        displayUpcomingLaunches(finalResponse);
        displayMainLaunch(finalResponse);
    } catch (error) {
        console.error("Error fetching launches:", error);
        launchesGrid.innerHTML = `<p class="col-span-full py-8 text-center text-slate-400">Unable to load upcoming launches.</p>`;
    }
}

function displayMainLaunch(finalResponse) {


    console.log("Displaying Main Launch Data:", finalResponse[0]);
    document.getElementById("main-launch-title").textContent = finalResponse[0].name;
    document.getElementById("main-launch-image").src = finalResponse[0].image.image_url;
    document.getElementById("main-launch-days").textContent = getLaunchDays(finalResponse[0]);
    document.getElementById("main-launch-date").textContent = new Date(finalResponse[0].net).toLocaleDateString();
    document.getElementById("main-launch-time").textContent = new Date(finalResponse[0].net).toLocaleTimeString();
    document.getElementById("main-launch-location").textContent = finalResponse[0].pad.name;
    document.getElementById("main-launch-country").textContent = finalResponse[0].pad.country.alpha_2_code ?? "Unknown";
    document.getElementById("main-launch-description").textContent = finalResponse[0].mission.description;
    document.getElementById("main-launch-details-link").href = finalResponse[0].url;
}

function getLaunchDays(finalResponse) {
    const launchDate = new Date(finalResponse.net);
    const today = new Date();

    return  Math.ceil(
        (launchDate - today) / (1000 * 60 * 60 * 24)
    );

}
function displayUpcomingLaunches(finalResponse) {
    var cards = ``;
    const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

    for (let i = 1; i < finalResponse.length; i++) {
        const launch = finalResponse[i];
        const launchDate = launch.net ? new Date(launch.net) : null;
        const dateIsValid = launchDate && !Number.isNaN(launchDate.getTime());
        const launchDateText = dateIsValid
            ? launchDate.toLocaleDateString()
            : "Date TBD";
        const launchTimeText = dateIsValid
            ? `${launchDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })} UTC`
            : "Time TBD";
        const status = launch.status?.abbrev || launch.status?.name || "TBD";
        const statusColor = status === "Go" ? "bg-green-500/90" : "bg-yellow-500/90";
        const image = launch.image?.image_url
            ? `<img class="w-full h-full object-cover" src="${escapeHtml(launch.image.image_url)}" alt="${escapeHtml(launch.name || "Launch")}" />`
            : '<i class="fas fa-rocket text-5xl text-slate-700"></i>';
        const rocket = launch.rocket?.configuration?.full_name
            || launch.rocket?.configuration?.name
            || "Vehicle TBD";
        const location = launch.pad?.name
            || launch.pad?.location?.name
            || "Location TBD";
        const launchUrl = typeof launch.url === "string" && launch.url.startsWith("https://")
            ? escapeHtml(launch.url)
            : "#";

        cards += `<div
              class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer"
            >
              <div
                class="relative h-48 bg-slate-900/50 flex items-center justify-center"
              >
                ${image}
                <div class="absolute top-3 right-3">
                  <span
                    class="px-3 py-1 ${statusColor} text-white backdrop-blur-sm rounded-full text-xs font-semibold"
                  >
                    ${escapeHtml(status)}
                  </span>
                </div>
              </div>
              <div class="p-5">
                <div class="mb-3">
                  <h4
                    class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors"
                  >
                    ${escapeHtml(launch.name || "Upcoming launch")}
                  </h4>
                  <p class="text-sm text-slate-400 flex items-center gap-2">
                    <i class="fas fa-building text-xs"></i>
                    ${escapeHtml(launch.launch_service_provider?.name || "Provider TBD")}
                  </p>
                </div>
                <div class="space-y-2 mb-4">
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-calendar text-slate-500 w-4"></i>
                    <span class="text-slate-300">${escapeHtml(launchDateText)}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-clock text-slate-500 w-4"></i>
                    <span class="text-slate-300">${escapeHtml(launchTimeText)}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-rocket text-slate-500 w-4"></i>
                    <span class="text-slate-300">${escapeHtml(rocket)}</span>
                  </div>
                  <div class="flex items-center gap-2 text-sm">
                    <i class="fas fa-map-marker-alt text-slate-500 w-4"></i>
                    <span class="text-slate-300 line-clamp-1">${escapeHtml(location)}</span>
                  </div>
                </div>
                <div
                  class="flex items-center gap-2 pt-4 border-t border-slate-700"
                >
                  <a href="${launchUrl}" target="_blank" rel="noopener noreferrer"
                    class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold"
                  >
                    Details
                  </a>
                  <button
                    class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                  >
                    <i class="far fa-heart"></i>
                  </button>
                </div>
              </div>
            </div>`;
    }

    document.getElementById("launches-grid").innerHTML = cards;
}

// planets section API calls
async function fetchPlanets() {
    try {
        const response = await fetch("https://solar-system-opendata-proxy.vercel.app/api/planets");
        const data = await response.json();
        planetsData = data.bodies;
        console.log("Planets Data:", planetsData);
    } catch (error) {
        console.error("Error fetching planets:", error);
    }
}

document.getElementById("planets-grid").addEventListener("click", event => {
    const card = event.target.closest(".planet-card");
    if (!card) return;

    const planet = planetsData.find(body => body.id === card.dataset.planetId);
    if (planet) displayPlanet(planet);
});

function displayPlanet(planet) {
    document.getElementById("planet-detail-name").textContent = planet.name;
    document.getElementById("planet-detail-description").textContent = planet.description;
    document.getElementById("planet-detail-image").src = planet.image;
    document.getElementById("planet-detail-image").alt = planet.name;

    document.getElementById("planet-distance").textContent =
        `${(planet.semimajorAxis / 1_000_000_000).toFixed(1)}M km`;
    document.getElementById("planet-radius").textContent =
        `${planet.meanRadius.toLocaleString()} km`;
    document.getElementById("planet-mass").textContent =
        `${planet.mass.massValue} × 10^${planet.mass.massExponent} kg`;
    document.getElementById("planet-density").textContent =
        `${planet.density} g/cm³`;
    document.getElementById("planet-orbital-period").textContent =
        `${planet.sideralOrbit} days`;
    document.getElementById("planet-rotation").textContent =
        `${Math.abs(planet.sideralRotation)} hours`;
    document.getElementById("planet-moons").textContent =
        planet.moons.length;
    document.getElementById("planet-gravity").textContent =
        `${planet.gravity} m/s²`;
}










fetchAPOD();
fetchLaunches();
fetchPlanets();