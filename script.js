let liftChart;

let designA = null;
let designB = null;


// ==========================
// MAIN CALCULATION
// ==========================

function calculateLift() {

    let data = getAircraftData();

    if (!data) {
        return;
    }

    let results = calculatePerformance(data);

    displayResults(results);

    drawPerformanceGraph(data);
}


// ==========================
// READ USER INPUTS
// ==========================

function getAircraftData() {

    let altitude = Number(document.getElementById("altitude").value);
    let velocity = Number(document.getElementById("velocity").value);
    let wingArea = Number(document.getElementById("wingArea").value);
    let liftCoefficient = Number(document.getElementById("liftCoefficient").value);
    let dragCoefficient = Number(document.getElementById("dragCoefficient").value);
    let mass = Number(document.getElementById("mass").value);
    let maxLiftCoefficient = Number(document.getElementById("maxLiftCoefficient").value);

    if (
        altitude < 0 ||
        velocity < 0 ||
        wingArea <= 0 ||
        liftCoefficient <= 0 ||
        dragCoefficient <= 0 ||
        mass <= 0 ||
        maxLiftCoefficient <= 0
    ) {

        document.getElementById("result").innerHTML =
            "<strong>Error:</strong> Please enter valid values.";

        return null;
    }

    return {
        altitude,
        velocity,
        wingArea,
        liftCoefficient,
        dragCoefficient,
        mass,
        maxLiftCoefficient
    };
}


// ==========================
// PERFORMANCE CALCULATIONS
// ==========================

function calculatePerformance(data) {

    // Simplified density model
    let density =
        1.225 * Math.exp(-data.altitude / 8500);

    // Update density box
    document.getElementById("density").value =
        density.toFixed(3);

    // Weight
    let weight =
        data.mass * 9.81;

    // Lift
    let lift =
        0.5 *
        density *
        data.velocity ** 2 *
        data.wingArea *
        data.liftCoefficient;

    // Drag
    let drag =
        0.5 *
        density *
        data.velocity ** 2 *
        data.wingArea *
        data.dragCoefficient;

    // Lift-to-drag ratio
    let liftToDrag =
        lift / drag;

    // Stall speed
    let stallSpeed =
        Math.sqrt(
            (2 * weight) /
            (
                density *
                data.wingArea *
                data.maxLiftCoefficient
            )
        );

    // Stall speed mph
    let stallSpeedMPH =
        stallSpeed * 2.23694;

    // Wing loading
    let wingLoading =
        weight / data.wingArea;

    // Flight status
    let flightStatus;

    if (data.velocity < stallSpeed) {
        flightStatus = "Below Stall Speed";
    } else {
        flightStatus = "Above Stall Speed";
    }

    return {
        density,
        lift,
        drag,
        liftToDrag,
        stallSpeed,
        stallSpeedMPH,
        wingLoading,
        flightStatus
    };
}


// ==========================
// DISPLAY RESULTS
// ==========================

function displayResults(results) {

    document.getElementById("result").innerHTML =

        "<strong>Air Density:</strong> " +
        results.density.toFixed(3) +
        " kg/m³<br>" +

        "<strong>Calculated Lift:</strong> " +
        results.lift.toFixed(2) +
        " N<br>" +

        "<strong>Calculated Drag:</strong> " +
        results.drag.toFixed(2) +
        " N<br>" +

        "<strong>Lift-to-Drag Ratio:</strong> " +
        results.liftToDrag.toFixed(2) +
        "<br>" +

        "<strong>Stall Speed:</strong> " +
        results.stallSpeed.toFixed(2) +
        " m/s (" +
        results.stallSpeedMPH.toFixed(1) +
        " mph)<br>" +

        "<strong>Wing Loading:</strong> " +
        results.wingLoading.toFixed(2) +
        " N/m²<br>" +

        "<strong>Flight Status:</strong> " +
        results.flightStatus;
}


// ==========================
// PERFORMANCE GRAPH
// ==========================

function drawPerformanceGraph(data) {

    let density =
        1.225 * Math.exp(-data.altitude / 8500);

    let speeds = [];
    let liftValues = [];
    let dragValues = [];

    for (let speed = 0; speed <= 300; speed += 20) {

        let calculatedLift =
            0.5 *
            density *
            speed ** 2 *
            data.wingArea *
            data.liftCoefficient;

        let calculatedDrag =
            0.5 *
            density *
            speed ** 2 *
            data.wingArea *
            data.dragCoefficient;

        speeds.push(speed);
        liftValues.push(calculatedLift);
        dragValues.push(calculatedDrag);
    }

    let chartCanvas =
        document.getElementById("liftChart");

    if (liftChart) {
        liftChart.destroy();
    }

    liftChart = new Chart(chartCanvas, {

        type: "line",

        data: {

            labels: speeds,

            datasets: [

                {
                    label: "Lift (N)",
                    data: liftValues,
                    borderWidth: 3,
                    tension: 0.3
                },

                {
                    label: "Drag (N)",
                    data: dragValues,
                    borderWidth: 3,
                    tension: 0.3
                }

            ]
        },

        options: {

            responsive: true,

            scales: {

                x: {
                    title: {
                        display: true,
                        text: "Airspeed (m/s)"
                    }
                },

                y: {
                    title: {
                        display: true,
                        text: "Force (N)"
                    }
                }

            }
        }
    });
}


