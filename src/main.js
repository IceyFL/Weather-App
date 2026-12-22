// GET ALL OF THE BOXES THAT WILL NEED UPDATING
//get suggestion list
const suggestionbox = document.getElementById("suggestion-box");
//get searchbar and searchform
const searchform = document.getElementById("search-bar");
const searchbar = document.getElementById("search-box");
//get the hourly forecast day select box
const daySelect = document.getElementById("day-select");
//get unit select box
const unitselect = document.getElementById("unit-selector");
//get curtemp box
const curtemp = document.getElementById("cur-temp");
//get current weather desc box
const curDesc = document.getElementById("cur-weather-desc");
//get feels like box
const feelslikebox = document.getElementById("feels-like");
//get humidity box
const humiditybox = document.getElementById("humidity");
//get wind box
const windbox = document.getElementById("wind");
//get precipitation box
const precipbox = document.getElementById("precipitation");
//get the box that contains all the days
const dailyContainer = document.getElementById("days-container");
//get the box that contains all the hours
const hourlyContainer = document.getElementById("hourly-container");
//get the status message
const status = document.getElementById("status");

//get the dark mode indicator and switch
const lightindic = document.getElementById("cur-mode");
const lightswitch = document.getElementById("light-switch");

//api link for cities sugggestions
const citiesAPI =
  "https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&format=json&googsrc=ai-uk&name=";
//base api for the weather with base variables
const weatherAPI =
  "https://api.open-meteo.com/v1/forecast?daily=temperature_2m_max,temperature_2m_min,weather_code&current=apparent_temperature,temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code&hourly=temperature_2m,weather_code";

//save last updated vals
let lastUpdateVals = ["Berlin, Germany", [52.52437, 52.52437]];

//initialize weather variable here so it stays throughout the program
let weather = "";
//current units
let curunits = 0;
let curunitsshort = ["C°", "km/h"];

//list of weather codes and corresponding icons
const weatherEmojis = {
  0: ["☀️", "Clear sky"],
  1: ["🌤️", "Mainly clear"],
  2: ["⛅", "Partly cloudy"],
  3: ["☁️", "Overcast"],
  45: ["🌫️", "Fog"],
  48: ["🌫️", "Rime fog"],
  51: ["🌦️", "Light drizzle"],
  53: ["🌦️", "Moderate drizzle"],
  55: ["🌧️", "Dense drizzle"],
  61: ["🌧️", "Slight rain"],
  63: ["🌧️", "Moderate rain"],
  65: ["🌧️", "Heavy rain"],
  71: ["❄️", "Slight snow"],
  73: ["❄️", "Moderate snow"],
  75: ["❄️", "Heavy snow"],
  77: ["🌨️", "Snow grains"],
  80: ["🌦️", "Slight rain showers"],
  81: ["🌦️", "Moderate rain showers"],
  82: ["⛈️", "Violent rain showers"],
  85: ["🌨️", "Slight snow showers"],
  86: ["🌨️", "Heavy snow showers"],
  95: ["⛈️", "Thunderstorm"],
  96: ["⛈️", "Thunderstorm with slight hail"],
  99: ["⛈️", "Thunderstorm with heavy hail"],
};
//function to quickly get the relevant emoji
function getWeatherInfo(code) {
  return weatherEmojis[code] ?? ["🌡️", "Unknown"];
}

//function to clear the suggestions box
function clearSuggestions() {
  suggestionbox.replaceChildren();
}

//function to add a suggestin to the suggestionbox list
function addSuggestion(suggestionStr, suggestionID) {
  //create an object from the suggestion
  let suggestion = document.createElement("li");
  let suggestionButton = document.createElement("button");
  suggestionButton.textContent = suggestionStr;
  suggestion.id = suggestionID;
  //append text to the suggestion li
  suggestion.appendChild(suggestionButton);

  //add suggestion as a child
  suggestionbox.appendChild(suggestion);

  //add an event listener to see if the button was clicked
  suggestion.addEventListener("click", async (event) => {
    //get the coords of the chosen location
    let coords = suggestion.id.split(",");

    //load that location onto the webpage functionality
    lastUpdateVals = [suggestion.textContent, coords];
    await updateLocation(suggestion.textContent, coords);

    //clear the suggestions list
    clearSuggestions();
  });
}

