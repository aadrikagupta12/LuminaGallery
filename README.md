# Lumina Gallery
A high-end, interactive frontend image gallery featuring buttery smooth physics-based scrolling, custom parallax effects, and seamless fullscreen crossfade transitions. 

Built entirely with Vanilla HTML, CSS, and JavaScript, this project drops native browser CSS transitions in favor of a custom 60fps JavaScript animation loop for maximum performance and visual fluidity.

##  Features

* **Physics-Based Scrolling:** Utilizes Linear Interpolation (Lerp) to create a gliding, momentum-based scrolling experience via mouse drag, touch, or scroll wheel.
* **Continuous Parallax:** Images subtly shift within their bounding boxes as the track moves, creating a 3D depth-of-field effect.
* **Dynamic Fullscreen Expansion:** Clicking an image creates a seamless, on-the-fly DOM clone that mathematically tracks the underlying image to expand to fullscreen without any visual stutter or layout shifts.
* **Circular Crossfade Navigation:** Once in fullscreen, users can navigate through the gallery infinitely. The background track automatically synchronizes its position while a smooth crossfade swaps the foreground images.
* **Responsive State Management:** Automatically tracks and updates minimal typography (e.g., "04/08" image counters) and active thumbnail highlights based on scroll percentage and active clicks.

##  What I Learned

Building this project was a deep dive into advanced DOM manipulation and creating game-style animation loops for the web. Key takeaways include:

* **Mastering `requestAnimationFrame`:** I learned why mixing CSS transitions with JavaScript movement causes frame stutters. By moving everything into a single, continuous `requestAnimationFrame` loop, I gained total control over every frame of the animation.
* **The Power of Linear Interpolation (Lerp):** I implemented Lerp algorithms from scratch to calculate fractional distances per frame. This is the secret behind the "buttery smooth" easing effect when scrolling or expanding images, as it dynamically recalculates paths rather than relying on static timers.
* **Complex DOM Cloning:** Instead of animating the actual layout elements (which breaks CSS grids/flexboxes), I learned to temporarily clone elements, calculate their exact coordinates using `getBoundingClientRect()`, and animate the clones on top of the document flow.
* **Modulo Arithmetic for UI:** I used modular math `(index + direction + total) % total` to create a flawless infinite wrap-around loop for the image array, allowing users to safely navigate from the last image back to the first without array out-of-bound errors.
* **Concurrent Animations:** Figured out how to run multiple distinct animations (background scrolling, foreground crossfading, UI text updating) concurrently without losing synchronization.

##  How to Run

Since this is a vanilla frontend project with no dependencies, setup is instantaneous:

1. Clone the repository.
2. Open `index.html` in any modern web browser.
3. Drag, scroll, and click to experience the gallery.

##  Tech Stack

* **HTML5:** Semantic structure and data attributes for dynamic state.
* **CSS3:** Minimalist styling, hidden overlays, and responsive typography.
* **Vanilla JavaScript (ES6+):** Custom physics engine, event handling, and DOM manipulation.
