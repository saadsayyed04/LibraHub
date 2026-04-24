"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { DataTable, Column } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { SearchInput } from "@/components/ui/SearchInput";
import { ConfirmDialog } from "@/components/ui/Feedback";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { Plus, Download, Upload, Edit2, Trash2, BookOpen } from "lucide-react";
import { BOOK_GENRES, ITEMS_PER_PAGE } from "@/lib/constants";
import { Book, AddBookForm } from "@/types";
import { fetchBooks, addBook, updateBook, deleteBook, exportToCSV } from "@/lib/firestore";
import { isFirebaseConfigured } from "@/lib/firebase";
import toast from "react-hot-toast";

const emptyForm: AddBookForm = { title: "", author: "", isbn: "", genre: "", publisher: "", edition: "", totalCopies: 1 };

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [genreFilter, setGenreFilter] = useState("");
  const [availFilter, setAvailFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deletingBook, setDeletingBook] = useState<Book | null>(null);
  const [form, setForm] = useState<AddBookForm>(emptyForm);
  const [saving, setSaving] = useState(false);

  // Load books from Firestore
  const loadBooks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchBooks();
      setBooks(data);
    } catch (err) {
      console.error("Failed to load books:", err);
      toast.error("Failed to load books.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadBooks(); }, [loadBooks]);

  const filtered = useMemo(() => {
    let result = [...books];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.includes(q));
    }
    if (genreFilter) result = result.filter((b) => b.genre === genreFilter);
    if (availFilter === "available") result = result.filter((b) => b.availableCopies > 0);
    else if (availFilter === "unavailable") result = result.filter((b) => b.availableCopies === 0);
    return result;
  }, [books, search, genreFilter, availFilter]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paged = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const updateForm = (f: string, v: string | number) => setForm((p) => ({ ...p, [f]: v }));
  const openAdd = () => { setForm(emptyForm); setEditingBook(null); setShowAddModal(true); };
  const openEdit = (b: Book) => {
    setForm({ title: b.title, author: b.author, isbn: b.isbn, genre: b.genre, publisher: b.publisher, edition: b.edition, totalCopies: b.totalCopies });
    setEditingBook(b); setShowAddModal(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.author || !form.isbn || !form.genre) { toast.error("Fill all required fields."); return; }
    setSaving(true);
    try {
      if (editingBook) {
        const copiesDiff = form.totalCopies - editingBook.totalCopies;
        await updateBook(editingBook.id, { ...form, availableCopies: editingBook.availableCopies + copiesDiff });
        toast.success(`"${form.title}" updated.`);
      } else {
        await addBook(form);
        toast.success(`"${form.title}" added to catalog.`);
      }
      setShowAddModal(false);
      await loadBooks();
    } catch (err) {
      console.error("Save failed:", err);
      toast.error("Failed to save book.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingBook) return;
    try {
      await deleteBook(deletingBook.id);
      toast.success(`"${deletingBook.title}" removed.`);
      setShowDeleteDialog(false); setDeletingBook(null);
      await loadBooks();
    } catch (err) {
      console.error("Delete failed:", err);
      toast.error("Failed to delete book.");
    }
  };

  const handleExport = () => {
    if (filtered.length === 0) { toast.error("No data to export."); return; }
    exportToCSV(filtered.map((b) => ({ Title: b.title, Author: b.author, ISBN: b.isbn, Genre: b.genre, Publisher: b.publisher, Edition: b.edition, "Total Copies": b.totalCopies, "Available": b.availableCopies, "Borrow Count": b.borrowCount })), "books");
    toast.success("Books exported to CSV.");
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file"; input.accept = ".csv,.tsv,.txt";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        let text = await file.text();
        // Remove BOM (Excel adds this)
        text = text.replace(/^\uFEFF/, "");
        // Detect delimiter (tab or comma)
        const firstLine = text.split("\n")[0] || "";
        const delimiter = firstLine.includes("\t") ? "\t" : ",";
        const lines = text.split(/\r?\n/).filter((l) => l.trim());
        if (lines.length < 2) { toast.error("File is empty or has no data rows."); return; }
        // Parse headers — normalize to lowercase, trim quotes/spaces
        const headers = lines[0].split(delimiter).map((h) => h.trim().replace(/^["']|["']$/g, "").toLowerCase().replace(/\s+/g, " "));
        // Map common header variants
        const findHeader = (variants: string[]) => {
          for (const v of variants) {
            const idx = headers.indexOf(v);
            if (idx >= 0) return idx;
          }
          return -1;
        };
        const titleIdx = findHeader(["title", "book title", "book name", "name"]);
        const authorIdx = findHeader(["author", "author name", "writer"]);
        const isbnIdx = findHeader(["isbn", "isbn-13", "isbn13", "isbn number"]);
        const genreIdx = findHeader(["genre", "category", "subject"]);
        const publisherIdx = findHeader(["publisher", "publication", "pub"]);
        const editionIdx = findHeader(["edition", "ed", "version"]);
        const copiesIdx = findHeader(["total copies", "copies", "qty", "quantity", "totalcopies", "total"]);

        if (titleIdx === -1) { toast.error("CSV must have a 'Title' column. Found headers: " + headers.join(", ")); return; }

        let imported = 0;
        const toastId = toast.loading("Importing books...");
        for (let i = 1; i < lines.length; i++) {
          // Parse CSV line handling quoted fields
          const vals: string[] = [];
          let current = "";
          let inQuotes = false;
          for (const char of lines[i]) {
            if (char === '"' || char === "'") { inQuotes = !inQuotes; continue; }
            if ((char === delimiter.charAt(0)) && !inQuotes) { vals.push(current.trim()); current = ""; continue; }
            current += char;
          }
          vals.push(current.trim());

          const title = vals[titleIdx] || "";
          if (!title) continue; // skip empty rows
          try {
            await addBook({
              title,
              author: authorIdx >= 0 ? vals[authorIdx] || "" : "",
              isbn: isbnIdx >= 0 ? vals[isbnIdx] || "" : "",
              genre: genreIdx >= 0 ? vals[genreIdx] || "Other" : "Other",
              publisher: publisherIdx >= 0 ? vals[publisherIdx] || "" : "",
              edition: editionIdx >= 0 ? vals[editionIdx] || "" : "",
              totalCopies: copiesIdx >= 0 ? (parseInt(vals[copiesIdx]) || 1) : 1,
            });
            imported++;
          } catch { /* skip invalid rows */ }
        }
        toast.dismiss(toastId);
        toast.success(`${imported} books imported successfully.`);
        await loadBooks();
      } catch (err) {
        console.error("Import failed:", err);
        toast.error("Failed to parse file. Make sure it's a CSV format.");
      }
    };
    input.click();
  };

  const columns: Column<Book>[] = [
    { key: "title", header: "Book", sortable: true, render: (b) => (
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-primary-600"><BookOpen size={16} /></div>
        <div className="min-w-0"><p className="text-sm font-medium text-surface-900 truncate max-w-[200px]">{b.title}</p><p className="text-xs text-surface-400">{b.author}</p></div>
      </div>
    )},
    { key: "isbn", header: "ISBN", sortable: true },
    { key: "genre", header: "Genre", sortable: true, render: (b) => <Badge variant="info">{b.genre}</Badge> },
    { key: "copies", header: "Copies", render: (b) => <span className="text-sm"><span className={b.availableCopies === 0 ? "text-danger-600 font-semibold" : "text-surface-700"}>{b.availableCopies}</span><span className="text-surface-400"> / {b.totalCopies}</span></span> },
    { key: "status", header: "Status", render: (b) => b.availableCopies > 0 ? <Badge variant="success" dot>Available</Badge> : <Badge variant="danger" dot>All Borrowed</Badge> },
    { key: "borrowCount", header: "Borrows", sortable: true, render: (b) => <span className="text-sm text-surface-600">{b.borrowCount}</span> },
    { key: "actions", header: "Actions", width: "100px", render: (b) => (
      <div className="flex items-center gap-1">
        <button onClick={(e) => { e.stopPropagation(); openEdit(b); }} className="rounded-lg p-1.5 text-surface-400 hover:bg-surface-100 hover:text-primary-600 transition-colors" title="Edit"><Edit2 size={15} /></button>
        <button onClick={(e) => { e.stopPropagation(); setDeletingBook(b); setShowDeleteDialog(true); }} className="rounded-lg p-1.5 text-surface-400 hover:bg-danger-50 hover:text-danger-600 transition-colors disabled:opacity-30" title="Delete" disabled={b.totalCopies - b.availableCopies > 0}><Trash2 size={15} /></button>
      </div>
    )},
  ];

  const genreOpts = BOOK_GENRES.map((g) => ({ label: g, value: g }));

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3"><Skeleton className="h-10" /><Skeleton className="h-10" /><Skeleton className="h-10" /></div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold text-surface-900">Books</h1><p className="text-sm text-surface-500">{filtered.length} book{filtered.length !== 1 ? "s" : ""} in catalog</p></div>
        <div className="flex items-center gap-2">
          <Button icon={<Upload size={15} />} variant="ghost" size="sm" onClick={handleImport}>Import</Button>
          <Button icon={<Download size={15} />} variant="ghost" size="sm" onClick={handleExport}>Export</Button>
          <Button icon={<Plus size={15} />} onClick={openAdd}>Add Book</Button>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <SearchInput value={search} onChange={(v) => { setSearch(v); setCurrentPage(1); }} placeholder="Search title, author, ISBN…" className="flex-1 sm:max-w-sm" />
        <Select options={genreOpts} placeholder="All Genres" value={genreFilter} onChange={(e) => { setGenreFilter(e.target.value); setCurrentPage(1); }} wrapperClassName="sm:w-48" />
        <Select options={[{ label: "Available", value: "available" }, { label: "Unavailable", value: "unavailable" }]} placeholder="All Status" value={availFilter} onChange={(e) => { setAvailFilter(e.target.value); setCurrentPage(1); }} wrapperClassName="sm:w-40" />
      </div>
      {filtered.length > 0 ? (
        <DataTable columns={columns} data={paged} keyExtractor={(b) => b.id} currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      ) : (
        <EmptyState icon={BookOpen} title={isFirebaseConfigured ? "No books found" : "Firebase not configured"} description={search || genreFilter ? "Try adjusting your filters." : isFirebaseConfigured ? "Add your first book." : "Add Firebase credentials to .env.local"} action={isFirebaseConfigured && !search && !genreFilter ? { label: "Add Book", onClick: openAdd, icon: <Plus size={16} /> } : undefined} />
      )}
      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title={editingBook ? "Edit Book" : "Add New Book"} size="lg" footer={<><Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button><Button onClick={handleSave} loading={saving}>{editingBook ? "Save" : "Add Book"}</Button></>}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="Title *" value={form.title} onChange={(e) => updateForm("title", e.target.value)} wrapperClassName="sm:col-span-2" />
          <Input label="Author *" value={form.author} onChange={(e) => updateForm("author", e.target.value)} />
          <Input label="ISBN *" value={form.isbn} onChange={(e) => updateForm("isbn", e.target.value)} />
          <Select label="Genre *" options={genreOpts} placeholder="Select" value={form.genre} onChange={(e) => updateForm("genre", e.target.value)} />
          <Input label="Publisher" value={form.publisher} onChange={(e) => updateForm("publisher", e.target.value)} />
          <Input label="Edition" value={form.edition} onChange={(e) => updateForm("edition", e.target.value)} />
          <Input label="Total Copies *" type="number" min={1} value={String(form.totalCopies)} onChange={(e) => updateForm("totalCopies", parseInt(e.target.value) || 1)} />
        </div>
      </Modal>
      <ConfirmDialog open={showDeleteDialog} onConfirm={handleDelete} onCancel={() => { setShowDeleteDialog(false); setDeletingBook(null); }} title="Delete Book" description={`Remove "${deletingBook?.title}"? This cannot be undone.`} confirmLabel="Delete" variant="danger" />
    </div>
  );
}
