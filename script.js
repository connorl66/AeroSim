let liftChart = null;
let flightEnvelopeChart = null;

let designA = null;
let designB = null;

let activeMission = null;

let currentWindResults = null;



// ==========================================
// NAVIGATION
// ==========================================

function showSection(sectionId) {

    document
        .querySelectorAll(".page-section")
        .forEach(function(section) {

            section.classList.remove(
                "active-section"
            );
        });


    const target =
        document.getElementById(
            sectionId
        );


    if (target) {

        target.classList.add(
            "active-section"
        );
    }



    document
        .querySelectorAll(".sidebar button")
        .forEach(function(button) {

            button.classList.remove(
                "active-nav"
            );
        });



    document
        .querySelectorAll(".sidebar button")
        .forEach(function(button) {

            const click =
                button.getAttribute(
                    "onclick"
                );


            if (
                click &&
                click.includes(
                    "'" +
                    sectionId +
                    "'"
                )
            ) {

                button.classList.add(
                    "active-nav"
                );
            }
        });



    if (
        sectionId ===
        "designLibrary"
    ) {

        renderSavedDesigns();
    }



    if (
        sectionId ===
        "windTunnel"
    ) {

        updateWindTunnel();
    }



    setTimeout(
        function() {

            window.dispatchEvent(
                new Event(
                    "resize"
                )
            );

        },
        100
    );



    if (
        sectionId ===
        "simulator" &&
        liftChart
    ) {

        setTimeout(
            function() {

                liftChart.resize();
            },
            100
        );
    }



    if (
        sectionId ===
        "flightEnvelope" &&
        flightEnvelopeChart
    ) {

        setTimeout(
            function() {

                flightEnvelopeChart.resize();
            },
            100
        );
    }
}



// ==========================================
// ATMOSPHERE MODEL
// ==========================================

function getAtmosphere(altitude) {

    const g =
        9.80665;

    const R =
        287.05;

    const gamma =
        1.4;


    altitude =
        Math.max(
            0,
            Math.min(
                altitude,
                20000
            )
        );


    let temperature;
    let pressure;



    if (
        altitude <=
        11000
    ) {

        const lapse =
            0.0065;


        temperature =
            288.15 -
            lapse *
            altitude;


        pressure =
            101325 *
            Math.pow(

                temperature /
                288.15,

                g /
                (
                    R *
                    lapse
                )

            );
    }


    else {

        temperature =
            216.65;


        pressure =
            22632.06 *
            Math.exp(

                -g *
                (
                    altitude -
                    11000
                ) /

                (
                    R *
                    temperature
                )

            );
    }



    const density =
        pressure /
        (
            R *
            temperature
        );


    const speedOfSound =
        Math.sqrt(

            gamma *
            R *
            temperature

        );


    const layer =
        altitude < 11000

            ? "Troposphere"

            : "Lower Stratosphere";


    return {

        temperature,
        pressure,
        density,
        speedOfSound,
        layer
    };
}



// ==========================================
// AIRCRAFT DATA
// ==========================================

