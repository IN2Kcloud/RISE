import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

// ========== LOADER ========== //
// ==========================================================================
// 2. TEXT SPLITTING FOR ANIMATIONS
// ==========================================================================
const loaderSplit = new SplitType('.loader-split', { types: 'chars' });
const heroSplit = new SplitType('.hero-split', { types: 'words, chars' });
const bioSplit = new SplitType('.split-bio', { types: 'words, chars' });
const ambientSplit = new SplitType('.ambient-text', { types: 'words' });
// ==========================================================================
// 4. THE ORGANIC COUNTER LOGIC
// ==========================================================================
const counter = document.querySelector(".load-counter");

// Paused timeline waiting for the counter to finish
const tlLoader = gsap.timeline({ paused: true });
tlLoader.from('.loader-split .char', {
    yPercent: 100, opacity: 0, duration: 1, stagger: 0.05, ease: 'power4.out'
})
.to('.loader-split .char', {
    scale: 1.1, duration: 0.2, yoyo: true, repeat: 1, stagger: 0.02
})
.to('#loader', {
    yPercent: -100, duration: 1.2, ease: 'expo.inOut'
})
.from('.hero-split .word', {
    yPercent: 150, rotationX: 90, opacity: 0, duration: 1.5, stagger: 0.1, ease: 'expo.out'
}, "-=0.8");
function organicCount() {
    const steps = ["00", "25", "50", "75", "100"];
    let index = 0;
    function switchState(value, callback) {
        let flickers = 0;
        const flicker = setInterval(() => {
            counter.textContent = Math.floor(Math.random() * 100).toString().padStart(2, "0");
            flickers++;
            if (flickers >= 4) {
                clearInterval(flicker);
                counter.textContent = value;
                gsap.fromTo(counter,
                    { x: -25, opacity: 0, filter: "blur(8px)" },
                    { x: 0, opacity: 1, filter: "blur(0px)", duration: 0.45, ease: "power4.out", onComplete: callback }
                );
            }
        }, 45);
    }
    // Iterate recursively to orchestrate the "steps"
    function runStep() {
        if (index < steps.length) {
            switchState(steps[index], () => {
                index++;
                // Delay between percentage increments
                setTimeout(runStep, 150);
            });
        } else {

            gsap.to(counter, {
                opacity: 0,
                duration: 0.5,
                onComplete: () => {
        
                    tlLoader.play();
        
                    tlLoader.eventCallback("onComplete", () => {
                        revealLanding();
                    });
        
                }
            });
        
        }
    }
    runStep(); // Boot it up
}
// Initialize the brutal loading sequence
organicCount();

function revealLanding() {

  const tl = gsap.timeline();

  /*
  tl.to(".marquee-trial", {
    x: -100,
    opacity: 1,
    duration: .3,
    ease: "power4.out"
  }, "-=1");

  tl.to(".marquee-trial", {
    x: 0,
    opacity: 0,
    duration: .3,
    ease: "power4.out"
  }, "+=1");
  */
  tl.to(".motorlive", {
    y: 0,
    opacity: 1,
    duration: 1,
    ease: "power3.out"
  }, "-=.2");

  tl.set(".marquee-trial", {
    clearProps: "transform,opacity"
  });

}

// ========== VIDEO FORCE PLAY ========== //

document.addEventListener("DOMContentLoaded", () => {
  const videos = document.querySelectorAll("video");

  videos.forEach(vid => {
    vid.muted = true; // Desktop browsers almost require this for autoplay
    vid.setAttribute('preload', 'metadata'); // Don't choke the network immediately
    
    // Delay play by 500ms to let the Canvas/GSAP settle
    setTimeout(() => {
      vid.play().catch(err => console.log("Autoplay blocked", err));
    }, 500);
  });
});

// ========== HERO LINE PATH ========== //

const path = document.querySelector(".hero-line path");

const length = path.getTotalLength();

gsap.set(path, {
    strokeDasharray: length,
    strokeDashoffset: length
});

gsap.to(path, {
    strokeDashoffset: -length,
    duration: 2,
    ease: "power2.inOut",
    repeat: -1
});

