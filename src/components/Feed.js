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
  const [pendingSwipeIndex, setPendingSwipeIndex] = useState(null);
  const sentinel = useRef(null);
  const feedRef = useRef(null);
  const swipeStartRef = useRef(null);
  const countRef = useRef(count);
  countRef.current = count;
  const projectsCount = posts.filter((post) => post.featuredProject).length || 7;

  useEffect(() => {
    if (!sentinel.current || count >= posts.length) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setCount((current) => Math.min(posts.length, current + 3));
      },
      { rootMargin: '300px' },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [count, posts.length]);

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
      swipeStartRef.current = { x: touch.clientX, y: touch.clientY, card, isVerticalSwipe: false };
    }

    function onTouchMove(event) {
      const start = swipeStartRef.current;
      if (!start || !event.touches.length) return;
      const touch = event.touches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (!start.isVerticalSwipe && Math.abs(dy) >= 58 && Math.abs(dy) > Math.abs(dx) * 1.2) {
        start.isVerticalSwipe = true;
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
      if (Math.abs(dy) < 58 || Math.abs(dy) < Math.abs(dx) * 1.2) return;
      if (event.cancelable) event.preventDefault();

      const cards = Array.from(feed.querySelectorAll('.post-card'));
      const currentIndex = cards.indexOf(start.card);
      if (currentIndex < 0) return;
      const targetIndex = currentIndex + (dy < 0 ? 1 : -1);
      if (targetIndex < 0) {
        stage.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (targetIndex < cards.length) {
        scrollToElement(cards[targetIndex]);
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
  }, [posts.length]);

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
        {posts.slice(0, count).map((post) => (
          <PostWrapper post={post} key={post.id} active={active}>
            <PostMedia post={post} />
          </PostWrapper>
        ))}
        <div className="feed-end" ref={sentinel}>
          {count < posts.length ? (
            <span className="loading-orb" />
          ) : (
            <span>Вы дошли до текущего края вселенной · скоро будут новые посты</span>
          )}
        </div>
      </section>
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
