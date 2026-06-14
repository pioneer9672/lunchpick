import { useCallback, useEffect, useMemo, useRef, useState } from "react";

function CardSwiper({ items, renderCard, getKey, className = "", resetSignal = 0 }) {
  const stackRef = useRef(null);
  const isSwiping = useRef(false);
  const startX = useRef(0);
  const currentX = useRef(0);
  const frameId = useRef(null);
  const itemKeySignature = useMemo(() => items.map((item) => getKey(item)).join("|"), [items, getKey]);
  const itemCount = items.length;
  const [cardOrder, setCardOrder] = useState(() => items.map((_, index) => index));

  useEffect(() => {
    setCardOrder(Array.from({ length: itemCount }, (_, index) => index));
  }, [itemKeySignature, itemCount, resetSignal]);

  const getCards = useCallback(() => {
    if (!stackRef.current) return [];
    return [...stackRef.current.querySelectorAll(".swipe-card")];
  }, []);

  const getActiveCard = useCallback(() => getCards()[0] || null, [getCards]);

  const updatePositions = useCallback(() => {
    getCards().forEach((card, index) => {
      card.style.setProperty("--i", String(index));
      card.style.setProperty("--swipe-x", "0px");
      card.style.setProperty("--swipe-rotate", "0deg");
      card.style.opacity = "1";
      card.style.transition = "";
    });
  }, [getCards]);

  const applySwipeStyles = useCallback(
    (deltaX) => {
      const card = getActiveCard();
      if (!card) return;
      card.style.setProperty("--swipe-x", `${deltaX}px`);
      card.style.setProperty("--swipe-rotate", `${deltaX * 0.08}deg`);
      card.style.opacity = String(1 - Math.min(Math.abs(deltaX) / 180, 1) * 0.45);
    },
    [getActiveCard]
  );

  const advanceCard = useCallback(() => {
    setCardOrder((current) => {
      if (current.length < 1) return current;
      return current.slice(1);
    });
  }, []);

  const rotateCard = useCallback(
    (direction = 1) => {
      const card = getActiveCard();
      if (card) {
        card.style.transition = "transform 260ms ease, opacity 260ms ease";
        card.style.setProperty("--swipe-x", `${direction * 360}px`);
        card.style.setProperty("--swipe-rotate", `${direction * 16}deg`);
        card.style.opacity = "0";
      }

      window.setTimeout(() => {
        advanceCard();
      }, 260);
    },
    [advanceCard, getActiveCard]
  );

  const handleEnd = useCallback(() => {
    if (!isSwiping.current) return;
    if (frameId.current) {
      cancelAnimationFrame(frameId.current);
      frameId.current = null;
    }

    const deltaX = currentX.current - startX.current;
    if (Math.abs(deltaX) > 50) {
      rotateCard(Math.sign(deltaX) || 1);
    } else {
      applySwipeStyles(0);
    }

    isSwiping.current = false;
    startX.current = 0;
    currentX.current = 0;
  }, [applySwipeStyles, rotateCard]);

  const handleStart = useCallback(
    (clientX) => {
      if (isSwiping.current) return;
      isSwiping.current = true;
      startX.current = clientX;
      currentX.current = clientX;
      const card = getActiveCard();
      if (card) card.style.transition = "none";
    },
    [getActiveCard]
  );

  const handleMove = useCallback(
    (clientX) => {
      if (!isSwiping.current) return;
      if (frameId.current) cancelAnimationFrame(frameId.current);
      frameId.current = requestAnimationFrame(() => {
        currentX.current = clientX;
        applySwipeStyles(currentX.current - startX.current);
      });
    },
    [applySwipeStyles]
  );

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack) return undefined;

    const onPointerDown = (event) => handleStart(event.clientX);
    const onPointerMove = (event) => handleMove(event.clientX);
    const onPointerUp = () => handleEnd();
    const onPointerCancel = () => handleEnd();

    stack.addEventListener("pointerdown", onPointerDown);
    stack.addEventListener("pointermove", onPointerMove);
    stack.addEventListener("pointerup", onPointerUp);
    stack.addEventListener("pointercancel", onPointerCancel);

    return () => {
      stack.removeEventListener("pointerdown", onPointerDown);
      stack.removeEventListener("pointermove", onPointerMove);
      stack.removeEventListener("pointerup", onPointerUp);
      stack.removeEventListener("pointercancel", onPointerCancel);
      if (frameId.current) cancelAnimationFrame(frameId.current);
    };
  }, [handleEnd, handleMove, handleStart]);

  useEffect(() => {
    updatePositions();
  }, [cardOrder, updatePositions]);

  return (
    <div className={`card-swiper ${className}`} ref={stackRef}>
      <div className="swiper-hint">{cardOrder.length ? "좌우로 넘기기" : "다 봤어요"}</div>
      {cardOrder.length === 0 && (
        <div className="empty-stack">
          <strong>이 묶음은 끝</strong>
          <span>위의 새 후보 5개로 다시 채우세요.</span>
        </div>
      )}
      {cardOrder.map((originalIndex, displayIndex) => {
        const item = items[originalIndex];
        if (!item) return null;
        return (
          <article
            className="swipe-card"
            key={getKey(item)}
            style={{
              "--i": displayIndex,
              zIndex: items.length - displayIndex
            }}
          >
            {renderCard(item)}
          </article>
        );
      })}
      <button
        className="swipe-next"
        type="button"
        disabled={cardOrder.length === 0}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          advanceCard();
        }}
      >
        다음
      </button>
    </div>
  );
}

export default CardSwiper;
