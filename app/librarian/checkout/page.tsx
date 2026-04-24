"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Alert } from "@/components/ui/Feedback";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ArrowLeftRight, RotateCcw, Search, BookOpen, User, Calendar, CheckCircle2 } from "lucide-react";
import { Book, Member, Loan } from "@/types";
import { searchBooks, searchMembers, createCheckout, fetchLoans, processReturn, fetchSettings } from "@/lib/firestore";
import { useAuth } from "@/contexts/AuthContext";
import { toJSDate } from "@/lib/utils";
import toast from "react-hot-toast";

type TabType = "checkout" | "return";

export default function CheckoutPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<TabType>("checkout");
  const [bookQuery, setBookQuery] = useState("");
  const [memberQuery, setMemberQuery] = useState("");
  const [bookResults, setBookResults] = useState<Book[]>([]);
  const [memberResults, setMemberResults] = useState<Member[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [dueDate, setDueDate] = useState("");
  const [searchingBooks, setSearchingBooks] = useState(false);
  const [searchingMembers, setSearchingMembers] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [loanQuery, setLoanQuery] = useState("");
  const [activeLoans, setActiveLoans] = useState<Loan[]>([]);
  const [filteredLoans, setFilteredLoans] = useState<Loan[]>([]);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [loadingLoans, setLoadingLoans] = useState(false);
  const [returningProcessing, setReturningProcessing] = useState(false);
  const [finePerDay, setFinePerDay] = useState(10);

  const defaultDue = new Date(Date.now() + 14 * 86400000).toISOString().split("T")[0];
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetchSettings().then((s) => {
      if (s?.finePerDay) setFinePerDay(Number(s.finePerDay));
      if (s?.borrowDuration) setDueDate(new Date(Date.now() + Number(s.borrowDuration) * 86400000).toISOString().split("T")[0]);
    }).catch(() => {});
  }, []);

  const loadActiveLoans = useCallback(async () => {
    setLoadingLoans(true);
    try {
      const all = await fetchLoans();
      const active = all.filter((l) => l.status === "active");
      setActiveLoans(active);
      setFilteredLoans(active);
    } catch { toast.error("Failed to load loans."); }
    finally { setLoadingLoans(false); }
  }, []);

  useEffect(() => { if (tab === "return") loadActiveLoans(); }, [tab, loadActiveLoans]);

  const handleBookSearch = async () => {
    if (!bookQuery.trim()) { toast.error("Enter a book title, author, or ISBN."); return; }
    setSearchingBooks(true);
    try {
      const results = await searchBooks(bookQuery.trim());
      setBookResults(results);
      if (results.length === 0) toast("No books found.", { icon: "🔍" });
      else if (results.length === 1) { setSelectedBook(results[0]); toast.success("Book found!"); }
    } catch { toast.error("Search failed."); }
    finally { setSearchingBooks(false); }
  };

  const handleMemberSearch = async () => {
    if (!memberQuery.trim()) { toast.error("Enter name, email, or enrollment number."); return; }
    setSearchingMembers(true);
    try {
      const results = await searchMembers(memberQuery.trim());
      setMemberResults(results);
      if (results.length === 0) toast("No members found.", { icon: "🔍" });
      else if (results.length === 1) { setSelectedMember(results[0]); toast.success("Member found!"); }
    } catch { toast.error("Search failed."); }
    finally { setSearchingMembers(false); }
  };

  const handleCheckout = async () => {
    if (!selectedBook || !selectedMember) { toast.error("Select both a book and member."); return; }
    if (selectedBook.availableCopies <= 0) { toast.error("No copies available."); return; }
    if (selectedMember.status !== "active") { toast.error("Member account is not active."); return; }
    const due = dueDate || defaultDue;
    if (new Date(due) <= new Date()) { toast.error("Due date must be in the future."); return; }
    setProcessing(true);
    try {
      await createCheckout(selectedBook, selectedMember, due, user?.name || "Librarian");
      toast.success(`"${selectedBook.title}" checked out to ${selectedMember.name}.`);
      setBookQuery(""); setMemberQuery(""); setSelectedBook(null); setSelectedMember(null);
      setBookResults([]); setMemberResults([]); setDueDate("");
    } catch (err) { console.error(err); toast.error("Checkout failed."); }
    finally { setProcessing(false); }
  };

  const handleLoanSearch = () => {
    if (!loanQuery.trim()) { setFilteredLoans(activeLoans); return; }
    const q = loanQuery.toLowerCase();
    setFilteredLoans(activeLoans.filter((l) => l.bookTitle.toLowerCase().includes(q) || l.memberName.toLowerCase().includes(q) || l.id.toLowerCase().includes(q)));
  };

  const handleReturn = async () => {
    if (!selectedLoan) return;
    setReturningProcessing(true);
    try {
      const result = await processReturn(selectedLoan.id, selectedLoan.bookId, finePerDay, user?.name || "Librarian");
      toast.success(result.fineAmount > 0 ? `Returned. Fine ₹${result.fineAmount} (${result.daysOverdue} days overdue).` : `"${selectedLoan.bookTitle}" returned!`);
      setSelectedLoan(null); setLoanQuery(""); await loadActiveLoans();
    } catch (err) { console.error(err); toast.error("Return failed."); }
    finally { setReturningProcessing(false); }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div><h1 className="text-2xl font-bold text-surface-900">Checkout / Return</h1><p className="text-sm text-surface-500">Issue and receive books</p></div>
      <div className="flex rounded-xl bg-surface-100 p-1 w-fit">
        {([{ key: "checkout" as const, label: "Checkout", icon: ArrowLeftRight }, { key: "return" as const, label: "Return", icon: RotateCcw }]).map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all ${tab === t.key ? "bg-white text-surface-900 shadow-sm" : "text-surface-500 hover:text-surface-700"}`}>
            <t.icon size={16} />{t.label}
          </button>
        ))}
      </div>

      {tab === "checkout" && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="space-y-6">
            {/* Book search */}
            <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
              <h3 className="text-sm font-semibold text-surface-900 mb-4 flex items-center gap-2"><BookOpen size={16} className="text-primary-600" /> Find Book</h3>
              <div className="flex gap-2">
                <Input value={bookQuery} onChange={(e) => setBookQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleBookSearch()} placeholder="Title, author, or ISBN…" icon={<Search size={16} />} wrapperClassName="flex-1" />
                <Button onClick={handleBookSearch} variant="secondary" size="md" loading={searchingBooks}>Search</Button>
              </div>
              {bookResults.length > 1 && !selectedBook && (
                <div className="mt-3 rounded-xl border border-surface-200 divide-y divide-surface-100 max-h-48 overflow-y-auto">
                  {bookResults.map((b) => (
                    <button key={b.id} onClick={() => { setSelectedBook(b); setBookResults([]); }} className="w-full text-left px-4 py-2.5 hover:bg-surface-50 transition-colors" disabled={b.availableCopies <= 0}>
                      <p className="text-sm font-medium text-surface-900">{b.title}</p>
                      <p className="text-xs text-surface-400">{b.author} · ISBN: {b.isbn} · {b.availableCopies > 0 ? `${b.availableCopies} avail` : "Unavailable"}</p>
                    </button>
                  ))}
                </div>
              )}
              {selectedBook && (
                <div className="mt-4 rounded-xl border border-surface-200 bg-surface-50 p-4 animate-fade-in">
                  <div className="flex items-start justify-between">
                    <div><p className="text-sm font-semibold text-surface-900">{selectedBook.title}</p><p className="text-xs text-surface-500">{selectedBook.author} · ISBN: {selectedBook.isbn}</p></div>
                    <button onClick={() => { setSelectedBook(null); setBookResults([]); setBookQuery(""); }} className="text-xs text-surface-400 hover:text-danger-600">✕</button>
                  </div>
                  <div className="mt-2"><Badge variant={selectedBook.availableCopies > 0 ? "success" : "danger"} dot>{selectedBook.availableCopies}/{selectedBook.totalCopies} available</Badge></div>
                </div>
              )}
            </div>
            {/* Member search */}
            <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
              <h3 className="text-sm font-semibold text-surface-900 mb-4 flex items-center gap-2"><User size={16} className="text-emerald-600" /> Find Member</h3>
              <div className="flex gap-2">
                <Input value={memberQuery} onChange={(e) => setMemberQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleMemberSearch()} placeholder="Name, email, or enrollment no.…" icon={<Search size={16} />} wrapperClassName="flex-1" />
                <Button onClick={handleMemberSearch} variant="secondary" size="md" loading={searchingMembers}>Search</Button>
              </div>
              {memberResults.length > 1 && !selectedMember && (
                <div className="mt-3 rounded-xl border border-surface-200 divide-y divide-surface-100 max-h-48 overflow-y-auto">
                  {memberResults.map((m) => (
                    <button key={m.uid} onClick={() => { setSelectedMember(m); setMemberResults([]); }} className="w-full text-left px-4 py-2.5 hover:bg-surface-50 transition-colors" disabled={m.status !== "active"}>
                      <p className="text-sm font-medium text-surface-900">{m.name}</p>
                      <p className="text-xs text-surface-400">{m.email} · {m.enrollmentNumber}</p>
                    </button>
                  ))}
                </div>
              )}
              {selectedMember && (
                <div className="mt-4 rounded-xl border border-surface-200 bg-surface-50 p-4 animate-fade-in">
                  <div className="flex items-start justify-between">
                    <div><p className="text-sm font-semibold text-surface-900">{selectedMember.name}</p><p className="text-xs text-surface-500">{selectedMember.email} · {selectedMember.enrollmentNumber}</p></div>
                    <button onClick={() => { setSelectedMember(null); setMemberResults([]); setMemberQuery(""); }} className="text-xs text-surface-400 hover:text-danger-600">✕</button>
                  </div>
                  <div className="mt-2"><Badge variant="success" dot>{selectedMember.status}</Badge></div>
                </div>
              )}
            </div>
            {/* Due date + confirm */}
            <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
              <h3 className="text-sm font-semibold text-surface-900 mb-4 flex items-center gap-2"><Calendar size={16} className="text-amber-600" /> Due Date</h3>
              <Input type="date" value={dueDate || defaultDue} onChange={(e) => setDueDate(e.target.value)} min={today} />
              <Button fullWidth className="mt-4" onClick={handleCheckout} loading={processing} disabled={!selectedBook || !selectedMember} size="lg" icon={<CheckCircle2 size={16} />}>Confirm Checkout</Button>
            </div>
          </div>
          {/* Summary */}
          <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card h-fit">
            <h3 className="text-sm font-semibold text-surface-900 mb-4">Checkout Summary</h3>
            {selectedBook && selectedMember ? (
              <div className="space-y-4 animate-fade-in">
                <div className="rounded-xl bg-primary-50 p-4"><p className="text-xs font-medium text-primary-600 uppercase tracking-wider">Book</p><p className="mt-1 text-sm font-semibold text-surface-900">{selectedBook.title}</p><p className="text-xs text-surface-500">{selectedBook.author}</p></div>
                <div className="rounded-xl bg-emerald-50 p-4"><p className="text-xs font-medium text-emerald-600 uppercase tracking-wider">Member</p><p className="mt-1 text-sm font-semibold text-surface-900">{selectedMember.name}</p><p className="text-xs text-surface-500">{selectedMember.enrollmentNumber}</p></div>
                <div className="rounded-xl bg-amber-50 p-4"><p className="text-xs font-medium text-amber-600 uppercase tracking-wider">Due Date</p><p className="mt-1 text-sm font-semibold text-surface-900">{dueDate || defaultDue}</p><p className="text-xs text-surface-500">Fine: ₹{finePerDay}/day after due</p></div>
              </div>
            ) : (
              <div className="py-12 text-center"><ArrowLeftRight size={32} className="mx-auto text-surface-300 mb-3" /><p className="text-sm text-surface-400">Search for a book and member to see the summary.</p></div>
            )}
          </div>
        </div>
      )}

      {tab === "return" && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="space-y-6">
            <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
              <h3 className="text-sm font-semibold text-surface-900 mb-4 flex items-center gap-2"><Search size={16} className="text-primary-600" /> Find Active Loan</h3>
              <div className="flex gap-2">
                <Input value={loanQuery} onChange={(e) => setLoanQuery(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleLoanSearch()} placeholder="Book title, member name, or loan ID…" icon={<Search size={16} />} wrapperClassName="flex-1" />
                <Button onClick={handleLoanSearch} variant="secondary" size="md">Search</Button>
              </div>
            </div>
            {loadingLoans ? <div className="space-y-3">{[1,2,3].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}</div> : filteredLoans.length > 0 ? (
              <div className="space-y-3">
                {filteredLoans.map((loan) => {
                  const daysLeft = Math.ceil((toJSDate(loan.dueDate).getTime() - Date.now()) / 86400000);
                  const isSelected = selectedLoan?.id === loan.id;
                  return (
                    <button key={loan.id} onClick={() => setSelectedLoan(isSelected ? null : loan)} className={`w-full text-left rounded-2xl border p-4 shadow-card transition-all ${isSelected ? "border-primary-500 bg-primary-50/30 ring-1 ring-primary-500" : "border-surface-200 bg-white hover:border-surface-300"}`}>
                      <div className="flex items-start justify-between">
                        <div><p className="text-sm font-semibold text-surface-900">{loan.bookTitle}</p><p className="text-xs text-surface-500">{loan.bookAuthor} · Borrower: <strong>{loan.memberName}</strong></p></div>
                        {daysLeft < 0 ? <Badge variant="danger" dot>{Math.abs(daysLeft)}d overdue</Badge> : <Badge variant="success" dot>{daysLeft}d left</Badge>}
                      </div>
                      <p className="mt-1 text-xs text-surface-400">Due: {toJSDate(loan.dueDate).toLocaleDateString()} · ID: {loan.id.slice(0, 8)}…</p>
                    </button>
                  );
                })}
              </div>
            ) : <EmptyState icon={RotateCcw} title="No active loans" description={loanQuery ? "No loans match your search." : "All books returned."} />}
          </div>
          <div>
            {selectedLoan ? (() => {
              const daysOverdue = Math.max(0, Math.ceil((Date.now() - toJSDate(selectedLoan.dueDate).getTime()) / 86400000));
              const fine = daysOverdue * finePerDay;
              return (
                <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card animate-fade-in space-y-4">
                  <h3 className="text-sm font-semibold text-surface-900">Return Details</h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><p className="text-xs text-surface-400">Book</p><p className="font-medium text-surface-700">{selectedLoan.bookTitle}</p></div>
                    <div><p className="text-xs text-surface-400">Borrower</p><p className="font-medium text-surface-700">{selectedLoan.memberName}</p></div>
                    <div><p className="text-xs text-surface-400">Checkout</p><p className="font-medium text-surface-700">{toJSDate(selectedLoan.checkoutDate).toLocaleDateString()}</p></div>
                    <div><p className="text-xs text-surface-400">Due Date</p><p className="font-medium text-surface-700">{toJSDate(selectedLoan.dueDate).toLocaleDateString()}</p></div>
                  </div>
                  {daysOverdue > 0 && <Alert variant="warning"><strong>{daysOverdue} days overdue.</strong> Fine: <strong>₹{fine}</strong> (₹{finePerDay}/day)</Alert>}
                  <Button fullWidth onClick={handleReturn} loading={returningProcessing} size="lg" icon={<RotateCcw size={16} />} variant={daysOverdue > 0 ? "danger" : "primary"}>
                    {daysOverdue > 0 ? `Return & Generate Fine (₹${fine})` : "Confirm Return"}
                  </Button>
                </div>
              );
            })() : (
              <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card">
                <h3 className="text-sm font-semibold text-surface-900 mb-4">Return Process</h3>
                <div className="space-y-4">
                  {[{ s: "1", t: "Find the loan", d: "Search by book title, member name, or loan ID." }, { s: "2", t: "Select the loan", d: "Click on the loan card." }, { s: "3", t: "Confirm return", d: "Overdue fines generated automatically." }].map((x) => (
                    <div key={x.s} className="flex gap-3"><div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700">{x.s}</div><div><p className="text-sm font-medium text-surface-900">{x.t}</p><p className="text-xs text-surface-400">{x.d}</p></div></div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
