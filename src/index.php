<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Weather App</title>

    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <!-- create the navbar -->
     <nav>
        <div class="navbar">
            <!-- logo -->
             <img src="assets/logo.png" id="logo" alt="Logo">
             <!-- units select box -->
            <select id="unitselector">
                <option>Metric</option>
                <option>Imperial</option>
            </select>
        </div>
     </nav>

     <main>
        <h1 id="welcomeMessage">How's the sky looking today?</h1>

        <!-- searchbar -->
        <div class="searchbar">
            <input type="text" id="searchbox" placeholder="Search for a place...">
            <div class="suggestions">
                <li id="suggestionbox">
                </li>
            </div>
        </div>

        <!-- add a div for the main temperature and location display -->
         <div class="mainDisplay">
            <div id="messages">
                <h2 id="locationMsg">Berlin, Germany</h2>
                <p id="dateMsg">Test 2</p>
            </div>
            <h1 id="curtemp">20°</h1>
        </div>
    </main>
    <script src="main.js"></script>
</html>