//function get city suggestions
async function getSuggestions(input) {
  //make version of the url with the
  let reqURL = citiesAPI + input;

  //try statement to avoid errors
  try {
    //send request
    const response = await fetch(reqURL);
    //throw error if the request fails
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    //get requests result
    const result = await response.json();
    //return results
    return result;
  } catch (error) {
    console.error(error.message);
  }
}

//start the search bar listening for enter key pressed
async function startSearchBarListener() {
  //listen for keypress
  searchform.addEventListener("submit", async function (event) {
    event.preventDefault();

    //check if that keypress was the enter key
    if (searchbar.value != "") {
      //clear old suggestions
      clearSuggestions();
      //get new suggestions
      const suggestions = await getSuggestions(searchbar.value);
      //dont run code if empty list returned
      if (suggestions.results && suggestions.results.length > 0) {
        //add them to ui
        suggestions.results.forEach((element) => {
          addSuggestion(
            element.name + ", " + element.country,
            element.latitude + "," + element.longitude,
          );
        });
      } else {
        addSuggestion("No Sugestions Found");
      }
    }
  });
}

//function to get the weather of a location
async function getWeather(coords) {
  //make version of the url with the
  let reqURL =
    weatherAPI + "&latitude=" + coords[0] + "&longitude=" + coords[1];
  //if imperial units set
  if (curunits == 1) {
    reqURL += "&temperature_unit=fahrenheit&wind_speed_unit=mph";
  }

  //try statement to avoid errors
  try {
    //send request
    const response = await fetch(reqURL);
    //throw error if the request fails
    if (!response.ok) {
      throw new Error(`Response status: ${response.status}`);
    }

    //get requests result
    const result = await response.json();
    //return results
    return result;
  } catch (error) {
    console.error(error.message);
  }
}

//function to update the UI with the new location
async function updateLocation(name, coords) {
  //update status
  status.textContent = "Loading...";
  //get location message and update to the new location
  const locationmsg = document.getElementById("location-msg");
  locationmsg.textContent = name;

  //update weather from api
  weather = await getWeather(coords);
  if (weather) {
  //update status
  status.textContent = "Showing " + name;
  } else {
    status.textContent = "Error loading weather.";
  }

  //get current date
  const curdate = new Date();

  //get the date message
  const datemsg = document.getElementById("date-msg");
  //get the day and month
  let day = curdate.toLocaleDateString("en-GB", { weekday: "long" });
  let month = curdate.toLocaleDateString("en-gb", { month: "short" });
  //add the text to it
  datemsg.textContent =
    day + ", " + month + " " + curdate.getDate() + " " + curdate.getFullYear();

  //get current info
  const current = weather.current;

  //put the current temp on the messagebox
  curtemp.textContent =
    getWeatherInfo(current["weather_code"])[0] +
    " " +
    current["temperature_2m"] +
    "°";
    curDesc.textContent = getWeatherInfo(current["weather_code"])[1];

  //update the current extra info boxes
  feelslikebox.textContent = current["apparent_temperature"] + "°";
  humiditybox.textContent = current["relative_humidity_2m"] + "%";
  windbox.textContent = current["wind_speed_10m"] + curunitsshort[1];
  precipbox.textContent = current["precipitation"] + "mm";

  //clear the previous days from previous location
  clearDays();
  //get days
  const daysInfo = weather["daily"];
  //foreach day in the api return add it to the website
  for (let i = 0; i < daysInfo.time.length; i++) {
    //get weekday
    let weekDay = new Date(daysInfo.time[i]).toLocaleDateString("en-GB", {
      weekday: "short",
    });
    addDailyBox(
      weekDay,
      daysInfo.temperature_2m_min[i] + "°",
      daysInfo.temperature_2m_max[i] + "°",
      daysInfo.weather_code[i],
    );
  }

  //update the hourly bit
  updateHourly();
}

//function to start the listener for changes in the unit selector
function startUnitSelectorListener() {
  //swap the units round
  unitselect.addEventListener("change", (event) => {
    if (unitselect.value == "Imperial") {
      //imperial selected
      curunits = 1;
      curunitsshort = ["F°", "mp/h"];
    } else {
      //metric selected
      curunits = 0;
      curunitsshort = ["C°", "km/h"];
    }
    //refresh with the new units
    updateLocation(lastUpdateVals[0], lastUpdateVals[1]);
  });
}

//function to clear all the days in the daily box
function clearDays() {
  dailyContainer.replaceChildren();
}