// ===== SCROLL REVEAL =====
document.addEventListener("DOMContentLoaded", () => {

    gsap.registerPlugin(ScrollTrigger);

    // 1. Mechanical Drift: Tighter, high-fidelity ambient movement
    gsap.to(".content-wrapper", {
        x: 10,
        rotation: 0.5,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
    });

    // 2. Headings: Aggressive entrance and exit via timeline
    gsap.utils.toArray(".content-wrapper h1, .content-wrapper h2").forEach(el => {
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: el,
                start: "top 85%",
                end: "bottom 15%", // Maps the entire enter-stay-exit lifecycle
                scrub: 1 // Smooth, 1-second interpolation catch-up
            }
        });

        tl.fromTo(el, 
            { x: -150, opacity: 0, skewX: 10 }, 
            { x: 0, opacity: 1, skewX: 0, duration: 1, ease: "none" }
        )
        // The "Stay" state buffer: holds the element in place while scrolling
        .to(el, { x: 0, duration: 1.5 }) 
        // The Exit
        .to(el, { x: 150, opacity: 0, skewX: -10, duration: 1, ease: "none" });
    });

    // 3. Paragraphs: Secondary movement with optical focus
    gsap.utils.toArray(".content-wrapper p").forEach(el => {
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: el,
                start: "top 90%",
                end: "bottom 20%",
                scrub: 1
            }
        });

        // Note: CSS blur filters add visual weight. Use judiciously for high-end rendering.
        tl.fromTo(el, 
            { x: -80, opacity: 0, filter: "blur(5px)" }, 
            { x: 0, opacity: 1, filter: "blur(0px)", duration: 1, ease: "none" }
        )
        .to(el, { x: 0, duration: 2 }) 
        .to(el, { x: 120, opacity: 0, filter: "blur(5px)", duration: 1, ease: "none" });
    });

});

gsap.utils.toArray(".stat span").forEach(el => {

  ScrollTrigger.create({
    trigger: el,
    start: "top 80%",

    onEnter: animateCounter,
    onEnterBack: animateCounter
  });

  function animateCounter() {

    gsap.killTweensOf(el);

    el.innerHTML = 0;

    gsap.to(el, {
      innerHTML: el.dataset.value,
      duration: 2,
      ease: "power2.out",
      snap: { innerHTML: 1 }
    });

  }

});

gsap.utils.toArray(".service-marquee-track").forEach(track => {

    const items = track.querySelectorAll("span");
    const width = items[0].offsetWidth + 64; // gap included

    gsap.to(track,{
        x:-width,
        duration:60,
        ease:"none",
        repeat:-1
    });

});

// ========== SERVICES ========== //

const services = [...document.querySelectorAll(".service")];

let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

function lerp(a, b, t){
    return a + (b - a) * t;
}

function animate(){

    services.forEach(el => {

        const rect = el.getBoundingClientRect();

        const elX = rect.left + rect.width / 2;
        const elY = rect.top + rect.height / 2;

        const dx = mouse.x - elX;
        const dy = mouse.y - elY;

        const dist = Math.sqrt(dx * dx + dy * dy);

        // normalize influence (0 → far, 1 → close)
        const maxDist = 400;
        let influence = 1 - Math.min(dist / maxDist, 1);

        // smooth curve (feels more premium)
        influence = Math.pow(influence, 2);

        const scale = lerp(1, 1.6, influence);
        const opacity = lerp(0.12, 1, influence);
        const letterSpacing = lerp(0, 4, influence);

        el.style.transform = `scale(${scale})`;
        el.style.opacity = opacity;
        el.style.letterSpacing = `${letterSpacing}px`;

        el.style.transform = `translateX(${dx * 0.02}px) scale(${scale})`;

    });

    requestAnimationFrame(animate);
}

animate();

// ======================= MARQUEE ============================== //

const initMarquee = (element, duration = 60) => {
  if (!element) return;

  const content = element.textContent.trim();

  element.innerHTML = `
    <div class="marquee-track">
      <span class="marquee-content">${content}</span>
      <span class="marquee-content">${content}</span>
      <span class="marquee-content">${content}</span>
    </div>
  `;

  const track = element.querySelector(".marquee-track");

  // IMPORTANT: no wrapping ever
  track.style.whiteSpace = "nowrap";

  const scrollWidth = track.scrollWidth / 3;

  const speed = 40; // lower = slower (try 60–120 for slower feel)

  const tween = gsap.to(track, {
    x: -scrollWidth,
    duration: scrollWidth / speed,
    ease: "none",
    repeat: -1,
    paused: true,
    modifiers: {
      x: gsap.utils.unitize((x) => parseFloat(x) % scrollWidth)
    }
  });

  element._tween = tween;

  gsap.set(track, { x: 0 });
};

// init all marquees
document.querySelectorAll(".marquee").forEach(initMarquee);

// hover control on .service
document.querySelectorAll(".service").forEach((service) => {

  const marquee = service.querySelector(".marquee");

  service.addEventListener("mouseenter", () => {

    gsap.killTweensOf(marquee);

    // make visible FIRST, then animate in (no fade feel)
    gsap.set(marquee, {
      opacity: 1,
      pointerEvents: "none"
    });

    gsap.fromTo(marquee,
      { yPercent: 40 },
      {
        yPercent: 0,
        duration: 0.4,
        ease: "power3.out"
      }
    );

    marquee._tween && marquee._tween.play();
  });

  service.addEventListener("mouseleave", () => {

    gsap.to(marquee, {
      yPercent: 40,
      opacity: 0,
      duration: 0.35,
      ease: "power3.in",
      onComplete: () => {
        marquee._tween && marquee._tween.pause(0);
      }
    });

  });

});