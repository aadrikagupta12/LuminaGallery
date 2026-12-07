const loaderScreen = document.getElementById("loader-screen");
const loaderText = document.getElementById("loader-text");
const mainWrapper = document.getElementById("main-wrapper");

const track = document.getElementById("image-track");
const trackImages = track.getElementsByClassName("image");
const totalImages = trackImages.length;

let loadedImagesCount = 0;

function updateProgress() {
    loadedImagesCount++;
    
    const progress = Math.floor((loadedImagesCount / totalImages) * 100);
    loaderText.innerText = progress + "%";
    
    if (loadedImagesCount >= totalImages) {
        setTimeout(() => {
            loaderScreen.style.opacity = "0";
            
            setTimeout(() => {
                loaderScreen.style.display = "none";
                mainWrapper.classList.add("loaded");
            }, 800); 
            
        }, 500); 
    }
}

if (totalImages === 0) {
    updateProgress(); 
} else {
    Array.from(trackImages).forEach((img) => {
        if (img.complete) {
            updateProgress();
        } else {
            img.addEventListener('load', updateProgress);
            img.addEventListener('error', updateProgress); 
        }
    });
}


const counterText = document.getElementById("counter-text");
const overlay = document.getElementById("fullscreen-overlay");
const overlayTitle = document.getElementById("overlay-title");
const thumbContainer = document.getElementById("thumbnail-container");

let currentPercentage = 0;
let targetPercentage = 0;
let mouseDownAt = 0;
let prevPercentage = 0;

let expandProgress = 0;         
let targetExpandProgress = 0;
let activeImage = null;
let clone = null;

let currentExpandedIndex = -1;
let isTransitioning = false; 

let startX = 0;
let startY = 0;
let isDragging = false; 

const lerp = (start, end, factor) => start + (end - start) * factor;

Array.from(trackImages).forEach((img, index) => {
    const thumb = document.createElement("img");
    thumb.src = img.src;
    thumb.className = "thumb";
    thumb.dataset.index = index;
    thumbContainer.appendChild(thumb);
});

const handleOnDown = e => {
    if (targetExpandProgress > 0) return; 
    mouseDownAt = e.clientX;
    startX = e.clientX;
    startY = e.clientY;
    isDragging = false; 
};

const handleOnUp = () => {
    mouseDownAt = 0;
    prevPercentage = targetPercentage;
};

const handleOnMove = e => {
    if (mouseDownAt === 0 || targetExpandProgress > 0) return;

    const clientX = e.clientX;
    const clientY = e.clientY;

    if (Math.abs(clientX - startX) > 10 || Math.abs(clientY - startY) > 10) {
        isDragging = true;
    }

    const mouseDelta = parseFloat(mouseDownAt) - clientX;
    const isMobile = window.innerWidth <= 768;
    const maxDelta = isMobile ? window.innerWidth * 1.2 : window.innerWidth / 2;

    const percentage = (mouseDelta / maxDelta) * -100;
    let nextPercentage = prevPercentage + percentage;

    targetPercentage = Math.max(Math.min(nextPercentage, 0), -100);
};

window.onpointerdown = handleOnDown;
window.onpointerup = handleOnUp;
window.onpointercancel = handleOnUp;
window.onpointermove = handleOnMove;

window.addEventListener("wheel", (e) => {
    if (targetExpandProgress === 1) {
        targetExpandProgress = 0; 
        overlay.classList.remove("active"); 
    }
    
    const scrollSensitivity = 0.05;
    let nextPercentage = targetPercentage - (e.deltaY * scrollSensitivity);
    targetPercentage = Math.max(Math.min(nextPercentage, 0), -100);
    prevPercentage = targetPercentage; 
});

