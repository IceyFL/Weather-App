// GET ALL OF THE BOXES THAT WILL NEED UPDATING
//get suggestion list 
const suggestionbox = document.getElementById("suggestionbox");
//get searchbar
const searchbar = document.getElementById("searchbox");
//get unit select box
const unitselect = document.getElementById("unitselector");
//get curtemp box
const curtemp = document.getElementById("curtemp");
//get feels like box
const feelslikebox = document.getElementById("feelslike");
//get humidity box
const humiditybox = document.getElementById("humidity");
//get wind box
const windbox = document.getElementById("wind");
//get precipitation box
const precipbox = document.getElementById("precipitation");

//api link for cities sugggestions 
const citiesAPI = "https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&format=json&googsrc=ai-uk&name="
//base api for the weather with base variables
const weatherAPI ="https://api.open-meteo.com/v1/forecast?daily=temperature_2m_max,temperature_2m_min,weather_code&current=apparent_temperature,temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code";

//save last updated vals
let lastUpdateVals = ["Berlin, Germany", [52.52437, 52.52437]]

//current units
let curunits = 0;
let curunitsshort = ["C°", "km/h"]

//function to clear the suggestions box
function clearSuggestions() {
    //loop until all suggestions gone
    while (suggestionbox.firstChild) {
        //delete last child
        suggestionbox.removeChild(suggestionbox.lastChild);
    }
}

//function to add a suggestin to the suggestionbox list
function addSuggestion(suggestionStr, suggestionID) {
    //create an object from the suggestion
    let suggestion = document.createElement("ul");
    let suggestionText = document.createTextNode(suggestionStr);
    suggestion.id = suggestionID;
    //append text to the suggestion li
    suggestion.appendChild(suggestionText);

    //add suggestion as a child
    suggestionbox.appendChild(suggestion);

    //add an event listener to see if the button was clicked
    suggestion.addEventListener('click', async (event) => {
        //get the coords of the chosen location
        let coords = suggestion.id.split(",");
        
        //load that location onto the webpage functionality
        lastUpdateVals = [suggestion.textContent, coords]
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
    searchbar.addEventListener("keyup", async function(event) {
        //check if that keypress was the enter key
        if (event.key === "Enter" && searchbar.value != "") {
                //clear old suggestions
                clearSuggestions();
                //get new suggestions
                const suggestions = await getSuggestions(searchbar.value);
                //dont run code if empty list returned
                if (suggestions.results && suggestions.results.length > 0) {
                    //add them to ui
                    suggestions.results.forEach(element => {
                        addSuggestion(element.name+", "+element.country, element.latitude+","+element.longitude);
                });}}
        }
    );
}

//function to get the weather of a location
async function getWeather(coords) {
    //make version of the url with the 
    let reqURL = weatherAPI + "&latitude=" + coords[0] + "&longitude=" + coords[1];
    //if imperial units set
    if (curunits==1) {reqURL+="&temperature_unit=fahrenheit&wind_speed_unit=mph"}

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
    //get location message and update to the new location
    const locationmsg = document.getElementById("locationMsg");
    locationmsg.textContent = name;

    //update weather from api
    const weather = await getWeather(coords);
    
    //get current date
    const curdate = new Date();


    //get the date message
    const datemsg = document.getElementById("dateMsg");
    //get the day and month
    let day = curdate.toLocaleDateString("en-GB", { weekday: "long" })
    let month = curdate.toLocaleDateString("en-gb", {month: "short"})
    //add the text to it
    datemsg.textContent = day + ", " + month + " " + curdate.getDate() + " " + curdate.getFullYear();

    //get current info
    const current = weather["current"];

    //put the current temp on the messagebox
    curtemp.textContent = current["temperature_2m"] + "°";

    //update the current extra info boxes
    feelslikebox.textContent = current["apparent_temperature"] + "°";
    humiditybox.textContent = current["relative_humidity_2m"] + "%";
    windbox.textContent = current["wind_speed_10m"] + curunitsshort[1];
    precipbox.textContent = current["precipitation"] + "mm";
    
    //get days
    const daysInfo = weather["daily"];
    //foreach day in the api return add it to the website
    for (let i = 0; i < daysInfo.time.length; i++) {
        //get weekday
        let weekDay = new Date(daysInfo.time[i]).toLocaleDateString("en-GB", { weekday: "short"});
        addDailyBox(weekDay, daysInfo.temperature_2m_min[i] + "°", daysInfo.temperature_2m_max[i] + "°")
    }
}

//function to start the listener for changes in the unit selector
function startUnitSelectorListener() {
    //swap the units round
    unitselect.addEventListener("change", event => {
        if (unitselect.value=="Imperial"){ //imperial selected
            curunits=1;
            curunitsshort = ["F°", "mp/h"];
        } else{ //metric selected
            curunits=0;
            curunitsshort = ["C°", "km/h"]
        }
        //refresh with the new units
        updateLocation(lastUpdateVals[0], lastUpdateVals[1]);
    });
}


//function to create the a daily label box
function addDailyBox(dayLabel, maxTemp, minTemp) {

    const dailyContainer = document.getElementById("daily");
    if (!dailyContainer) return;

    //create the main div for the day box
    const dailyBox = document.createElement("div");
    dailyBox.className = "dailybox";

    //create the heading for the days name
    const heading = document.createElement("h1");
    heading.textContent = dayLabel;

    //create the minmax div
    const minmax = document.createElement("div");
    minmax.className = "minmax";

    //create the min temp
    const maxP = document.createElement("p");
    maxP.textContent = maxTemp;

    //create the max temp
    const minP = document.createElement("p");
    minP.textContent = minTemp;

    //add them all to the correct parents
    minmax.append(maxP, minP);
    dailyBox.append(heading, minmax);
    dailyContainer.appendChild(dailyBox);
}

//default to berlin on loading site
updateLocation("Berlin, Germany", [52.52437, 52.52437])
startSearchBarListener();
startUnitSelectorListener();