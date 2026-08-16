import React, { useEffect, useMemo, useState } from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    Polyline
} from "react-leaflet";

import L from "leaflet";

import "leaflet/dist/leaflet.css";

import {
    connectGridWebSocket,
    disconnectGridWebSocket
} from "./services/gridWebSocket";

import "./App.css";


/* =========================================================
   LEAFLET ICON FIX
========================================================= */

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",

    iconUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",

    shadowUrl:
        "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
});


/* =========================================================
   GRID NODE ICON
========================================================= */

const createNodeIcon = (state) => {

    let background = "#2ecc71";

    if (state === "DISCHARGING") {
        background = "#e74c3c";
    }

    if (state === "IDLE") {
        background = "#f39c12";
    }

    if (state === "FAULT") {
        background = "#17202a";
    }

    return L.divIcon({

        className: "custom-grid-marker",

        html: `
            <div
                style="
                    width:14px;
                    height:14px;
                    background:${background};
                    border:2px solid white;
                    border-radius:50%;
                    box-shadow:0 0 0 2px ${background}55;
                "
            ></div>
        `,

        iconSize: [14, 14],

        iconAnchor: [7, 7],

        popupAnchor: [0, -7]
    });
};


/* =========================================================
   DEFAULT GRID NODES
========================================================= */

const createInitialNodes = () => {

    const nodes = [];

    const centerLat = 19.0760;
    const centerLng = 72.8777;

    for (let i = 1; i <= 40; i++) {

        const row = Math.floor((i - 1) / 8);

        const column = (i - 1) % 8;

        const latitude =
            centerLat +
            (row - 2) * 0.025;

        const longitude =
            centerLng +
            (column - 3.5) * 0.035;

        nodes.push({

            id: `NODE-${String(i).padStart(4, "0")}`,

            type:
                i % 3 === 0
                    ? "BATTERY"
                    : "SOLAR",

            latitude,

            longitude,

            state:
                i % 7 === 0
                    ? "DISCHARGING"
                    : i % 5 === 0
                        ? "IDLE"
                        : "CHARGING",

            power:
                Math.floor(
                    30 +
                    Math.random() * 70
                ),

            battery:
                Math.floor(
                    40 +
                    Math.random() * 60
                )
        });
    }

    return nodes;
};


/* =========================================================
   NORMALIZE BACKEND NODE
========================================================= */

const normalizeNode = (node, index = 0) => {

    return {

        id:
            node.id ||
            node.nodeId ||
            node.deviceId ||
            `NODE-${String(index + 1).padStart(4, "0")}`,

        type:
            node.type ||
            node.deviceType ||
            "SOLAR",

        latitude:
            Number(
                node.latitude ??
                node.lat ??
                19.0760
            ),

        longitude:
            Number(
                node.longitude ??
                node.lng ??
                node.lon ??
                72.8777
            ),

        state:
            String(
                node.state ||
                node.status ||
                "IDLE"
            ).toUpperCase(),

        power:
            Number(
                node.power ??
                node.powerOutput ??
                node.powerKw ??
                0
            ),

        battery:
            Number(
                node.battery ??
                node.batteryLevel ??
                node.batteryPercentage ??
                0
            )
    };
};


/* =========================================================
   APP
========================================================= */

