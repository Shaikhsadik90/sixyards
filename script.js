{
  // body element
  const body = document.body;

  // helper functions
  const MathUtils = {
    // linear interpolation
    lerp: (a, b, n) => (1 - n) * a + n * b,
    // distance between two points
    distance: (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1),
  };

  // get the mouse position
  const getMousePos = (ev) => {
    let posx = 0;
    let posy = 0;
    if (!ev) ev = window.event;
    if (ev.pageX || ev.pageY) {
      posx = ev.pageX;
      posy = ev.pageY;
    } else if (ev.clientX || ev.clientY) {
      posx = ev.clientX + body.scrollLeft + document.documentElement.scrollLeft;
      posy = ev.clientY + body.scrollTop + document.documentElement.scrollTop;
    }
    return { x: posx, y: posy };
  };

  // mousePos: current mouse position
  // cacheMousePos: previous mouse position
  // lastMousePos: last last recorded mouse position (at the time the last image was shown)
  let mousePos = (lastMousePos = cacheMousePos = { x: 0, y: 0 });
  let isInPage1 = false;

  // update the mouse position and check if it's in page1
  window.addEventListener("mousemove", (ev) => {
    mousePos = getMousePos(ev);

    // Check if mouse is within page1
    const page1 = document.getElementById("page1");
    if (page1) {
      const rect = page1.getBoundingClientRect();
      isInPage1 =
        mousePos.y >= rect.top &&
        mousePos.y <= rect.bottom &&
        mousePos.x >= rect.left &&
        mousePos.x <= rect.right;
    }
  });

  // gets the distance from the current mouse position to the last recorded mouse position
  const getMouseDistance = () =>
    MathUtils.distance(mousePos.x, mousePos.y, lastMousePos.x, lastMousePos.y);

  class Image {
    constructor(el) {
      this.DOM = { el: el };
      // image default styles
      this.defaultStyle = {
        scale: 1,
        x: 0,
        y: 0,
        opacity: 0,
      };
      // get sizes/position
      this.getRect();
      // init/bind events
      this.initEvents();
    }
    initEvents() {
      // on resize get updated sizes/position
      window.addEventListener("resize", () => this.resize());
    }
    resize() {
      // reset styles
      gsap.set(this.DOM.el, this.defaultStyle);
      // get sizes/position
      this.getRect();
    }
    getRect() {
      this.rect = this.DOM.el.getBoundingClientRect();
    }
    isActive() {
      // check if image is animating or if it's visible
      return gsap.isTweening(this.DOM.el) || this.DOM.el.style.opacity != 0;
    }
  }

  class ImageTrail {
    constructor() {
      // images container
      this.DOM = { content: document.querySelector(".content") };
      // array of Image objs, one per image element
      this.images = [];
      [...this.DOM.content.querySelectorAll("img")].forEach((img) =>
        this.images.push(new Image(img))
      );
      // total number of images
      this.imagesTotal = this.images.length;
      // upcoming image index
      this.imgPosition = 0;
      // zIndex value to apply to the upcoming image
      this.zIndexVal = 1;
      // mouse distance required to show the next image
      this.threshold = 100;
      // render the images
      requestAnimationFrame(() => this.render());
    }
    render() {
      // Only show trail effect if mouse is in page1
      if (isInPage1) {
        // get distance between the current mouse position and the position of the previous image
        let distance = getMouseDistance();
        // cache previous mouse position
        cacheMousePos.x = MathUtils.lerp(
          cacheMousePos.x || mousePos.x,
          mousePos.x,
          0.1
        );
        cacheMousePos.y = MathUtils.lerp(
          cacheMousePos.y || mousePos.y,
          mousePos.y,
          0.1
        );

        // if the mouse moved more than [this.threshold] then show the next image
        if (distance > this.threshold) {
          this.showNextImage();

          ++this.zIndexVal;
          this.imgPosition =
            this.imgPosition < this.imagesTotal - 1 ? this.imgPosition + 1 : 0;

          lastMousePos = mousePos;
        }
      }

      // check when mousemove stops and all images are inactive (not visible and not animating)
      let isIdle = true;
      for (let img of this.images) {
        if (img.isActive()) {
          isIdle = false;
          break;
        }
      }
      // reset z-index initial value
      if (isIdle && this.zIndexVal !== 1) {
        this.zIndexVal = 1;
      }

      // loop..
      requestAnimationFrame(() => this.render());
    }
    showNextImage() {
      // show image at position [this.imgPosition]
      const img = this.images[this.imgPosition];
      // kill any tween on the image
      gsap.killTweensOf(img.DOM.el);

      gsap
        .timeline()
        // show the image
        .set(img.DOM.el, {
          startAt: { opacity: 0, scale: 1 },
          opacity: 1,
          scale: 1,
          zIndex: this.zIndexVal,
          x: cacheMousePos.x - img.rect.width / 2,
          y: cacheMousePos.y - img.rect.height / 2,
        })
        // animate position
        .to(
          img.DOM.el,
          {
            duration: 0.9,
            ease: "expo.out",
            x: mousePos.x - img.rect.width / 2,
            y: mousePos.y - img.rect.height / 2,
          },
          0
        )
        // then make it disappear
        .to(
          img.DOM.el,
          {
            duration: 1,
            ease: "power1.out",
            opacity: 0,
          },
          0.4
        )
        // scale down the image
        .to(
          img.DOM.el,
          {
            duration: 1,
            ease: "quint.out",
            scale: 0.2,
          },
          0.4
        );
    }
  }

  /**********************************/
  /********** Loader stuff **********/


  

  /***********************************/
  /********** Preload stuff **********/

  // Preload images
  const preloadImages = () => {
    return new Promise((resolve, reject) => {
      imagesLoaded(document.querySelectorAll(".content__img"), resolve);
    });
  };

  // Only run ImageTrail if #page1 exists
  const page1 = document.getElementById("page1");
  if (page1) {
    preloadImages().then(() => {
      document.body.classList.remove("loading");
      new ImageTrail();
    });
  }
}

