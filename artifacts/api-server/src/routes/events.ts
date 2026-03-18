import { Router, type IRouter } from "express";
import { db, eventsTable, registrationsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";
import {
  CreateEventBody,
  UpdateEventBody,
  RegisterForEventBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/events", async (req, res) => {
  try {
    const { department } = req.query;
    let events;
    if (department && typeof department === "string") {
      events = await db
        .select()
        .from(eventsTable)
        .where(eq(eventsTable.department, department))
        .orderBy(asc(eventsTable.date));
    } else {
      events = await db
        .select()
        .from(eventsTable)
        .orderBy(asc(eventsTable.date));
    }
    const formatted = events.map((e) => ({
      ...e,
      createdAt: e.createdAt.toISOString(),
    }));
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/events", async (req, res) => {
  try {
    const body = CreateEventBody.parse(req.body);
    const [event] = await db.insert(eventsTable).values(body).returning();
    res.status(201).json({ ...event, createdAt: event.createdAt.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/events/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [event] = await db
      .select()
      .from(eventsTable)
      .where(eq(eventsTable.id, id));
    if (!event) {
      res.status(404).json({ error: "Event not found" });
      return;
    }
    res.json({ ...event, createdAt: event.createdAt.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/events/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const body = UpdateEventBody.parse(req.body);
    const [event] = await db
      .update(eventsTable)
      .set(body)
      .where(eq(eventsTable.id, id))
      .returning();
    if (!event) {
      res.status(404).json({ error: "Event not found" });
      return;
    }
    res.json({ ...event, createdAt: event.createdAt.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.delete("/events/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(eventsTable).where(eq(eventsTable.id, id));
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/events/:id/registrations", async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const registrations = await db
      .select()
      .from(registrationsTable)
      .where(eq(registrationsTable.eventId, eventId));
    const formatted = registrations.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    }));
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/events/:id/registrations", async (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const body = RegisterForEventBody.parse(req.body);
    const [event] = await db
      .select()
      .from(eventsTable)
      .where(eq(eventsTable.id, eventId));
    if (!event) {
      res.status(404).json({ error: "Event not found" });
      return;
    }
    const [reg] = await db
      .insert(registrationsTable)
      .values({ ...body, eventId })
      .returning();
    res.status(201).json({ ...reg, createdAt: reg.createdAt.toISOString() });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Invalid request" });
  }
});

router.get("/departments", async (_req, res) => {
  try {
    const events = await db.select({ department: eventsTable.department }).from(eventsTable);
    const departments = [...new Set(events.map((e) => e.department))].sort();
    res.json(departments);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
