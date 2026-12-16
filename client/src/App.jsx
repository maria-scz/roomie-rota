import { useState, useEffect } from 'react';

/**
 * The whole interface: balance bars, this week's assignments, and the forms
 * for adding roommates and chores.
 *
 * All three resources load together through Promise.all rather than one after
 * another, and reload after every action, so the bars and the list never show
 * a state the server does not agree with.
 */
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
      <p className="tagline">No more fighting over chores !!</p>

      <section>
        <h2>Balance</h2>

        {roommates.map((roommate) => (
          <div className="balance-row" key={roommate.id}>
            <div className="balance-head">
              <span>{roommate.name}</span>
              <span className="muted">{roommate.effort} pts</span>
            </div>
            <div className="bar">
              <div
                className="bar-fill"
                style={{ width: `${(roommate.effort / maxEffort) * 100}%` }}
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
          <p className="muted">Nothing assigned yet.</p>
        ) : (
          <ul>
            {assignments.map((assignment) => (
              <li key={assignment.id}>
                <span>{assignment.chore}</span>
                <span className="muted">{assignment.roommate}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="actions">
          <button className="primary" onClick={assignWeek}>
            Assign this week
          </button>
          <button onClick={resetBalance}>Reset balance</button>
        </div>
      </section>

      <section>
        <h2>Chores</h2>

        <ul>
          {chores.map((chore) => (
            <li key={chore.id}>
              <span>{chore.name}</span>
              <span className="muted">{chore.effort} pts</span>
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