"use client";

import { useState } from "react";
import { adminFetch } from "@/lib/admin-api";
import { ImageUploadField } from "./ImageUploadField";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";
import type { AssetFolder } from "@/lib/supabase/storage";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "image";

export interface FieldConfig {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  folder?: AssetFolder;
  fullWidth?: boolean;
}

interface SectionCrudEditorProps<T extends { id: string }> {
  title: string;
  endpoint: string;
  items: T[];
  fields: FieldConfig[];
  defaultValues: Record<string, unknown>;
  getTitle: (item: T) => string;
  getSubtitle?: (item: T) => string;
  onChange: (updated: T[]) => void;
  onNotify: (type: "success" | "error", msg: string) => void;
}

export function SectionCrudEditor<T extends { id: string }>({
  title,
  endpoint,
  items,
  fields,
  defaultValues,
  getTitle,
  getSubtitle,
  onChange,
  onNotify,
}: SectionCrudEditorProps<T>) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...defaultValues, displayOrder: items.length + 1 });
    setIsCreating(true);
  };

  const openEdit = (item: T) => {
    setIsCreating(false);
    setEditingId(item.id);
    const next: Record<string, unknown> = {};
    for (const f of fields) {
      const val = (item as Record<string, unknown>)[f.key];
      next[f.key] = val ?? defaultValues[f.key] ?? "";
    }
    setForm(next);
  };

  const closeForm = () => {
    setIsCreating(false);
    setEditingId(null);
    setForm({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isCreating) {
        const created = await adminFetch<T>(endpoint, {
          method: "POST",
          body: JSON.stringify(form),
        });
        onChange([...items, created]);
        onNotify("success", `${title} entry added.`);
      } else if (editingId) {
        const updated = await adminFetch<T>(`${endpoint}/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
        onChange(items.map((it) => (it.id === editingId ? updated : it)));
        onNotify("success", `${title} entry updated.`);
      }
      closeForm();
    } catch (err: unknown) {
      onNotify(
        "error",
        err instanceof Error ? err.message : `Failed to save ${title}.`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await adminFetch(`${endpoint}/${id}`, { method: "DELETE" });
      onChange(items.filter((it) => it.id !== id));
      if (editingId === id) closeForm();
      onNotify("success", `${title} entry deleted.`);
    } catch (err: unknown) {
      onNotify(
        "error",
        err instanceof Error ? err.message : `Failed to delete ${title}.`
      );
    } finally {
      setDeletingId(null);
    }
  };

  const showForm = isCreating || editingId !== null;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <p className="text-xs font-mono text-emerald-300/70">
            {items.length} {items.length === 1 ? "entry" : "entries"}
          </p>
        </div>

        {!showForm && (
          <button
            type="button"
            onClick={openCreate}
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#03140b] font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add {title.replace(/s$/, "")}
          </button>
        )}
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-2xl border border-emerald-400/30 bg-[#04170d] space-y-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-emerald-500/15">
            <span className="text-sm font-bold text-emerald-300">
              {isCreating ? `New ${title.replace(/s$/, "")}` : `Edit ${title.replace(/s$/, "")}`}
            </span>
            <button
              type="button"
              onClick={closeForm}
              className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map((field) => {
              const val = form[field.key];

              if (field.type === "image") {
                return (
                  <div key={field.key} className="md:col-span-2">
                    <ImageUploadField
                      label={field.label}
                      value={String(val || "")}
                      onChange={(url) =>
                        setForm((prev) => ({ ...prev, [field.key]: url }))
                      }
                      folder={field.folder || "projects"}
                      onError={(msg) => onNotify("error", msg)}
                    />
                  </div>
                );
              }

              if (field.type === "boolean") {
                return (
                  <label
                    key={field.key}
                    className="flex items-center gap-2.5 text-sm text-emerald-100 cursor-pointer pt-2"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          [field.key]: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded accent-emerald-500"
                    />
                    {field.label}
                  </label>
                );
              }

              if (field.type === "textarea") {
                return (
                  <div key={field.key} className="md:col-span-2">
                    <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
                      {field.label} {field.required && "*"}
                    </label>
                    <textarea
                      rows={3}
                      required={field.required}
                      value={String(val || "")}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                );
              }

              return (
                <div
                  key={field.key}
                  className={field.fullWidth ? "md:col-span-2" : ""}
                >
                  <label className="block text-xs font-mono uppercase tracking-wider text-emerald-300/80 mb-1.5">
                    {field.label} {field.required && "*"}
                  </label>
                  <input
                    type={field.type === "number" ? "number" : "text"}
                    required={field.required}
                    value={val === null || val === undefined ? "" : String(val)}
                    placeholder={field.placeholder}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        [field.key]:
                          field.type === "number"
                            ? e.target.value === ""
                              ? null
                              : Number(e.target.value)
                            : e.target.value,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-xl bg-[#03140b] border border-emerald-500/25 text-white text-sm focus:outline-none focus:border-emerald-400"
                  />
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 rounded-xl border border-white/15 text-white/80 hover:text-white text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-[#03140b] font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              {saving ? "Saving..." : isCreating ? "Create" : "Save Changes"}
            </button>
          </div>
        </form>
      )}

      {/* Existing Items List */}
      {items.length === 0 ? (
        <div className="p-6 rounded-2xl border border-emerald-500/15 bg-[#03140b]/60 text-center text-xs font-mono text-emerald-200/60">
          No {title.toLowerCase()} added yet. Click &ldquo;Add&rdquo; above to create one.
        </div>
      ) : (
        <div className="divide-y divide-emerald-500/15 rounded-2xl border border-emerald-500/15 bg-[#03140b]/50 overflow-hidden">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-4 flex items-center justify-between gap-4 hover:bg-emerald-500/5 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">
                  {getTitle(item)}
                </p>
                {getSubtitle && (
                  <p className="text-xs font-mono text-emerald-300/70 truncate mt-0.5">
                    {getSubtitle(item)}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="p-2 rounded-lg border border-emerald-500/20 text-emerald-200 hover:bg-emerald-500/15 transition-colors cursor-pointer"
                  title="Edit"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={deletingId === item.id}
                  onClick={() => handleDelete(item.id)}
                  className="p-2 rounded-lg border border-red-400/20 text-red-300 hover:bg-red-500/15 disabled:opacity-50 transition-colors cursor-pointer"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
