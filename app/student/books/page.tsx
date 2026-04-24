"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { SearchInput } from "@/components/ui/SearchInput";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { BookOpen, Heart } from "lucide-react";
import { BOOK_GENRES } from "@/lib/constants";
import { Book } from "@/types";
import { fetchBooks } from "@/lib/firestore";
import { useAuth } from "@/contexts/AuthContext";
import { doc, getDoc, updateDoc, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";
import toast from "react-hot-toast";

export default function StudentBooksPage() {
  const { user } = useAuth();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());

  // Load books + wishlist
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const booksData = await fetchBooks();
      setBooks(booksData);

      // Load wishlist from Firestore
      if (isFirebaseConfigured && user?.uid) {
        const wishDoc = await getDoc(doc(db, "wishlists", user.uid));
        if (wishDoc.exists()) {
          const ids = wishDoc.data().bookIds || [];
          setWishlist(new Set(ids));
        }
      }
    } catch { toast.error("Failed to load books."); }
    finally { setLoading(false); }
  }, [user?.uid]);

  useEffect(() => { loadData(); }, [loadData]);

  // Toggle wishlist
  const toggleWishlist = async (bookId: string) => {
    if (!user?.uid) { toast.error("Please log in."); return; }
    const newWishlist = new Set(wishlist);
    if (newWishlist.has(bookId)) {
      newWishlist.delete(bookId);
      toast.success("Removed from wishlist.");
    } else {
      newWishlist.add(bookId);
      toast.success("Added to wishlist! ❤️");
    }
    setWishlist(newWishlist);

    // Save to Firestore
    try {
      await setDoc(doc(db, "wishlists", user.uid), { bookIds: Array.from(newWishlist), updatedAt: new Date() }, { merge: true });
    } catch (err) {
      console.error("Failed to save wishlist:", err);
    }
  };

  // Filter + sort: wishlisted books first
  const filtered = useMemo(() => {
    let r = [...books];
    if (search) { const q = search.toLowerCase(); r = r.filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)); }
    if (genre) r = r.filter((b) => b.genre === genre);
    // Sort: wishlisted books on top
    r.sort((a, b) => {
      const aWish = wishlist.has(a.id) ? 1 : 0;
      const bWish = wishlist.has(b.id) ? 1 : 0;
      return bWish - aWish;
    });
    return r;
  }, [books, search, genre, wishlist]);

  const wishlistedBooks = filtered.filter((b) => wishlist.has(b.id));

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <Skeleton className="h-8 w-48" />
        <div className="flex gap-3"><Skeleton className="h-10 flex-1 max-w-sm" /><Skeleton className="h-10 w-48" /></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[1,2,3,4,5,6].map((i) => <Skeleton key={i} className="h-40 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div><h1 className="text-2xl font-bold text-surface-900">Browse Books</h1><p className="text-sm text-surface-500">{filtered.length} books available</p></div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search} onChange={setSearch} placeholder="Search books…" className="flex-1 sm:max-w-sm" />
        <Select options={BOOK_GENRES.map((g) => ({ label: g, value: g }))} placeholder="All Genres" value={genre} onChange={(e) => setGenre(e.target.value)} wrapperClassName="sm:w-48" />
      </div>

      {/* Wishlisted / Recommended section */}
      {wishlistedBooks.length > 0 && !search && !genre && (
        <div>
          <h2 className="text-sm font-semibold text-surface-900 mb-3 flex items-center gap-2"><Heart size={16} className="text-danger-500 fill-danger-500" /> Your Wishlist</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {wishlistedBooks.map((book) => (
              <div key={`wish-${book.id}`} className="rounded-2xl border-2 border-danger-200 bg-danger-50/20 p-5 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300">
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><BookOpen size={20} /></div>
                  <button onClick={() => toggleWishlist(book.id)} className="rounded-lg p-1.5 text-danger-500 hover:text-danger-600 transition-colors"><Heart size={16} className="fill-current" /></button>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-surface-900 line-clamp-1">{book.title}</h3>
                <p className="text-xs text-surface-500 mt-0.5">{book.author}</p>
                <div className="mt-3 flex items-center justify-between">
                  <Badge variant="info">{book.genre}</Badge>
                  {book.availableCopies > 0 ? <Badge variant="success" dot>{book.availableCopies} available</Badge> : <Badge variant="danger" dot>Unavailable</Badge>}
                </div>
              </div>
            ))}
          </div>
          <hr className="my-6 border-surface-200" />
          <h2 className="text-sm font-semibold text-surface-900 mb-3">All Books</h2>
        </div>
      )}

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.filter((b) => search || genre || !wishlist.has(b.id)).map((book) => (
            <div key={book.id} className="rounded-2xl border border-surface-200 bg-white p-5 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300">
              <div className="flex items-start justify-between">
                <div className="flex h-12 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary-600"><BookOpen size={20} /></div>
                <button onClick={() => toggleWishlist(book.id)} className={`rounded-lg p-1.5 transition-colors ${wishlist.has(book.id) ? "text-danger-500 hover:text-danger-600" : "text-surface-300 hover:text-danger-500"}`}>
                  <Heart size={16} className={wishlist.has(book.id) ? "fill-current" : ""} />
                </button>
              </div>
              <h3 className="mt-3 text-sm font-semibold text-surface-900 line-clamp-1">{book.title}</h3>
              <p className="text-xs text-surface-500 mt-0.5">{book.author}</p>
              {book.publisher && <p className="text-xs text-surface-400 mt-0.5">{book.publisher} · {book.edition}</p>}
              <div className="mt-3 flex items-center justify-between">
                <Badge variant="info">{book.genre}</Badge>
                {book.availableCopies > 0 ? <Badge variant="success" dot>{book.availableCopies} available</Badge> : <Badge variant="danger" dot>Unavailable</Badge>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={BookOpen} title="No books found" description="Try adjusting your search or filters." />
      )}
    </div>
  );
}
