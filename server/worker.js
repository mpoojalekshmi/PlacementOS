import { DurableObject } from "cloudflare:workers";
import { handleAsNodeRequest } from "cloudflare:node";
import mongoose from "mongoose";

import app from "./app.js";

app.listen(3000);

export class PlacementBackend extends DurableObject {

    connectionPromise = null;

    async connectDatabase() {

        if (mongoose.connection.readyState === 1) {
            return;
        }

        if (!this.connectionPromise) {
            this.connectionPromise = mongoose.connect(
                this.env.MONGO_URI,
                {
                    dbName: "placementos",
                    serverSelectionTimeoutMS: 10000,
                    maxPoolSize: 5,
                    minPoolSize: 0,
                    maxIdleTimeMS: 20000
                }
            ).finally(() => {
                this.connectionPromise = null;
            });
        }

        await this.connectionPromise;
    }

    async fetch(request) {
        try {

            if (request.method !== "OPTIONS") {
                await this.connectDatabase();
            }

            return await handleAsNodeRequest(
                3000,
                request
            );

        } catch (error) {

            console.error(
                "Backend error:",
                error.name
            );

            return Response.json(
                {
                    success: false,
                    message: "Backend temporarily unavailable"
                },
                { status: 503 }
            );
        }
    }
}

export default {
    async fetch(request, env) {

        const id = env.BACKEND.idFromName("placementos");

        const backend = env.BACKEND.get(id);

        return backend.fetch(request);
    }
};