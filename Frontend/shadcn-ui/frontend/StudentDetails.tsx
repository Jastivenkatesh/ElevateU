import React, { useState } from "react";
import { useAuth, useUser, SignedIn, SignedOut } from "@clerk/clerk-react";

export default function StudentDetails() {
  const { getToken } = useAuth();
  const { user } = useUser();

  const [name, setName] = useState(user?.firstName || "");
  const [email, setEmail] = useState(user?.primaryEmailAddress?.emailAddress || "");
  const [course, setCourse] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("Sending...");

    try {
      const token = await getToken({ template: "session" });
      const res = await fetch(import.meta.env.VITE_API_BASE_URL + "/submit-form", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, email, course, message }),
      });

      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Server error: ${res.status} ${txt}`);
      }

      setStatus("Submitted successfully ✅");
      setCourse("");
      setMessage("");
    } catch (err: any) {
      console.error(err);
      setStatus("Error: " + (err.message || String(err)));
    }
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Student Details Form</h1>

      <SignedOut>
        <p>Please sign in to submit the form.</p>
      </SignedOut>

      <SignedIn>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm">Name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded px-3 py-2"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm">Course</span>
            <input
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="w-full border rounded px-3 py-2"
            />
          </label>

          <label className="block">
            <span className="text-sm">Message</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border rounded px-3 py-2"
              rows={4}
            />
          </label>

          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
            Submit
          </button>

          {status && <p className="mt-2 text-sm">{status}</p>}
        </form>
      </SignedIn>
    </div>
  );
}
