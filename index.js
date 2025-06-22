const express = require("express");
const cors = require("cors");
const {MongoClient, ServerApiVersion, ObjectId} = require("mongodb");
require("dotenv").config();
const app = express();
app.use(cors());
app.use(express.json());
const port = process.env.PORT || 3000;

const uri = `${process.env.DB_URI}`;
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
async function run() {
  try {
    // await client.connect();
    const eventCollection = client.db("unityworksDB").collection("events");
    const joinedEventCollection = client
      .db("unityworksDB")
      .collection("joinedEvents");
    


    app.get("/events", async (req, res) => {
      const email = req.query.email;
      const category = req.query.category;
      const search = req.query.search;

      const today = new Date().toISOString();

      let query = {
        eventDate: {$gte: today},
      };

      if (email) {
        query.email = email;
      }

      if (search) {
        query.$or = [
          {title: {$regex: search, $options: "i"}},
          {description: {$regex: search, $options: "i"}},
          {location: {$regex: search, $options: "i"}},
        ];
      }

      
      if (category && category !== "all") {
        query.eventType = category;
      }

      const result = await eventCollection
        .find(query)
        .sort({eventDate: 1})
        .toArray();

      res.send(result);
    });

    // Update Events
    app.patch("/events/:id", async (req, res) => {
      const {id} = req.params;
      const updatedEventData = req.body;
      const filter = {_id: new ObjectId(id)};
      const updateDoc = {
        $set: updatedEventData,
      };
      const result = await eventCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

    // Delete Events
    app.delete("/events/:id", async (req, res) => {
      const {id} = req.params;

      const query = {_id: new ObjectId(id)};
      const result = await eventCollection.deleteOne(query);
      res.send(result);
    });

    //get single event
    app.get("/view-event/:id", async (req, res) => {
      const id = req.params.id;
      const query = {_id: new ObjectId(id)};
      const result = await eventCollection.findOne(query);
      res.send(result);
    });
    app.post("/add-event", async (req, res) => {
      const eventData = req.body;

      const result = await eventCollection.insertOne(eventData);
      res.status(201).send({...result, message: "added event"});
    });

    // Joined event
    app.get("/joined-events", async (req, res) => {
      const email = req.query.email;
      let query = {};
      if (email) {
        query = {userEmail: email};
      }
      const result = await joinedEventCollection
        .find(query)
        .sort({eventDate: 1})
        .toArray();

      res.send(result);
    });
    app.get("/already-joined/:id", async (req, res) => {
      const id = req.params.id;
      const email = req.headers.email;
      const result = await joinedEventCollection.findOne({
        eventId: id,
        userEmail: email,
      });
      if (result) {
        res.send({isJoined: true});
      } else {
        res.send({isJoined: false});
      }
    });
    app.post("/join-event", async (req, res) => {
      const joinedEventData = req.body;
      const result = await joinedEventCollection.insertOne(joinedEventData);
      res.send(result);
    });
    app.patch("/join-event/:id", async (req, res) => {
      const {id} = req.params;
      const filter = {_id: new ObjectId(id)};
      const updateDoc = {
        $inc: {
          participant: 1,
        },
      };
      const options = {upsert: true};
      const result = await eventCollection.updateOne(
        filter,
        updateDoc,
        options
      );
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ping: 1});
    // console.log(
    //   "Pinged your deployment. You successfully connected to MongoDB!"
    // );
  } finally {
    // Ensures that the client will close when you finish/error
    //     await client.close();
  }
}
run().catch(console.dir);
app.get("/", (req, res) => res.send("Hello World!"));
app.listen(port, () => console.log(`Example app listening on port ${port}!`));
