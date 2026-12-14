import { useState, useEffect } from 'react';

// Empty in development, where the Vite proxy handles it. In production
// Vercel injects the Render URL at build time.
const API = import.meta.env.VITE_API_URL ?? '';

export default function App() {
  const [roommates, setRoommates] = useState([]);
  const [chores, setChores] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [newRoommate, setNewRoommate] = useState('');
  const [newChore, setNewChore] = useState({ name: '', effort: '' });

  async function loadEverything() {
    const [people, tasks, week] = await Promise.all([
      fetch(`${API}/roommates`).then((res) => res.json()),
      fetch(`${API}/chores`).then((res) => res.json()),
      fetch(`${API}/assignments`).then((res) => res.json()),
    ]);

    setRoommates(people);
    setChores(tasks);
    setAssignments(week);
  }

  useEffect(() => {
    loadEverything();
  }, []);

  async function assignWeek() {
    await fetch(`${API}/assign`, { method: 'POST' });
    loadEverything();
  }

  async function resetBalance() {
    await fetch(`${API}/reset`, { method: 'POST' });
    loadEverything();
  }

  async function addRoommate(event) {
    event.preventDefault();

    await fetch(`${API}/roommates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newRoommate }),
    });

    setNewRoommate('');
    loadEverything();
  }

  async function addChore(event) {
    event.preventDefault();

    await fetch(`${API}/chores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newChore.name,
        effort: Number(newChore.effort),
      }),
    });

    setNewChore({ name: '', effort: '' });
    loadEverything();
  }

  const maxEffort = Math.max(1, ...roommates.map((roommate) => roommate.effort));

  return (
    <main>
      <h1>Roomie Rota</h1>
      <p>Chores split by effort.</p>

      <section>
        <h2>Balance</h2>

        {roommates.map((roommate) => (
          <div key={roommate.id}>
            <p>
              {roommate.name} · {roommate.effort} pts
            </p>
            <div style={{ background: '#eee', height: 10, width: 260 }}>
              <div
                style={{
                  width: `${(roommate.effort / maxEffort) * 100}%`,
                  background: '#6f9350',
                  height: 10,
                }}
              />
            </div>
          </div>
        ))}

        <form onSubmit={addRoommate}>
          <input
            value={newRoommate}
            onChange={(event) => setNewRoommate(event.target.value)}
            placeholder="New roommate"
          />
          <button type="submit">Add</button>
        </form>
      </section>

      <section>
        <h2>This week</h2>

        {assignments.length === 0 ? (
          <p>Nothing assigned yet.</p>
        ) : (
          <ul>
            {assignments.map((assignment) => (
              <li key={assignment.id}>
                {assignment.chore} — {assignment.roommate}
              </li>
            ))}
          </ul>
        )}

        <button onClick={assignWeek}>Assign this week</button>
        <button onClick={resetBalance}>Reset balance</button>
      </section>

      <section>
        <h2>Chores</h2>

        <ul>
          {chores.map((chore) => (
            <li key={chore.id}>
              {chore.name} · {chore.effort} pts
            </li>
          ))}
        </ul>

        <form onSubmit={addChore}>
          <input
            value={newChore.name}
            onChange={(event) =>
              setNewChore({ ...newChore, name: event.target.value })
            }
            placeholder="New chore"
          />
          <input
            type="number"
            min="1"
            value={newChore.effort}
            onChange={(event) =>
              setNewChore({ ...newChore, effort: event.target.value })
            }
            placeholder="Effort"
          />
          <button type="submit">Add</button>
        </form>
      </section>
    </main>
  );
}