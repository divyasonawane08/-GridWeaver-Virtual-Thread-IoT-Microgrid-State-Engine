import { Client } from "@stomp/stompjs";


let client = null;



export function connectWebSocket(onMessage) {

    client = new Client({

        brokerURL:
            "ws://localhost:8080/ws",

        reconnectDelay: 5000,


        onConnect: () => {

            console.log(
                "WebSocket connected"
            );


            client.subscribe(
                "/topic/grid",

                (message) => {

                    try {

                        const data =
                            JSON.parse(
                                message.body
                            );


                        console.log(
                            "GRID UPDATE:",
                            data
                        );


                        onMessage(data);

                    } catch (error) {

                        console.error(
                            "Invalid WebSocket message:",
                            error
                        );

                    }

                }
            );

        },


        onStompError: (frame) => {

            console.error(
                "STOMP error:",
                frame
            );

        },


        onWebSocketError: (error) => {

            console.error(
                "WebSocket error:",
                error
            );

        }

    });


    client.activate();
}



export function disconnectWebSocket() {

    if (client) {

        client.deactivate();

        client = null;

    }

}