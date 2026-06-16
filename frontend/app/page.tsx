"use client";

import { useState, useEffect } from "react";
import jsPDF from "jspdf";

export default function Home() {
  const [goal, setGoal] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const [history, setHistory] = useState<
{
  goal: string;
  roadmap: string;
  completed: boolean;
  date: string;
}[]
>([]);

const [search, setSearch] = useState("");
const [streak, setStreak] = useState(0);

  useEffect(() => {
  const saved = localStorage.getItem("roadmaps");

  if (saved) {
    setHistory(JSON.parse(saved));
  }

  const savedStreak = localStorage.getItem("streak");

  if (savedStreak) {
    setStreak(Number(savedStreak));
  }
}, []);

  async function handleGenerate() {
    if (!goal.trim()) return;

    setLoading(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({ goal }),
      });

      const data = await res.json();

      setResult(data.result);
      const today = new Date().toDateString();

const lastUsed = localStorage.getItem("lastUsed");

if (lastUsed !== today) {
  const newStreak = streak + 1;

  setStreak(newStreak);

  localStorage.setItem("streak", String(newStreak));

  localStorage.setItem("lastUsed", today);
}

      const newHistory = [

{

goal,

roadmap: data.result,

completed: false,

date: new Date().toLocaleDateString(),

},

...history,

];

      setHistory(newHistory);

      localStorage.setItem(
        "roadmaps",
        JSON.stringify(newHistory)
      );
    } catch (error) {
      setResult("Error generating roadmap.");
    }

    setLoading(false);
  }

  function downloadPDF() {
    if (!result) return;

    const doc = new jsPDF();

doc.setFont("helvetica");

doc.setFontSize(22);

doc.text("AI Life OS 🚀", 15, 20);

doc.setFontSize(12);

doc.text(
  `Generated on: ${new Date().toLocaleDateString()}`,
  15,
  30
);

doc.line(15, 35, 195, 35);

    const pageHeight = doc.internal.pageSize.height;

    const margin = 15;

    const lineHeight = 7;

    const lines = doc.splitTextToSize(result, 180);

    let y = 50;

    for (let i = 0; i < lines.length; i++) {
      if (y > pageHeight - margin) {
        doc.addPage();

        y = margin;
      }

      if (
  lines[i].includes("LEARNING ROADMAP") ||

  lines[i].includes("SKILLS REQUIRED") ||

  lines[i].includes("PROJECTS TO BUILD") ||

  lines[i].includes("DAILY PLAN") ||

  lines[i].includes("30 DAY ACTION PLAN")
) {

  doc.setFontSize(16);

} else {

  doc.setFontSize(12);

}

doc.text(lines[i], margin, y);

      y += lineHeight;
    }

    doc.save(

`AI-Life-OS-${goal}.pdf`

);
  }

  function copyRoadmap() {
    navigator.clipboard.writeText(result);

    alert("Roadmap copied!");
  }
  function deleteHistory(index: number) {

const updated = history.filter(
(_, i) => i !== index
);

setHistory(updated);

localStorage.setItem(
"roadmaps",
JSON.stringify(updated)
);

}

function toggleComplete(index: number) {

const updated = [...history];

updated[index].completed =
!updated[index].completed;

setHistory(updated);

localStorage.setItem(
"roadmaps",
JSON.stringify(updated)
);

}

const completedCount =
history.filter(
(item) => item.completed
).length;

const progress =
history.length === 0

? 0

: Math.round(
(completedCount /
history.length) * 100
);

const filteredHistory =
history.filter((item)=>

item.goal
.toLowerCase()

.includes(
search.toLowerCase()
)

);
const totalGoals = history.length;

const completedGoals = history.filter(
(item) => item.completed
).length;

const productivityScore =

totalGoals === 0

? 0

