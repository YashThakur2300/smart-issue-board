import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { collection, addDoc, query, orderBy, onSnapshot } from "firebase/firestore";
import { signOut } from "firebase/auth";

export default function Dashboard() {
  const [issues, setIssues] = useState([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Low");

  useEffect(() => {
    const q = query(collection(db, "issues"), orderBy("createdAt", "desc"));
    onSnapshot(q, snapshot => {
      setIssues(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
  }, []);

  const createIssue = async () => {
    if (!title) return alert("Title required");

    const duplicate = issues.find(i => i.title.toLowerCase() === title.toLowerCase());
    if (duplicate) return alert("Similar issue already exists!");

    await addDoc(collection(db, "issues"), {
      title,
      priority,
      status: "Open",
      createdAt: Date.now()
    });

    setTitle("");
  };

  return (
    <div className="container">
      <h2>Welcome: {auth.currentUser?.email}</h2>
      <button onClick={() => signOut(auth)}>Logout</button>

      <h3>Create Issue</h3>
      <input value={title} onChange={e => setTitle(e.target.value)} />
      <select onChange={e => setPriority(e.target.value)}>
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
      </select>
      <button onClick={createIssue}>Add</button>

      <h3>Issues</h3>
      {issues.map(issue => (
        <div key={issue.id} className="card">
          <b>{issue.title}</b>
          <p>Status: {issue.status}</p>
          <p>Priority: {issue.priority}</p>
        </div>
      ))}
    </div>
  );
}