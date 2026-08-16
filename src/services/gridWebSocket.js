let socket = null;

export const connectGridWebSocket = (onMessage) => {

    try {

        socket = new WebSocket(
            "ws://localhost:8080/ws"
        );

        socket.onopen = () => {
            console.log("✅ GridWeaver WebSocket Connected");
        };

        socket.onmessage = (event) => {

            try {

                const data = JSON.parse(
                    event.data
                );

                console.log(
                    "📡 Grid update:",
                    data
                );

                if (onMessage) {
                    onMessage(data);
                }

            } catch (error) {

                console.error(
                    "Invalid WebSocket data:",
                    event.data
                );

            }
        };

        socket.onerror = (error) => {

            console.error(
                "❌ WebSocket Error:",
                error
            );

        };

        socket.onclose = () => {

            console.log(
                "🔌 GridWeaver WebSocket Disconnected"
            );

        };

    } catch (error) {

        console.error(
            "WebSocket connection failed:",
            error
        );

    }
};


export const disconnectGridWebSocket = () => {

    if (socket) {

        socket.close();

        socket = null;
    }
};