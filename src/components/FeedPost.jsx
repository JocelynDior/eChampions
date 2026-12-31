import { useState, useRef } from "react";
import { useAdmin } from "../context/AdminContext";
import { formatTimestamp } from "../utils/formatters";
import { extractYoutubeId } from "../utils/imgUpload";
import { db, PATHS } from "../firebase";
import { ref, push } from "firebase/database";

export default function FeedPost({ post, onLike, onDelete, onEdit, likedPosts = new Set() }) {
  const { isAdmin, manager } = useAdmin();
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [postingComment, setPostingComment] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const trackRef = useRef(null);

  const media = post.media
    ? post.media.filter(m => m && m.url)
    : post.imageUrl
    ? [{ type: "image", url: post.imageUrl }]
    : [];

  const liked = likedPosts.has(post.id);
  const likeCount = post.likes || 0;
  const commentCount = post.comments ? Object.keys(post.comments).length : 0;

  const authUsername = isAdmin ? "Admin" : (manager?.username || "");
  const authAvatar = manager?.profilePhoto
    || `https://ui-avatars.com/api/?name=${(authUsername[0] || "A")}&background=C81218&color=fff`;

  async function handlePostComment() {
    if (!commentInput.trim()) return;
    setPostingComment(true);
    try {
      await push(ref(db, `${PATHS.posts}/${post.id}/comments`), {
        username: authUsername,
        userAvatar: authAvatar,
        text: commentInput.trim(),
        timestamp: Date.now(),
      });
      setCommentInput("");
    } catch (e) {
      console.error(e);
    }
    setPostingComment(false);
  }

  // Instagram-style swipe: the track scrolls horizontally and snaps one slide at a time.
  // The dots and the 1/N counter follow the scroll position.
  function handleTrackScroll(e) {
    const el = e.currentTarget;
    if (!el.clientWidth) return;
    const idx = Math.max(0, Math.min(media.length - 1, Math.round(el.scrollLeft / el.clientWidth)));
    if (idx !== slideIdx) setSlideIdx(idx);
  }

  function goToSlide(i) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  function renderMedia(item) {
    if (!item || !item.url) return null;
    if (item.type === "video") {
      const ytId = extractYoutubeId(item.url);
      if (ytId) return (
        <iframe
          style={{ width: "100%", aspectRatio: "16/9", border: "none", display: "block" }}
          src={`https://www.youtube.com/embed/${ytId}`}
          allowFullScreen
        />
      );
      return <video controls src={item.url} style={{ width: "100%", height: "auto", background: "#000", display: "block" }} />;
    }
    return <img src={item.url} alt="" style={{ width: "100%", height: "auto", display: "block", background: "#000" }} />;
  }

  return (
    <div style={{
      background: "var(--card)",
      backdropFilter: "blur(14px)",
      WebkitBackdropFilter: "blur(14px)",
      borderBottom: "1px solid var(--line)",
      marginBottom: 0,
      animation: "fadeInUp 0.35s ease",
    }}>

      {/* Header row */}
      <div style={{ padding: "18px 20px 12px", display: "flex", alignItems: "flex-start", gap: "16px" }}>
        <img
          src={post.userAvatar}
          alt=""
          style={{ width: "44px", height: "44px", borderRadius: "50%", border: "2px solid var(--accent)", objectFit: "cover", flexShrink: 0 }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <span style={{ color: "var(--text)", fontWeight: 700, fontSize: "1.04rem" }}>{post.username}</span>
            {post.verified && (
              <svg width="24" height="24" viewBox="0 0 24 24">
                <path fill="var(--accent)" d="M12 2l2.4 3.2L18 4l-.8 3.8L21 10l-2.8 2 .8 3.8-3.6-1.2L12 18l-3.4-3.4-3.6 1.2.8-3.8L3 10l3.8-2.2L6 4l3.6 1.2z" />
              </svg>
            )}
            <span style={{ color: "var(--text)", fontSize: "0.90rem" }}>&middot; {formatTimestamp(post.timestamp)}</span>
          </div>

          {/* Caption for text-only / caption posts */}
          {media.length === 0 && post.caption && (
            <div style={{ color: "var(--text)", fontSize: "1.07rem", lineHeight: 1.5, marginTop: "8px", wordBreak: "break-word" }}>
              {post.caption}
            </div>
          )}
        </div>

        {/* 3-dot menu */}
        {isAdmin && (
          <div style={{ position: "relative", flexShrink: 0 }}>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              style={{ background: "none", border: "none", color: "var(--text)", fontSize: "0.99rem", cursor: "pointer", padding: "4px 8px", lineHeight: 1 }}
            >
              &bull;&bull;&bull;
            </button>
            {menuOpen && (
              <div style={{
                position: "absolute", right: 0, top: "100%",
                background: "var(--card)", border: "1px solid var(--line)",
                borderRadius: "14px", minWidth: "160px", zIndex: 10,
                overflow: "hidden", animation: "fadeIn 0.15s ease",
              }}>
                <div
                  onClick={() => { onEdit(post); setMenuOpen(false); }}
                  style={{ padding: "16px 20px", color: "var(--text)", cursor: "pointer", fontSize: "1.1rem" }}
                  onMouseOver={e => e.currentTarget.style.background = "var(--line)"}
                  onMouseOut={e => e.currentTarget.style.background = "transparent"}
                >Edit</div>
                <div
                  onClick={() => { onDelete(post.id); setMenuOpen(false); }}
                  style={{ padding: "16px 20px", color: "#ff6b6b", cursor: "pointer", fontSize: "1.1rem" }}
                  onMouseOver={e => e.currentTarget.style.background = "rgba(255,0,0,0.12)"}
                  onMouseOut={e => e.currentTarget.style.background = "transparent"}
                >Delete</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Media: horizontal swipe (scroll-snap), one slide per image/video */}
      {media.length > 0 && (
        <>
          <div style={{ position: "relative", background: "#000", width: "100%" }}>
            <div
              ref={trackRef}
              className="feed-swipe-track"
              onScroll={handleTrackScroll}
              style={{
                display: "flex", width: "100%",
                overflowX: media.length > 1 ? "auto" : "hidden",
                scrollSnapType: "x mandatory",
                WebkitOverflowScrolling: "touch",
                scrollbarWidth: "none", msOverflowStyle: "none",
                overscrollBehaviorX: "contain",
              }}
            >
              {media.map((item, i) => (
                <div
                  key={i}
                  style={{
                    flex: "0 0 100%", width: "100%", minWidth: 0,
                    scrollSnapAlign: "start", scrollSnapStop: "always",
                    display: "flex", alignItems: "center", justifyContent: "center", background: "#000",
                  }}
                >
                  <div style={{ width: "100%" }}>{renderMedia(item)}</div>
                </div>
              ))}
            </div>

            {/* Instagram-style counter top-right */}
            {media.length > 1 && (
              <div style={{
                position: "absolute", top: "12px", right: "12px",
                background: "rgba(0,0,0,0.6)",
                backdropFilter: "blur(6px)",
                color: "var(--text)", fontSize: "1.1rem", fontWeight: 700,
                padding: "4px 12px", borderRadius: "20px",
                letterSpacing: "0.5px", pointerEvents: "none",
              }}>
                {slideIdx + 1}/{media.length}
              </div>
            )}

            {/* Dot indicators */}
            {media.length > 1 && (
              <div style={{ position: "absolute", bottom: "10px", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "6px", padding: "4px 8px", borderRadius: "12px", background: "rgba(0,0,0,0.35)" }}>
                {media.map((_, i) => (
                  <span
                    key={i}
                    onClick={() => goToSlide(i)}
                    style={{ width: "8px", height: "8px", borderRadius: "50%", background: i === slideIdx ? "var(--accent)" : "var(--text)", display: "block", transition: "background 0.2s", cursor: "pointer" }}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Caption below image */}
          {post.caption && (
            <div style={{ padding: "12px 20px 6px", color: "var(--text)", fontSize: "1.04rem", lineHeight: 1.5, wordBreak: "break-word" }}>
              <span style={{ color: "var(--text)", fontWeight: 700 }}>{post.username} </span>
              {post.caption}
            </div>
          )}
        </>
      )}

      {/* Action bar */}
      <div style={{ padding: "12px 20px 16px", display: "flex", alignItems: "center", gap: "0" }}>
        {/* Like */}
        <button
          onClick={() => onLike(post.id)}
          style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", padding: "6px 16px 6px 0", transition: "transform 0.15s" }}
          onMouseOver={e => e.currentTarget.style.transform = "scale(1.1)"}
          onMouseOut={e => e.currentTarget.style.transform = "scale(1)"}
        >
          <svg width="56" height="56" viewBox="0 0 24 24" fill={liked ? "var(--accent)" : "none"}>
            <path d="M16.792 3.904A4.989 4.989 0 0121.5 9.122c0 3.072-2.652 4.959-5.197 7.222-2.512 2.243-3.865 3.469-4.303 3.752-.477-.309-2.143-1.823-4.303-3.752C5.141 14.072 2.5 12.167 2.5 9.122a4.989 4.989 0 014.708-5.218 4.21 4.21 0 013.675 1.941c.84 1.175.98 1.763 1.12 1.763s.278-.588 1.11-1.766a4.17 4.17 0 013.679-1.938z"
              stroke="var(--accent)" strokeWidth="2" />
          </svg>
          {likeCount > 0 && <span style={{ color: "var(--text)", fontSize: "0.94rem" }}>{likeCount}</span>}
        </button>

        {/* Comment */}
        <button
          onClick={() => setShowComments(!showComments)}
          style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", padding: "6px 16px", transition: "transform 0.15s" }}
          onMouseOver={e => e.currentTarget.style.transform = "scale(1.1)"}
          onMouseOut={e => e.currentTarget.style.transform = "scale(1)"}
        >
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
            <path d="M20.656 17.008a9.993 9.993 0 10-3.59 3.615L22 22z" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          {commentCount > 0 && <span style={{ color: "var(--text)", fontSize: "0.94rem" }}>{commentCount}</span>}
        </button>

        {/* Share */}
        <button
          onClick={() => {
            if (navigator.share) {
              navigator.share({ title: post.username, text: post.caption, url: window.location.href }).catch(() => {});
            } else {
              navigator.clipboard?.writeText(window.location.href);
            }
          }}
          style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", padding: "6px 16px", transition: "transform 0.15s" }}
          onMouseOver={e => e.currentTarget.style.transform = "scale(1.1)"}
          onMouseOut={e => e.currentTarget.style.transform = "scale(1)"}
        >
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none">
            <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v13" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* Comments section */}
      {showComments && (
        <div style={{ padding: "0 20px 18px", borderTop: "1px solid var(--line)" }}>

          {/* Comment input */}
          {(isAdmin || manager) && (
            <div style={{ display: "flex", gap: "12px", alignItems: "center", padding: "14px 0", borderBottom: "1px solid var(--card)" }}>
              <img
                src={authAvatar}
                alt=""
                style={{ width: "36px", height: "36px", borderRadius: "50%", border: "1.5px solid var(--line)", objectFit: "cover", flexShrink: 0 }}
              />
              <input
                value={commentInput}
                onChange={e => setCommentInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handlePostComment(); } }}
                placeholder="Add a comment..."
                style={{
                  flex: 1, background: "var(--card)",
                  border: "1px solid var(--line)", borderRadius: "24px",
                  color: "var(--text)", fontSize: "0.83rem", padding: "10px 18px",
                  outline: "none", fontFamily: "inherit",
                }}
              />
              <button
                onClick={handlePostComment}
                disabled={postingComment || !commentInput.trim()}
                style={{
                  background: commentInput.trim() ? "var(--accent)" : "var(--line)",
                  border: "none", borderRadius: "20px", color: "var(--text)",
                  fontWeight: 700, fontSize: "0.72rem", padding: "10px 20px",
                  cursor: commentInput.trim() ? "pointer" : "default",
                  transition: "all 0.2s", whiteSpace: "nowrap",
                }}
              >
                {postingComment ? "..." : "Post"}
              </button>
            </div>
          )}

          {/* Existing comments */}
          {post.comments && Object.values(post.comments).length > 0 ? (
            Object.values(post.comments)
              .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
              .map((c, i) => (
                <div key={i} style={{ padding: "12px 0", borderBottom: "1px solid var(--card)", display: "flex", gap: "12px", alignItems: "flex-start" }}>
                  <img
                    src={c.userAvatar || `https://ui-avatars.com/api/?name=${c.username?.[0]}&background=C81218&color=fff`}
                    alt=""
                    style={{ width: "44px", height: "44px", borderRadius: "50%", border: "1.5px solid var(--line)", objectFit: "cover", flexShrink: 0 }}
                  />
                  <div>
                    <span style={{ color: "var(--text)", fontWeight: 700, fontSize: "0.97rem" }}>{c.username} </span>
                    <span style={{ color: "var(--text)", fontSize: "0.97rem" }}>{c.text}</span>
                    {c.timestamp && <div style={{ color: "var(--text)", fontSize: "0.83rem", marginTop: "4px" }}>{formatTimestamp(c.timestamp)}</div>}
                  </div>
                </div>
              ))
          ) : (
            <div style={{ color: "var(--text)", fontSize: "0.94rem", padding: "14px 0" }}>No comments yet. Be the first!</div>
          )}
        </div>
      )}

      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .feed-swipe-track::-webkit-scrollbar { display: none; height: 0; }
      `}</style>
    </div>
  );
}
