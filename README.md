# Roomie Rota 🧹

Roomie Rota weighs chores by effort and hands each one to whoever has done the least work so far, it could also be used for teamwork assignments.

**📌 Live demo:** https://roomie-rota.vercel.app

**📝 API:** https://roomie-rota.onrender.com

> Heads up: the API runs on Render's free plan, so it falls asleep after 15
> minutes. The first request can take up to a minute to wake it up.

## What it does 🧺

- Keeps a list of roommates and a list of chores, each chore worth some points.
- Assigns every chore to whoever is carrying the lightest load.
- Shows the balance as bars, so you can see at a glance whether it's fair.
- Lets you add roommates and chores, and reset the whole thing.

![Three roommates with equal 5-point loads and the week's chore assignments](docs/screenshot.png)

## How the assignment works ⚖️

Two rules, and the second one is the obvious one:

1. **Sort the chores heaviest first.**
2. **Give each chore to whoever has the lowest total so far**, then add the
   points and ask again.

Rule 1 is the one that actually matters. If you hand out chores in whatever
order they're listed, the heavy ones land wherever they land and there's no
room left to compensate. Sorting first means the big chores get placed while
there's still slack.

Here's a real run, three roommates starting at zero:

| Chore | Points | Goes to | Why |
|---|---|---|---|
| Clean the bathroom | 5 | Ana | everyone at 0, lowest id wins the tie |
| Vacuum the living room | 3 | Beto | Ana is at 5 now |
| Mop the kitchen | 3 | Cata | Beto is at 3, Cata at 0 |
| Wash the dishes | 2 | Beto | Beto 3, Cata 3, lowest id wins |
| Take out the trash | 1 | Cata | Cata 3, Beto 5 |
| Water the plants | 1 | Cata | Cata 4, still the lowest |

Final totals: **5, 5, 5**. Fifteen points split three ways, exactly even. In
the same order without sorting, Ana ends up with the bathroom and the dishes
for 7 while Cata gets 2.

## Why a heap 🌲

The "who's lowest right now" question gets asked once per chore, and the answer
changes every time. A min-heap answers it in O(log n) instead of re-sorting the
whole list.

Being honest: for five roommates, a sorted array would work just as well. I
picked the heap because I wanted to write one from scratch and understand
`siftUp` and `siftDown` rather than import something. That turned out to be the
right call for a different reason — writing `isLess` myself is what made me
realize I needed a tie-break.

**The tie-break.** When two roommates have the same total, the comparison falls
back to the lower id. Without that, two people at 3 points each would come out
in whatever order the array happened to leave them, and the same input could
produce different assignments on different runs. My tests would have passed
sometimes and failed others, which is the worst kind of test.

## A bug I found by clicking too much 🖱️

I clicked "Assign this week" five times in a row to see the bars move, and
everyone jumped to 25 points. Nothing was broken — the algorithm had just run
five full rounds. But it showed me the app has no idea what a week is.
`POST /assign` runs whenever you call it.

That's why there's a reset button. The real fix is a week boundary, which is on
the list below.

## Why I built it this way 🪵

**The assignment logic never touches the database.** `assignChores(roommates,
chores)` takes two plain arrays and returns the result. It doesn't read the
clock, doesn't open a connection, and doesn't modify what you pass it — I copy
both arguments before doing anything. That means my tests check real numbers
with no SQLite involved, and the route just hands it data and saves what comes
back.

**Saving is wrapped in a transaction.** `POST /assign` updates everyone's
totals and inserts the assignment rows. If the inserts failed halfway, people
would be carrying points with no record of what they were for, and the balance
would be permanently wrong with no way to reconstruct it. `db.transaction()`
makes it all-or-nothing.

**Assignment rounds are stamped with a full timestamp, not a date.** I had it
storing just `2026-12-14` at first. Two rounds on the same day would then share
a timestamp, and the query for "the latest round" would return both of them
merged into one list.

**The database seeds itself on boot.** Render's free plan wipes the disk on
every deploy, so the demo would come up empty. `seedIfEmpty` adds three
roommates and six chores, but only when the table is empty.

## Project structure 🏠

```
server/
  src/
    logic/heap.js   MinHeap with the id tie-break
    logic/rota.js   assignChores — the whole algorithm, no database
    db.js           schema and connection
    app.js          Express routes
    seed.js         starting roommates and chores
    server.js       entry point
  test/             16 tests, node:test only
client/
  src/App.jsx       the whole UI
  src/index.css     cottagecore palette in CSS variables
```

## API 🔌

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/roommates` | everyone, with their running totals |
| `POST` | `/roommates` | add one from `{ name }` |
| `GET` | `/chores` | all chores, heaviest first |
| `POST` | `/chores` | add one from `{ name, effort }` |
| `POST` | `/assign` | run a round and save it |
| `GET` | `/assignments` | the most recent round, with names |
| `POST` | `/reset` | clear the balance and start over |

## Running locally 🏡

```bash
# backend, on port 3002
cd server
npm install
npm run dev

# frontend, on port 5173
cd client
npm install
npm run dev
```

Vite proxies the API routes to the backend in development, so there's nothing
to configure. In production the frontend reads `VITE_API_URL` at build time.

## Tests 🧪

```bash
cd server
npm test
```

16 tests: the heap on its own, the assignment algorithm (including that it
doesn't modify its inputs), the schema, and every route. Node's built-in test
runner, nothing installed.

## What's next 📋

**A real week.** Right now a round happens whenever someone presses the button.
Assignments should be tied to an actual week, and pressing twice in the same
week should replace the round instead of stacking another one on top.

**Marking chores done.** The balance currently counts what you were assigned,
not what you actually did. Those are not the same thing, and anyone who has had
a roommate knows it.

**Accounts.** Everyone who opens the demo shares one apartment, so a stranger
can assign your chores. Separate households would fix that.

**Storage that survives.** SQLite on Render's free plan gets wiped on every
deploy, which is why it reseeds itself. Postgres would keep real history.