function App() {

    /* -----------------------------------------------------
       STATE
    ----------------------------------------------------- */

    const [nodes, setNodes] = useState(
        createInitialNodes()
    );

    const [connected, setConnected] =
        useState(false);

    const [lastUpdate, setLastUpdate] =
        useState(null);

    const [simulationRunning, setSimulationRunning] =
        useState(false);

    const [eventLog, setEventLog] =
        useState([]);

    const [gridLoad, setGridLoad] =
        useState(62);

    const [totalPower, setTotalPower] =
        useState(0);


    /* =====================================================
       WEBSOCKET
    ===================================================== */

    useEffect(() => {

        connectGridWebSocket((data) => {

            console.log(
                "📡 GridWeaver WebSocket data:",
                data
            );

            setConnected(true);

            setLastUpdate(
                new Date()
            );

            /*
             * Backend may send:
             *
             * {
             *   id,
             *   state,
             *   latitude,
             *   longitude,
             *   power,
             *   battery
             * }
             *
             * OR:
             *
             * {
             *   nodes: [...]
             * }
             */

            if (Array.isArray(data)) {

                const updatedNodes =
                    data.map(
                        (node, index) =>
                            normalizeNode(
                                node,
                                index
                            )
                    );

                setNodes(updatedNodes);

                return;
            }


            if (Array.isArray(data.nodes)) {

                const updatedNodes =
                    data.nodes.map(
                        (node, index) =>
                            normalizeNode(
                                node,
                                index
                            )
                    );

                setNodes(updatedNodes);

                return;
            }


            if (
                data.node ||
                data.device
            ) {

                const incoming =
                    normalizeNode(
                        data.node ||
                        data.device
                    );

                setNodes((previous) => {

                    const exists =
                        previous.some(
                            (node) =>
                                node.id ===
                                incoming.id
                        );

                    if (!exists) {

                        return [
                            ...previous,
                            incoming
                        ];
                    }

                    return previous.map(
                        (node) =>
                            node.id ===
                                incoming.id
                                ? {
                                    ...node,
                                    ...incoming
                                }
                                : node
                    );
                });

                setEventLog((previous) => [

                    {
                        id:
                            Date.now(),

                        message:
                            `${incoming.id} → ${incoming.state}`,

                        time:
                            new Date().toLocaleTimeString()
                    },

                    ...previous
                ].slice(0, 20));

                return;
            }


            /*
             * If backend directly sends
             * a node object.
             */

            if (
                data.id ||
                data.nodeId ||
                data.deviceId
            ) {

                const incoming =
                    normalizeNode(data);

                setNodes((previous) => {

                    const exists =
                        previous.some(
                            (node) =>
                                node.id ===
                                incoming.id
                        );

                    if (!exists) {

                        return [
                            ...previous,
                            incoming
                        ];
                    }

                    return previous.map(
                        (node) =>
                            node.id ===
                                incoming.id
                                ? {
                                    ...node,
                                    ...incoming
                                }
                                : node
                    );
                });

                setEventLog((previous) => [

                    {
                        id:
                            Date.now(),

                        message:
                            `${incoming.id} → ${incoming.state}`,

                        time:
                            new Date().toLocaleTimeString()
                    },

                    ...previous

                ].slice(0, 20));
            }

        });


        return () => {

            disconnectGridWebSocket();

        };

    }, []);


    /* =====================================================
       CALCULATE STATISTICS
    ===================================================== */

    const statistics = useMemo(() => {

        const total =
            nodes.length;

        const charging =
            nodes.filter(
                (node) =>
                    node.state ===
                    "CHARGING"
            ).length;

        const discharging =
            nodes.filter(
                (node) =>
                    node.state ===
                    "DISCHARGING"
            ).length;

        const idle =
            nodes.filter(
                (node) =>
                    node.state ===
                    "IDLE"
            ).length;

        const fault =
            nodes.filter(
                (node) =>
                    node.state ===
                    "FAULT"
            ).length;

        const power =
            nodes.reduce(
                (sum, node) =>
                    sum +
                    Number(node.power || 0),
                0
            );

        return {

            total,

            charging,

            discharging,

            idle,

            fault,

            power

        };

    }, [nodes]);


    /* =====================================================
       UPDATE TOTAL POWER
    ===================================================== */

    useEffect(() => {

        setTotalPower(
            statistics.power
        );

    }, [statistics.power]);


    /* =====================================================
       SIMULATE STORM LOCALLY
    ===================================================== */

    const simulateStorm = async () => {

        setSimulationRunning(true);

        setGridLoad(86);


        /*
         * First try backend simulation.
         */

        try {

            const response =
                await fetch(
                    "http://localhost:8080/api/grid/simulate/10000"
                );

            console.log(
                "Simulation response:",
                await response.text()
            );

        } catch (error) {

            console.warn(
                "Backend simulation unavailable:",
                error
            );

        }


        /*
         * Update UI immediately
         * for demonstration.
         */

        setNodes((previous) => {

            return previous.map(
                (node, index) => {

                    if (
                        index % 3 === 0
                    ) {

                        return {

                            ...node,

                            state:
                                "DISCHARGING",

                            power:
                                Math.max(
                                    5,
                                    Math.floor(
                                        node.power *
                                        0.35
                                    )
                                ),

                            battery:
                                Math.max(
                                    15,
                                    node.battery - 5
                                )
                        };
                    }

                    if (
                        index % 5 === 0
                    ) {

                        return {

                            ...node,

                            state:
                                "FAULT",

                            power: 0
                        };
                    }

                    return node;

                }
            );

        });


        setEventLog((previous) => [

            {

                id:
                    Date.now(),

                message:
                    "STORM EVENT → Grid load 86%",

                time:
                    new Date().toLocaleTimeString()

            },

            {

                id:
                    Date.now() + 1,

                message:
                    "Battery nodes → DISCHARGE",

                time:
                    new Date().toLocaleTimeString()

            },

            ...previous

        ].slice(0, 20));


        setTimeout(() => {

            setSimulationRunning(false);

        }, 3000);

    };


    /* =====================================================
       RESET GRID
    ===================================================== */

    const resetGrid = () => {

        setNodes(
            createInitialNodes()
        );

        setGridLoad(62);

        setSimulationRunning(false);

        setEventLog([]);

    };


    /* =====================================================
       POWER FLOW LINES
    ===================================================== */

    const powerLines = useMemo(() => {

        return nodes
            .filter(
                (node) =>
                    node.state ===
                    "DISCHARGING"
            )
            .slice(0, 10)
            .map((node) => [

                [
                    node.latitude,
                    node.longitude
                ],

                [
                    node.latitude +
                    0.015,

                    node.longitude +
                    0.020
                ]

            ]);

    }, [nodes]);


    /* =====================================================
       CURRENT TIME
    ===================================================== */

    const currentTime =
        new Date().toLocaleTimeString();


    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <div className="gridweaver">


            {/* =================================================
                SIDEBAR
            ================================================= */}

            <aside className="sidebar">

                <div className="logo">

                    <div className="logo-icon">
                        ⚡
                    </div>

                    <div>

                        <h1>
                            GridWeaver
                        </h1>

                        <span>
                            IoT MICROGRID ENGINE
                        </span>

                    </div>

                </div>


                <nav>

                    <div className="nav-item active">

                        <span>
                            ◉
                        </span>

                        Dashboard

                    </div>


                    <div className="nav-item">

                        <span>
                            ◈
                        </span>

                        Grid Map

                    </div>


                    <div className="nav-item">

                        <span>
                            ◌
                        </span>

                        Nodes

                    </div>


                    <div className="nav-item">

                        <span>
                            ≋
                        </span>

                        Events

                    </div>


                    <div className="nav-item">

                        <span>
                            ⚙
                        </span>

                        System

                    </div>

                </nav>


                <div className="sidebar-bottom">

                    <div className="system">

                        <span className="online-dot"></span>

                        <div>

                            <strong>
                                System Online
                            </strong>

                            <small>
                                All services operational
                            </small>

                        </div>

                    </div>

                    <div className="java-version">

                        Java 21 • Virtual Threads

                    </div>

                </div>

            </aside>


            {/* =================================================
                MAIN
            ================================================= */}

            <main className="main">


                {/* =================================================
                    TOP BAR
                ================================================= */}

                <header className="topbar">

                    <div>

                        <h2>
                            Microgrid Command Center
                        </h2>

                        <p>
                            Real-time decentralized energy monitoring
                        </p>

                    </div>


                    <div className="top-right">

                        <div className="connection">

                            <span
                                className={
                                    connected
                                        ? "green-dot"
                                        : "yellow-dot"
                                }
                            />

                            {connected
                                ? "WebSocket Connected"
                                : "Connecting..."
                            }

                        </div>


                        <div className="time">

                            {currentTime}

                        </div>

                    </div>

                </header>


                {/* =================================================
                    CONTENT
                ================================================= */}

                <section className="content">


                    {/* =================================================
                        STAT CARDS
                    ================================================= */}

                    <div className="stats">


                        <div className="stat-card">

                            <div className="stat-icon blue">
                                ◉
                            </div>

                            <div>

                                <span>
                                    TOTAL NODES
                                </span>

                                <strong>
                                    {statistics.total.toLocaleString()}
                                </strong>

                            </div>

                        </div>


                        <div className="stat-card">

                            <div className="stat-icon green">
                                ⚡
                            </div>

                            <div>

                                <span>
                                    CHARGING
                                </span>

                                <strong>
                                    {statistics.charging}
                                </strong>

                            </div>

                        </div>


                        <div className="stat-card">

                            <div className="stat-icon red">
                                ↓
                            </div>

                            <div>

                                <span>
                                    DISCHARGING
                                </span>

                                <strong>
                                    {statistics.discharging}
                                </strong>

                            </div>

                        </div>


                        <div className="stat-card">

                            <div className="stat-icon orange">
                                ◐
                            </div>

                            <div>

                                <span>
                                    GRID LOAD
                                </span>

                                <strong>
                                    {gridLoad}%
                                </strong>

                            </div>

                        </div>


                        <div className="stat-card">

                            <div className="stat-icon dark">
                                ⚠
                            </div>

                            <div>

                                <span>
                                    FAULTS
                                </span>

                                <strong>
                                    {statistics.fault}
                                </strong>

                            </div>

                        </div>


                    </div>


                    {/* =================================================
                        MAP + DEVICES
                    ================================================= */}

                    <div className="dashboard-grid">


                        {/* =================================================
                            MAP
                        ================================================= */}

                        <div className="map-card">


                            <div className="card-header">

                                <div>

                                    <h3>
                                        Live Grid Map
                                    </h3>

                                    <span>
                                        Mumbai Regional Microgrid
                                    </span>

                                </div>


                                <div className="map-status">

                                    <span className="green-dot"></span>

                                    LIVE

                                </div>

                            </div>


                            <div className="map-container">

                                <MapContainer

                                    center={[
                                        19.0760,
                                        72.8777
                                    ]}

                                    zoom={11}

                                    scrollWheelZoom={true}

                                >

                                    <TileLayer

                                        attribution='&copy; OpenStreetMap contributors'

                                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"

                                    />


                                    {/* NODE MARKERS */}

                                    {nodes.map(
                                        (node) => (

                                            <Marker

                                                key={
                                                    node.id
                                                }

                                                position={[
                                                    node.latitude,
                                                    node.longitude
                                                ]}

                                                icon={
                                                    createNodeIcon(
                                                        node.state
                                                    )
                                                }

                                            >

                                                <Popup>

                                                    <strong>
                                                        {node.id}
                                                    </strong>

                                                    <br />

                                                    Type:{" "}
                                                    {node.type}

                                                    <br />

                                                    State:{" "}
                                                    {node.state}

                                                    <br />

                                                    Power:{" "}
                                                    {node.power} kW

                                                    <br />

                                                    Battery:{" "}
                                                    {node.battery}%

                                                </Popup>

                                            </Marker>

                                        )
                                    )}


                                    {/* POWER FLOW */}

                                    {powerLines.map(
                                        (line, index) => (

                                            <Polyline

                                                key={
                                                    `line-${index}`
                                                }

                                                positions={
                                                    line
                                                }

                                                pathOptions={{
                                                    color:
                                                        "#e74c3c",

                                                    weight: 2,

                                                    opacity:
                                                        0.7,

                                                    dashArray:
                                                        "6 6"
                                                }}

                                            />

                                        )
                                    )}

                                </MapContainer>

                            </div>


                            {/* MAP LEGEND */}

                            <div className="legend">

                                <div>

                                    <span className="legend-dot green"></span>

                                    Charging

                                </div>


                                <div>

                                    <span className="legend-dot red"></span>

                                    Discharging

                                </div>


                                <div>

                                    <span className="legend-dot orange"></span>

                                    Idle

                                </div>


                                <div>

                                    <span className="legend-dot black"></span>

                                    Fault

                                </div>

                            </div>

                        </div>


                        {/* =================================================
                            DEVICE PANEL
                        ================================================= */}

                        <div className="device-panel">


                            <div className="card-header">

                                <div>

                                    <h3>
                                        Battery Nodes
                                    </h3>

                                    <span>
                                        State Machine
                                    </span>

                                </div>

                            </div>


                            <div className="device-list">

                                {nodes
                                    .filter(
                                        (node) =>
                                            node.type ===
                                            "BATTERY"
                                    )
                                    .slice(0, 8)
                                    .map(
                                        (node) => (

                                            <div
                                                className="device"
                                                key={
                                                    node.id
                                                }
                                            >

                                                <div className="device-name">

                                                    <span
                                                        className={
                                                            `device-dot ${node.state}`
                                                        }
                                                    />

                                                    <div>

                                                        <strong>
                                                            {node.id}
                                                        </strong>

                                                        <small>
                                                            {node.state}
                                                        </small>

                                                    </div>

                                                </div>


                                                <div className="device-power">

                                                    <strong>
                                                        {node.power} kW
                                                    </strong>

                                                    <small>
                                                        {node.battery}%
                                                    </small>

                                                </div>

                                            </div>

                                        )
                                    )}

                            </div>


                            <div className="more-devices">

                                {statistics.total > 8
                                    ? `+ ${Math.max(
                                        0,
                                        statistics.total - 8
                                    )} more nodes`
                                    : "All nodes visible"
                                }

                            </div>

                        </div>

                    </div>


                    {/* =================================================
                        BOTTOM STATUS
                    ================================================= */}

                    <div className="bottom-grid">


                        <div className="info-card">

                            <span>
                                KAFKA
                            </span>

                            <strong>
                                ● Connected
                            </strong>

                        </div>


                        <div className="info-card">

                            <span>
                                JAVA 21
                            </span>

                            <strong>
                                ● Virtual Threads
                            </strong>

                        </div>


                        <div className="info-card">

                            <span>
                                LAST UPDATE
                            </span>

                            <strong>

                                {lastUpdate
                                    ? lastUpdate.toLocaleTimeString()
                                    : "--"
                                }

                            </strong>

                        </div>


                        <div className="info-card">

                            <button
                                onClick={
                                    simulateStorm
                                }

                                disabled={
                                    simulationRunning
                                }

                                style={{
                                    border: "none",

                                    borderRadius:
                                        "5px",

                                    padding:
                                        "6px 10px",

                                    background:
                                        simulationRunning
                                            ? "#95a5a6"
                                            : "#e74c3c",

                                    color:
                                        "white",

                                    cursor:
                                        simulationRunning
                                            ? "not-allowed"
                                            : "pointer",

                                    fontSize:
                                        "8px",

                                    fontWeight:
                                        "bold"
                                }}
                            >

                                {simulationRunning
                                    ? "STORM RUNNING..."
                                    : "⚡ SIMULATE STORM"
                                }

                            </button>


                            <button
                                onClick={
                                    resetGrid
                                }

                                style={{
                                    border: "1px solid #ddd",

                                    borderRadius:
                                        "5px",

                                    padding:
                                        "6px 8px",

                                    background:
                                        "white",

                                    color:
                                        "#555",

                                    cursor:
                                        "pointer",

                                    fontSize:
                                        "8px"
                                }}
                            >

                                RESET

                            </button>

                        </div>

                    </div>


                    {/* =================================================
                        EVENT LOG
                    ================================================= */}

                    {eventLog.length > 0 && (

                        <div
                            style={{
                                background:
                                    "white",

                                border:
                                    "1px solid #e1e6ea",

                                borderRadius:
                                    "7px",

                                padding:
                                    "8px 12px",

                                maxHeight:
                                    "90px",

                                overflowY:
                                    "auto"
                            }}
                        >

                            <div
                                style={{
                                    fontSize:
                                        "9px",

                                    fontWeight:
                                        "bold",

                                    color:
                                        "#17202a",

                                    marginBottom:
                                        "5px"
                                }}
                            >

                                EVENT LOG

                            </div>


                            {eventLog
                                .slice(0, 5)
                                .map(
                                    (event) => (

                                        <div
                                            key={
                                                event.id
                                            }

                                            style={{
                                                display:
                                                    "flex",

                                                justifyContent:
                                                    "space-between",

                                                padding:
                                                    "2px 0",

                                                fontSize:
                                                    "8px",

                                                color:
                                                    "#69747c"
                                            }}
                                        >

                                            <span>
                                                {event.message}
                                            </span>

                                            <span>
                                                {event.time}
                                            </span>

                                        </div>

                                    )
                                )}

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}


export default App;