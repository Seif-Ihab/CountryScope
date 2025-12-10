/* =========================================================
   ELEMENT SELECTORS
   ========================================================= */
const menuBtn = document.getElementById('menu-btn');
const radioMenu = document.getElementById('region-select');
const modeBtn = document.getElementById('mode-btn');
const themeIcon = document.getElementById('theme-icon');

const currentRegion = document.querySelectorAll('input[name="region"]');
const countriesContainer = document.getElementById('countries-section');
const searchInput = document.getElementById('search-input');

/* =========================================================
   GLOBAL VARIABLES
   ========================================================= */
let selectedRegion = null;    // Stores currently selected region filter
let allCountries = [];        // Stores all API country data

/* =========================================================
   LOCAL STORAGE (THEME) FUNCTIONS
   ========================================================= */
function getStorageTheme() {
    return localStorage.getItem('theme');
}

function getStorageIcon() {
    return localStorage.getItem('icon');
}

function setStorageTheme(theme) {
    localStorage.setItem('theme', theme);
}

function setStorageIcon(icon) {
    localStorage.setItem('icon', icon);
}

/* =========================================================
   THEME HANDLERS
   ========================================================= */

/** Apply saved theme + icon on page load */
function applySavedTheme() {
    const savedTheme = getStorageTheme();
    const savedIcon = getStorageIcon();

    // Apply icon (sun/moon)
    if (savedIcon === 'fa-sun') {
        themeIcon.classList.add('fa-sun');
        themeIcon.classList.remove('fa-moon');
    } else {
        themeIcon.classList.add('fa-moon');
        themeIcon.classList.remove('fa-sun');
    }

    // Apply theme (light/dark)
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

/** Toggle between light / dark theme */
function toggleTheme() {
    document.body.classList.toggle('dark-mode');

    // Swap icon classes
    themeIcon.classList.toggle('fa-sun');
    themeIcon.classList.toggle('fa-moon');

    // Save the updated theme + icon
    const theme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
    const icon = themeIcon.classList.contains('fa-sun') ? 'fa-sun' : 'fa-moon';

    setStorageTheme(theme);
    setStorageIcon(icon);
}

/* =========================================================
   MENU HANDLING
   ========================================================= */

/** Show/Hide region dropdown menu */
function toggleMenu() {
    radioMenu.classList.toggle('open');
}

/* =========================================================
   API REQUEST
   ========================================================= */

/** Fetch country data from REST Countries API */
async function getCountries() {
    try {
        const response = await fetch(
            'https://restcountries.com/v3.1/all?fields=flags,name,population,region,capital,borders,currencies,languages,subregion,tld'
        );

        if (!response.ok) throw new Error('Network error');

        allCountries = await response.json();
        renderCountries(allCountries); // Display all countries initially

    } catch (error) {
        console.error('Error fetching countries:', error);
    }
}

/* =========================================================
   RENDERING COUNTRIES
   ========================================================= */

/** Insert country cards into the DOM */
function renderCountries(countries) {
    countriesContainer.innerHTML = ""; // Clear grid

    countries.forEach(country => {
        const card = document.createElement('div');
        card.className = "country-card";

        card.innerHTML = `
            <img src="${country.flags.svg}" class="flag" alt="Flag of ${country.name.common}">
            <div class="country-info">
                <h3>${country.name.common}</h3>
                <p class="population">Population: <span>${country.population.toLocaleString()}</span></p>
                <p class="region">Region: <span>${country.region}</span></p>
                <p class="capital">Capital: <span>${country.capital?.[0] ?? "N/A"}</span></p>
            </div>
        `;
        card.addEventListener('click', () => showCountryDetails(country));
        countriesContainer.appendChild(card);
    });
}

/* =========================================================
   FILTERING (Search + Region)
   ========================================================= */

/** Apply both region filter + search filter */
function applyFilters() {
    let filtered = allCountries;

    // Region filtering
    if (selectedRegion) {
        filtered = filtered.filter(
            c => c.region.toLowerCase() === selectedRegion.toLowerCase()
        );
    }

    // Search filtering
    const searchText = searchInput.value.trim().toLowerCase();
    if (searchText) {
        filtered = filtered.filter(c =>
            c.name.common.toLowerCase().includes(searchText)
        );
    }

    renderCountries(filtered);
}

/* =========================================================
   REGION FILTER HANDLER
   ========================================================= */

/**
 * Clicking a radio filter:
 * - Selects region
 * - Clicking the same radio again unselects it (custom behavior)
 */
currentRegion.forEach(radio => {
    radio.addEventListener('click', () => {

        // Uncheck behavior: click again → deselect region
        if (radio.checked && selectedRegion === radio.value) {
            radio.checked = false;
            selectedRegion = null;
        } else {
            selectedRegion = radio.value;
        }

        applyFilters();
    });
});
/* =========================================================
   show country details VIEW
   ========================================================= */

function showCountryDetails(country) {
    // Hide list, show details
    document.getElementById('countries-container').classList.add('hidden');
    document.getElementById('country-details').classList.remove('hidden');

    const borders = country.borders?.length
        ? country.borders.join(', ')
        : "None";

    document.getElementById('country-full-info').innerHTML = `
        <div class="flag-container">
            <img src="${country.flags.svg}" class="detail-flag" alt="Flag of ${country.name.common}">
        </div>
        <div class="details-container">
            <p class="country-name">${country.name.common}</p>
            <div class="info-columns">
                <div class="column column-1">
                    <p>Native Name: <span>${Object.values(country.name.nativeName || {})[0]?.common || country.name.common}</span></p>
                    <p>Population: <span>${country.population.toLocaleString()}</span></p>
                    <p>Region: <span>${country.region}</span></p>                        
                    <p>Sub Region: <span>${country.subregion || "N/A"}</span></p>
                    <p>Capital: <span>${country.capital?.[0] ?? "N/A"}</span></p>
                </div>
                <div class="column column-2">
                    <p>Top Level Domain: <span>${country.tld?.[0] ?? "N/A"}</span></p>
                    <p>Currencies: <span>${Object.values(country.currencies || {}).map(c => c.name).join(", ") || "N/A"}</span></p>
                    <p>Languages: <span>${Object.values(country.languages || {}).join(", ") || "N/A"}</span></p>
                </div>
            </div>
            <div class="borders">
                <h3>Border Countries:</h3>
                <div class="borders-list">
                    ${borders === "None" ? "<span>None</span>" : borders.split(', ').map(border => `<span class="border-country">${border}</span>`).join('')}
                </div>
            </div>
        </div>
    `;

    document.getElementById('back-btn').addEventListener('click', showAllCountries);
}

function showAllCountries() {
    document.getElementById('country-details').classList.add('hidden');
    document.getElementById('countries-container').classList.remove('hidden');
    applyFilters(); // re-render previous list
}
/* =========================================================
   SEARCH INPUT HANDLER
   ========================================================= */
searchInput.addEventListener('input', applyFilters);

/* =========================================================
   EVENT LISTENERS
   ========================================================= */
menuBtn.addEventListener('click', toggleMenu);
modeBtn.addEventListener('click', toggleTheme);

/* =========================================================
   INITIALIZATION
   ========================================================= */
applySavedTheme();
getCountries();