: Math.round(

(completedGoals /
totalGoals)

* 100

);
const today = new Date().toLocaleDateString(
  "en-US",
  {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }
);

  return (
  <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white flex flex-col items-center p-8">

    <h1 className="text-5xl font-bold mt-10">
      AI Life OS 🚀
    </h1>

    <div className="w-full max-w-4xl mt-8">

      <div className="bg-gradient-to-r from-blue-700 to-purple-700 p-8 rounded-3xl">

        <h2 className="text-3xl font-bold">

          👋 Welcome to AI Life OS

        </h2>

        <p className="mt-3 text-slate-200">

          Build your future one goal at a time.

        </p>

        <p className="mt-3">

          📅 {today}

        </p>

      </div>

    </div>

    <p className="text-slate-400 mt-4 text-center">

      Your Personal AI Success Planner

    </p>

    {/* DASHBOARD */}

    <div className="w-full max-w-4xl mt-10 grid grid-cols-4 gap-4">
      <div className="bg-slate-900 p-6 rounded-xl text-center">

<div className="text-4xl">🔥</div>

<div className="text-3xl font-bold">

{streak}

</div>

<div>Streak</div>

</div>

      <div className="bg-slate-900 p-6 rounded-xl text-center">

        <div className="text-4xl">🎯</div>

        <div className="text-3xl font-bold">

          {totalGoals}

        </div>

        <div>Total Goals</div>

      </div>

      <div className="bg-slate-900 p-6 rounded-xl text-center">

        <div className="text-4xl">🏆</div>

        <div className="text-3xl font-bold">

          {completedGoals}

        </div>

        <div>Completed</div>

      </div>

      <div className="bg-slate-900 p-6 rounded-xl text-center">

        <div className="text-4xl">🔥</div>

        <div className="text-3xl font-bold">

          {productivityScore}%

        </div>

        <div>Productivity</div>

      </div>

    </div>

    {/* INPUT */}

    <div className="w-full max-w-2xl mt-10">

      <input

        value={goal}

        onChange={(e) =>

          setGoal(e.target.value)

        }

        placeholder="Example: Become a Software Engineer"

        className="w-full p-4 rounded-2xl bg-slate-900 border border-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500 transition-all"

      />

      <button

        onClick={handleGenerate}

        disabled={loading}

        className="w-full mt-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:scale-105 transition-all duration-300 p-4 rounded-2xl font-semibold shadow-lg"

      >

        {loading

          ? "Generating Roadmap..."

          : "Generate AI Roadmap"}

      </button>

    </div>

    {/* ROADMAP */}

    {result && (

      <div className="w-full max-w-4xl mt-10 bg-slate-900/70 backdrop-blur-lg border border-slate-700 rounded-3xl p-8 shadow-2xl">

        <div className="flex gap-3 mb-4 flex-wrap">

          <button

            onClick={downloadPDF}

            className="bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg"

          >

            📄 Download PDF

          </button>

          <button

            onClick={copyRoadmap}

            className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg"

          >

            📋 Copy

          </button>

        </div>

        <h2 className="text-2xl font-bold mb-4">

          Your AI Roadmap

        </h2>

        <div className="whitespace-pre-wrap text-slate-300 leading-7">

          {result}

        </div>

      </div>

    )}

    {/* TODAY'S FOCUS */}

    <div className="w-full max-w-4xl mt-10">

      <div className="bg-slate-900 p-6 rounded-2xl">

        <h2 className="text-2xl font-bold">

          🎯 Today's Focus

        </h2>

        <ul className="mt-4 space-y-2">

          <li>✅ Generate 1 roadmap</li>

          <li>📚 Study 2 hours</li>

          <li>🚀 Build 1 small feature</li>

          <li>📝 Review progress</li>

        </ul>

      </div>

    </div>

    {/* HISTORY */}

    {history.length > 0 && (

      <div className="w-full max-w-4xl mt-10">

        <h2 className="text-2xl font-bold mb-4">

          🕒 History

        </h2>

        <input

          value={search}

          onChange={(e) =>

            setSearch(e.target.value)

          }

          placeholder="🔍 Search goals"

          className="w-full p-3 mb-4 rounded-lg bg-slate-800"

        />

        <div className="mb-6">

          <div className="flex justify-between">

            <span>

              📊 Progress

            </span>

            <span>

              {progress}%

            </span>

          </div>

          <div className="w-full h-3 bg-slate-700 rounded">

            <div

              style={{

                width: `${progress}%`

              }}

              className="h-3 bg-green-500 rounded"

            />

          </div>

        </div>

        {filteredHistory.map((item, index) => (

          <div

            key={index}

            onClick={() => {

              setGoal(item.goal);

              setResult(item.roadmap);

            }}

            className="bg-slate-900/70 backdrop-blur-lg p-5 rounded-2xl mb-4 cursor-pointer hover:scale-[1.02] transition-all duration-300 border border-slate-700"

          >

            <div className="flex justify-between items-center">

              <div>

<div>

{item.completed

? "✅"

: "⬜"}

{" "}

{item.goal}

</div>

<div className="text-sm text-slate-400">

📅 {item.date}

</div>

</div>

              <div className="flex gap-2">

                <button

                  onClick={(e) => {

                    e.stopPropagation();

                    toggleComplete(index);

                  }}

                  className="bg-green-600 px-2 py-1 rounded"

                >

                  Done

                </button>

                <button

                  onClick={(e) => {

                    e.stopPropagation();

                    deleteHistory(index);

                  }}

                  className="bg-red-600 px-2 py-1 rounded"

                >

                  Delete

                </button>

              </div>

            </div>

          </div>

        ))}

      </div>

    )}

  </main>
);
}