//function to create the a daily label box
function addDailyBox(dayLabel, minTemp, maxTemp, weather_code) {
  //create the main div for the day box
  const dailyBox = document.createElement("ul");
  dailyBox.className = "daily-box";

  //create the heading for the days name
  const heading = document.createElement("h3");
  heading.textContent = dayLabel;

  //create the weather icon
  const weathericon = document.createElement("p");
  weathericon.className = "weather-icon-daily";
  weathericon.textContent = getWeatherInfo(weather_code)[0];

  const weatherDesc = document.createElement("p");
  weatherDesc.className = "weather-desc-daily"
  weatherDesc.textContent = getWeatherInfo(weather_code)[1];

  //create the minmax div
  const minmax = document.createElement("div");
  minmax.className = "min-max";

  //create the min temp
  const maxP = document.createElement("p");
  maxP.textContent = maxTemp;

  //create the max temp
  const minP = document.createElement("p");
  minP.textContent = minTemp;

  //add them all to the correct parents
  minmax.append(maxP, minP);
  dailyBox.append(heading, weathericon, weatherDesc, minmax);
  dailyContainer.appendChild(dailyBox);
}

//function to add a hourly box
function addHourlyBox(weather_code, time, temp) {
  //create the div
  const hourBox = document.createElement("li");
  hourBox.className = "hour";

  //create the time and icon tag
  const infoMsg = document.createElement("h3");
  infoMsg.textContent = getWeatherInfo(weather_code)[0] + " " + time;

  //create the weather desc
  const weatherDesc = document.createElement("p");
  weatherDesc.textContent = getWeatherInfo(weather_code)[1]
  weatherDesc.style.fontSize = "18px";

  //create the temperature tag
  const tempMsg = document.createElement("p");
  tempMsg.textContent = temp + "°";

  //add the p tags to the div
  hourBox.append(infoMsg, weatherDesc, tempMsg);
  //add the div to the page
  hourlyContainer.appendChild(hourBox);
}
//function to clear the hourly boxes
function clearHourly() {
  //remove all the children
  hourlyContainer.replaceChildren();
}

//function to update the hourly forecast
function updateHourly() {
  //clear any old data
  clearHourly();

  //get currently selected day
  const day = daySelect.value;

  //get cur date as a number
  let date = new Date();
  let dayInt = date.getDay();

  //get how many days into the data we need to go
  let dayOffset = (day - dayInt + 7) % 7;

  //get current hour to find current index
  let curHour = date.getHours();

  //calculate the starting index
  let startIndex = dayOffset * 24 + curHour;

  //get hourly weather data
  const hours = weather.hourly;

  //loop over 8 times to cover 8 hours
  for (let i = 0; i < 8; i++) {
    //get current hour but not in 24hr format
    let curHourStr = ((curHour + i - 1) % 12) + 1;
    //add am or pm to the end
    if ((curHour + i - 1) % 24 > 12) {
      curHourStr += "PM";
    } else {
      curHourStr += "AM";
    }

    let weather_code = hours.weather_code[startIndex + i];
    let temp = hours.temperature_2m[startIndex + i];
    //add the hour
    addHourlyBox(weather_code, curHourStr, temp);
  }
}

//function to start the day select listener
function startDaySelectListener() {
  daySelect.addEventListener("change", (event) => {
    updateHourly();
  });
}

//function to check if user has dark or light mode
function getUserMode(){
    const preferredMode = window.matchMedia("(prefers-color-scheme: dark)")["matches"];
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme !== null) {return savedTheme=="dark";}

    return preferredMode;
}

//default the day select to the current day
let date = new Date();
daySelect.value = date.getDay();
date = null;

//default to berlin on loading site
updateLocation("Berlin, Germany", [52.52437, 13.41053]);
startSearchBarListener();
startUnitSelectorListener();
startDaySelectListener();


//set the correct mode light/dark
let darkMode = getUserMode();

//if user wants dark mode
if (darkMode) {
    //default lightswitch to one
    lightswitch.click();
} else {
    document.documentElement.dataset.theme = "light";
}

//add listener for the lightswitch
lightswitch.addEventListener("click", function () {
  if (this.checked) {
    //if switch is on
    //set to dark mode
    document.documentElement.dataset.theme = "dark";
    lightindic.textContent = "🌙";
    localStorage.setItem("theme", "dark");
  } else {
    //if switch off set to light mode
    document.documentElement.dataset.theme = "light";
    lightindic.textContent = "☀️";
    localStorage.setItem("theme", "light");
  }
});