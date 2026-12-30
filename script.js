/* ============================================================================
   PREETHAM & SHEETAL — ROYAL WEDDING INVITATION
   Silky-smooth continuous scroll physics, true 3D doors & palace corridor
   ============================================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const doorOverlay = document.getElementById('doorOverlay');
  const openInviteBtn = document.getElementById('openInviteBtn');
  const reopenDoorsSide = document.getElementById('reopenDoorsSide');

  const bgMusic = document.getElementById('bgMusic');
  const musicToggle = document.getElementById('musicToggle');
  const musicLabel = document.getElementById('musicLabel');

  let isMusicPlaying = false;
  let doorHasOpened = false;

  /* --------------------------------------------------------------------------
     1. Music Playback Control
     -------------------------------------------------------------------------- */
  const setMusicUI = (playing) => {
    isMusicPlaying = playing;
    musicToggle.classList.toggle('playing', playing);
    musicToggle.setAttribute('aria-pressed', String(playing));
    musicLabel.textContent = playing ? 'Pause music' : 'Play music';
  };

  const tryPlayMusic = () => {
    if (!bgMusic) return;
    bgMusic.volume = 0.55;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setMusicUI(true))
        .catch(() => setMusicUI(false));
    }
  };

  musicToggle.addEventListener('click', () => {
    if (isMusicPlaying) {
      bgMusic.pause();
      setMusicUI(false);
    } else {
      tryPlayMusic();
    }
  });

  /* --------------------------------------------------------------------------
     2. True 3D Double Door Reveal Behind Stationary Carved Sandstone Arch
     -------------------------------------------------------------------------- */
  const openDoors = () => {
    if (doorHasOpened) return;
    doorHasOpened = true;
    doorOverlay.classList.add('is-opening');
    tryPlayMusic();

    setTimeout(() => {
      body.classList.remove('locked');
      body.classList.add('revealed');
    }, 820);

    setTimeout(() => {
      doorOverlay.classList.add('is-opened');
      if (window.__weddingMaps) {
        window.__weddingMaps.forEach((m) => m.invalidateSize());
      }
      updateTargets();
    }, 1850);
  };

  openInviteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openDoors();
  });

  doorOverlay.addEventListener('click', openDoors);

  if (reopenDoorsSide) {
    reopenDoorsSide.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      doorHasOpened = false;
      body.classList.remove('revealed');
      body.classList.add('locked');
      doorOverlay.classList.remove('is-opened', 'is-opening');
    });
  }

  /* --------------------------------------------------------------------------
     3. Unified Silky-Smooth Lerped Motion Engine
        - Hero twilight parallax
        - Vertical-to-horizontal 8-function palace corridor glide
        - Vintage car driving smoothly across the sandstone archway
        - Subtle editorial couple photo float parallax
     -------------------------------------------------------------------------- */
  const heroBg = document.querySelector('.hero-bg');
  const heroContent = document.querySelector('.hero-content');
  const heroSection = document.getElementById('hero');

  const runway = document.getElementById('celebrations');
  const eventsTrack = document.getElementById('eventsTrack');
  const cards = eventsTrack ? Array.from(eventsTrack.querySelectorAll('.event-card')) : [];
  const cardImgs = cards.map((c) => c.querySelector('img'));
  const cardOverlays = cards.map((c) => c.querySelector('.event-overlay'));
  const progressFill = document.getElementById('corridorProgressFill');

  const carScene = document.getElementById('car-scene');
  const drivingCar = document.getElementById('drivingCar');

  const photoLeft = document.querySelector('.editorial-photo.left');
  const photoRight = document.querySelector('.editorial-photo.right');

  const maxShiftSlides = Math.max(0, cards.length - 1); // 7

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  let tgtHero = 0, curHero = 0;
  let tgtCorridor = 0, curCorridor = 0;
  let tgtCar = 0, curCar = 0;
  let tgtPhoto = 0, curPhoto = 0;

  const updateTargets = () => {
    const sy = window.scrollY;
    const vh = window.innerHeight || 1;

    // Hero parallax progress (0..1 across first viewport)
    if (heroSection) {
      tgtHero = clamp01(sy / (heroSection.offsetHeight || vh));
    }

    // Sticky 8-function horizontal corridor progress (0..1)
    if (runway) {
      const r = runway.getBoundingClientRect();
      const scrollable = Math.max(1, runway.offsetHeight - vh);
      tgtCorridor = clamp01(-r.top / scrollable);
    }

    // Vintage car progress (0 entering bottom -> 1 exiting top)
    if (carScene) {
      const cr = carScene.getBoundingClientRect();
      tgtCar = clamp01((vh - cr.top) / (vh + cr.height));
    }

    // Couple gallery gentle parallax
    if (photoLeft) {
      const pr = photoLeft.getBoundingClientRect();
      tgtPhoto = clamp01((vh - pr.top) / (vh + pr.height * 1.4));
    }
  };

  // Optional direct horizontal touch-swipe on the corridor converts smoothly into vertical scroll!
  let touchStartX = null, touchStartY = null, touchStartScrollY = 0, isHorizSwipe = null;
  if (runway) {
    runway.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartScrollY = window.scrollY;
      isHorizSwipe = null;
    }, { passive: true });

    runway.addEventListener('touchmove', (e) => {
      if (touchStartX === null) return;
      const dx = touchStartX - e.touches[0].clientX;
      const dy = touchStartY - e.touches[0].clientY;
      if (isHorizSwipe === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
        isHorizSwipe = Math.abs(dx) > Math.abs(dy);
      }
      if (isHorizSwipe) {
        // Horizontal drag maps naturally across the vertical runway
        window.scrollTo({ top: touchStartScrollY + dx * 2.2, behavior: 'instant' });
      }
    }, { passive: true });

    runway.addEventListener('touchend', () => {
      touchStartX = touchStartY = isHorizSwipe = null;
    }, { passive: true });
  }

  // Smooth exponential lerp loop
  const applyTransforms = () => {
    // Hero subtle depth
    if (heroBg) {
      heroBg.style.transform = `translate3d(0, ${(curHero * 58).toFixed(2)}px, 0) scale(${(1.01 + curHero * 0.05).toFixed(4)})`;
    }
    if (heroContent) {
      heroContent.style.transform = `translate3d(0, ${(curHero * 34).toFixed(2)}px, 0)`;
      heroContent.style.opacity = String((1 - curHero * 0.92).toFixed(3));
    }

    // 8-Function Seamless Palace Corridor glide
    if (eventsTrack) {
      const shiftPct = curCorridor * maxShiftSlides * 100;
      eventsTrack.style.transform = `translate3d(${(-shiftPct).toFixed(3)}%, 0, 0)`;

      // Subtle inner depth parallax per archway card
      const floatIdx = curCorridor * maxShiftSlides;
      for (let i = 0; i < cards.length; i++) {
        const delta = i - floatIdx; // 0 when centered, -1 left, +1 right
        if (Math.abs(delta) <= 1.35) {
          const img = cardImgs[i];
          const ov = cardOverlays[i];
          if (img) {
            img.style.transform = `translate3d(${(delta * -3.5).toFixed(2)}%, 0, 0) scale(1.05)`;
          }
          if (ov) {
            const fade = clamp01(1 - Math.abs(delta) * 0.9);
            ov.style.transform = `translate3d(${(delta * 16).toFixed(2)}px, 0, 0)`;
            ov.style.opacity = fade.toFixed(3);
          }
        }
      }
    }

    if (progressFill) {
      progressFill.style.transform = `scaleX(${curCorridor.toFixed(4)})`;
    }

    // Vintage car smoothly cruising left -> right across palace archway
    if (drivingCar) {
      const tx = -42 + curCar * 212;
      drivingCar.style.transform = `translate3d(${tx.toFixed(2)}%, 0, 0)`;
    }

    // Subtle opposite float on editorial couple photos
    if (photoLeft) {
      const py = (curPhoto - 0.5) * -22;
      photoLeft.style.transform = `translate3d(0, ${py.toFixed(2)}px, 0) rotate(-0.8deg)`;
    }
    if (photoRight) {
      const py = (curPhoto - 0.5) * 20;
      photoRight.style.transform = `translate3d(0, ${py.toFixed(2)}px, 0) rotate(0.9deg)`;
    }
  };

  let snapNextFrame = false;
  const tickMotion = () => {
    const k = snapNextFrame ? 1 : 0.14;
    snapNextFrame = false;
    curHero += (tgtHero - curHero) * k;
    curCorridor += (tgtCorridor - curCorridor) * k;
    curCar += (tgtCar - curCar) * (k === 1 ? 1 : 0.12);
    curPhoto += (tgtPhoto - curPhoto) * k;
    applyTransforms();
    requestAnimationFrame(tickMotion);
  };

  window.addEventListener('scroll', updateTargets, { passive: true });
  window.addEventListener('resize', updateTargets);
  updateTargets();
  snapNextFrame = true;
  tickMotion();

  // Exposed strictly for deterministic frame-exact reel recording
  window.__psSnap = () => {
    updateTargets();
    curHero = tgtHero;
    curCorridor = tgtCorridor;
    curCar = tgtCar;
    curPhoto = tgtPhoto;
    applyTransforms();
  };

  /* --------------------------------------------------------------------------
     4. Smooth Reveal Observer
     -------------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* --------------------------------------------------------------------------
     5. Copy Wedding Hashtag Button
     -------------------------------------------------------------------------- */
  const copyBtn = document.getElementById('copyHashtagBtn');
  const hashtagText = document.getElementById('hashtagText');
  const copyToast = document.getElementById('copyToast');

  if (copyBtn && hashtagText && copyToast) {
    copyBtn.addEventListener('click', async () => {
      const tag = hashtagText.textContent.trim();
      try {
        await navigator.clipboard.writeText(tag);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = tag;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      copyBtn.textContent = 'Hashtag copied!';
      copyToast.classList.add('show');
      setTimeout(() => {
        copyBtn.textContent = 'Copy the hashtag';
        copyToast.classList.remove('show');
      }, 2400);
    });
  }

  /* --------------------------------------------------------------------------
     6. Live Countdown Timer to 11 February 2027 (Dusk — 6:00 PM IST)
     -------------------------------------------------------------------------- */
  const targetDate = new Date('2027-02-11T18:00:00+05:30').getTime();
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');

  const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

  const tickCountdown = () => {
    const diff = targetDate - Date.now();
    if (diff <= 0) {
      cdDays.textContent = '00';
      cdHours.textContent = '00';
      cdMinutes.textContent = '00';
      cdSeconds.textContent = '00';
      return;
    }
    cdDays.textContent = pad(diff / (1000 * 60 * 60 * 24));
    cdHours.textContent = pad((diff / (1000 * 60 * 60)) % 24);
    cdMinutes.textContent = pad((diff / (1000 * 60)) % 60);
    cdSeconds.textContent = pad((diff / 1000) % 60);
  };

  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* --------------------------------------------------------------------------
     7. Smooth Back to Top
     -------------------------------------------------------------------------- */
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* --------------------------------------------------------------------------
     8. Interactive OpenStreetMap Maps (Leaflet)
     -------------------------------------------------------------------------- */
  const initMaps = () => {
    if (typeof L === 'undefined') {
      document.querySelectorAll('.leaflet-map-box').forEach((box) => {
        box.style.display = 'flex';
        box.style.alignItems = 'center';
        box.style.justifyContent = 'center';
        box.style.color = '#5b3a24';
        box.style.fontSize = '0.8rem';
        box.style.padding = '16px';
        box.style.textAlign = 'center';
        box.textContent = box.getAttribute('aria-label') + ' — tap Open in Google Maps below';
      });
      return;
    }

    const greenPin = L.divIcon({
      className: 'custom-green-pin',
      html: `<svg viewBox="0 0 32 42" width="32" height="42" xmlns="http://www.w3.org/2000/svg">
               <path d="M16 1C7.7 1 1 7.7 1 16c0 11.2 15 24.5 15 24.5S31 27.2 31 16C31 7.7 24.3 1 16 1z" fill="#68b04b" stroke="#2d5f1d" stroke-width="2"/>
               <circle cx="16" cy="15.5" r="5.5" fill="#f7fff3"/>
             </svg>`,
      iconSize: [32, 42],
      iconAnchor: [16, 40],
      popupAnchor: [0, -36],
    });

    const createVenueMap = (id, lat, lng, zoom, label) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const map = L.map(id, {
        center: [lat, lng],
        zoom,
        scrollWheelZoom: false,
        zoomControl: true,
        attributionControl: true,
      });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 18,
      }).addTo(map);
      L.marker([lat, lng], { icon: greenPin }).addTo(map).bindPopup(label);
      return map;
    };

    window.__weddingMaps = [
      createVenueMap('mapPali', 25.7711, 73.3234, 14, '<b>Chandan Villa</b><br>Indra Vihar Colony, Pali'),
      createVenueMap('mapPurohitasni', 25.7204, 73.1782, 13, '<b>Purohitasni</b><br>Panigrahan Sanskar'),
    ].filter(Boolean);
  };

  setTimeout(initMaps, 250);
  window.addEventListener('load', () => {
    if (!window.__weddingMaps || !window.__weddingMaps.length) initMaps();
  });
});
