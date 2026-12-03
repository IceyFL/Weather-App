//get suggestion list 
const suggestionbox = document.getElementById("suggestionbox");
//get searchbar
const searchbar = document.getElementById("searchbox");
//get unit select box
const unitselect = document.getElementById("unitselector");
//api link for cities sugggestions 
const citiesAPI = "https://geocoding-api.open-meteo.com/v1/search?count=5&language=en&format=json&googsrc=ai-uk&name="
//base api for the weather
const weatherAPI ="https://api.open-meteo.com/v1/forecast?&hourly=temperature_2m";

//lists of days and months
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

//save last updated vals
let lastUpdateVals = ["Berlin, Germany", [52.52437, 52.52437]]

//current units
let curunits = 0;
let curunitsshort = ["C", "kmh"]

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
    datemsg.textContent = days[curdate.getDay()-1] + ", " + months[curdate.getMonth()-1] + " " + curdate.getDate() + " " + curdate.getFullYear();

    //format current date
    let formatted = curdate.toISOString().slice(0, 16);
    //round down to hour
    formatted = formatted.slice(0, -2) + "00";
    //find cur temps index
    let curtempindex = weather.hourly.time.indexOf(formatted);
    let curtemp = weather.hourly.temperature_2m[curtempindex]


    //get temp message and update it
    const tempmsg = document.getElementById("curtemp");
    tempmsg.textContent = curtemp + curunitsshort[0] + "°";
}

//function to start the listener for changes in the unit selector
function startUnitSelectorListener() {
    //swap the units round
    unitselect.addEventListener("change", event => {
        if (unitselect.value=="Imperial"){ //imperial selected
            curunits=1;
            curunitsshort = ["F", "mph"];
        } else{ //metric selected
            curunits=0;
            curunitsshort = ["C", "kmh"]
        }
        //refresh with the new units
        updateLocation(lastUpdateVals[0], lastUpdateVals[1]);
    });
}


//default to berlin on loading site
updateLocation("Berlin, Germany", [52.52437, 52.52437])
startSearchBarListener();
startUnitSelectorListener();