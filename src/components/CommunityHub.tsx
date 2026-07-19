import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageSquare, 
  ThumbsUp, 
  Search, 
  Plus, 
  ChevronRight, 
  User, 
  Calendar, 
  Tag, 
  ArrowLeft, 
  Send, 
  X, 
  Sparkles, 
  Users, 
  BookOpen, 
  PenTool, 
  Headphones, 
  Mic, 
  Globe 
} from "lucide-react";
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  query, 
  orderBy, 
  onSnapshot,
  getDoc,
  deleteDoc
} from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import { User as FirebaseUser } from "firebase/auth";

// 1. Error logging conforms to Step 3 of the firebase-integration guidelines
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error Details: ', JSON.stringify(errInfo));
}

// 2. TYPES
interface QAPost {
  id: string;
  userId: string;
  username: string;
  title: string;
  content: string;
  category: "Speaking" | "Writing" | "Reading" | "Listening" | "General" | "Uzbekistan Study Groups";
  upvotes: number;
  commentCount: number;
  createdAt: string;
}

interface QAComment {
  id: string;
  postId: string;
  userId: string;
  username: string;
  content: string;
  upvotes: number;
  createdAt: string;
}

// Pre-seeded high-quality mock Q&A posts to show on first load or when Firestore is empty/offline
const SEEDED_POSTS: QAPost[] = [
  {
    id: "seeded-post-1",
    userId: "system-coach",
    username: "Akbar_IELTS9",
    title: "Speaking Part 2: How to speak for 2 minutes without awkward pauses?",
    content: "A common mistake in speaking is trying to think of perfect vocabulary on the spot, which leads to long hesitations. Instead, try using narrative linking structures: 'To start with...', 'Shortly after that...', and 'Looking back, I realize that...'. This provides a structured path for your speech. What are your favorite filler phrases that sound natural?",
    category: "Speaking",
    upvotes: 18,
    commentCount: 3,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: "seeded-post-2",
    userId: "system-student-1",
    username: "dilnoza_academic",
    title: "Uzbekistan Study Groups: Anyone preparing for August 20th in Tashkent?",
    content: "Hi everyone! I am aiming for a Band 7.5 overall. I am currently stuck at 6.5 in Writing Task 2. I would love to form an offline or online study group in Tashkent to review each other's essays daily and practice speaking cue cards together. Let me know if you are interested!",
    category: "Uzbekistan Study Groups",
    upvotes: 24,
    commentCount: 5,
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: "seeded-post-3",
    userId: "system-coach-2",
    username: "IELTS_Coach_Simon",
    title: "Reading Match Headings: The absolute matching strategy",
    content: "Do not read the entire passage first when solving matching headings. First, read the headings list carefully to understand the key ideas. Then, read the first and last two sentences of each paragraph. Usually, 80% of topic sentences are located at the boundaries. Try this on the current passage in the Reading Practice section!",
    category: "Reading",
    upvotes: 31,
    commentCount: 2,
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  }
];

