import { useEffect } from "react";

export function useLockBodyScroll(locked = true) {
  useEffect(() => {
    if (!locked) return;

    const { body, documentElement: html } = document;
    const scrollY = window.scrollY;
    const scrollbarW = window.innerWidth - html.clientWidth;

    const prev = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
      paddingRight: body.style.paddingRight,
      htmlOverscroll: html.style.overscrollBehavior,
    };

    body.style.overflow = "hidden";
    body.style.position = "fixed"; // chặn cuộn nền trên iOS
    body.style.top = `-${scrollY}px`; // giữ nguyên vị trí cuộn
    body.style.width = "100%";
    if (scrollbarW > 0) body.style.paddingRight = `${scrollbarW}px`; // tránh nhảy layout
    html.style.overscrollBehavior = "none";

    return () => {
      body.style.overflow = prev.overflow;
      body.style.position = prev.position;
      body.style.top = prev.top;
      body.style.width = prev.width;
      body.style.paddingRight = prev.paddingRight;
      html.style.overscrollBehavior = prev.htmlOverscroll;
      window.scrollTo(0, scrollY); // trả lại vị trí cuộn cũ
    };
  }, [locked]);
}