function getAircraftData() {

    const altitude =
        Number(
            document.getElementById(
                "altitude"
            ).value
        );


    const velocity =
        Number(
            document.getElementById(
                "velocity"
            ).value
        );


    const wingArea =
        Number(
            document.getElementById(
                "wingArea"
            ).value
        );


    const liftCoefficient =
        Number(
            document.getElementById(
                "liftCoefficient"
            ).value
        );


    const dragCoefficient =
        Number(
            document.getElementById(
                "dragCoefficient"
            ).value
        );


    const mass =
        Number(
            document.getElementById(
                "mass"
            ).value
        );


    const maxLiftCoefficient =
        Number(
            document.getElementById(
                "maxLiftCoefficient"
            ).value
        );


    if (

        altitude < 0 ||
        altitude > 20000 ||
        velocity < 0 ||
        wingArea <= 0 ||
        liftCoefficient <= 0 ||
        dragCoefficient <= 0 ||
        mass <= 0 ||
        maxLiftCoefficient <= 0

    ) {

        const result =
            document.getElementById(
                "result"
            );


        if (result) {

            result.innerHTML =
                "<strong>Error:</strong> Please enter valid aircraft values.";
        }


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
// PERFORMANCE
// ==========================================

function calculatePerformance(data) {

    const atmosphere =
        getAtmosphere(
            data.altitude
        );


    const density =
        atmosphere.density;


    const weight =
        data.mass *
        9.80665;


    const dynamicPressure =
        0.5 *
        density *
        data.velocity ** 2;


    const lift =
        dynamicPressure *
        data.wingArea *
        data.liftCoefficient;


    const drag =
        dynamicPressure *
        data.wingArea *
        data.dragCoefficient;


    const liftToDrag =
        drag > 0
            ? lift / drag
            : 0;


    const stallSpeed =
        Math.sqrt(

            (
                2 *
                weight
            ) /

            (
                density *
                data.wingArea *
                data.maxLiftCoefficient
            )

        );


    const stallSpeedMPH =
        stallSpeed *
        2.23694;


    const wingLoading =
        weight /
        data.wingArea;


    const mach =
        data.velocity /
        atmosphere.speedOfSound;


    const flightStatus =
        data.velocity >=
        stallSpeed

            ? "Above Stall Speed"

            : "Below Stall Speed";


    return {

        atmosphere,
        density,
        weight,
        dynamicPressure,
        lift,
        drag,
        liftToDrag,
        stallSpeed,
        stallSpeedMPH,
        wingLoading,
        mach,
        flightStatus
    };
}



// ==========================================
// CALCULATOR
// ==========================================

function calculateLift() {

    const data =
        getAircraftData();


    if (!data) {
        return;
    }


    const results =
        calculatePerformance(
            data
        );


    document.getElementById(
        "density"
    ).value =
        results.density.toFixed(4);


    displayResults(
        results
    );


    drawPerformanceGraph(
        data
    );
}



// ==========================================
// RESULTS
// ==========================================

function displayResults(results) {

    document.getElementById(
        "result"
    ).innerHTML = `

        <strong>Atmospheric Layer:</strong>
        ${results.atmosphere.layer}

        <br>

        <strong>Air Density:</strong>
        ${results.density.toFixed(4)} kg/m³

        <br>

        <strong>Temperature:</strong>
        ${results.atmosphere.temperature.toFixed(2)} K

        <br>

        <strong>Pressure:</strong>
        ${results.atmosphere.pressure.toFixed(0)} Pa

        <br>

        <strong>Speed of Sound:</strong>
        ${results.atmosphere.speedOfSound.toFixed(1)} m/s

        <br><br>

        <strong>Lift:</strong>
        ${results.lift.toFixed(2)} N

        <br>

        <strong>Drag:</strong>
        ${results.drag.toFixed(2)} N

        <br>

        <strong>Lift-to-Drag Ratio:</strong>
        ${results.liftToDrag.toFixed(2)}

        <br>

        <strong>Dynamic Pressure:</strong>
        ${results.dynamicPressure.toFixed(2)} Pa

        <br>

        <strong>Mach Number:</strong>
        ${results.mach.toFixed(3)}

        <br>

        <strong>Stall Speed:</strong>
        ${results.stallSpeed.toFixed(2)} m/s
        (${results.stallSpeedMPH.toFixed(1)} mph)

        <br>

        <strong>Wing Loading:</strong>
        ${results.wingLoading.toFixed(2)} N/m²

        <br>

        <strong>Flight Status:</strong>
        ${results.flightStatus}
    `;
}



// ==========================================
// PERFORMANCE GRAPH
// ==========================================

function drawPerformanceGraph(data) {

    const atmosphere =
        getAtmosphere(
            data.altitude
        );


    const speeds = [];
    const lift = [];
    const drag = [];


    for (
        let speed = 0;
        speed <= 300;
        speed += 20
    ) {

        const q =
            0.5 *
            atmosphere.density *
            speed ** 2;


        speeds.push(
            speed
        );


        lift.push(

            q *
            data.wingArea *
            data.liftCoefficient
        );


        drag.push(

            q *
            data.wingArea *
            data.dragCoefficient
        );
    }



    const canvas =
        document.getElementById(
            "liftChart"
        );


    if (
        !canvas ||
        typeof Chart ===
        "undefined"
    ) return;


    if (liftChart) {

        liftChart.destroy();
    }


    liftChart =
        new Chart(
            canvas,
            {

                type:
                    "line",

                data: {

                    labels:
                        speeds,

                    datasets: [

                        {
                            label:
                                "Lift (N)",

                            data:
                                lift,

                            borderWidth:
                                3,

                            tension:
                                0.25
                        },

                        {
                            label:
                                "Drag (N)",

                            data:
                                drag,

                            borderWidth:
                                3,

                            tension:
                                0.25
                        }

                    ]
                },

                options: {

                    responsive:
                        true,

                    interaction: {

                        intersect:
                            false,

                        mode:
                            "index"
                    },

                    scales: {

                        x: {

                            title: {

                                display:
                                    true,

                                text:
                                    "Airspeed (m/s)"
                            }
                        },

                        y: {

                            title: {

                                display:
                                    true,

                                text:
                                    "Force (N)"
                            }
                        }
                    }
                }
            }
        );
}



// ==========================================
// PRESETS
// ==========================================

function setAircraftValues(
    altitude,
    velocity,
    wingArea,
    cl,
    cd,
    mass,
    clMax
) {

    document.getElementById(
        "altitude"
    ).value =
        altitude;


    document.getElementById(
        "velocity"
    ).value =
        velocity;


    document.getElementById(
        "wingArea"
    ).value =
        wingArea;


    document.getElementById(
        "liftCoefficient"
    ).value =
        cl;


    document.getElementById(
        "dragCoefficient"
    ).value =
        cd;


    document.getElementById(
        "mass"
    ).value =
        mass;


    document.getElementById(
        "maxLiftCoefficient"
    ).value =
        clMax;
}



function loadPreset() {

    const preset =
        document.getElementById(
            "aircraftPreset"
        ).value;


    const wingSection =
        document.getElementById(
            "wingSweepSection"
        );


    if (
        wingSection &&
        preset !== "f14"
    ) {

        wingSection.style.display =
            "none";
    }


    if (
        preset ===
        "custom"
    ) {

        return;
    }


    if (
        preset ===
        "trainer"
    ) {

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


    else if (
        preset ===
        "business"
    ) {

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


    else if (
        preset ===
        "airliner"
    ) {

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


    else if (
        preset ===
        "performance"
    ) {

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


    else if (
        preset ===
        "f14"
    ) {

        wingSection.style.display =
            "block";


        document.getElementById(
            "wingSweep"
        ).value =
            28;


        document.getElementById(
            "wingSweepValue"
        ).textContent =
            28;


        resetWingVisual();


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



// ==========================================
// F-14
// ==========================================

function resetWingVisual() {

    const left =
        document.getElementById(
            "leftWing"
        );


    const right =
        document.getElementById(
            "rightWing"
        );


    if (
        left &&
        right
    ) {

        left.style.transform =
            "rotate(0deg)";


        right.style.transform =
            "rotate(0deg)";
    }
}



function updateWingSweep() {

    const sweep =
        Number(
            document.getElementById(
                "wingSweep"
            ).value
        );


    document.getElementById(
        "wingSweepValue"
    ).textContent =
        sweep;


    const visual =
        sweep -
        28;


    const left =
        document.getElementById(
            "leftWing"
        );


    const right =
        document.getElementById(
            "rightWing"
        );


    if (
        left &&
        right
    ) {

        left.style.transform =
            `rotate(${visual}deg)`;


        right.style.transform =
            `rotate(-${visual}deg)`;
    }


    const fraction =
        (
            sweep -
            28
        ) /
        32;


    const cl =
        0.5 -
        0.15 *
        fraction;


    const cd =
        0.035 -
        0.010 *
        fraction;


    document.getElementById(
        "liftCoefficient"
    ).value =
        cl.toFixed(3);


    document.getElementById(
        "dragCoefficient"
    ).value =
        cd.toFixed(3);


    calculateLift();
}



// ==========================================
// WIND TUNNEL
// ==========================================

function openCurrentDesignInWindTunnel() {

    const data =
        getAircraftData();


    if (!data) {
        return;
    }


    document.getElementById(
        "windSpeed"
    ).value =

        Math.min(
            300,
            Math.max(
                10,
                data.velocity
            )
        );


    document.getElementById(
        "windAltitude"
    ).value =
        data.altitude;


    const preset =
        document.getElementById(
            "aircraftPreset"
        ).value;


    const sweepControl =
        document.getElementById(
            "windSweepControl"
        );


    if (
        preset ===
        "f14"
    ) {

        sweepControl.style.display =
            "block";


        document.getElementById(
            "windSweep"
        ).value =
            Number(
                document.getElementById(
                    "wingSweep"
                ).value
            );
    }


    else {

        sweepControl.style.display =
            "none";
    }


    showSection(
        "windTunnel"
    );


    updateWindTunnel();
}



function updateWindTunnel() {

    const aoaElement =
        document.getElementById(
            "windAoA"
        );


    if (!aoaElement) {
        return;
    }


    const aoa =
        Number(
            aoaElement.value
        );


    const speed =
        Number(
            document.getElementById(
                "windSpeed"
            ).value
        );


    const altitude =
        Number(
            document.getElementById(
                "windAltitude"
            ).value
        );


    const sweep =
        Number(
            document.getElementById(
                "windSweep"
            ).value
        );


    const showFlow =
        document.getElementById(
            "showFlow"
        ).checked;


    const showPressure =
        document.getElementById(
            "showPressure"
        ).checked;


    const autoRotate =
        document.getElementById(
            "autoRotateAircraft"
        ).checked;



    document.getElementById(
        "windAoAValue"
    ).textContent =
        aoa;


    document.getElementById(
        "windSpeedValue"
    ).textContent =
        speed;


    document.getElementById(
        "windAltitudeValue"
    ).textContent =
        altitude.toLocaleString();


    document.getElementById(
        "windSweepValue"
    ).textContent =
        sweep;



    const baseData =
        getAircraftData();


    if (!baseData) {
        return;
    }



    // Simplified CL vs AoA relationship

    let aoaCL =
        0.18 +
        aoa *
        0.085;


    const absAoA =
        Math.abs(
            aoa
        );


    let flowState =
        "Attached";


    if (
        absAoA > 13
    ) {

        const stallAmount =
            Math.min(

                1,

                (
                    absAoA -
                    13
                ) /
                7

            );


        aoaCL *=
            1 -
            0.55 *
            stallAmount;


        flowState =
            absAoA >= 17

                ? "Separated"

                : "Separation";
    }


    aoaCL =
        Math.max(
            -0.5,
            aoaCL
        );



    const sweepFraction =
        Math.max(

            0,

            (
                sweep -
                28
            ) /
            32
        );


    aoaCL *=
        1 -
        0.22 *
        sweepFraction;



    const inducedDrag =
        0.018 *
        aoaCL ** 2;


    const windCD =
        Math.max(

            0.018,

            baseData.dragCoefficient +
            inducedDrag +
            absAoA *
            0.0013

        );



    const testData = {

        altitude,
        velocity: speed,

        wingArea:
            baseData.wingArea,

        liftCoefficient:
            aoaCL,

        dragCoefficient:
            windCD,

        mass:
            baseData.mass,

        maxLiftCoefficient:
            baseData.maxLiftCoefficient
    };


    const results =
        calculatePerformance(
            testData
        );


    const liftMargin =
        results.lift -
        results.weight;


    currentWindResults = {

        aoa,
        speed,
        altitude,
        sweep,
        cl: aoaCL,
        cd: windCD,
        liftMargin,
        results
    };



    document.getElementById(
        "windLiftMetric"
    ).textContent =
        formatEngineeringNumber(
            results.lift
        );


    document.getElementById(
        "windDragMetric"
    ).textContent =
        formatEngineeringNumber(
            results.drag
        );


    document.getElementById(
        "windLDMetric"
    ).textContent =
        results.liftToDrag.toFixed(2);


    document.getElementById(
        "windMachMetric"
    ).textContent =
        results.mach.toFixed(3);


    document.getElementById(
        "windQMetric"
    ).textContent =
        formatEngineeringNumber(
            results.dynamicPressure
        );


    document.getElementById(
        "windFlowMetric"
    ).textContent =
        flowState;



    const marginCard =
        document.querySelector(
            ".lift-margin-card"
        );


    const marginMetric =
        document.getElementById(
            "windLiftMarginMetric"
        );


    const marginStatus =
        document.getElementById(
            "windLiftMarginStatus"
        );


    marginMetric.textContent =
        (
            liftMargin >= 0
                ? "+"
                : ""
        ) +
        formatEngineeringNumber(
            liftMargin
        );


    marginCard.classList.remove(
        "positive",
        "negative"
    );


    if (
        liftMargin >= 0
    ) {

        marginCard.classList.add(
            "positive"
        );


        marginStatus.textContent =
            "Lift exceeds weight";
    }


    else {

        marginCard.classList.add(
            "negative"
        );


        marginStatus.textContent =
            "Lift below weight";
    }



    // STALL OVERLAY

    const stallOverlay =
        document.getElementById(
            "stallOverlay"
        );


    if (
        absAoA >= 14
    ) {

        stallOverlay.classList.add(
            "active"
        );
    }


    else {

        stallOverlay.classList.remove(
            "active"
        );
    }



    // PRESSURE LEGEND

    document.getElementById(
        "pressureLegend"
    ).style.display =
        showPressure
            ? "block"
            : "none";



    let analysis;


    if (
        absAoA >= 17
    ) {

        analysis = `

            <strong>
                Significant modeled flow separation.
            </strong>

            At ${aoa}° angle of attack, AeroSim
            reduces effective lift in its simplified
            stall model. The airflow visualization
            becomes more disturbed behind the wing.

        `;
    }


    else if (
        absAoA > 13
    ) {

        analysis = `

            <strong>
                Flow separation beginning.
            </strong>

            AeroSim's simplified model is entering
            the stall region. Increasing angle of
            attack further may reduce effective lift.

        `;
    }


    else if (
        aoa < 0
    ) {

        analysis = `

            <strong>
                Negative angle of attack.
            </strong>

            Effective lift coefficient is reduced
            as the wing is rotated negatively
            relative to the incoming airflow.

        `;
    }


    else {

        analysis = `

            <strong>
                Flow attached.
            </strong>

            Increasing angle of attack currently
            increases modeled lift. Increasing
            airspeed strongly increases aerodynamic
            forces because dynamic pressure varies
            with velocity squared.

        `;
    }



    analysis += `

        <br><br>

        <strong>Density:</strong>
        ${results.density.toFixed(4)} kg/m³

        •

        <strong>CL:</strong>
        ${aoaCL.toFixed(3)}

        •

        <strong>CD:</strong>
        ${windCD.toFixed(3)}

        •

        <strong>Lift Margin:</strong>
        ${liftMargin.toFixed(0)} N

    `;



    document.getElementById(
        "windTunnelAnalysis"
    ).innerHTML =
        analysis;



    if (
        typeof
        window.updateWindTunnelScene ===
        "function"
    ) {

        window.updateWindTunnelScene({

            aoa,
            speed,
            altitude,
            sweep,
            showFlow,
            showPressure,
            autoRotate,
            flowState
        });
    }
}



// ==========================================
// WIND -> SIMULATOR
// ==========================================

function applyWindTunnelToSimulator() {

    if (!currentWindResults) {

        updateWindTunnel();
    }


    if (!currentWindResults) {

        return;
    }


    document.getElementById(
        "velocity"
    ).value =
        currentWindResults.speed;


    document.getElementById(
        "altitude"
    ).value =
        currentWindResults.altitude;


    document.getElementById(
        "liftCoefficient"
    ).value =
        currentWindResults.cl.toFixed(3);


    document.getElementById(
        "dragCoefficient"
    ).value =
        currentWindResults.cd.toFixed(3);



    const preset =
        document.getElementById(
            "aircraftPreset"
        ).value;


    if (
        preset ===
        "f14"
    ) {

        document.getElementById(
            "wingSweep"
        ).value =
            currentWindResults.sweep;


        document.getElementById(
            "wingSweepValue"
        ).textContent =
            currentWindResults.sweep;


        resetWingVisual();


        const visual =
            currentWindResults.sweep -
            28;


        const left =
            document.getElementById(
                "leftWing"
            );


        const right =
            document.getElementById(
                "rightWing"
            );


        left.style.transform =
            `rotate(${visual}deg)`;


        right.style.transform =
            `rotate(-${visual}deg)`;
    }



    calculateLift();


    showSection(
        "simulator"
    );


    document.getElementById(
        "result"
    ).insertAdjacentHTML(

        "afterbegin",

        `

        <strong>
            🌪️ Wind Tunnel Setup Applied
        </strong>

        <br><br>

        `

    );
}



function formatEngineeringNumber(number) {

    if (
        Math.abs(number) >=
        1000000
    ) {

        return (
            number /
            1000000
        ).toFixed(2) +
        "M";
    }


    if (
        Math.abs(number) >=
        1000
    ) {

        return (
            number /
            1000
        ).toFixed(1) +
        "k";
    }


    return number.toFixed(0);
}



// ==========================================
// NAMED DESIGN LIBRARY
// ==========================================

function getSavedDesigns() {

    try {

        const saved =
            localStorage.getItem(
                "aerosimDesigns"
            );


        if (!saved) {

            return [];
        }


        return JSON.parse(
            saved
        );
    }


    catch (error) {

        return [];
    }
}



function storeSavedDesigns(designs) {

    localStorage.setItem(

        "aerosimDesigns",

        JSON.stringify(
            designs
        )

    );
}



function saveNamedDesign() {

    const data =
        getAircraftData();


    if (!data) {
        return;
    }


    const nameInput =
        document.getElementById(
            "designName"
        );


    const notesInput =
        document.getElementById(
            "designNotes"
        );


    const name =
        nameInput.value.trim();


    const notes =
        notesInput.value.trim();


    if (!name) {

        nameInput.focus();

        nameInput.placeholder =
            "Please give your aircraft a name";

        return;
    }



    const preset =
        document.getElementById(
            "aircraftPreset"
        ).value;


    let sweep = null;


    if (
        preset ===
        "f14"
    ) {

        sweep =
            Number(
                document.getElementById(
                    "wingSweep"
                ).value
            );
    }



    const results =
        calculatePerformance(
            data
        );


    const design = {

        id:
            Date.now(),

        name,

        notes,

        created:
            new Date().toLocaleString(),

        preset,

        sweep,

        data,

        summary: {

            lift:
                results.lift,

            drag:
                results.drag,

            ld:
                results.liftToDrag,

            stall:
                results.stallSpeedMPH
        }
    };



    const designs =
        getSavedDesigns();


    designs.unshift(
        design
    );


    storeSavedDesigns(
        designs
    );


    nameInput.value = "";

    notesInput.value = "";


    renderSavedDesigns();
}



// ==========================================
// RENDER DESIGN LIBRARY
// ==========================================

function renderSavedDesigns() {

    const container =
        document.getElementById(
            "savedDesigns"
        );


    const count =
        document.getElementById(
            "savedDesignCount"
        );


    if (
        !container ||
        !count
    ) return;


    const designs =
        getSavedDesigns();


    count.textContent =

        designs.length +
        (
            designs.length === 1
                ? " design"
                : " designs"
        );


    if (
        designs.length === 0
    ) {

        container.innerHTML = `

            <div class="empty-library">

                No saved aircraft yet.

                <br>

                Configure an aircraft in the simulator,
                then save it here.

            </div>

        `;

        return;
    }



    container.innerHTML =
        designs
            .map(
                function(design) {

                    return `

                    <div class="saved-design-card">

                        <h3>
                            ${escapeHTML(design.name)}
                        </h3>

                        <div class="saved-design-date">
                            Saved ${escapeHTML(design.created)}
                        </div>


                        <div class="saved-design-stats">


                            <div class="saved-stat">

                                <span>
                                    ALTITUDE
                                </span>

                                <strong>
                                    ${design.data.altitude.toLocaleString()} m
                                </strong>

                            </div>


                            <div class="saved-stat">

                                <span>
                                    SPEED
                                </span>

                                <strong>
                                    ${design.data.velocity} m/s
                                </strong>

                            </div>


                            <div class="saved-stat">

                                <span>
                                    L / D
                                </span>

                                <strong>
                                    ${design.summary.ld.toFixed(2)}
                                </strong>

                            </div>


                            <div class="saved-stat">

                                <span>
                                    STALL
                                </span>

                                <strong>
                                    ${design.summary.stall.toFixed(1)} mph
                                </strong>

                            </div>

                        </div>


                        ${
                            design.notes

                                ? `

                                <div class="design-notes">

                                    ${escapeHTML(
                                        design.notes
                                    )}

                                </div>

                                `

                                : ""
                        }


                        <div class="saved-design-actions">

                            <button
                                onclick="loadNamedDesign(${design.id})"
                            >
                                Load Design
                            </button>


                            <button
                                class="secondary-button"
                                onclick="loadNamedDesignToWindTunnel(${design.id})"
                            >
                                Wind Tunnel
                            </button>


                            <button
                                class="delete-design-button"
                                onclick="deleteNamedDesign(${design.id})"
                            >
                                Delete
                            </button>

                        </div>

                    </div>

                    `;

                }
            )
            .join("");
}



// ==========================================
// LOAD SAVED DESIGN
// ==========================================

function loadNamedDesign(id) {

    const designs =
        getSavedDesigns();


    const design =
        designs.find(
            function(item) {

                return item.id === id;
            }
        );


    if (!design) {
        return;
    }



    document.getElementById(
        "aircraftPreset"
    ).value =
        design.preset ||
        "custom";


    const wingSection =
        document.getElementById(
            "wingSweepSection"
        );


    if (
        design.preset ===
        "f14"
    ) {

        wingSection.style.display =
            "block";


        const sweep =
            design.sweep ||
            28;


        document.getElementById(
            "wingSweep"
        ).value =
            sweep;


        document.getElementById(
            "wingSweepValue"
        ).textContent =
            sweep;


        const visual =
            sweep -
            28;


        document.getElementById(
            "leftWing"
        ).style.transform =
            `rotate(${visual}deg)`;


        document.getElementById(
            "rightWing"
        ).style.transform =
            `rotate(-${visual}deg)`;
    }


    else {

        wingSection.style.display =
            "none";
    }



    setAircraftValues(

        design.data.altitude,
        design.data.velocity,
        design.data.wingArea,
        design.data.liftCoefficient,
        design.data.dragCoefficient,
        design.data.mass,
        design.data.maxLiftCoefficient

    );


    calculateLift();


    showSection(
        "simulator"
    );
}



// ==========================================
// LOAD SAVED DESIGN INTO WIND TUNNEL
// ==========================================

function loadNamedDesignToWindTunnel(id) {

    loadNamedDesign(id);


    setTimeout(
        function() {

            openCurrentDesignInWindTunnel();
        },
        100
    );
}



// ==========================================
// DELETE SAVED DESIGN
// ==========================================

function deleteNamedDesign(id) {

    const designs =
        getSavedDesigns()
            .filter(
                function(item) {

                    return item.id !== id;
                }
            );


    storeSavedDesigns(
        designs
    );


    renderSavedDesigns();
}



// ==========================================
// BASIC HTML ESCAPE
// ==========================================

function escapeHTML(text) {

    return String(text)
        .replaceAll(
            "&",
            "&amp;"
        )
        .replaceAll(
            "<",
            "&lt;"
        )
        .replaceAll(
            ">",
            "&gt;"
        )
        .replaceAll(
            '"',
            "&quot;"
        )
        .replaceAll(
            "'",
            "&#039;"
        );
}



// ==========================================
// QUICK DESIGN COMPARISON
// ==========================================

function saveDesignA() {

    const data =
        getAircraftData();


    if (!data) {
        return;
    }


    designA = {

        data: {
            ...data
        },

        results:
            calculatePerformance(
                data
            )
    };


    document.getElementById(
        "compareResult"
    ).innerHTML =
        "<strong>✓ Design A saved.</strong>";
}



function saveDesignB() {

    const data =
        getAircraftData();


    if (!data) {
        return;
    }


    designB = {

        data: {
            ...data
        },

        results:
            calculatePerformance(
                data
            )
    };


    document.getElementById(
        "compareResult"
    ).innerHTML =
        "<strong>✓ Design B saved.</strong>";
}



function compareDesigns() {

    const output =
        document.getElementById(
            "compareResult"
        );


    if (
        !designA ||
        !designB
    ) {

        output.innerHTML =
            "<strong>Save Design A and Design B first.</strong>";

        return;
    }


    const a =
        designA.results;


    const b =
        designB.results;


    const efficiencyWinner =

        a.liftToDrag >
        b.liftToDrag

            ? "Design A"

            : b.liftToDrag >
              a.liftToDrag

                ? "Design B"

                : "Tie";


    const stallWinner =

        a.stallSpeed <
        b.stallSpeed

            ? "Design A"

            : b.stallSpeed <
              a.stallSpeed

                ? "Design B"

                : "Tie";


    output.innerHTML = `

        <h2>
            Aircraft Design Comparison
        </h2>


        <div class="comparison-grid">


            <div class="design-card">

                <h3>Design A</h3>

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

                <h3>Design B</h3>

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

            ${efficiencyWinner}

            <br>

            <strong>
                Lower Stall Speed:
            </strong>

            ${stallWinner}

        </div>

    `;
}



// ==========================================
// FLIGHT ENVELOPE
// ==========================================

function generateFlightEnvelope() {

    const data =
        getAircraftData();


    if (!data) {
        return;
    }


    const canvas =
        document.getElementById(
            "flightEnvelopeChart"
        );


    const result =
        document.getElementById(
            "flightEnvelopeResult"
        );


    if (
        !canvas ||
        typeof Chart ===
        "undefined"
    ) {

        result.innerHTML =
            "<strong>Error:</strong> Chart could not load.";

        return;
    }


    const altitudes = [];
    const stall = [];
    const selected = [];


    const weight =
        data.mass *
        9.80665;


    for (
        let altitude = 0;
        altitude <= 20000;
        altitude += 1000
    ) {

        const atmosphere =
            getAtmosphere(
                altitude
            );


        const speed =
            Math.sqrt(

                (
                    2 *
                    weight
                ) /

                (
                    atmosphere.density *
                    data.wingArea *
                    data.maxLiftCoefficient
                )

            );


        altitudes.push(
            altitude
        );


        stall.push(
            speed
        );


        selected.push(
            data.velocity
        );
    }



    if (flightEnvelopeChart) {

        flightEnvelopeChart.destroy();
    }


    flightEnvelopeChart =
        new Chart(
            canvas,
            {

                type:
                    "line",

                data: {

                    labels:
                        altitudes,

                    datasets: [

                        {
                            label:
                                "Stall Speed (m/s)",

                            data:
                                stall,

                            borderWidth:
                                3,

                            tension:
                                0.25
                        },

                        {
                            label:
                                "Selected Speed (m/s)",

                            data:
                                selected,

                            borderWidth:
                                2,

                            borderDash:
                                [8, 6]
                        }

                    ]
                },

                options: {

                    responsive:
                        true,

                    maintainAspectRatio:
                        false,

                    interaction: {

                        intersect:
                            false,

                        mode:
                            "index"
                    },

                    scales: {

                        x: {

                            title: {

                                display:
                                    true,

                                text:
                                    "Altitude (m)"
                            }
                        },

                        y: {

                            beginAtZero:
                                true,

                            title: {

                                display:
                                    true,

                                text:
                                    "Airspeed (m/s)"
                            }
                        }
                    }
                }
            }
        );



    let limit = null;


    for (
        let i = 0;
        i < stall.length;
        i++
    ) {

        if (
            data.velocity <
            stall[i]
        ) {

            limit =
                altitudes[i];

            break;
        }
    }



    result.innerHTML = `

        <strong>
            Selected Speed:
        </strong>

        ${data.velocity.toFixed(1)} m/s

        <br>

        <strong>
            Sea-Level Stall Speed:
        </strong>

        ${stall[0].toFixed(1)} m/s

        <br>

        <strong>
            Stall Speed at 10 km:
        </strong>

        ${stall[10].toFixed(1)} m/s

        <br>

        <strong>
            Stall Speed at 20 km:
        </strong>

        ${stall[20].toFixed(1)} m/s

        <br><br>

        <strong>
            Analysis:
        </strong>

        ${
            limit === null

                ? "Selected speed stays above the modeled stall boundary through 20,000 m."

                : `The selected speed crosses the modeled stall boundary near ${limit.toLocaleString()} m.`
        }

    `;
}



// ==========================================
// OPTIMIZER
// ==========================================

function optimizeDesign() {

    const base =
        getAircraftData();


    if (!base) {
        return;
    }


    const goal =
        document.getElementById(
            "optimizationGoal"
        ).value;


    let bestDesign = null;
    let bestResults = null;


    for (
        let wing =
            base.wingArea *
            0.7;

        wing <=
            base.wingArea *
            1.3;

        wing +=
            base.wingArea *
            0.1
    ) {


        for (
            let cl = 0.3;
            cl <= 0.8;
            cl += 0.1
        ) {


            for (
                let cd = 0.02;
                cd <= 0.06;
                cd += 0.01
            ) {

                const test = {

                    ...base,

                    wingArea:
                        wing,

                    liftCoefficient:
                        cl,

                    dragCoefficient:
                        cd
                };


                const results =
                    calculatePerformance(
                        test
                    );


                if (!bestDesign) {

                    bestDesign =
                        test;

                    bestResults =
                        results;

                    continue;
                }


                if (
                    goal ===
                    "efficiency" &&
                    results.liftToDrag >
                    bestResults.liftToDrag
                ) {

                    bestDesign =
                        test;

                    bestResults =
                        results;
                }


                else if (
                    goal ===
                    "stall" &&
                    results.stallSpeed <
                    bestResults.stallSpeed
                ) {

                    bestDesign =
                        test;

                    bestResults =
                        results;
                }


                else if (
                    goal ===
                    "wingLoading" &&
                    results.wingLoading <
                    bestResults.wingLoading
                ) {

                    bestDesign =
                        test;

                    bestResults =
                        results;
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

    const names = {

        efficiency:
            "Best Lift-to-Drag Ratio",

        stall:
            "Lowest Stall Speed",

        wingLoading:
            "Lowest Wing Loading"
    };


    document.getElementById(
        "optimizationResult"
    ).innerHTML = `

        <h3>
            Recommended Design
        </h3>

        <p>
            <strong>Goal:</strong>
            ${names[goal]}
        </p>

        <p>
            <strong>Wing Area:</strong>
            ${design.wingArea.toFixed(2)} m²
        </p>

        <p>
            <strong>CL:</strong>
            ${design.liftCoefficient.toFixed(2)}
        </p>

        <p>
            <strong>CD:</strong>
            ${design.dragCoefficient.toFixed(3)}
        </p>

        <p>
            <strong>L/D:</strong>
            ${results.liftToDrag.toFixed(2)}
        </p>

        <p>
            <strong>Stall:</strong>
            ${results.stallSpeedMPH.toFixed(1)} mph
        </p>

        <button
            onclick="
                applyOptimizedDesign(
                    ${design.wingArea},
                    ${design.liftCoefficient},
                    ${design.dragCoefficient}
                )
            "
        >
            Apply Recommended Design
        </button>

    `;
}



function applyOptimizedDesign(
    wing,
    cl,
    cd
) {

    document.getElementById(
        "wingArea"
    ).value =
        wing.toFixed(2);


    document.getElementById(
        "liftCoefficient"
    ).value =
        cl.toFixed(2);


    document.getElementById(
        "dragCoefficient"
    ).value =
        cd.toFixed(3);


    calculateLift();


    showSection(
        "simulator"
    );
}



// ==========================================
// MISSIONS
// ==========================================

function selectMission(mission) {

    activeMission =
        mission;


    const panel =
        document.getElementById(
            "missionPanel"
        );


    const missions = {

        shortTakeoff: {

            title:
                "🛬 Short Takeoff Challenge",

            requirements: [

                "Stall speed below 70 mph",

                "Wing loading below 900 N/m²",

                "Lift equals or exceeds aircraft weight"
            ]
        },


        efficientCruise: {

            title:
                "🌎 Efficient Cruise Challenge",

            requirements: [

                "L/D ratio of at least 15",

                "Lift equals or exceeds aircraft weight"
            ]
        },


        highAltitude: {

            title:
                "☁ High Altitude Challenge",

            requirements: [

                "Altitude of at least 10,000 m",

                "Lift equals or exceeds aircraft weight",

                "Remain above stall speed"
            ]
        },


        heavyPayload: {

            title:
                "📦 Heavy Payload Challenge",

            requirements: [

                "Mass of at least 20,000 kg",

                "Lift equals or exceeds aircraft weight",

                "Stall speed below 180 mph"
            ]
        },


        tomcat: {

            title:
                "⭐ Tomcat Challenge",

            requirements: [

                "Use F-14 preset",

                "Wing sweep of at least 40°",

                "Lift equals or exceeds aircraft weight"
            ]
        }
    };


    const selected =
        missions[
            mission
        ];


    const requirements =
        selected.requirements
            .map(
                function(item) {

                    return `
                        <p>
                            ✓ ${item}
                        </p>
                    `;
                }
            )
            .join("");


    panel.innerHTML = `

        <h2>
            ${selected.title}
        </h2>

        <h3>
            Mission Requirements
        </h3>

        ${requirements}

        <button onclick="startMission()">
            Build Aircraft ✈
        </button>

    `;
}



function startMission() {

    if (!activeMission) {
        return;
    }


    if (
        activeMission ===
        "tomcat"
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
}



function evaluateMission() {

    const output =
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

            Select a mission first.

        `;

        return;
    }


    const data =
        getAircraftData();


    if (!data) {
        return;
    }


    const results =
        calculatePerformance(
            data
        );


    const checks = [];
    const suggestions = [];


    function check(
        passed,
        text,
        suggestion
    ) {

        checks.push({
            passed,
            text
        });


        if (
            !passed &&
            suggestion
        ) {

            suggestions.push(
                suggestion
            );
        }
    }



    if (
        activeMission ===
        "shortTakeoff"
    ) {

        check(

            results.stallSpeedMPH <
            70,

            "Stall speed below 70 mph",

            "Increase wing area or CLmax, or reduce mass."
        );


        check(

            results.wingLoading <
            900,

            "Wing loading below 900 N/m²",

            "Increase wing area or reduce mass."
        );


        check(

            results.lift >=
            results.weight,

            "Lift equals or exceeds weight",

            "Increase speed, wing area, or lift coefficient."
        );
    }



    else if (
        activeMission ===
        "efficientCruise"
    ) {

        check(

            results.liftToDrag >=
            15,

            "L/D ratio of at least 15",

            "Reduce drag coefficient or increase lift coefficient."
        );


        check(

            results.lift >=
            results.weight,

            "Lift equals or exceeds weight",

            "Increase speed, wing area, or lift coefficient."
        );
    }



    else if (
        activeMission ===
        "highAltitude"
    ) {

        check(

            data.altitude >=
            10000,

            "Altitude of at least 10,000 m",

            "Increase altitude to at least 10,000 m."
        );


        check(

            results.lift >=
            results.weight,

            "Lift equals or exceeds weight",

            "Thin air reduces lift. Increase speed, wing area, or CL."
        );


        check(

            data.velocity >=
            results.stallSpeed,

            "Aircraft remains above stall speed",

            "Increase speed or reduce stall speed."
        );
    }



    else if (
        activeMission ===
        "heavyPayload"
    ) {

        check(

            data.mass >=
            20000,

            "Mass of at least 20,000 kg",

            "Increase mass to meet the mission requirement."
        );


        check(

            results.lift >=
            results.weight,

            "Lift equals or exceeds weight",

            "Increase wing area, CL, or speed."
        );


        check(

            results.stallSpeedMPH <
            180,

            "Stall speed below 180 mph",

            "Increase wing area or CLmax."
        );
    }



    else if (
        activeMission ===
        "tomcat"
    ) {

        const preset =
            document.getElementById(
                "aircraftPreset"
            ).value;


        const sweep =
            Number(
                document.getElementById(
                    "wingSweep"
                ).value
            );


        check(

            preset ===
            "f14",

            "F-14 preset selected",

            "Select Connor's Pick — F-14 Tomcat."
        );


        check(

            sweep >=
            40,

            "Wing sweep at least 40°",

            "Move the sweep slider to at least 40°."
        );


        check(

            results.lift >=
            results.weight,

            "Lift equals or exceeds weight",

            "Increase velocity or adjust wing sweep."
        );
    }



    const passed =
        checks.filter(
            function(item) {

                return item.passed;
            }
        ).length;


    const score =
        Math.round(

            passed /
            checks.length *
            100
        );


    const rating =

        score === 100

            ? "🏆 Mission Complete"

            : score >= 67

                ? "🟡 Nearly There"

                : score >= 34

                    ? "🟠 Needs Improvement"

                    : "🔴 Mission Failed";


    const feedback =
        checks
            .map(
                function(item) {

                    return `

                        <p>

                            ${
                                item.passed
                                    ? "✅"
                                    : "❌"
                            }

                            ${item.text}

                        </p>

                    `;
                }
            )
            .join("");


    const suggestionHTML =

        suggestions.length === 0

            ? `

                <div class="engineering-note">

                    <strong>
                        Engineering Feedback
                    </strong>

                    <p>
                        Your aircraft meets every
                        mission requirement.
                    </p>

                </div>

            `

            : `

                <div class="engineering-note">

                    <strong>
                        Engineering Suggestions
                    </strong>

                    ${
                        suggestions
                            .map(
                                function(text) {

                                    return `
                                        <p>
                                            💡 ${text}
                                        </p>
                                    `;
                                }
                            )
                            .join("")
                    }

                </div>

            `;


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

            ${passed}/${checks.length}
        </p>

        ${suggestionHTML}

    `;
}



// ==========================================
// ATMOSPHERE LAB
// ==========================================

function updateAtmosphereLab() {

    const slider =
        document.getElementById(
            "atmosphereAltitude"
        );


    if (!slider) {
        return;
    }


    const altitude =
        Number(
            slider.value
        );


    const atmosphere =
        getAtmosphere(
            altitude
        );


    const feet =
        altitude *
        3.28084;


    const celsius =
        atmosphere.temperature -
        273.15;


    const pressureKPA =
        atmosphere.pressure /
        1000;


    const soundMPH =
        atmosphere.speedOfSound *
        2.23694;


    const densityPercent =
        atmosphere.density /
        1.225 *
        100;


    document.getElementById(
        "atmosphereAltitudeValue"
    ).textContent =
        altitude.toLocaleString();


    document.getElementById(
        "atmosphereAltitudeFeet"
    ).textContent =
        feet.toFixed(0) +
        " ft";


    document.getElementById(
        "atmosphereTemperature"
    ).textContent =
        atmosphere.temperature.toFixed(2) +
        " K";


    document.getElementById(
        "atmosphereTemperatureC"
    ).textContent =
        celsius.toFixed(1) +
        " °C";


    document.getElementById(
        "atmospherePressure"
    ).textContent =
        atmosphere.pressure.toFixed(0) +
        " Pa";


    document.getElementById(
        "atmospherePressureKPA"
    ).textContent =
        pressureKPA.toFixed(2) +
        " kPa";


    document.getElementById(
        "atmosphereDensity"
    ).textContent =
        atmosphere.density.toFixed(4);


    document.getElementById(
        "atmosphereSoundSpeed"
    ).textContent =
        atmosphere.speedOfSound.toFixed(1) +
        " m/s";


    document.getElementById(
        "atmosphereSoundMPH"
    ).textContent =
        soundMPH.toFixed(0) +
        " mph";


    document.getElementById(
        "atmosphereLayer"
    ).textContent =
        atmosphere.layer;


    document.getElementById(
        "densityPercent"
    ).textContent =
        densityPercent.toFixed(1) +
        "%";


    if (
        typeof
        window.setGlobeAltitude ===
        "function"
    ) {

        window.setGlobeAltitude(
            altitude
        );
    }
}



// ==========================================
// ATMOSPHERE -> SIM
// ==========================================

function sendAtmosphereToSimulator() {

    const altitude =
        Number(
            document.getElementById(
                "atmosphereAltitude"
            ).value
        );


    document.getElementById(
        "altitude"
    ).value =
        altitude;


    calculateLift();


    showSection(
        "simulator"
    );
}



// ==========================================
// START SCREEN
// ==========================================

function enterAeroSim() {

    const screen =
        document.getElementById(
            "startScreen"
        );


    if (screen) {

        screen.classList.add(
            "hidden"
        );
    }
}



// ==========================================
// START
// ==========================================

window.addEventListener(

    "DOMContentLoaded",

    function() {

        updateAtmosphereLab();

        calculateLift();

        renderSavedDesigns();

        showSection(
            "simulator"
        );


        setTimeout(
            function() {

                updateWindTunnel();
            },
            300
        );
    }
);