const SEEDED_COMMENTS: Record<string, QAComment[]> = {
  "seeded-post-1": [
    {
      id: "seeded-comment-1",
      postId: "seeded-post-1",
      userId: "user-commenter-1",
      username: "Ozodbek_75",
      content: "I started using 'If I'm not mistaken...' and 'I've never thought about this before, but...' to buy myself 2-3 seconds of thinking time. It works wonders!",
      upvotes: 6,
      createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
    },
    {
      id: "seeded-comment-2",
      postId: "seeded-post-1",
      userId: "user-commenter-2",
      username: "SardorPrep",
      content: "This is great advice Akbar! Do you recommend writing down keywords on the note card during the 1-minute preparation time?",
      upvotes: 4,
      createdAt: new Date(Date.now() - 3600000 * 2.5).toISOString()
    },
    {
      id: "seeded-comment-3",
      postId: "seeded-post-1",
      userId: "system-coach",
      username: "Akbar_IELTS9",
      content: "Yes, Sardor! Write structured prompts: Who/What, When, Details, and Why. Do not write full sentences, just vocabulary and verbs.",
      upvotes: 8,
      createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
    }
  ],
  "seeded-post-2": [
    {
      id: "seeded-comment-4",
      postId: "seeded-post-2",
      userId: "user-commenter-3",
      username: "Malika_T",
      content: "Hi Dilnoza! I am in Tashkent too (Chilanzar area). I would love to practice speaking on Telegram or Zoom! My exam is also in late August.",
      upvotes: 5,
      createdAt: new Date(Date.now() - 3600000 * 10).toISOString()
    },
    {
      id: "seeded-comment-5",
      postId: "seeded-post-2",
      userId: "user-commenter-4",
      username: "IELTS_Warrior",
      content: "Add me in as well! I'm scoring 7.0 in reading and listening, but speaking is currently 6.0. Let's do daily mock interviews.",
      upvotes: 3,
      createdAt: new Date(Date.now() - 3600000 * 8).toISOString()
    }
  ]
};

interface CommunityHubProps {
  currentUser: FirebaseUser | null;
  onOpenAuth: () => void;
}

