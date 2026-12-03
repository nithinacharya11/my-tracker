"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import type { Priority, Todo } from "@/lib/types";
import { TodoRow } from "./rows";
import { Empty, FormActions, FormCard } from "./ui";
import { useVibes } from "./vibes";

const PR: Record<Priority, number> = { h: 0, n: 1, l: 2 };
const sortTodo = (a: Todo, b: Todo) =>
  Number(a.done) - Number(b.done) || (a.due || "9").localeCompare(b.due || "9") || PR[a.pri] - PR[b.pri];

export default function TodoView({ editId: editReq, clearEdit }: { editId: string | null; clearEdit: () => void }) {
  const { data, add, update, remove, replaceList } = useStore();
  const vibe = useVibes();
  const blank = { text: "", due: "", pri: "n" as Priority };
  const [f, setF] = useState(blank);
  const [editId, setEditId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"active" | "done" | "all">("active");

  const startEdit = (id: string) => {
    const t = data.todo.find((x) => x.id === id);
    if (!t) return;
    setEditId(id);
    setF({ text: t.text, due: t.due ?? "", pri: t.pri });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Edit requests coming from the Today tab
  useEffect(() => {
    if (editReq) { startEdit(editReq); clearEdit(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editReq]);

  const submit = () => {
    if (!f.text.trim()) return;
    const item = { text: f.text.trim(), due: f.due, pri: f.pri };
    if (editId) update("todo", editId, item); else { add("todo", { ...item, done: false }); vibe.taskAdded(); }
    setF(blank);
    setEditId(null);
  };

  const list = data.todo.filter((t) => filter === "all" || (filter === "done") === t.done).sort(sortTodo);
  const hasDone = data.todo.some((t) => t.done);

  return (
    <section>
      <FormCard onSubmit={submit}>
        <label className="label col-span-2 md:flex-1">Task<input className="input" required maxLength={160} placeholder="e.g. Pay electricity bill" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></label>
        <label className="label md:w-44">Due<input type="date" className="input" value={f.due} onChange={(e) => setF({ ...f, due: e.target.value })} /></label>
        <label className="label md:w-36">Priority
          <select className="input" value={f.pri} onChange={(e) => setF({ ...f, pri: e.target.value as Priority })}>
            <option value="n">Normal</option><option value="h">High</option><option value="l">Low</option>
          </select>
        </label>
        <FormActions editing={!!editId} label="Add task" onCancel={() => { setEditId(null); setF(blank); }} />
      </FormCard>

      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex gap-1.5">
          {(["active", "done", "all"] as const).map((k) => (
            <button key={k} type="button" className="chip" aria-pressed={filter === k} onClick={() => setFilter(k)}>
              {k === "active" ? "Open" : k === "done" ? "Done" : "All"}
            </button>
          ))}
        </div>
        {hasDone && (
          <button className="btn btn-ghost" onClick={() => replaceList("todo", data.todo.filter((t) => !t.done), "Cleared done tasks")}>
            Clear done
          </button>
        )}
      </div>
      <div className="card">
        {list.length ? (
          <ul>
            {list.map((t) => (
              <TodoRow key={t.id} t={t} onToggle={() => { vibe.taskToggled(t); update("todo", t.id, { done: !t.done }); }} onEdit={() => startEdit(t.id)} onDelete={() => remove("todo", t.id)} />
            ))}
          </ul>
        ) : (
          filter === "done" ? <Empty sticker="🦥">Nothing ticked off yet. no pressure... (some pressure)</Empty> : <Empty sticker="🧘">All clear. inbox zero energy. Add a task above.</Empty>
        )}
      </div>
    </section>
  );
}