const animate = () => {
    currentPercentage = lerp(currentPercentage, targetPercentage, 0.08);
    track.style.transform = `translate(${currentPercentage}%, -50%)`;

    for (const image of trackImages) {
        image.style.objectPosition = `${100 + currentPercentage}% 50%`;
    }

    const progress = Math.abs(currentPercentage) / 100;
    const activeIndex = Math.round(progress * (totalImages - 1)) + 1;
    const formattedIndex = activeIndex < 10 ? `0${activeIndex}` : activeIndex;
    const formattedTotal = totalImages < 10 ? `0${totalImages}` : totalImages;
    counterText.innerText = `${formattedIndex}/${formattedTotal}`;

    if (activeImage && clone) {
        expandProgress = lerp(expandProgress, targetExpandProgress, 0.08);
        const rect = activeImage.getBoundingClientRect();

        const currentTop = lerp(rect.top, 0, expandProgress);
        const currentLeft = lerp(rect.left, 0, expandProgress);
        const currentWidth = lerp(rect.width, window.innerWidth, expandProgress);
        const currentHeight = lerp(rect.height, window.innerHeight, expandProgress);

        clone.style.top = `${currentTop}px`;
        clone.style.left = `${currentLeft}px`;
        clone.style.width = `${currentWidth}px`;
        clone.style.height = `${currentHeight}px`;

        const trackParallax = 100 + currentPercentage;
        const currentParallax = lerp(trackParallax, 50, expandProgress);
        clone.style.objectPosition = `${currentParallax}% 50%`;

        if (targetExpandProgress === 0 && expandProgress < 0.005) {
            activeImage.style.opacity = "1"; 
            clone.remove();                  
            clone = null;
            activeImage = null;
            expandProgress = 0;              
            currentExpandedIndex = -1;
        }
    }

    requestAnimationFrame(animate);
};

animate();

for (let i = 0; i < trackImages.length; i++) {
    trackImages[i].addEventListener("click", (e) => {
        if (activeImage || isDragging) return; 
        expandImage(e.target, i);
    });
}

function expandImage(img, index) {
    activeImage = img;
    targetExpandProgress = 1;
    currentExpandedIndex = index;

    overlayTitle.innerText = img.dataset.title || "Gallery Image";

    Array.from(thumbContainer.children).forEach(t => t.classList.remove("active-thumb"));
    thumbContainer.children[index].classList.add("active-thumb");

    clone = img.cloneNode();
    clone.style.position = "fixed";
    clone.style.zIndex = "1000";
    clone.style.objectFit = "cover";
    clone.style.cursor = "zoom-out";
    
    const rect = img.getBoundingClientRect();
    clone.style.top = `${rect.top}px`;
    clone.style.left = `${rect.left}px`;
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;

    mainWrapper.appendChild(clone);
    img.style.opacity = "0"; 

    overlay.classList.add("active");

    clone.addEventListener("click", () => {
        if (isTransitioning) return;
        targetExpandProgress = 0; 
        overlay.classList.remove("active"); 
    });
}

function navigateFullscreen(direction) {
    if (!activeImage || !clone || isTransitioning) return;
    isTransitioning = true;

    let newIndex = (currentExpandedIndex + direction + totalImages) % totalImages;
    const newImg = trackImages[newIndex];

    overlayTitle.innerText = newImg.dataset.title || "Gallery Image";
    Array.from(thumbContainer.children).forEach(t => t.classList.remove("active-thumb"));
    thumbContainer.children[newIndex].classList.add("active-thumb");

    const nextClone = newImg.cloneNode();
    nextClone.style.position = "fixed";
    nextClone.style.top = "0px";
    nextClone.style.left = "0px";
    nextClone.style.width = "100%";
    nextClone.style.height = "100%";
    nextClone.style.objectFit = "cover";
    nextClone.style.objectPosition = "50% 50%";
    nextClone.style.zIndex = "1001"; 
    nextClone.style.opacity = "0";   
    nextClone.style.transition = "opacity 0.5s ease";
    nextClone.style.cursor = "zoom-out";

    mainWrapper.appendChild(nextClone);

    nextClone.getBoundingClientRect(); 

    nextClone.style.opacity = "1";

    targetPercentage = (newIndex / (totalImages - 1)) * -100;
    prevPercentage = targetPercentage;

    setTimeout(() => {
        activeImage.style.opacity = "1"; 
        clone.remove();                  
        
        clone = nextClone;               
        activeImage = newImg;            
        activeImage.style.opacity = "0"; 
        currentExpandedIndex = newIndex;
        
        clone.addEventListener("click", () => {
            if (isTransitioning) return;
            targetExpandProgress = 0; 
            overlay.classList.remove("active"); 
        });

        isTransitioning = false;
    }, 500); 
}

document.querySelector(".side-plus.left").addEventListener("click", (e) => {
    e.stopPropagation(); 
    navigateFullscreen(-1);
});

document.querySelector(".side-plus.right").addEventListener("click", (e) => {
    e.stopPropagation();
    navigateFullscreen(1);
});