export default function CommunityHub({ currentUser, onOpenAuth }: CommunityHubProps) {
  // Navigation states
  const [viewState, setViewState] = useState<"feed" | "detail">("feed");
  const [selectedPost, setSelectedPost] = useState<QAPost | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState<boolean>(false);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Database lists
  const [posts, setPosts] = useState<QAPost[]>([]);
  const [comments, setComments] = useState<QAComment[]>([]);
  const [userVotedPostIds, setUserVotedPostIds] = useState<Record<string, boolean>>({});
  const [isDbLoading, setIsDbLoading] = useState<boolean>(true);

  // New Post Form state
  const [newPostTitle, setNewPostTitle] = useState<string>("");
  const [newPostCategory, setNewPostCategory] = useState<"Speaking" | "Writing" | "Reading" | "Listening" | "General" | "Uzbekistan Study Groups">("General");
  const [newPostContent, setNewPostContent] = useState<string>("");

  // New Comment Form state
  const [newCommentContent, setNewCommentContent] = useState<string>("");

  // Category tags with consistent styling colors
  const categories: { name: string; color: string; icon: any }[] = [
    { name: "All", color: "border-indigo-500/30 text-indigo-400 bg-indigo-500/5", icon: Globe },
    { name: "Speaking", color: "border-rose-500/30 text-rose-400 bg-rose-500/5", icon: Mic },
    { name: "Writing", color: "border-emerald-500/30 text-emerald-400 bg-emerald-500/5", icon: PenTool },
    { name: "Reading", color: "border-indigo-500/30 text-indigo-400 bg-indigo-500/5", icon: BookOpen },
    { name: "Listening", color: "border-sky-500/30 text-sky-400 bg-sky-500/5", icon: Headphones },
    { name: "General", color: "border-amber-500/30 text-amber-400 bg-amber-500/5", icon: Sparkles },
    { name: "Uzbekistan Study Groups", color: "border-violet-500/30 text-violet-400 bg-violet-500/5", icon: Users }
  ];

  const getCategoryStyles = (categoryName: string) => {
    const matched = categories.find(c => c.name === categoryName);
    return matched ? matched.color : "border-zinc-800 text-zinc-400 bg-zinc-900/50";
  };

  const getCategoryIcon = (categoryName: string) => {
    const matched = categories.find(c => c.name === categoryName);
    return matched ? matched.icon : Sparkles;
  };

  // 3. FETCH AND SYNC DATA
  useEffect(() => {
    setIsDbLoading(true);
    const postsRef = collection(db, "qa_posts");
    
    // Subscribe to post stream from Firestore
    const unsubscribe = onSnapshot(postsRef, (snapshot) => {
      let fetchedPosts: QAPost[] = [];
      snapshot.forEach((docSnap) => {
        fetchedPosts.push({ id: docSnap.id, ...docSnap.data() } as QAPost);
      });

      // Sort chronologically (newest first)
      fetchedPosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      // Fallback to pre-seeded posts if Firebase database is empty
      if (fetchedPosts.length === 0) {
        setPosts(SEEDED_POSTS);
      } else {
        setPosts(fetchedPosts);
      }
      setIsDbLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "qa_posts");
      // Fallback silently to seeded mock posts
      setPosts(SEEDED_POSTS);
      setIsDbLoading(false);
    });

    // Retrieve locally upvoted post IDs to prevent multiple votes if not logged in
    const cachedVotes = localStorage.getItem("ielts-qa-myvotes");
    if (cachedVotes) {
      try {
        setUserVotedPostIds(JSON.parse(cachedVotes));
      } catch (e) {
        console.error(e);
      }
    }

    return () => unsubscribe();
  }, []);

  // Sync comments for a selected post
  useEffect(() => {
    if (!selectedPost) return;

    const commentsRef = collection(db, "qa_posts", selectedPost.id, "comments");
    const unsubscribe = onSnapshot(commentsRef, (snapshot) => {
      let fetchedComments: QAComment[] = [];
      snapshot.forEach((docSnap) => {
        fetchedComments.push({ id: docSnap.id, ...docSnap.data() } as QAComment);
      });

      // Sort oldest first (classic forum chat flow)
      fetchedComments.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

      if (fetchedComments.length === 0 && selectedPost.id.startsWith("seeded-post-")) {
        setComments(SEEDED_COMMENTS[selectedPost.id] || []);
      } else {
        setComments(fetchedComments);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `qa_posts/${selectedPost.id}/comments`);
      if (selectedPost.id.startsWith("seeded-post-")) {
        setComments(SEEDED_COMMENTS[selectedPost.id] || []);
      } else {
        setComments([]);
      }
    });

    return () => unsubscribe();
  }, [selectedPost]);

  // Handle post upvote
  const handleUpvotePost = async (postId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid triggering open detailed view card click

    // Optimistic state updates
    const isVoted = !!userVotedPostIds[postId];
    const updatedVotes = { ...userVotedPostIds, [postId]: !isVoted };
    setUserVotedPostIds(updatedVotes);
    localStorage.setItem("ielts-qa-myvotes", JSON.stringify(updatedVotes));

    // Update locally in feed
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return { ...p, upvotes: p.upvotes + (isVoted ? -1 : 1) };
      }
      return p;
    }));

    // If detail view is open, update that state too
    if (selectedPost && selectedPost.id === postId) {
      setSelectedPost(prev => prev ? { ...prev, upvotes: prev.upvotes + (isVoted ? -1 : 1) } : null);
    }

    // Try Firestore update
    try {
      const postRef = doc(db, "qa_posts", postId);
      const postSnap = await getDoc(postRef);
      if (postSnap.exists()) {
        const currentUpvotes = postSnap.data().upvotes || 0;
        await updateDoc(postRef, {
          upvotes: Math.max(0, currentUpvotes + (isVoted ? -1 : 1))
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `qa_posts/${postId}`);
      // Fail silently (local state acts as fully functioning fallback)
    }
  };

  // Submit new Post
  const handleCreatePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) {
      alert("Please fill in both the title and the content.");
      return;
    }

    const postAuthor = currentUser ? (currentUser.displayName || currentUser.email?.split("@")[0] || "IELTS Warrior") : "Guest User";
    const postAuthorId = currentUser ? currentUser.uid : `guest-${Date.now()}`;
    const generatedId = `post-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;

    const newPostItem: QAPost = {
      id: generatedId,
      userId: postAuthorId,
      username: postAuthor,
      title: newPostTitle.trim(),
      content: newPostContent.trim(),
      category: newPostCategory,
      upvotes: 0,
      commentCount: 0,
      createdAt: new Date().toISOString()
    };

    // Optimistically prepend to active posts list
    setPosts(prev => [newPostItem, ...prev]);
    setCreateModalOpen(false);

    // Reset inputs
    setNewPostTitle("");
    setNewPostContent("");
    setNewPostCategory("General");

    // Write to Firestore
    try {
      const postRef = doc(db, "qa_posts", generatedId);
      await setDoc(postRef, {
        id: generatedId,
        userId: postAuthorId,
        username: postAuthor,
        title: newPostItem.title,
        content: newPostItem.content,
        category: newPostItem.category,
        upvotes: 0,
        commentCount: 0,
        createdAt: newPostItem.createdAt
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `qa_posts/${generatedId}`);
      alert("Post saved locally! (Sign in to broadcast it to other students online)");
    }
  };

  // Submit comment reply
  const handleAddCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !newCommentContent.trim()) return;

    const commentAuthor = currentUser ? (currentUser.displayName || currentUser.email?.split("@")[0] || "IELTS Learner") : "Guest User";
    const commentAuthorId = currentUser ? currentUser.uid : `guest-${Date.now()}`;
    const commentId = `comment-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;

    const newCommentItem: QAComment = {
      id: commentId,
      postId: selectedPost.id,
      userId: commentAuthorId,
      username: commentAuthor,
      content: newCommentContent.trim(),
      upvotes: 0,
      createdAt: new Date().toISOString()
    };

    // Optimistically update comment count in UI
    setSelectedPost(prev => prev ? { ...prev, commentCount: prev.commentCount + 1 } : null);
    setComments(prev => [...prev, newCommentItem]);
    setNewCommentContent("");

    // Write comment to Firestore
    try {
      const commentRef = doc(db, "qa_posts", selectedPost.id, "comments", commentId);
      await setDoc(commentRef, {
        id: commentId,
        postId: selectedPost.id,
        userId: commentAuthorId,
        username: commentAuthor,
        content: newCommentItem.content,
        upvotes: 0,
        createdAt: newCommentItem.createdAt
      });

      // Increment parent post comments counter
      const postRef = doc(db, "qa_posts", selectedPost.id);
      const postSnap = await getDoc(postRef);
      if (postSnap.exists()) {
        await updateDoc(postRef, {
          commentCount: (postSnap.data().commentCount || 0) + 1
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `qa_posts/${selectedPost.id}/comments/${commentId}`);
    }
  };

  // Filter posts dynamically based on search bar text & selected category tag
  const filteredPosts = posts.filter(post => {
    const matchesCategory = selectedCategory === "All" || post.category === selectedCategory;
    const matchesSearch = 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      post.content.toLowerCase().includes(searchQuery.toLowerCase()) || 
      post.username.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6" id="community-hub-container">
      {/* 4. Action Banner Header */}
      <div className="bg-[#0d0d0d] border border-zinc-800 rounded-2xl p-4 md:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-indigo-600/10 border border-indigo-500/20 rounded-xl flex items-center justify-center text-indigo-400">
            <Users className="h-5 w-5" />
          </div>
          <div className="text-left">
            <h2 className="text-lg font-bold text-white leading-snug">Uzbekistan & Global Q&A Hub</h2>
            <p className="text-xs text-zinc-400">Discuss queries, ask writing feedback, or coordinate local study groups</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end md:self-auto">
          {!currentUser ? (
            <button
              onClick={onOpenAuth}
              className="px-3.5 py-1.5 text-xs font-semibold text-zinc-400 hover:text-white border border-zinc-800 rounded-xl bg-zinc-900/40 hover:bg-zinc-800 transition duration-150"
            >
              Sign In to Post
            </button>
          ) : (
            <span className="text-xs text-zinc-400 flex items-center gap-1.5 bg-zinc-900/60 px-3 py-1.5 rounded-xl border border-zinc-800">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              Logged in as <strong className="text-zinc-200">{currentUser.displayName || currentUser.email?.split("@")[0]}</strong>
            </span>
          )}
          
          <button
            onClick={() => setCreateModalOpen(true)}
            className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500 rounded-xl shadow-lg shadow-indigo-950/20 transition duration-150 flex items-center gap-1.5 cursor-pointer"
            id="new-question-btn"
          >
            <Plus className="h-3.5 w-3.5" />
            New Question
          </button>
        </div>
      </div>

      {/* Main workspace (Feed vs Detail) */}
      <AnimatePresence mode="wait">
        {viewState === "feed" ? (
          <motion.div
            key="feed"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            {/* 5. SEARCH & FILTER SECTION */}
            <div className="bg-zinc-950/40 border border-zinc-800/80 rounded-2xl p-4 flex flex-col lg:flex-row items-center justify-between gap-4">
              {/* Search Bar */}
              <div className="relative w-full lg:max-w-md">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search questions, topics, or usernames..."
                  className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-300 placeholder-zinc-500 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/40"
                  id="community-search-input"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Categories Scroll Rail */}
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-none w-full lg:w-auto py-1 justify-start lg:justify-end">
                {categories.map((cat) => {
                  const CatIcon = cat.icon;
                  const isSelected = selectedCategory === cat.name;
                  return (
                    <button
                      key={cat.name}
                      onClick={() => setSelectedCategory(cat.name)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition duration-150 shrink-0 cursor-pointer ${
                        isSelected 
                          ? "bg-indigo-600 border-indigo-500 text-white" 
                          : "bg-zinc-900 border-zinc-850 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700"
                      }`}
                    >
                      <CatIcon className="h-3.5 w-3.5" />
                      <span>{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 6. QUESTIONS FEED LIST */}
            <div className="space-y-4" id="community-questions-feed">
              {isDbLoading ? (
                <div className="p-16 text-center space-y-3 bg-zinc-900/20 border border-zinc-850 rounded-2xl">
                  <div className="w-10 h-10 border-4 border-zinc-850 border-t-indigo-500 rounded-full animate-spin mx-auto" />
                  <p className="text-zinc-400 text-xs">Loading community database...</p>
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="p-16 text-center space-y-4 bg-zinc-900/20 border border-zinc-850 rounded-2xl">
                  <div className="w-12 h-12 bg-zinc-800/40 border border-zinc-700/30 rounded-2xl flex items-center justify-center text-zinc-500 mx-auto">
                    <Search className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-zinc-300">No matches found</h3>
                    <p className="text-xs text-zinc-500 max-w-sm mx-auto">Try checking your spelling, removing search terms, or selecting another category filter.</p>
                  </div>
                </div>
              ) : (
                filteredPosts.map((post) => {
                  const CategoryIcon = getCategoryIcon(post.category);
                  const alreadyVoted = !!userVotedPostIds[post.id];
                  
                  return (
                    <div
                      key={post.id}
                      onClick={() => {
                        setSelectedPost(post);
                        setViewState("detail");
                      }}
                      className="group bg-zinc-900/20 hover:bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-5 md:p-6 transition duration-200 cursor-pointer flex gap-5 text-left items-start relative overflow-hidden"
                      id={`post-card-${post.id}`}
                    >
                      {/* Left: Upvotes module */}
                      <div className="flex flex-col items-center shrink-0">
                        <button
                          onClick={(e) => handleUpvotePost(post.id, e)}
                          className={`w-10 h-10 rounded-xl border flex flex-col items-center justify-center transition duration-150 cursor-pointer ${
                            alreadyVoted 
                              ? "bg-indigo-500/15 border-indigo-500 text-indigo-400 font-bold" 
                              : "bg-zinc-950 border-zinc-850 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700"
                          }`}
                          title={alreadyVoted ? "Remove upvote" : "Upvote question"}
                        >
                          <ThumbsUp className={`h-3.5 w-3.5 ${alreadyVoted ? "fill-indigo-400/20" : ""}`} />
                          <span className="text-[11px] leading-tight mt-0.5">{post.upvotes}</span>
                        </button>
                      </div>

                      {/* Right: Content details */}
                      <div className="flex-1 min-w-0 space-y-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wide uppercase ${getCategoryStyles(post.category)}`}>
                            <CategoryIcon className="h-2.5 w-2.5" />
                            {post.category}
                          </span>
                          <span className="text-[11px] text-zinc-500 font-medium">by <strong className="text-zinc-400 font-semibold">{post.username}</strong></span>
                          <span className="text-[10px] text-zinc-500">•</span>
                          <span className="text-[11px] text-zinc-500 font-mono">{new Date(post.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>
                        </div>

                        <h3 className="text-sm md:text-base font-bold text-white group-hover:text-indigo-400 transition leading-snug tracking-tight">
                          {post.title}
                        </h3>

                        <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2 pr-4">
                          {post.content}
                        </p>

                        <div className="flex items-center gap-4 pt-1.5 text-zinc-500 text-[11px] font-semibold">
                          <span className="flex items-center gap-1.5 hover:text-indigo-400 transition">
                            <MessageSquare className="h-3.5 w-3.5" />
                            {post.commentCount} replies
                          </span>
                          <span className="text-indigo-500/80 opacity-0 group-hover:opacity-100 transition duration-200 flex items-center gap-0.5 ml-auto font-bold">
                            View details
                            <ChevronRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        ) : (
          /* 7. DETAILED DISCUSSIONS VIEW */
          <motion.div
            key="detail"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.15 }}
            className="space-y-6 text-left"
          >
            {/* Back to feed header */}
            <button
              onClick={() => setViewState("feed")}
              className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white bg-zinc-900/50 hover:bg-zinc-800 border border-zinc-850 px-3.5 py-2 rounded-xl transition cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Forum Feed
            </button>

            {selectedPost && (
              <div className="space-y-6">
                {/* Main Post Card */}
                <div className="bg-zinc-950/30 border border-zinc-800/80 rounded-3xl p-6 md:p-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wide uppercase ${getCategoryStyles(selectedPost.category)}`}>
                      {selectedPost.category}
                    </span>
                    <span className="text-xs text-zinc-500 font-mono">
                      Posted on {new Date(selectedPost.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <h1 className="text-lg md:text-xl font-extrabold text-white tracking-tight leading-snug">
                    {selectedPost.title}
                  </h1>

                  <div className="flex items-center gap-2.5 pb-2 border-b border-zinc-850">
                    <div className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs text-zinc-300 font-bold">
                      {selectedPost.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-zinc-200">{selectedPost.username}</h4>
                      <p className="text-[10px] text-zinc-500">IELTS Preparation Candidate</p>
                    </div>
                  </div>

                  <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
                    {selectedPost.content}
                  </p>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={(e) => handleUpvotePost(selectedPost.id, e)}
                      className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold border transition duration-150 cursor-pointer ${
                        !!userVotedPostIds[selectedPost.id]
                          ? "bg-indigo-500/15 border-indigo-500 text-indigo-400"
                          : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>Upvoted ({selectedPost.upvotes})</span>
                    </button>

                    <span className="text-xs text-zinc-500 font-semibold flex items-center gap-1">
                      <MessageSquare className="h-3.5 w-3.5" />
                      {comments.length} replies
                    </span>
                  </div>
                </div>

                {/* Comments Section */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-white tracking-wider uppercase pl-2">
                    Discussion Replies ({comments.length})
                  </h3>

                  <div className="space-y-3.5 pl-2 md:pl-6 border-l border-zinc-850">
                    {comments.length === 0 ? (
                      <div className="p-8 text-center text-xs text-zinc-500 bg-zinc-900/10 border border-zinc-900 rounded-2xl">
                        No replies yet. Be the first to share your insights!
                      </div>
                    ) : (
                      comments.map((comment) => (
                        <div
                          key={comment.id}
                          className="bg-zinc-900/10 border border-zinc-850 rounded-2xl p-4 md:p-5 space-y-2 text-left"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-indigo-400">{comment.username}</span>
                              <span className="text-[10px] text-zinc-600 font-mono">{new Date(comment.createdAt).toLocaleDateString()}</span>
                            </div>
                            <span className="text-[10px] font-mono text-zinc-500">Reply #{comment.id.substring(0, 4)}</span>
                          </div>
                          <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap">
                            {comment.content}
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add a Reply form */}
                  <form onSubmit={handleAddCommentSubmit} className="bg-zinc-950/20 border border-zinc-800 p-4 md:p-5 rounded-2xl space-y-3">
                    <label className="block text-xs font-bold text-zinc-300 pl-1 text-left">
                      Add a Reply
                    </label>
                    <textarea
                      value={newCommentContent}
                      onChange={(e) => setNewCommentContent(e.target.value)}
                      placeholder="Share your experience, IELTS tips, or answer this question..."
                      rows={3}
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-300 placeholder-zinc-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                      maxLength={2000}
                    />
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-zinc-500">Maximum 2,000 characters. Use respectful, academic language.</span>
                      <button
                        type="submit"
                        className="px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500 rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5 rotate-45" />
                        Post Reply
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 8. NEW POST MODAL */}
      <AnimatePresence>
        {createModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCreateModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-3xl p-6 md:p-8 shadow-2xl space-y-5 text-left overflow-hidden"
              id="new-post-modal"
            >
              <div className="flex items-center justify-between pb-2 border-b border-zinc-850">
                <div className="flex items-center gap-2 text-indigo-400">
                  <Sparkles className="h-4.5 w-4.5" />
                  <h3 className="text-base font-extrabold text-white">Post a New Question</h3>
                </div>
                <button
                  onClick={() => setCreateModalOpen(false)}
                  className="p-1.5 text-zinc-500 hover:text-white rounded-lg hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreatePostSubmit} className="space-y-4 text-xs">
                {/* Category Select */}
                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-bold">Category Tab</label>
                  <select
                    value={newPostCategory}
                    onChange={(e) => setNewPostCategory(e.target.value as any)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-300 font-semibold focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="Speaking">🗣️ Speaking Discussion</option>
                    <option value="Writing">✍️ Writing Feedback</option>
                    <option value="Reading">📖 Reading Practice</option>
                    <option value="Listening">🎧 Listening Practice</option>
                    <option value="General">💡 General IELTS Prep</option>
                    <option value="Uzbekistan Study Groups">🇺🇿 Uzbekistan Study Groups</option>
                  </select>
                </div>

                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-bold">Question / Topic Title</label>
                  <input
                    type="text"
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    placeholder="E.g., How to structure body paragraphs for Task 2 double-question essays?"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-zinc-300 placeholder-zinc-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                    maxLength={150}
                    required
                  />
                  <span className="text-[10px] text-zinc-500 block text-right">{newPostTitle.length}/150 chars</span>
                </div>

                {/* Content */}
                <div className="space-y-1.5">
                  <label className="text-zinc-400 font-bold">Details & Discussion Content</label>
                  <textarea
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    placeholder="Explain what help you need. Feel free to paste sentences you want proofread, describe speaking cue cards you want partners for, or detail questions from mocks."
                    rows={6}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 text-zinc-300 placeholder-zinc-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20"
                    maxLength={5000}
                    required
                  />
                  <span className="text-[10px] text-zinc-500 block text-right">{newPostContent.length}/5,000 chars</span>
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-850">
                  <button
                    type="button"
                    onClick={() => setCreateModalOpen(false)}
                    className="px-4 py-2 bg-transparent text-zinc-400 hover:text-white font-bold hover:bg-zinc-900 border border-zinc-850 rounded-xl transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-500 font-bold rounded-xl transition shadow-lg shadow-indigo-950/20"
                  >
                    Publish Question
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