/**************************************/
/********** Locomotive Stuff **********/
// const scroll = new LocomotiveScroll({
//   el: document.querySelector("#main"),
//   smooth: true,
// });


/**********************************/
/********** Cursor Stuff **********/
// document.addEventListener("mousemove", function (dets) {
//   gsap.to("#cursor", {
//     left: dets.x,
//     top: dets.y,
//   });
// });



var crsr = document.querySelector(".cursor")
var main = document.querySelector("#main")

main.addEventListener("mousemove", function (dets) {
  let cursorSize = crsr.offsetWidth / 2; // 150 / 2 = 75
  gsap.to(crsr, {
    x: dets.x - cursorSize,
    y: dets.y - cursorSize,
    duration: 0.2,
    ease: "power2.out",
  });
});

// Hide cursor when leaving main
main.addEventListener("mouseleave", function () {
  gsap.to(crsr, {
    scale: 0,
    duration: 0.3,
    ease: "power2.out",
  });
});

// Restore cursor when entering main
main.addEventListener("mouseenter", function () {
  gsap.to(crsr, {
    scale: 1,
    duration: 0.3,
    ease: "power2.out",
  });
});



/***************************************/
/********** Page 2 Video Hover**********/



gsap.from("#page2 h1", {
  y: 100,
  opacity: 0,
  delay: 1.2,
  duration: 1.2,
  stagger: 0.4,
});

gsap.from("#page2 #video-container", {
  scale: 0.9,
  opacity: 0,
  delay: 2,
  duration: 0.6,
});

// Toggle between two images on click + rotate chevron without shifting center
document.querySelectorAll("#page3 .toggle-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const wrapper = btn.closest(".image-wrapper");
    if (!wrapper) return;

    const imgs = wrapper.querySelectorAll("img");
    imgs.forEach((img) => {
      img.classList.toggle("hidden");
      img.classList.toggle("active");
    });

    btn.classList.toggle("is-active"); // rotates only the SVG, keeps button centered
  });
});



// Product Page Js

 // Image navigation functionality
        function nextImage(button) {
            const productImage = button.parentElement;
            const images = productImage.querySelectorAll('img');
            const indicators = productImage.querySelectorAll('.indicator-dot');
            
            let currentActiveIndex = -1;
            images.forEach((img, index) => {
                if (img.classList.contains('active')) {
                    currentActiveIndex = index;
                }
            });
            
            // Remove active class from current image and indicator
            images[currentActiveIndex].classList.remove('active');
            indicators[currentActiveIndex].classList.remove('active');
            
            // Calculate next index
            const nextIndex = (currentActiveIndex + 1) % images.length;
            
            // Add active class to next image and indicator
            images[nextIndex].classList.add('active');
            indicators[nextIndex].classList.add('active');
            
            // Add a subtle animation effect
            button.style.transform = 'scale(0.9)';
            setTimeout(() => {
                button.style.transform = 'scale(1)';
            }, 150);
        }

        // Show specific image by clicking indicator dot
        function showImage(dot, index) {
            const productImage = dot.closest('.product-image');
            const images = productImage.querySelectorAll('img');
            const indicators = productImage.querySelectorAll('.indicator-dot');
            
            // Remove active class from all images and indicators
            images.forEach(img => img.classList.remove('active'));
            indicators.forEach(indicator => indicator.classList.remove('active'));
            
            // Add active class to selected image and indicator
            images[index].classList.add('active');
            indicators[index].classList.add('active');
        }

        // Add to cart functionality
        function addToCart(button) {
            button.classList.toggle('added');
            if (button.classList.contains('added')) {
                button.textContent = 'Added to Cart';
                
                // Add shake animation
                button.style.animation = 'none';
                setTimeout(() => {
                    button.style.animation = 'shake 0.5s ease-in-out';
                }, 10);
            } else {
                button.textContent = 'Add to Cart';
            }
        }

        // Add shake animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
        `;
        document.head.appendChild(style);

        // Add lazy loading for better performance
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src || img.src;
                        img.classList.remove('loading');
                        imageObserver.unobserve(img);
                    }
                });
            });

            document.querySelectorAll('img[loading="lazy"]').forEach(img => {
                imageObserver.observe(img);
            });
        }