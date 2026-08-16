import {
    MapContainer,
    TileLayer,
    CircleMarker,
    Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";


function getColor(state) {

    switch (state) {

        case "CHARGING":
            return "#2ecc71";

        case "DISCHARGING":
            return "#e74c3c";

        case "FAULT":
            return "#17202a";

        case "IDLE":
        default:
            return "#f39c12";
    }
}


function GridMap({ devices }) {

    const center = [
        19.0760,
        72.8777
    ];


    return (

        <MapContainer
            center={center}
            zoom={11}
            scrollWheelZoom={true}
        >

            <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />


            {devices.map((device) => (

                <CircleMarker

                    key={device.deviceId}

                    center={[
                        Number(device.latitude),
                        Number(device.longitude)
                    ]}

                    radius={8}

                    pathOptions={{
                        color: getColor(
                            device.state
                        ),

                        fillColor: getColor(
                            device.state
                        ),

                        fillOpacity: 0.85,

                        weight: 2
                    }}

                >

                    <Popup>

                        <div>

                            <h3>
                                {device.deviceId}
                            </h3>

                            <p>
                                <b>State:</b>{" "}
                                {device.state}
                            </p>

                            <p>
                                <b>Power:</b>{" "}
                                {device.power} kW
                            </p>

                            <p>
                                <b>Battery:</b>{" "}
                                {device.batteryLevel}%
                            </p>

                            <p>
                                <b>Grid Load:</b>{" "}
                                {device.gridLoad}%
                            </p>

                            <p>
                                <b>Location:</b>{" "}
                                {device.latitude},
                                {" "}
                                {device.longitude}
                            </p>

                        </div>

                    </Popup>

                </CircleMarker>

            ))}

        </MapContainer>
    );
}


export default GridMap;