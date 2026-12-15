'use client';

import { useEffect, useRef, useState } from 'react';
import AsciiCatAvatar from './AsciiCatAvatar';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
const resolveHref = (raw) => (raw && raw.startsWith('/') ? `${basePath}${raw}` : raw);

function Icon({ name }) {
  const paths = {
    heart: <path d="M20.8 4.7a5.4 5.4 0 0 0-7.6 0L12 5.9l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.5 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z" />,
    comment: <path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.6 8.6 0 0 1-3.5-.7L4 20l1.4-3.8A7.2 7.2 0 0 1 4 11.5 7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z" />,
    repost: <path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3" />,
    save: <path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-4-6 4V4.8Z" />,
    share: <path d="M14 4h6v6m-.5-5.5L10 14M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export default function PostWrapper({ post, children, active = true, feedIndex, swipeDirection = null }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [reposted, setReposted] = useState(false);
  const [commentOpen, setCommentOpen] = useState(false);
  const [comment, setComment] = useState('');
  const [commentsAdded, setCommentsAdded] = useState([]);
  const [shareFeedback, setShareFeedback] = useState(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const [captionOverflow, setCaptionOverflow] = useState(false);
  const articleRef = useRef(null);
  const captionRef = useRef(null);
  const moreRef = useRef(null);
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;
    const observer = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { rootMargin: '120px 0px', threshold: 0.08 });
    observer.observe(article);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const captionElement = captionRef.current;
    if (!captionElement || captionExpanded) return undefined;
    const measureOverflow = () => {
      const isMobileFeed = window.matchMedia('(max-width: 700px), (max-height: 500px) and (pointer: coarse)').matches;
      setCaptionOverflow(isMobileFeed && captionElement.scrollHeight > captionElement.clientHeight + 2);
    };
    measureOverflow();
    const observer = new ResizeObserver(measureOverflow);
    observer.observe(captionElement);
    window.addEventListener('resize', measureOverflow, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measureOverflow);
    };
  }, [captionExpanded, post.caption]);

  useEffect(() => {
    if (!moreOpen) return undefined;
    function closeOnOutsideClick(event) {
      if (!moreRef.current?.contains(event.target)) setMoreOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setMoreOpen(false);
    }
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [moreOpen]);

  useEffect(() => () => window.clearTimeout(feedbackTimerRef.current), []);

  function announceShare(message, url = '') {
    setShareFeedback({ message, url });
    window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setShareFeedback(null), url ? 9000 : 2600);
  }

  async function share() {
    const url = new URL(`${basePath}/experience/`, window.location.origin);
    url.searchParams.set('style', 'dope');
    url.hash = post.id;
    setMoreOpen(false);

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: post.projectName || post.trackTitle || post.author || 'ONEDOPEA',
          text: post.caption || '',
          url: url.href,
        });
        return;
      } catch (error) {
        if (error?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url.href);
      announceShare('Ссылка на пост скопирована');
    } catch {
      announceShare('Нажмите на ссылку и выберите «Копировать»', url.href);
    }
  }

  function scrollDopeTop(event) {
    const stage = document.getElementById('page-dope');
    if (stage) {
      event.preventDefault();
      stage.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  return (
    <article
      className={`post-card stage-item${swipeDirection ? ` feed-card-enter-${swipeDirection}` : ''}`}
      id={post.id}
      ref={articleRef}
      data-frag="panel"
      data-visible={isVisible ? 'true' : 'false'}
      data-feed-index={feedIndex}
    >
      <header className="post-head">
        <a className="mini-avatar" href="#top" onClick={scrollDopeTop} data-frag="dot" aria-label="Профиль ONEDOPEA">
          <AsciiCatAvatar mini active={active && isVisible} />
        </a>
        <div className="post-author" data-frag="lines"><strong>{post.author}</strong><span>{post.date}</span></div>
        <div className="post-more" ref={moreRef}>
          <button
            className="more-button"
            type="button"
            aria-label="Другие действия"
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((open) => !open)}
          >•••</button>
          {moreOpen && (
            <div className="post-more-menu" role="menu">
              <button className="post-more-menu-item" type="button" role="menuitem" onClick={share}>
                <Icon name="share" /> Поделиться
              </button>
            </div>
          )}
        </div>
      </header>
      {shareFeedback && (
        <div className="post-share-feedback" role="status" aria-live="polite">
          <span>{shareFeedback.message}</span>
          {shareFeedback.url && <input aria-label="Ссылка на публикацию" value={shareFeedback.url} readOnly onClick={(event) => event.currentTarget.select()} />}
        </div>
      )}
      <div className="post-media">{children}</div>
      <div className="social-row" aria-label="Действия с публикацией">
        <button className={liked ? 'social-action active' : 'social-action'} onClick={() => setLiked(!liked)} aria-label={liked ? 'Убрать лайк' : 'Поставить лайк'}><Icon name="heart" /><span>{post.likes + (liked ? 1 : 0)}</span></button>
        <button className="social-action" onClick={() => setCommentOpen(!commentOpen)} aria-label="Комментарии"><Icon name="comment" /><span>{post.comments + commentsAdded.length}</span></button>
        <button className={reposted ? 'social-action active' : 'social-action'} onClick={() => setReposted(!reposted)} aria-label="Репост"><Icon name="repost" /><span>{post.reposts + (reposted ? 1 : 0)}</span></button>
        <button className="social-action share-action" type="button" onClick={share} aria-label="Поделиться постом"><Icon name="share" /></button>
        <button className={saved ? 'social-action save-action active' : 'social-action save-action'} onClick={() => setSaved(!saved)} aria-label={saved ? 'Убрать из сохранённого' : 'Сохранить'}><Icon name="save" /></button>
      </div>
      <div className="post-copy">
        <div ref={captionRef} className={`post-caption${captionExpanded ? '' : ' is-clamped'}`} data-frag="lines"><strong>{post.author}</strong> {post.caption}</div>
        {(captionOverflow || captionExpanded) && <button className="caption-expand" type="button" aria-expanded={captionExpanded} onClick={() => setCaptionExpanded((expanded) => !expanded)}>{captionExpanded ? 'Свернуть' : 'Раскрыть полностью'}</button>}
        {post.tags?.length > 0 && <div className="post-tags">{post.tags.map((tag) => <a key={tag} href={`#tag-${tag}`}>#{tag}</a>)}</div>}
        {(post.links || (post.href ? [{ label: post.action, url: post.href }] : [])).length > 0 && <div className="post-outlinks">{(post.links || [{ label: post.action, url: post.href }]).map((link) => <a className="post-outlink" data-frag="chip" href={resolveHref(link.url)} key={link.url} target="_blank" rel="noreferrer">{link.label} <span>↗</span></a>)}</div>}
        {commentsAdded.map((text, index) => <p className="local-comment" key={`${post.id}-comment-${index}`}><strong>Вы</strong> {text}</p>)}
        {commentOpen && <form className="comment-form" onSubmit={(event) => { event.preventDefault(); if (comment.trim()) { setCommentsAdded((items) => [...items, comment.trim()]); setComment(''); setCommentOpen(false); } }}><input value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Добавить комментарий…" aria-label="Комментарий" /><button type="submit" disabled={!comment.trim()}>Опубликовать</button></form>}
      </div>
    </article>
  );
}
