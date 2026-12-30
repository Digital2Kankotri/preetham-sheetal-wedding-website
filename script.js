/* ============================================================================
   PREETHAM & SHEETAL — ROYAL WEDDING INVITATION INTERACTIONS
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
     2. Royal Double Door Reveal
     -------------------------------------------------------------------------- */
  const openDoors = () => {
    if (doorHasOpened) return;
    doorHasOpened = true;
    doorOverlay.classList.add('is-opening');
    tryPlayMusic();

    setTimeout(() => {
      body.classList.remove('locked');
      body.classList.add('revealed');
    }, 520);

    setTimeout(() => {
      doorOverlay.classList.add('is-opened');
      // Ensure Leaflet maps compute sizes properly once page unlocks
      if (window.__weddingMaps) {
        window.__weddingMaps.forEach((m) => m.invalidateSize());
      }
    }, 1550);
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
     3. Horizontal Panoramic 8-Function Gallery
     -------------------------------------------------------------------------- */
  const eventsTrack = document.getElementById('eventsTrack');
  const cards = Array.from(eventsTrack.querySelectorAll('.event-card'));
  const dotsWrap = document.getElementById('galleryDots');
  const prevBtn = document.getElementById('galleryPrev');
  const nextBtn = document.getElementById('galleryNext');
  const galleryCounter = document.getElementById('galleryCounter');
  const galleryLabel = document.getElementById('galleryLabel');

  const eventNames = cards.map((card) =>
    card.querySelector('.event-title')?.textContent.trim() || ''
  );

  // Build pagination dots
  const dots = cards.map((_, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = idx === 0 ? 'gallery-dot active' : 'gallery-dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Go to ${eventNames[idx]}`);
    dot.addEventListener('click', () => scrollToSlide(idx));
    dotsWrap.appendChild(dot);
    return dot;
  });

  let activeIdx = 0;

  const updateGalleryUI = (idx) => {
    activeIdx = Math.max(0, Math.min(cards.length - 1, idx));
    dots.forEach((d, i) => d.classList.toggle('active', i === activeIdx));
    prevBtn.disabled = activeIdx === 0;
    nextBtn.disabled = activeIdx === cards.length - 1;
    galleryCounter.textContent = `${activeIdx + 1} / ${cards.length}`;
    galleryLabel.textContent = eventNames[activeIdx];
  };

  const scrollToSlide = (idx) => {
    const target = cards[Math.max(0, Math.min(cards.length - 1, idx))];
    if (!target) return;
    eventsTrack.scrollTo({
      left: target.offsetLeft,
      behavior: 'smooth',
    });
  };

  prevBtn.addEventListener('click', () => scrollToSlide(activeIdx - 1));
  nextBtn.addEventListener('click', () => scrollToSlide(activeIdx + 1));

  let scrollRaf = null;
  eventsTrack.addEventListener('scroll', () => {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = null;
      const w = eventsTrack.clientWidth || 1;
      const idx = Math.round(eventsTrack.scrollLeft / w);
      updateGalleryUI(idx);
    });
  }, { passive: true });

  // Keyboard arrow support when focused
  eventsTrack.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') scrollToSlide(activeIdx + 1);
    if (e.key === 'ArrowLeft') scrollToSlide(activeIdx - 1);
  });

  updateGalleryUI(0);

  /* --------------------------------------------------------------------------
     4. Scroll-Driven Vintage Car Animation Across Archway
     -------------------------------------------------------------------------- */
  const carScene = document.getElementById('car-scene');
  const drivingCar = document.getElementById('drivingCar');

  const updateCarPosition = () => {
    if (!carScene || !drivingCar) return;
    const rect = carScene.getBoundingClientRect();
    const vh = window.innerHeight;
    // Progress 0 when section top enters bottom of viewport, 1 when section bottom leaves top
    const total = vh + rect.height;
    const raw = (vh - rect.top) / total;
    const progress = Math.max(0, Math.min(1, raw));
    // Glide smoothly from left edge (-35%) across center archway to right (165%)
    const tx = -38 + progress * 205;
    drivingCar.style.transform = `translateX(${tx.toFixed(2)}%)`;
  };

  window.addEventListener('scroll', () => requestAnimationFrame(updateCarPosition), { passive: true });
  window.addEventListener('resize', updateCarPosition);
  updateCarPosition();

  /* --------------------------------------------------------------------------
     5. Intersection Observer for Scroll Reveals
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
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in-view'));
  }

  /* --------------------------------------------------------------------------
     6. Copy Wedding Hashtag Button
     -------------------------------------------------------------------------- */
  const copyBtn = document.getElementById('copyHashtagBtn');
  const hashtagText = document.getElementById('hashtagText');
  const copyToast = document.getElementById('copyToast');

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

  /* --------------------------------------------------------------------------
     7. Live Countdown Timer to 11 February 2027 (Dusk — 6:00 PM IST)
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
    const days = diff / (1000 * 60 * 60 * 24);
    const hours = (diff / (1000 * 60 * 60)) % 24;
    const mins = (diff / (1000 * 60)) % 60;
    const secs = (diff / 1000) % 60;
    cdDays.textContent = pad(days);
    cdHours.textContent = pad(hours);
    cdMinutes.textContent = pad(mins);
    cdSeconds.textContent = pad(secs);
  };

  tickCountdown();
  setInterval(tickCountdown, 1000);

  /* --------------------------------------------------------------------------
     8. Smooth Back to Top
     -------------------------------------------------------------------------- */
  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* --------------------------------------------------------------------------
     9. Interactive OpenStreetMap Maps (Leaflet)
     -------------------------------------------------------------------------- */
  const initMaps = () => {
    if (typeof L === 'undefined') {
      // Fallback graceful static notice if Leaflet CDN is unavailable offline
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

  // Defer slightly so Leaflet script finishes loading
  setTimeout(initMaps, 250);
  window.addEventListener('load', () => {
    if (!window.__weddingMaps || !window.__weddingMaps.length) initMaps();
  });
});
