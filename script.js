let liftChart;

let designA = null;
let designB = null;

let activeMission = null;


// ==========================================
// SIDEBAR NAVIGATION
// ==========================================

function showSection(sectionId) {

    let sections =
        document.querySelectorAll(".page-section");

    sections.forEach(function(section) {
        section.classList.remove("active-section");
    });

    document
        .getElementById(sectionId)
        .classList.add("active-section");
}


// ==========================================
// MAIN CALCULATOR
// ==========================================

function calculateLift() {

    let data = getAircraftData();

    if (!data) {
        return;
    }

    let results =
        calculatePerformance(data);

    displayResults(results);

    drawPerformanceGraph(data);
}


// ==========================================
// GET AIRCRAFT DATA
// ==========================================

function getAircraftData() {

    let altitude =
        Number(document.getElementById("altitude").value);

    let velocity =
        Number(document.getElementById("velocity").value);

    let wingArea =
        Number(document.getElementById("wingArea").value);

    let liftCoefficient =
        Number(document.getElementById("liftCoefficient").value);

    let dragCoefficient =
        Number(document.getElementById("dragCoefficient").value);

    let mass =
        Number(document.getElementById("mass").value);

    let maxLiftCoefficient =
        Number(document.getElementById("maxLiftCoefficient").value);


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


// ==========================================
// PERFORMANCE CALCULATIONS
// ==========================================

function calculatePerformance(data) {

    let density =
        1.225 * Math.exp(-data.altitude / 8500);


    document.getElementById("density").value =
        density.toFixed(3);


    let weight =
        data.mass * 9.81;


    let lift =
        0.5 *
        density *
        data.velocity ** 2 *
        data.wingArea *
        data.liftCoefficient;


    let drag =
        0.5 *
        density *
        data.velocity ** 2 *
        data.wingArea *
        data.dragCoefficient;


    let liftToDrag =
        lift / drag;


    let stallSpeed =
        Math.sqrt(
            (2 * weight) /
            (
                density *
                data.wingArea *
                data.maxLiftCoefficient
            )
        );


    let stallSpeedMPH =
        stallSpeed * 2.23694;


    let wingLoading =
        weight / data.wingArea;


    let flightStatus;

    if (data.velocity < stallSpeed) {
        flightStatus = "Below Stall Speed";
    } else {
        flightStatus = "Above Stall Speed";
    }


    return {
        density,
        weight,
        lift,
        drag,
        liftToDrag,
        stallSpeed,
        stallSpeedMPH,
        wingLoading,
        flightStatus
    };
}


// ==========================================
// DISPLAY RESULTS
// ==========================================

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


// ==========================================
// GRAPH
// ==========================================

function drawPerformanceGraph(data) {

    let density =
        1.225 * Math.exp(-data.altitude / 8500);

    let speeds = [];
    let liftValues = [];
    let dragValues = [];


    for (
        let speed = 0;
        speed <= 300;
        speed += 20
    ) {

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


    if (!chartCanvas) {
        return;
    }


    if (liftChart) {
        liftChart.destroy();
    }


    liftChart =
        new Chart(chartCanvas, {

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


// ==========================================
// SAVE DESIGNS
// ==========================================

function saveDesignA() {

    let data = getAircraftData();

    if (!data) {
        return;
    }


    designA = {
        data,
        results: calculatePerformance(data)
    };


    document.getElementById("compareResult").innerHTML =
        "<strong>Design A saved.</strong>";
}


function saveDesignB() {

    let data = getAircraftData();

    if (!data) {
        return;
    }


    designB = {
        data,
        results: calculatePerformance(data)
    };


    document.getElementById("compareResult").innerHTML =
        "<strong>Design B saved.</strong>";
}


// ==========================================
// COMPARE DESIGNS
// ==========================================

function compareDesigns() {

    if (!designA || !designB) {

        document.getElementById("compareResult").innerHTML =
            "<strong>Error:</strong> Save Design A and Design B first.";

        return;
    }


    let a =
        designA.results;

    let b =
        designB.results;


    let betterEfficiency =
        a.liftToDrag > b.liftToDrag
            ? "Design A"
            : b.liftToDrag > a.liftToDrag
                ? "Design B"
                : "Tie";


    let lowerStall =
        a.stallSpeed < b.stallSpeed
            ? "Design A"
            : b.stallSpeed < a.stallSpeed
                ? "Design B"
                : "Tie";


    document.getElementById("compareResult").innerHTML = `

        <h2>
            Aircraft Design Comparison
        </h2>

        <div class="comparison-grid">

            <div class="design-card">

                <h3>
                    Design A
                </h3>

                <p>
                    <strong>Lift:</strong>
                    ${a.lift.toFixed(0)} N
                </p>

                <p>
                    <strong>Drag:</strong>
                    ${a.drag.toFixed(0)} N
                </p>

                <p>
                    <strong>L/D:</strong>
                    ${a.liftToDrag.toFixed(2)}
                </p>

                <p>
                    <strong>Stall:</strong>
                    ${a.stallSpeedMPH.toFixed(1)} mph
                </p>

            </div>


            <div class="design-card">

                <h3>
                    Design B
                </h3>

                <p>
                    <strong>Lift:</strong>
                    ${b.lift.toFixed(0)} N
                </p>

                <p>
                    <strong>Drag:</strong>
                    ${b.drag.toFixed(0)} N
                </p>

                <p>
                    <strong>L/D:</strong>
                    ${b.liftToDrag.toFixed(2)}
                </p>

                <p>
                    <strong>Stall:</strong>
                    ${b.stallSpeedMPH.toFixed(1)} mph
                </p>

            </div>

        </div>

        <div class="comparison-winner">

            <strong>
                Better Efficiency:
            </strong>

            ${betterEfficiency}

            <br>

            <strong>
                Lower Stall Speed:
            </strong>

            ${lowerStall}

        </div>
    `;
}


// ==========================================
// AIRCRAFT PRESETS
// ==========================================

function loadPreset() {

    let preset =
        document.getElementById("aircraftPreset").value;


    if (preset !== "f14") {

        document.getElementById(
            "wingSweepSection"
        ).style.display =
            "none";
    }


    if (preset === "custom") {
        return;
    }


    if (preset === "trainer") {

        setAircraftValues(
            1000,
            55,
            16.2,
            0.5,
            0.035,
            1100,
            1.5
        );
    }


    else if (preset === "business") {

        setAircraftValues(
            10000,
            170,
            35,
            0.45,
            0.028,
            7000,
            1.6
        );
    }


    else if (preset === "airliner") {

        setAircraftValues(
            11000,
            230,
            125,
            0.5,
            0.025,
            65000,
            1.8
        );
    }


    else if (preset === "performance") {

        setAircraftValues(
            9000,
            280,
            45,
            0.4,
            0.03,
            15000,
            1.4
        );
    }


    else if (preset === "f14") {

        document.getElementById(
            "wingSweepSection"
        ).style.display =
            "block";


        document.getElementById(
            "wingSweep"
        ).value =
            28;


        document.getElementById(
            "wingSweepValue"
        ).textContent =
            28;


        setAircraftValues(
            8000,
            250,
            52.5,
            0.5,
            0.035,
            19800,
            1.4
        );
    }


    calculateLift();
}


function setAircraftValues(
    altitude,
    velocity,
    wingArea,
    liftCoefficient,
    dragCoefficient,
    mass,
    maxLiftCoefficient
) {

    document.getElementById("altitude").value =
        altitude;

    document.getElementById("velocity").value =
        velocity;

    document.getElementById("wingArea").value =
        wingArea;

    document.getElementById("liftCoefficient").value =
        liftCoefficient;

    document.getElementById("dragCoefficient").value =
        dragCoefficient;

    document.getElementById("mass").value =
        mass;

    document.getElementById("maxLiftCoefficient").value =
        maxLiftCoefficient;
}


// ==========================================
// F-14 WING SWEEP
// ==========================================

function updateWingSweep() {

    let sweep =
        Number(
            document.getElementById("wingSweep").value
        );


    document.getElementById(
        "wingSweepValue"
    ).textContent =
        sweep;


    let visualSweep =
        sweep - 28;


    let leftWing =
        document.getElementById("leftWing");

    let rightWing =
        document.getElementById("rightWing");


    if (leftWing && rightWing) {

        leftWing.style.transform =
            "rotate(" +
            visualSweep +
            "deg)";


        rightWing.style.transform =
            "rotate(-" +
            visualSweep +
            "deg)";
    }


    let sweepFraction =
        (sweep - 28) /
        (60 - 28);


    let newLiftCoefficient =
        0.5 -
        0.15 *
        sweepFraction;


    let newDragCoefficient =
        0.035 -
        0.010 *
        sweepFraction;


    document.getElementById(
        "liftCoefficient"
    ).value =
        newLiftCoefficient.toFixed(3);


    document.getElementById(
        "dragCoefficient"
    ).value =
        newDragCoefficient.toFixed(3);


    calculateLift();
}


// ==========================================
// OPTIMIZER
// ==========================================

function optimizeDesign() {

    let baseData =
        getAircraftData();

    if (!baseData) {
        return;
    }


    let goal =
        document.getElementById(
            "optimizationGoal"
        ).value;


    let bestDesign = null;
    let bestResults = null;


    for (
        let wingArea =
            baseData.wingArea * 0.7;

        wingArea <=
            baseData.wingArea * 1.3;

        wingArea +=
            baseData.wingArea * 0.1
    ) {


        for (
            let liftCoefficient = 0.3;
            liftCoefficient <= 0.8;
            liftCoefficient += 0.1
        ) {


            for (
                let dragCoefficient = 0.02;
                dragCoefficient <= 0.06;
                dragCoefficient += 0.01
            ) {


                let testDesign = {

                    altitude:
                        baseData.altitude,

                    velocity:
                        baseData.velocity,

                    wingArea:
                        wingArea,

                    liftCoefficient:
                        liftCoefficient,

                    dragCoefficient:
                        dragCoefficient,

                    mass:
                        baseData.mass,

                    maxLiftCoefficient:
                        baseData.maxLiftCoefficient

                };


                let testResults =
                    calculatePerformance(
                        testDesign
                    );


                if (!bestDesign) {

                    bestDesign =
                        testDesign;

                    bestResults =
                        testResults;

                    continue;
                }


                if (
                    goal === "efficiency" &&
                    testResults.liftToDrag >
                    bestResults.liftToDrag
                ) {

                    bestDesign =
                        testDesign;

                    bestResults =
                        testResults;
                }


                else if (
                    goal === "stall" &&
                    testResults.stallSpeed <
                    bestResults.stallSpeed
                ) {

                    bestDesign =
                        testDesign;

                    bestResults =
                        testResults;
                }


                else if (
                    goal === "wingLoading" &&
                    testResults.wingLoading <
                    bestResults.wingLoading
                ) {

                    bestDesign =
                        testDesign;

                    bestResults =
                        testResults;
                }
            }
        }
    }


    displayOptimization(
        goal,
        bestDesign,
        bestResults
    );
}


function displayOptimization(
    goal,
    design,
    results
) {

    let goalName =
        goal === "efficiency"
            ? "Best Lift-to-Drag Ratio"
            : goal === "stall"
                ? "Lowest Stall Speed"
                : "Lowest Wing Loading";


    document.getElementById(
        "optimizationResult"
    ).innerHTML = `

        <h3>
            Recommended Design
        </h3>

        <p>
            <strong>Goal:</strong>
            ${goalName}
        </p>

        <p>
            <strong>Wing Area:</strong>
            ${design.wingArea.toFixed(2)} m²
        </p>

        <p>
            <strong>Lift Coefficient:</strong>
            ${design.liftCoefficient.toFixed(2)}
        </p>

        <p>
            <strong>Drag Coefficient:</strong>
            ${design.dragCoefficient.toFixed(3)}
        </p>

        <p>
            <strong>L/D:</strong>
            ${results.liftToDrag.toFixed(2)}
        </p>

        <p>
            <strong>Stall Speed:</strong>
            ${results.stallSpeedMPH.toFixed(1)} mph
        </p>

        <button
            onclick="applyOptimizedDesign(
                ${design.wingArea},
                ${design.liftCoefficient},
                ${design.dragCoefficient}
            )"
        >
            Apply Recommended Design
        </button>
    `;
}


function applyOptimizedDesign(
    wingArea,
    liftCoefficient,
    dragCoefficient
) {

    document.getElementById("wingArea").value =
        wingArea.toFixed(2);

    document.getElementById("liftCoefficient").value =
        liftCoefficient.toFixed(2);

    document.getElementById("dragCoefficient").value =
        dragCoefficient.toFixed(3);


    calculateLift();

    showSection("simulator");
}


// ==========================================
// MISSION MODE
// ==========================================

function selectMission(mission) {

    activeMission =
        mission;


    let panel =
        document.getElementById(
            "missionPanel"
        );


    if (mission === "shortTakeoff") {

        panel.innerHTML = `

            <h2>
                🛬 Short Takeoff Challenge
            </h2>

            <p>
                Build an aircraft with strong
                low-speed performance.
            </p>

            <h3>
                Requirements
            </h3>

            <p>
                ✓ Stall speed below 70 mph
            </p>

            <p>
                ✓ Wing loading below 900 N/m²
            </p>

            <p>
                ✓ Lift must equal or exceed aircraft weight
            </p>

            <button onclick="startMission()">
                Build Aircraft ✈
            </button>
        `;
    }


    else if (
        mission === "efficientCruise"
    ) {

        panel.innerHTML = `

            <h2>
                🌎 Efficient Cruise Challenge
            </h2>

            <p>
                Build an aerodynamically
                efficient aircraft.
            </p>

            <h3>
                Requirements
            </h3>

            <p>
                ✓ L/D ratio of at least 15
            </p>

            <p>
                ✓ Lift must equal or exceed aircraft weight
            </p>

            <button onclick="startMission()">
                Build Aircraft ✈
            </button>
        `;
    }


    else if (
        mission === "highAltitude"
    ) {

        panel.innerHTML = `

            <h2>
                ☁ High Altitude Challenge
            </h2>

            <h3>
                Requirements
            </h3>

            <p>
                ✓ Altitude at least 10,000 m
            </p>

            <p>
                ✓ Lift must equal or exceed aircraft weight
            </p>

            <p>
                ✓ Aircraft must remain above stall speed
            </p>

            <button onclick="startMission()">
                Build Aircraft ✈
            </button>
        `;
    }


    else if (
        mission === "heavyPayload"
    ) {

        panel.innerHTML = `

            <h2>
                📦 Heavy Payload Challenge
            </h2>

            <h3>
                Requirements
            </h3>

            <p>
                ✓ Aircraft mass at least 20,000 kg
            </p>

            <p>
                ✓ Lift must equal or exceed aircraft weight
            </p>

            <p>
                ✓ Stall speed below 180 mph
            </p>

            <button onclick="startMission()">
                Build Aircraft ✈
            </button>
        `;
    }


    else if (
        mission === "tomcat"
    ) {

        panel.innerHTML = `

            <h2>
                ⭐ Tomcat Challenge
            </h2>

            <h3>
                Requirements
            </h3>

            <p>
                ✓ F-14 preset selected
            </p>

            <p>
                ✓ Wing sweep at least 40°
            </p>

            <p>
                ✓ Lift must equal or exceed aircraft weight
            </p>

            <button onclick="startMission()">
                Build F-14 ✈
            </button>
        `;
    }


    document.getElementById(
        "missionResult"
    ).innerHTML = `

        <h2>
            Mission Score
        </h2>

        <p>
            Mission selected.
            Build your aircraft, then click
            <strong>Evaluate Aircraft</strong>.
        </p>
    `;
}


// ==========================================
// START MISSION
// ==========================================

function startMission() {

    if (!activeMission) {
        return;
    }


    if (
        activeMission === "tomcat"
    ) {

        document.getElementById(
            "aircraftPreset"
        ).value =
            "f14";

        loadPreset();
    }


    showSection(
        "simulator"
    );


    document.getElementById(
        "result"
    ).innerHTML = `

        <strong>
            🎯 Mission Active
        </strong>

        <br>

        Configure the aircraft, calculate performance,
        then return to Mission Mode and evaluate it.
    `;
}


// ==========================================
// EVALUATE MISSION
// ==========================================

function evaluateMission() {

    let output =
        document.getElementById(
            "missionResult"
        );


    if (!activeMission) {

        output.innerHTML = `

            <h2>
                Mission Score
            </h2>

            <h1>
                0/100
            </h1>

            <p>
                Select a mission first.
            </p>
        `;

        return;
    }


    let data =
        getAircraftData();


    if (!data) {
        return;
    }


    let results =
        calculatePerformance(
            data
        );


    let aircraftWeight =
        data.mass * 9.81;


    let passed =
        0;


    let total =
        0;


    let feedback =
        "";


    // SHORT TAKEOFF
    if (
        activeMission === "shortTakeoff"
    ) {

        total = 3;


        if (
            results.stallSpeedMPH < 70
        ) {

            passed++;

            feedback +=
                "<p>✅ Stall speed below 70 mph</p>";

        }

        else {

            feedback +=
                "<p>❌ Stall speed below 70 mph</p>";

        }


        if (
            results.wingLoading < 900
        ) {

            passed++;

            feedback +=
                "<p>✅ Wing loading below 900 N/m²</p>";

        }

        else {

            feedback +=
                "<p>❌ Wing loading below 900 N/m²</p>";

        }


        if (
            results.lift >= aircraftWeight
        ) {

            passed++;

            feedback +=
                "<p>✅ Lift equals or exceeds weight</p>";

        }

        else {

            feedback +=
                "<p>❌ Lift equals or exceeds weight</p>";

        }
    }


    // EFFICIENT CRUISE
    else if (
        activeMission === "efficientCruise"
    ) {

        total = 2;


        if (
            results.liftToDrag >= 15
        ) {

            passed++;

            feedback +=
                "<p>✅ L/D ratio at least 15</p>";

        }

        else {

            feedback +=
                "<p>❌ L/D ratio at least 15</p>";

        }


        if (
            results.lift >= aircraftWeight
        ) {

            passed++;

            feedback +=
                "<p>✅ Lift equals or exceeds weight</p>";

        }

        else {

            feedback +=
                "<p>❌ Lift equals or exceeds weight</p>";

        }
    }


    // HIGH ALTITUDE
    else if (
        activeMission === "highAltitude"
    ) {

        total = 3;


        if (
            data.altitude >= 10000
        ) {

            passed++;

            feedback +=
                "<p>✅ Altitude at least 10,000 m</p>";

        }

        else {

            feedback +=
                "<p>❌ Altitude at least 10,000 m</p>";

        }


        if (
            results.lift >= aircraftWeight
        ) {

            passed++;

            feedback +=
                "<p>✅ Lift equals or exceeds weight</p>";

        }

        else {

            feedback +=
                "<p>❌ Lift equals or exceeds weight</p>";

        }


        if (
            data.velocity >=
            results.stallSpeed
        ) {

            passed++;

            feedback +=
                "<p>✅ Aircraft remains above stall speed</p>";

        }

        else {

            feedback +=
                "<p>❌ Aircraft remains above stall speed</p>";

        }
    }


    // HEAVY PAYLOAD
    else if (
        activeMission === "heavyPayload"
    ) {

        total = 3;


        if (
            data.mass >= 20000
        ) {

            passed++;

            feedback +=
                "<p>✅ Mass at least 20,000 kg</p>";

        }

        else {

            feedback +=
                "<p>❌ Mass at least 20,000 kg</p>";

        }


        if (
            results.lift >= aircraftWeight
        ) {

            passed++;

            feedback +=
                "<p>✅ Lift equals or exceeds weight</p>";

        }

        else {

            feedback +=
                "<p>❌ Lift equals or exceeds weight</p>";

        }


        if (
            results.stallSpeedMPH < 180
        ) {

            passed++;

            feedback +=
                "<p>✅ Stall speed below 180 mph</p>";

        }

        else {

            feedback +=
                "<p>❌ Stall speed below 180 mph</p>";

        }
    }


    // TOMCAT
    else if (
        activeMission === "tomcat"
    ) {

        total = 3;


        let selectedPreset =
            document.getElementById(
                "aircraftPreset"
            ).value;


        if (
            selectedPreset === "f14"
        ) {

            passed++;

            feedback +=
                "<p>✅ F-14 preset selected</p>";

        }

        else {

            feedback +=
                "<p>❌ F-14 preset selected</p>";

        }


        let wingSweep =
            Number(
                document.getElementById(
                    "wingSweep"
                ).value
            );


        if (
            wingSweep >= 40
        ) {

            passed++;

            feedback +=
                "<p>✅ Wing sweep at least 40°</p>";

        }

        else {

            feedback +=
                "<p>❌ Wing sweep at least 40°</p>";

        }


        if (
            results.lift >= aircraftWeight
        ) {

            passed++;

            feedback +=
                "<p>✅ Lift equals or exceeds weight</p>";

        }

        else {

            feedback +=
                "<p>❌ Lift equals or exceeds weight</p>";

        }
    }


    let score =
        Math.round(
            (passed / total) *
            100
        );


    let rating;


    if (
        score === 100
    ) {

        rating =
            "🏆 Mission Complete";

    }

    else if (
        score >= 67
    ) {

        rating =
            "🟡 Nearly There";

    }

    else if (
        score >= 34
    ) {

        rating =
            "🟠 Needs Improvement";

    }

    else {

        rating =
            "🔴 Mission Failed";
    }


    output.innerHTML = `

        <h2>
            Mission Score
        </h2>

        <h1>
            ${score}/100
        </h1>

        <h3>
            ${rating}
        </h3>

        ${feedback}

        <p>
            <strong>
                Requirements Passed:
            </strong>

            ${passed}/${total}
        </p>
    `;
}
function enterAeroSim() {

    document
        .getElementById("startScreen")
        .classList.add("hidden");

}