// ==========================
// SAVE DESIGN A
// ==========================

function saveDesignA() {

    let data = getAircraftData();

    if (!data) {
        return;
    }

    let results =
        calculatePerformance(data);

    designA = {
        data,
        results
    };

    document.getElementById("compareResult").innerHTML =
        "<strong>Design A saved.</strong><br>" +
        "Change the aircraft parameters, then save Design B.";
}


// ==========================
// SAVE DESIGN B
// ==========================

function saveDesignB() {

    let data = getAircraftData();

    if (!data) {
        return;
    }

    let results =
        calculatePerformance(data);

    designB = {
        data,
        results
    };

    document.getElementById("compareResult").innerHTML =
        "<strong>Design B saved.</strong><br>" +
        "Click Compare Designs.";
}


// ==========================
// COMPARE DESIGNS
// ==========================

function compareDesigns() {

    if (!designA || !designB) {

        document.getElementById("compareResult").innerHTML =
            "<strong>Error:</strong> Save both Design A and Design B first.";

        return;
    }

    let a = designA.results;
    let b = designB.results;

    let betterEfficiency;

    if (a.liftToDrag > b.liftToDrag) {
        betterEfficiency = "Design A";
    }
    else if (b.liftToDrag > a.liftToDrag) {
        betterEfficiency = "Design B";
    }
    else {
        betterEfficiency = "Tie";
    }

    let lowerStall;

    if (a.stallSpeed < b.stallSpeed) {
        lowerStall = "Design A";
    }
    else if (b.stallSpeed < a.stallSpeed) {
        lowerStall = "Design B";
    }
    else {
        lowerStall = "Tie";
    }

    document.getElementById("compareResult").innerHTML =

        "<h3>Design Comparison</h3>" +

        "<strong>Design A</strong><br>" +
        "Lift: " +
        a.lift.toFixed(0) +
        " N<br>" +

        "Drag: " +
        a.drag.toFixed(0) +
        " N<br>" +

        "L/D: " +
        a.liftToDrag.toFixed(2) +
        "<br>" +

        "Stall Speed: " +
        a.stallSpeedMPH.toFixed(1) +
        " mph<br>" +

        "Wing Loading: " +
        a.wingLoading.toFixed(1) +
        " N/m²<br><br>" +


        "<strong>Design B</strong><br>" +

        "Lift: " +
        b.lift.toFixed(0) +
        " N<br>" +

        "Drag: " +
        b.drag.toFixed(0) +
        " N<br>" +

        "L/D: " +
        b.liftToDrag.toFixed(2) +
        "<br>" +

        "Stall Speed: " +
        b.stallSpeedMPH.toFixed(1) +
        " mph<br>" +

        "Wing Loading: " +
        b.wingLoading.toFixed(1) +
        " N/m²<br><br>" +

        "<strong>Better Aerodynamic Efficiency:</strong> " +
        betterEfficiency +
        "<br>" +

        "<strong>Lower Stall Speed:</strong> " +
        lowerStall;
}


// ==========================
// AIRCRAFT PRESETS
// ==========================

function loadPreset() {

    let preset =
        document.getElementById("aircraftPreset").value;

    if (preset === "custom") {
        return;
    }

    else if (preset === "trainer") {

        document.getElementById("altitude").value = 1000;
        document.getElementById("velocity").value = 55;
        document.getElementById("wingArea").value = 16.2;
        document.getElementById("liftCoefficient").value = 0.5;
        document.getElementById("dragCoefficient").value = 0.035;
        document.getElementById("mass").value = 1100;
        document.getElementById("maxLiftCoefficient").value = 1.5;

    }

    else if (preset === "business") {

        document.getElementById("altitude").value = 10000;
        document.getElementById("velocity").value = 170;
        document.getElementById("wingArea").value = 35;
        document.getElementById("liftCoefficient").value = 0.45;
        document.getElementById("dragCoefficient").value = 0.028;
        document.getElementById("mass").value = 7000;
        document.getElementById("maxLiftCoefficient").value = 1.6;

    }

    else if (preset === "airliner") {

        document.getElementById("altitude").value = 11000;
        document.getElementById("velocity").value = 230;
        document.getElementById("wingArea").value = 125;
        document.getElementById("liftCoefficient").value = 0.5;
        document.getElementById("dragCoefficient").value = 0.025;
        document.getElementById("mass").value = 65000;
        document.getElementById("maxLiftCoefficient").value = 1.8;

    }

    else if (preset === "performance") {

        document.getElementById("altitude").value = 9000;
        document.getElementById("velocity").value = 280;
        document.getElementById("wingArea").value = 45;
        document.getElementById("liftCoefficient").value = 0.4;
        document.getElementById("dragCoefficient").value = 0.03;
        document.getElementById("mass").value = 15000;
        document.getElementById("maxLiftCoefficient").value = 1.4;

    }

    else if (preset === "f14") {

        document.getElementById("altitude").value = 8000;
        document.getElementById("velocity").value = 250;
        document.getElementById("wingArea").value = 52.5;
        document.getElementById("liftCoefficient").value = 0.4;
        document.getElementById("dragCoefficient").value = 0.03;
        document.getElementById("mass").value = 19800;
        document.getElementById("maxLiftCoefficient").value = 1.4;

    }

    calculateLift();
}