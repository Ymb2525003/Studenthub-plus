"use client";

import { ArrowDown, ArrowUp, Calendar, Check, CheckCircle2, ChevronRight, ClipboardList, FileText, FolderOpen, FolderPlus, GripVertical, Link2, MoreVertical, MoveRight, StickyNote, Square, SquareCheckBig, Trash2, Upload, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function SubjectDetailPage() {
  const { id: semesterId, subjectId } = useParams<{ id: string; subjectId: string }>();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [subject, setSubject] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Material form
  const [form, setForm] = useState({ title: "", type: "pdf", content: "", folderId: "" });
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Folder creation
  const [folderName, setFolderName] = useState("");
  const [showFolderInput, setShowFolderInput] = useState(false);
  const [folderError, setFolderError] = useState("");

  // Move-to-folder / actions menu
  const [menuId, setMenuId] = useState<string | null>(null);

  // Which folders are expanded
  const [openFolders, setOpenFolders] = useState<Set<string>>(new Set());

  // Note viewer
  const [viewingNote, setViewingNote] = useState<any>(null);

  // Tasks
  const [tasks, setTasks] = useState<any[]>([]);
  const [taskModal, setTaskModal] = useState<{ materialId?: string; materialIds?: string[]; folderId: string | null; folderName?: string } | null>(null);
  const [taskNote, setTaskNote] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskSaving, setTaskSaving] = useState(false);
  const [showTasks, setShowTasks] = useState(true);

  // Drag-and-drop state
  const dragItem = useRef<{ type: "folder" | "material"; id: string; group: string } | null>(null);
  const dragOverItem = useRef<{ id: string } | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Save new order to backend
  const saveOrder = useCallback(async (type: "folder" | "material", items: { id: string; order: number }[]) => {
    await fetch("/api/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, items }),
    });
  }, []);

  async function loadSubject() {
    const response = await fetch(`/api/subjects/${subjectId}`);
    if (!response.ok) {
      router.replace(`/semesters/${semesterId}`);
      return;
    }
    const data = await response.json();
    setSubject(data);
    setLoading(false);
  }

  async function loadTasks() {
    const res = await fetch(`/api/tasks?subjectId=${subjectId}`);
    if (res.ok) {
      const data = await res.json();
      setTasks(data);
    }
  }

  async function handleAssignTask() {
    if (!taskModal) return;
    setTaskSaving(true);
    const payload: any = {
      subjectId,
      folderId: taskModal.folderId,
      note: taskNote,
      dueDate: taskDueDate || null,
    };
    if (taskModal.materialIds) {
      payload.materialIds = taskModal.materialIds;
    } else if (taskModal.materialId) {
      payload.materialId = taskModal.materialId;
    }
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setTaskSaving(false);
    if (res.ok) {
      setTaskModal(null);
      setTaskNote("");
      setTaskDueDate("");
      loadTasks();
    }
  }

  async function handleToggleTask(taskId: string, done: boolean) {
    await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done }),
    });
    loadTasks();
  }

  async function handleDeleteTask(taskId: string) {
    await fetch(`/api/tasks/${taskId}`, { method: "DELETE" });
    loadTasks();
  }

  async function handleRemoveTaskByMaterial(materialId: string) {
    const task = taskByMaterialId[materialId];
    if (task) {
      await fetch(`/api/tasks/${task._id}`, { method: "DELETE" });
      loadTasks();
    }
    setMenuId(null);
  }

  async function handleRemoveFolderTasks(folderId: string) {
    const folderMaterials = subject?.materials?.filter((m: any) => String(m.folderId) === folderId) || [];
    for (const m of folderMaterials) {
      const task = taskByMaterialId[m._id];
      if (task) {
        await fetch(`/api/tasks/${task._id}`, { method: "DELETE" });
      }
    }
    loadTasks();
  }

  useEffect(() => {
    loadSubject();
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectId]);

  // Set of materialIds that are already assigned as tasks
  const taskMaterialIds = useMemo(() => new Set(tasks.map((t: any) => String(t.materialId?._id || t.materialId))), [tasks]);

  // Map materialId -> task (for checkbox toggle)
  const taskByMaterialId = useMemo(() => {
    const map: Record<string, any> = {};
    for (const t of tasks) {
      map[String(t.materialId?._id || t.materialId)] = t;
    }
    return map;
  }, [tasks]);

  // Group materials by folder
  const grouped = useMemo(() => {
    if (!subject?.materials || !subject?.folders) {
      return { folderList: [] as any[], unsorted: [] as any[] };
    }
    const folderMap: Record<string, any[]> = {};
    const unsorted: any[] = [];

    for (const folder of subject.folders) {
      folderMap[folder._id] = [];
    }

    for (const m of subject.materials) {
      const fid = m.folderId ? String(m.folderId) : null;
      if (fid && folderMap[fid]) {
        folderMap[fid].push(m);
      } else {
        unsorted.push(m);
      }
    }

    // Sort materials inside each folder by order
    for (const key of Object.keys(folderMap)) {
      folderMap[key].sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));
    }
    unsorted.sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0));

    const folderList = subject.folders.map((f: any) => ({
      ...f,
      materials: folderMap[f._id] || [],
    }));

    return { folderList, unsorted };
  }, [subject?.materials, subject?.folders]);

  // ---------- CREATE FOLDER ----------
  async function handleCreateFolder() {
    const name = folderName.trim();
    if (!name) return;
    setFolderError("");

    const res = await fetch("/api/folders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subjectId, name }),
    });

    if (!res.ok) {
      const d = await res.json();
      setFolderError(d.error || "Could not create folder");
      return;
    }

    setFolderName("");
    setShowFolderInput(false);
    loadSubject();
  }

  // ---------- ADD MATERIAL ----------
  async function handleAddMaterial(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    let content = form.content;

    // Upload file if selected (PDF type)
    if (file && form.type === "pdf") {
      const uploadData = new FormData();
      uploadData.append("file", file);

      const uploadRes = await fetch("/api/materials/upload", {
        method: "POST",
        body: uploadData,
      });
      const uploadJson = await uploadRes.json();

      if (!uploadRes.ok) {
        setSaving(false);
        setError(uploadJson.error || "File upload failed");
        return;
      }
      content = uploadJson.url;
    }

    // Type-specific validation
    if (form.type === "pdf" && !content && !file) {
      setSaving(false);
      setError("Please upload a file");
      return;
    }
    if (form.type === "note" && !content) {
      setSaving(false);
      setError("Please write some note content");
      return;
    }
    if (form.type === "link" && !content) {
      setSaving(false);
      setError("Please enter a URL");
      return;
    }

    const payload: any = {
      subjectId,
      title: form.title,
      type: form.type,
      content: content || "",
      folderId: form.folderId || null,
    };

    const response = await fetch("/api/materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(data.error || "Could not create material");
      return;
    }

    setForm({ title: "", type: "pdf", content: "", folderId: form.folderId });
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
    loadSubject();
  }

  // ---------- MOVE TO FOLDER ----------
  async function handleMove(materialId: string, folderId: string | null) {
    await fetch(`/api/materials/${materialId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folderId }),
    });
    setMenuId(null);
    loadSubject();
  }

  // ---------- DELETE MATERIAL ----------
  async function handleDeleteMaterial(materialId: string) {
    await fetch(`/api/materials/${materialId}`, { method: "DELETE" });
    setMenuId(null);
    loadSubject();
  }

  // ---------- DELETE FOLDER ----------
  async function handleDeleteFolder(folderId: string) {
    await fetch(`/api/folders/${folderId}`, { method: "DELETE" });
    loadSubject();
  }

  // ---------- DRAG HANDLERS FOR FOLDERS ----------
  function handleFolderDragEnd() {
    if (!dragItem.current || !dragOverItem.current || dragItem.current.type !== "folder") {
      dragItem.current = null;
      dragOverItem.current = null;
      setDragOverId(null);
      return;
    }
    const fromId = dragItem.current.id;
    const toId = dragOverItem.current.id;
    dragItem.current = null;
    dragOverItem.current = null;
    setDragOverId(null);

    if (fromId === toId) return;

    const list = [...grouped.folderList];
    const fromIdx = list.findIndex((f) => f._id === fromId);
    const toIdx = list.findIndex((f) => f._id === toId);
    if (fromIdx === -1 || toIdx === -1) return;

    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);

    // Optimistic update
    setSubject((prev: any) => ({
      ...prev,
      folders: list.map((f: any, i: number) => ({ ...f, order: i })),
    }));

    saveOrder("folder", list.map((f, i) => ({ id: f._id, order: i })));
  }

  // ---------- SWAP MATERIAL POSITION ----------
  function handleSwapMaterial(materialId: string, direction: "up" | "down", group: string) {
    const list = group === "unsorted"
      ? [...grouped.unsorted]
      : [...(grouped.folderList.find((f: any) => f._id === group)?.materials || [])];

    const idx = list.findIndex((m: any) => m._id === materialId);
    if (idx === -1) return;
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= list.length) return;

    // Swap
    [list[idx], list[swapIdx]] = [list[swapIdx], list[idx]];

    // Optimistic update
    const newMaterials = subject.materials.map((m: any) => {
      const i = list.findIndex((item: any) => item._id === m._id);
      if (i !== -1) return { ...m, order: i };
      return m;
    });
    setSubject((prev: any) => ({ ...prev, materials: newMaterials }));

    saveOrder("material", list.map((m: any, i: number) => ({ id: m._id, order: i })));
  }

  // ---------- MATERIAL CARD ----------
  function MaterialCard({ material, group, isFirst, isLast }: { material: any; group: string; isFirst: boolean; isLast: boolean }) {
    const isOpen = menuId === material._id;
    const isTask = taskMaterialIds.has(material._id);
    const task = taskByMaterialId[material._id];
    const isDone = task?.done;
    return (
      <div className={`group rounded-2xl border p-4 transition hover:border-white/20 ${isDone ? "border-emerald-500/20 bg-emerald-500/5 opacity-60" : isTask ? "border-amber-500/20 bg-white/5" : "border-white/10 bg-white/5"}`}>
        <div className="flex items-start justify-between gap-3">
          {/* Checkbox for tasks */}
          {isTask && (
            <button
              onClick={() => handleToggleTask(task._id, !isDone)}
              className={`mt-1 shrink-0 transition ${isDone ? "text-emerald-400" : "text-slate-500 hover:text-amber-400"}`}
              title={isDone ? "Mark undone" : "Mark done"}
            >
              {isDone ? <SquareCheckBig className="h-5 w-5" /> : <Square className="h-5 w-5" />}
            </button>
          )}
          <div className="flex items-center gap-1 shrink-0">
            <div className="flex flex-col">
              <button
                onClick={() => handleSwapMaterial(material._id, "up", group)}
                disabled={isFirst}
                className="rounded p-0.5 text-slate-500 hover:text-white hover:bg-white/10 transition disabled:opacity-20 disabled:pointer-events-none"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => handleSwapMaterial(material._id, "down", group)}
                disabled={isLast}
                className="rounded p-0.5 text-slate-500 hover:text-white hover:bg-white/10 transition disabled:opacity-20 disabled:pointer-events-none"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <div
            className="flex items-start gap-3 min-w-0 flex-1 cursor-pointer"
            onClick={() => { if (material.type === "note") setViewingNote(material); }}
          >
            <div className="mt-0.5">
              {material.type === "pdf" && <Upload className="h-4 w-4 text-accent" />}
              {material.type === "note" && <FileText className="h-4 w-4 text-green-400" />}
              {material.type === "link" && <Link2 className="h-4 w-4 text-blue-400" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium truncate">{material.title}</p>
                {taskMaterialIds.has(material._id) && (
                  <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-400 uppercase tracking-wider">Task</span>
                )}
              </div>
              <p className="mt-0.5 text-xs uppercase tracking-[0.24em] text-muted">{material.type}</p>
            </div>
          </div>

          <div className="relative flex-shrink-0" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setMenuId(isOpen ? null : material._id)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {isOpen && (
              <div className="absolute right-0 top-8 z-20 w-52 rounded-xl border border-white/10 bg-slate-900 p-1.5 shadow-lg">
                <p className="px-3 py-1.5 text-xs text-slate-400 uppercase tracking-wider">Move to folder</p>
                <button
                  onClick={() => handleMove(material._id, null)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
                >
                  <MoveRight className="h-3.5 w-3.5" /> Unsorted
                </button>
                {subject?.folders?.map((f: any) => (
                  <button
                    key={f._id}
                    onClick={() => handleMove(material._id, f._id)}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-200 hover:bg-white/10"
                  >
                    <FolderOpen className="h-3.5 w-3.5" /> {f.name}
                  </button>
                ))}
                <hr className="my-1 border-white/10" />
                {!taskMaterialIds.has(material._id) ? (
                  <button
                    onClick={() => { setMenuId(null); setTaskModal({ materialId: material._id, folderId: material.folderId || null }); }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-amber-400 hover:bg-amber-500/10"
                  >
                    <ClipboardList className="h-3.5 w-3.5" /> Assign as task
                  </button>
                ) : (
                  <button
                    onClick={() => handleRemoveTaskByMaterial(material._id)}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-orange-400 hover:bg-orange-500/10"
                  >
                    <ClipboardList className="h-3.5 w-3.5" /> Remove task
                  </button>
                )}
                <button
                  onClick={() => handleDeleteMaterial(material._id)}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete file
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Content preview */}
        {material.content?.startsWith("/uploads/") ? (
          <a
            href={material.content}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-xl bg-accent/10 px-4 py-2 text-sm text-accent hover:bg-accent/20 transition"
          >
            <Upload className="h-4 w-4" /> Open file
          </a>
        ) : material.type === "link" && material.content ? (
          <a
            href={material.content}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-sm text-blue-400 hover:underline break-all"
          >
            <Link2 className="h-4 w-4" /> {material.content}
          </a>
        ) : material.type === "note" && material.content ? (
          <button
            onClick={() => setViewingNote(material)}
            className="mt-3 inline-flex items-center gap-2 text-sm text-green-400 hover:text-green-300 transition"
          >
            <FileText className="h-4 w-4" /> Click to read note
          </button>
        ) : material.content ? (
          <p className="mt-3 break-words text-sm leading-6 text-slate-300 line-clamp-3">{material.content}</p>
        ) : null}
      </div>
    );
  }

  if (loading) {
    return <Card className="p-6 text-sm text-slate-300">Loading subject...</Card>;
  }

  return (
    <div className="space-y-6" onClick={() => menuId && setMenuId(null)}>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-400">
        <Link href="/semesters" className="text-accent hover:underline">Semesters</Link>
        <span>/</span>
        <Link href={`/semesters/${semesterId}`} className="text-accent hover:underline">Semester</Link>
        <span>/</span>
        <span className="text-white">{subject?.name}</span>
      </div>

      <PageHeader
        eyebrow={subject?.code}
        title={subject?.name}
        description="Organize materials into folders. Upload files, write notes, or save links."
      />

      <div className="grid gap-6 lg:grid-cols-[420px,1fr]">
        {/* ==================== LEFT SIDE ==================== */}
        <div className="space-y-4">
          {/* --- Create Folder (standalone) --- */}
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Folders</h2>
              <button
                onClick={() => setShowFolderInput(!showFolderInput)}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10 transition"
              >
                <FolderPlus className="h-4 w-4 text-accent" />
                New folder
              </button>
            </div>
            {showFolderInput && (
              <div className="mt-4 space-y-2">
                <div className="flex gap-2">
                  <Input
                    placeholder="Folder name (e.g. Chapters)"
                    value={folderName}
                    onChange={(e) => setFolderName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") { e.preventDefault(); handleCreateFolder(); }
                    }}
                  />
                  <Button onClick={handleCreateFolder}>Create</Button>
                </div>
                {folderError && <Alert variant="error">{folderError}</Alert>}
              </div>
            )}
          </Card>

          {/* --- Add Material Form --- */}
          <Card className="p-5">
            <h2 className="text-lg font-semibold">Add material</h2>
            <form onSubmit={handleAddMaterial} className="mt-4 space-y-4">
              {/* Folder assignment */}
              <div className="space-y-1">
                <label className="text-xs text-slate-400 uppercase tracking-wider">Folder (optional)</label>
                <Select
                  value={form.folderId}
                  onChange={(e) => setForm({ ...form, folderId: e.target.value })}
                >
                  <option value="">Unsorted</option>
                  {subject?.folders?.map((f: any) => (
                    <option key={f._id} value={f._id}>{f.name}</option>
                  ))}
                </Select>
              </div>

              {/* Title */}
              <Input
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />

              {/* Type selector */}
              <div className="space-y-1">
                <label className="text-xs text-slate-400 uppercase tracking-wider">Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { value: "pdf", label: "File", icon: Upload },
                    { value: "note", label: "Note", icon: FileText },
                    { value: "link", label: "Link", icon: Link2 },
                  ] as const).map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setForm({ ...form, type: opt.value, content: "" })}
                        className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition ${
                          form.type === opt.value
                            ? "border-accent bg-accent/10 text-accent"
                            : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic content based on type */}
              {form.type === "pdf" && (
                <div className="space-y-2">
                  <div
                    onClick={() => fileRef.current?.click()}
                    className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-white/20 bg-white/5 p-4 transition hover:border-accent/50 hover:bg-white/10"
                  >
                    <Upload className="h-5 w-5 text-accent" />
                    <span className="text-sm text-slate-300">
                      {file ? file.name : "Click to choose a file (PDF, image, video, Word, PPT)"}
                    </span>
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.png,.jpg,.jpeg,.gif,.webp,.mp4,.webm,.doc,.docx,.ppt,.pptx,.txt"
                    onChange={(e) => {
                      const selected = e.target.files?.[0] || null;
                      setFile(selected);
                      if (selected && !form.title) {
                        setForm((prev) => ({ ...prev, title: selected.name.replace(/\.[^.]+$/, "") }));
                      }
                    }}
                  />
                </div>
              )}

              {form.type === "note" && (
                <Textarea
                  placeholder="Write your note here..."
                  rows={5}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                />
              )}

              {form.type === "link" && (
                <Input
                  type="url"
                  placeholder="https://example.com/resource"
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                />
              )}

              {error && <Alert variant="error">{error}</Alert>}
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? "Saving..." : "Add material"}
              </Button>
            </form>
          </Card>
        </div>

        {/* ==================== RIGHT SIDE ==================== */}
        <div className="space-y-3">
          {/* Draggable folder rows */}
          {grouped.folderList.map((f: any) => {
            const isOpen = openFolders.has(f._id);
            return (
              <div key={f._id}>
                {/* Only the header row is draggable — keeps materials free to drag independently */}
                <div
                  draggable
                  onDragStart={() => { dragItem.current = { type: "folder", id: f._id, group: "folders" }; }}
                  onDragEnter={() => { dragOverItem.current = { id: f._id }; setDragOverId(f._id); }}
                  onDragOver={(e) => e.preventDefault()}
                  onDragEnd={handleFolderDragEnd}
                  className={`flex w-full items-center gap-3 rounded-2xl border bg-white/5 px-5 py-4 transition cursor-grab active:cursor-grabbing ${
                    dragOverId === f._id ? "border-accent/50 bg-accent/5" : "border-white/10 hover:border-white/20 hover:bg-white/10"
                  }`}
                >
                  <GripVertical className="h-4 w-4 shrink-0 text-slate-500 hover:text-slate-300" />
                  <button
                    onClick={() => {
                      setOpenFolders((prev) => {
                        const next = new Set(prev);
                        if (next.has(f._id)) next.delete(f._id);
                        else next.add(f._id);
                        return next;
                      });
                    }}
                    className="flex flex-1 items-center gap-3 text-left"
                  >
                    <ChevronRight className={`h-4 w-4 text-slate-400 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                    <FolderOpen className="h-5 w-5 text-accent" />
                    <span className="font-semibold flex-1">{f.name}</span>
                    <span className="text-xs text-slate-400">{f.materials.length} item{f.materials.length !== 1 ? "s" : ""}</span>
                  </button>
                  {f.materials.length > 0 && (
                    f.materials.some((m: any) => taskMaterialIds.has(m._id)) ? (
                      <div
                        onClick={(e) => { e.stopPropagation(); handleRemoveFolderTasks(f._id); }}
                        className="rounded-lg p-1.5 text-orange-400 hover:text-orange-300 hover:bg-orange-500/10 transition cursor-pointer"
                        title="Remove folder tasks"
                      >
                        <ClipboardList className="h-4 w-4" />
                      </div>
                    ) : (
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          const matIds = f.materials.map((m: any) => m._id);
                          setTaskModal({ materialIds: matIds, folderId: f._id, folderName: f.name });
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:text-amber-400 hover:bg-amber-500/10 transition cursor-pointer"
                        title="Assign folder as task"
                      >
                        <ClipboardList className="h-4 w-4" />
                      </div>
                    )
                  )}
                  <div
                    onClick={(e) => { e.stopPropagation(); handleDeleteFolder(f._id); }}
                    className="rounded-lg p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                    title="Delete folder"
                  >
                    <Trash2 className="h-4 w-4" />
                  </div>
                </div>
                {/* Materials area — NOT inside the draggable div */}
                {isOpen && (
                  <div className="mt-2 ml-6 space-y-3">
                    {f.materials.length > 0 ? (
                      f.materials.map((m: any, i: number) => (
                        <MaterialCard key={m._id} material={m} group={f._id} isFirst={i === 0} isLast={i === f.materials.length - 1} />
                      ))
                    ) : (
                      <p className="py-3 text-sm text-slate-400">This folder is empty.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Unsorted materials — draggable independent cards */}
          {grouped.unsorted.length > 0 && grouped.folderList.length > 0 && (
            <div className="pt-2">
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-slate-400">Independent materials</p>
            </div>
          )}
          {grouped.unsorted.map((m: any, i: number) => (
            <MaterialCard key={m._id} material={m} group="unsorted" isFirst={i === 0} isLast={i === grouped.unsorted.length - 1} />
          ))}

          {/* Empty state */}
          {grouped.folderList.length === 0 && grouped.unsorted.length === 0 && (
            <Card className="p-6 text-center text-sm text-slate-300">
              <p>No materials yet.</p>
              <p className="mt-1 text-xs text-slate-400">Create a folder and start adding materials.</p>
            </Card>
          )}
        </div>
      </div>

      {/* ==================== TASK LIST SECTION ==================== */}
      <Card className="p-5">
        <button
          onClick={() => setShowTasks(!showTasks)}
          className="flex w-full items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <ClipboardList className="h-5 w-5 text-amber-400" />
            <h2 className="text-lg font-semibold">Tasks</h2>
            {tasks.filter((t) => !t.done).length > 0 && (
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-400">
                {tasks.filter((t) => !t.done).length} pending
              </span>
            )}
          </div>
          <ChevronRight className={`h-4 w-4 text-slate-400 transition-transform ${showTasks ? "rotate-90" : ""}`} />
        </button>

        {showTasks && (
          <div className="mt-4 space-y-2">
            {tasks.length === 0 ? (
              <p className="text-sm text-slate-400">No tasks yet. Use the ⋮ menu on any material to assign it as a task.</p>
            ) : (
              <>
                {/* Pending tasks first */}
                {tasks.filter((t) => !t.done).map((task: any) => (
                  <div key={task._id} className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
                    <button
                      onClick={() => handleToggleTask(task._id, true)}
                      className="mt-0.5 shrink-0 text-slate-500 hover:text-amber-400 transition"
                      title="Mark done"
                    >
                      <Square className="h-5 w-5" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{task.materialId?.title || "Material"}</p>
                      {task.note && <p className="mt-1 text-sm text-slate-300">{task.note}</p>}
                      <div className="mt-1 flex items-center gap-3">
                        <p className="text-xs text-slate-500 uppercase tracking-wider">{task.materialId?.type || "unknown"}</p>
                        {task.dueDate && (
                          <span className="flex items-center gap-1 text-xs text-amber-400">
                            <Calendar className="h-3 w-3" />
                            {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteTask(task._id)}
                      className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Remove task"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {/* Completed tasks */}
                {tasks.filter((t) => t.done).map((task: any) => (
                  <div key={task._id} className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 opacity-60">
                    <button
                      onClick={() => handleToggleTask(task._id, false)}
                      className="mt-0.5 shrink-0 text-emerald-400 transition hover:text-emerald-300"
                      title="Mark undone"
                    >
                      <SquareCheckBig className="h-5 w-5" />
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate line-through">{task.materialId?.title || "Material"}</p>
                      {task.note && <p className="mt-1 text-sm text-slate-400 line-through">{task.note}</p>}
                    </div>
                    <button
                      onClick={() => handleDeleteTask(task._id)}
                      className="shrink-0 rounded-lg p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Remove task"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </Card>

      {/* ==================== ASSIGN TASK MODAL ==================== */}
      {taskModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => { setTaskModal(null); setTaskNote(""); setTaskDueDate(""); }}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => { setTaskModal(null); setTaskNote(""); setTaskDueDate(""); }}
              className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-3 mb-5">
              <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-amber-500/10">
                <ClipboardList className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Assign as Task</h2>
                {taskModal.folderName && (
                  <p className="text-xs text-amber-400 mt-0.5">Folder: {taskModal.folderName} ({taskModal.materialIds?.length} items)</p>
                )}
              </div>
            </div>
            <p className="text-sm text-slate-400 mb-4">
              Add an optional note (e.g. &quot;Study the full chapter&quot;) and due date.
            </p>
            <Textarea
              placeholder="Task note (optional)..."
              rows={3}
              value={taskNote}
              onChange={(e) => setTaskNote(e.target.value)}
            />
            <div className="mt-4 space-y-1">
              <label className="flex items-center gap-2 text-xs text-slate-400 uppercase tracking-wider">
                <Calendar className="h-3.5 w-3.5" /> Due date (optional)
              </label>
              <Input
                type="date"
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
                className="w-full"
              />
              {taskDueDate && (
                <p className="text-xs text-amber-400">A reminder will be auto-created for this date.</p>
              )}
            </div>
            <div className="mt-5 flex gap-3">
              <Button onClick={handleAssignTask} disabled={taskSaving} className="flex-1">
                {taskSaving ? "Saving..." : taskModal.materialIds ? `Assign ${taskModal.materialIds.length} items` : "Assign Task"}
              </Button>
              <Button onClick={() => { setTaskModal(null); setTaskNote(""); setTaskDueDate(""); }} className="bg-white/5 hover:bg-white/10 border border-white/10">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== NOTE VIEWER MODAL ==================== */}
      {viewingNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setViewingNote(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl border border-white/10 bg-slate-900 p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setViewingNote(null)}
              className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center justify-center w-10 h-10 rounded-2xl bg-green-500/10">
                <FileText className="h-5 w-5 text-green-400" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">{viewingNote.title}</h2>
                <p className="text-xs text-slate-400 uppercase tracking-wider mt-0.5">Note</p>
              </div>
            </div>
            <div className="prose prose-invert max-w-none">
              <div className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-200">
                {viewingNote.content}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
