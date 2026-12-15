'use client';

import { useEffect, useRef, useState } from 'react';
import { demoPosts } from '@/data/posts';
import BioHeader from './BioHeader';
import PostWrapper from './PostWrapper';
import AudioPost from './AudioPost';
import VideoPost from './VideoPost';
import SvgPost from './SvgPost';
import ProjectArtwork from './ProjectArtwork';

function PostMedia({ post }) {
  if (post.type === 'audio') return <AudioPost post={post} />;
  if (post.type === 'video') return <VideoPost post={post} />;
  if (post.type === 'svg') return <SvgPost markup={post.svgMarkup || post.svg_markup} />;
  return <ProjectArtwork post={post} />;
}

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

export default function Feed({ onChooseStyle, posts = demoPosts, active = true }) {
  const [count, setCount] = useState(4);
  const [activePostIndex, setActivePostIndex] = useState(0);
  const [mobileCardMode, setMobileCardMode] = useState(false);
  const [swipeHintVisible, setSwipeHintVisible] = useState(false);
  const [swipeDirection, setSwipeDirection] = useState(null);
  const [pendingSwipeIndex, setPendingSwipeIndex] = useState(null);
  const sentinel = useRef(null);
  const feedRef = useRef(null);
  const swipeStartRef = useRef(null);
  const countRef = useRef(count);
  countRef.current = count;
  const projectsCount = posts.filter((post) => post.featuredProject).length || 7;

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 700px), (max-height: 500px) and (pointer: coarse)');
    const updateMode = () => setMobileCardMode(mediaQuery.matches);
    updateMode();
    mediaQuery.addEventListener?.('change', updateMode);
    return () => mediaQuery.removeEventListener?.('change', updateMode);
  }, []);

  useEffect(() => {
    if (!mobileCardMode) {
      setSwipeHintVisible(false);
      return undefined;
    }
    setSwipeHintVisible(true);
    const timer = window.setTimeout(() => setSwipeHintVisible(false), 6500);
    return () => window.clearTimeout(timer);
  }, [mobileCardMode]);

  useEffect(() => {
    if (mobileCardMode || !sentinel.current || count >= posts.length) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setCount((current) => Math.min(posts.length, current + 3));
      },
      { rootMargin: '300px' },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [count, mobileCardMode, posts.length]);

  useEffect(() => {
    const feed = feedRef.current;
    const stage = feed?.closest('.page-stage');
    if (!feed || !stage) return undefined;

    function scrollToElement(element) {
      const stageBounds = stage.getBoundingClientRect();
      const elementBounds = element.getBoundingClientRect();
      stage.scrollTo({
        top: Math.max(0, stage.scrollTop + elementBounds.top - stageBounds.top - 12),
        behavior: 'smooth',
      });
    }

    function onTouchStart(event) {
      if (event.touches.length !== 1) {
        swipeStartRef.current = null;
        return;
      }
      const target = event.target instanceof Element ? event.target : null;
      const card = target?.closest('.post-card');
      if (!card || target.closest('a,button,input,textarea,select,canvas,audio,[role="button"],[role="slider"],.post-more-menu')) {
        swipeStartRef.current = null;
        return;
      }
      const touch = event.touches[0];
      swipeStartRef.current = {
        x: touch.clientX,
        y: touch.clientY,
        card,
        cardScrollTop: card.scrollTop,
        isVerticalSwipe: false,
        isCardScroll: false,
      };
    }

    function onTouchMove(event) {
      const start = swipeStartRef.current;
      if (!start || !event.touches.length) return;
      const touch = event.touches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (!start.isVerticalSwipe && !start.isCardScroll && Math.abs(dy) >= 58 && Math.abs(dy) > Math.abs(dx) * 1.2) {
        const maxCardScroll = start.card.scrollHeight - start.card.clientHeight;
        const canScrollCard = mobileCardMode && maxCardScroll > 2 && (dy < 0
          ? start.cardScrollTop < maxCardScroll - 2
          : start.cardScrollTop > 2);
        start.isCardScroll = canScrollCard;
        start.isVerticalSwipe = !canScrollCard;
      }
      if (start.isVerticalSwipe && event.cancelable) event.preventDefault();
    }

    function onTouchEnd(event) {
      const start = swipeStartRef.current;
      swipeStartRef.current = null;
      if (!start || !event.changedTouches.length) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (Math.abs(dy) < 58 || Math.abs(dy) < Math.abs(dx) * 1.2 || start.isCardScroll) return;
      if (mobileCardMode) {
        const maxCardScroll = start.card.scrollHeight - start.card.clientHeight;
        const canScrollCard = maxCardScroll > 2 && (dy < 0
          ? start.cardScrollTop < maxCardScroll - 2
          : start.cardScrollTop > 2);
        if (canScrollCard) return;
      }
      if (event.cancelable) event.preventDefault();

      const currentIndex = Number(start.card.dataset.feedIndex);
      if (!Number.isFinite(currentIndex)) return;
      const targetIndex = currentIndex + (dy < 0 ? 1 : -1);
      if (mobileCardMode) {
        if (targetIndex < 0 || targetIndex >= posts.length) return;
        setSwipeDirection(dy < 0 ? 'next' : 'previous');
        setSwipeHintVisible(false);
        setActivePostIndex(targetIndex);
        setCount((current) => Math.max(current, targetIndex + 1));
        return;
      }
      if (targetIndex < 0) {
        stage.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const targetCard = feed.querySelector(`[data-feed-index="${targetIndex}"]`);
      if (targetCard) {
        scrollToElement(targetCard);
        return;
      }
      if (countRef.current < posts.length) {
        setPendingSwipeIndex(targetIndex);
        setCount((current) => Math.min(posts.length, Math.max(current, targetIndex + 1)));
        return;
      }
      const footer = feed.querySelector('.feed-footer');
      if (footer) scrollToElement(footer);
    }

    function onTouchCancel() {
      swipeStartRef.current = null;
    }

    feed.addEventListener('touchstart', onTouchStart, { passive: true });
    feed.addEventListener('touchmove', onTouchMove, { passive: false });
    feed.addEventListener('touchend', onTouchEnd, { passive: false });
    feed.addEventListener('touchcancel', onTouchCancel, { passive: true });
    return () => {
      feed.removeEventListener('touchstart', onTouchStart);
      feed.removeEventListener('touchmove', onTouchMove);
      feed.removeEventListener('touchend', onTouchEnd);
      feed.removeEventListener('touchcancel', onTouchCancel);
    };
  }, [mobileCardMode, posts.length]);

  useEffect(() => {
    if (pendingSwipeIndex === null) return;
    const feed = feedRef.current;
    const stage = feed?.closest('.page-stage');
    const target = feed?.querySelectorAll('.post-card')[pendingSwipeIndex];
    if (!feed || !stage || !target) return;
    const stageBounds = stage.getBoundingClientRect();
    const targetBounds = target.getBoundingClientRect();
    stage.scrollTo({ top: Math.max(0, stage.scrollTop + targetBounds.top - stageBounds.top - 12), behavior: 'smooth' });
    setPendingSwipeIndex(null);
  }, [count, pendingSwipeIndex]);

  useEffect(() => {
    function revealHashTarget() {
      const rawHash = window.location.hash;
      if (!rawHash || rawHash.length <= 1 || rawHash === '#top') return;
      const targetId = decodeURIComponent(rawHash.slice(1));
      const idx = posts.findIndex((item) => item.id === targetId);
      if (idx === -1) return;
      setCount((current) => Math.max(current, idx + 1));
      if (window.matchMedia('(max-width: 700px), (max-height: 500px) and (pointer: coarse)').matches) setActivePostIndex(idx);
      window.setTimeout(() => {
        window.requestAnimationFrame(() => {
          const target = document.getElementById(targetId);
          if (!target) return;
          const scrollContainer = target.closest('.page-stage');
          if (scrollContainer) {
            const top = scrollContainer.scrollTop + target.getBoundingClientRect().top - scrollContainer.getBoundingClientRect().top - 12;
            scrollContainer.scrollTo({ top, behavior: 'smooth' });
          } else {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      }, 0);
    }

    revealHashTarget();
    window.addEventListener('hashchange', revealHashTarget);
    return () => window.removeEventListener('hashchange', revealHashTarget);
  }, [posts]);

  return (
    <main className="feed-page" ref={feedRef}>
      <BioHeader
        postsCount={posts.length}
        projectsCount={projectsCount}
        onChooseStyle={onChooseStyle}
        active={active}
      />
      <section className="feed-column" aria-label="Лента публикаций">
        {(mobileCardMode
          ? posts.slice(activePostIndex, activePostIndex + 1).map((post, index) => ({ post, index: activePostIndex }))
          : posts.slice(0, count).map((post, index) => ({ post, index })))
          .map(({ post, index }) => (
            <PostWrapper
              post={post}
              feedIndex={index}
              key={post.id}
              active={active}
              swipeDirection={mobileCardMode ? swipeDirection : null}
            >
              <PostMedia post={post} />
            </PostWrapper>
          ))}
        {!mobileCardMode && <div className="feed-end" ref={sentinel}>
          {count < posts.length ? (
            <span className="loading-orb" />
          ) : (
            <span>Вы дошли до текущего края вселенной · скоро будут новые посты</span>
          )}
        </div>}
      </section>
      <div
        className={`feed-swipe-hint${swipeHintVisible && mobileCardMode ? ' is-visible' : ''}`}
        role="status"
        aria-hidden={!swipeHintVisible || !mobileCardMode}
      >
        <span className="feed-swipe-hint-arrows" aria-hidden="true"><i>↑</i><i>↓</i></span>
        <span><strong>Проведите вверх или вниз</strong><small>чтобы листать карточки</small></span>
      </div>
      <footer className="feed-footer">
        <span>ONEDOPEA</span>
        <a href={`${basePath}/EX/index.html`}>EX ↗</a>
        <a href="https://github.com/visiontripin" target="_blank" rel="noreferrer">GitHub ↗</a>
        <a href="https://t.me/onedopea" target="_blank" rel="noreferrer">Telegram ↗</a>
        <a href={`${basePath}/admin/`}>Админ-панель</a>
      </footer>
    </main>
  );
}
