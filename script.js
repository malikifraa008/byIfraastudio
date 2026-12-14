
const camera = document.getElementById("camera");
const canvas = document.getElementById("canvas");
const photo = document.getElementById("photo");
const countdown = document.getElementById("countdown");

const takePhoto = document.getElementById("takePhoto");
const retakePhoto = document.getElementById("retakePhoto");

const downloadPhoto = document.getElementById("downloadPhoto");
const downloadStrip = document.getElementById("downloadStrip");

const startCamera = document.getElementById("startCamera");

const filter = document.getElementById("filter");
const photoCount = document.getElementById("photoCount");

let stream = null;
let photos = [];
let currentPhoto = null;
let isCounting = false;


// ===================================
// FILTER COLLECTION
// ===================================

function getFilter(value) {

    const filters = {

        none: "none",

        vintage:
        "sepia(0.38) contrast(1.12) saturate(0.75) brightness(0.96)",

        retro:
        "sepia(0.55) contrast(1.15) saturate(0.8) brightness(0.9)",

        faded:
        "sepia(0.18) contrast(0.82) saturate(0.75) brightness(1.12)",

        grain:
        "sepia(0.28) contrast(1.18) saturate(0.8) brightness(0.95)",

        mocha:
        "sepia(0.48) saturate(0.85) contrast(1.08) brightness(0.94)",

        glow:
        "brightness(1.18) contrast(0.88) saturate(1.12)",

        golden:
        "sepia(0.22) saturate(1.35) brightness(1.12) contrast(0.95)",

        warm:
        "sepia(0.16) saturate(1.25) brightness(1.1)",

        soft:
        "brightness(1.12) contrast(0.88) saturate(1.08)",

        dreamy:
        "brightness(1.16) contrast(0.82) saturate(1.12)",

        rose:
        "sepia(0.12) hue-rotate(320deg) saturate(1.2) brightness(1.08)",

        peach:
        "sepia(0.18) saturate(1.3) brightness(1.12)",

        cinematic:
        "contrast(1.3) saturate(0.85) brightness(0.88)",

        cool:
        "hue-rotate(12deg) saturate(0.85) contrast(1.08)",

        bw:
        "grayscale(1) contrast(1.15)"

    };

    return filters[value] || "none";
}


// ===================================
// APPLY FILTER
// ===================================

function applyFilter() {

    camera.style.filter = getFilter(filter.value);

}

filter.addEventListener("change", applyFilter);


// ===================================
// CAMERA
// ===================================

async function openCamera() {

    if (stream && stream.active) {

        camera.style.display = "block";
        photo.style.display = "none";

        applyFilter();

        return true;
    }

    if (!navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia) {

        alert("Please open website using HTTPS or localhost.");

        return false;
    }

    try {

        stream = await navigator.mediaDevices.getUserMedia({

            video: {
                facingMode: "user"
            },

            audio: false

        });

        camera.srcObject = stream;

        await camera.play();

        camera.style.display = "block";
        photo.style.display = "none";

        applyFilter();

        return true;

    }

    catch (error) {

        console.log("Camera Error:", error);

        stream = null;

        alert("Camera permission allow karo!");

        return false;
    }
}


if (startCamera) {

    startCamera.addEventListener("click", openCamera);

}

camera.addEventListener("click", openCamera);


// ===================================
// COUNTDOWN
// ===================================

function wait(ms) {

    return new Promise(resolve =>
        setTimeout(resolve, ms)
    );

}


// ===================================
// TAKE PHOTO
// ===================================

takePhoto.addEventListener("click", async function () {

    if (isCounting) return;

    if (photos.length >= 4) {

        alert("Your 4 photo strip is complete!");

        return;
    }

    if (!stream || !stream.active) {

        const opened = await openCamera();

        if (!opened) return;

        alert("Camera is ready! Click TAKE PHOTO again.");

        return;
    }

    if (camera.videoWidth === 0) {

        alert("Camera is still loading!");

        return;
    }

    isCounting = true;

    takePhoto.disabled = true;

    try {

        countdown.style.display = "block";

        for (let i = 3; i >= 1; i--) {

            countdown.textContent = i;

            await wait(1000);

        }

        countdown.textContent = "♡";

        await wait(250);


        // CAPTURE PHOTO

        canvas.width = camera.videoWidth;
        canvas.height = camera.videoHeight;

        const ctx = canvas.getContext("2d");

        ctx.save();

        // MIRROR CAMERA PHOTO

        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);

        // APPLY SELECTED FILTER

        ctx.filter = getFilter(filter.value);

        ctx.drawImage(
            camera,
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.restore();

        ctx.filter = "none";


        // SAVE PHOTO

        currentPhoto = canvas.toDataURL("image/png");

        photos.push(currentPhoto);


        // ===================================
        // IMPORTANT CAMERA FIX
        // KEEP CAMERA LIVE FOR NEXT POSE
        // ===================================

        camera.style.display = "block";

        photo.style.display = "none";

        applyFilter();


        // UPDATE PHOTO STRIP

        updateStrip();

    }

    catch (error) {

        console.log("Photo Error:", error);

        alert("Unable to capture photo!");

    }

    finally {

        countdown.style.display = "none";

        takePhoto.disabled = false;

        isCounting = false;

    }

});


// ===================================
// UPDATE PHOTO STRIP PREVIEW
// ===================================

function updateStrip() {

    const boxes = document.querySelectorAll(".strip-photo");

    boxes.forEach(function (box, index) {

        if (photos[index]) {

            box.innerHTML = "";

            const img = document.createElement("img");

            img.src = photos[index];

            img.alt = "Photo " + (index + 1);

            box.appendChild(img);

        }

        else {

            box.textContent = "0" + (index + 1);

        }

    });

    photoCount.textContent =
        photos.length + " / 4 PHOTOS";

}


// ===================================
// RETAKE LAST PHOTO
// ===================================

retakePhoto.addEventListener("click", function () {

    if (isCounting) return;

    if (photos.length === 0) {

        alert("No photo to retake!");

        return;
    }

    // REMOVE ONLY LAST PHOTO

    photos.pop();

    currentPhoto = photos.length
        ? photos[photos.length - 1]
        : null;

    updateStrip();


    // KEEP CAMERA LIVE

    camera.style.display = "block";

    photo.style.display = "none";

    applyFilter();

});


// ===================================
// DOWNLOAD SINGLE PHOTO
// ===================================

downloadPhoto.addEventListener("click", function () {

    if (!currentPhoto) {

        alert("Please take a photo first!");

        return;
    }

    const link = document.createElement("a");

    link.href = currentPhoto;

    link.download = "By-Ifraa-Studio.png";

    document.body.appendChild(link);

    link.click();

    link.remove();

});


// ===================================
// IMAGE LOADING
// ===================================

function loadImage(data) {

    return new Promise(function (resolve, reject) {

        const img = new Image();

        img.onload = function () {

            resolve(img);

        };

        img.onerror = reject;

        img.src = data;

    });

}


// ===================================
// IMAGE CROP WITHOUT STRETCHING
// ===================================

function drawCover(ctx, img, x, y, width, height) {

    const imageRatio = img.width / img.height;

    const boxRatio = width / height;

    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;

    if (imageRatio > boxRatio) {

        sw = img.height * boxRatio;

        sx = (img.width - sw) / 2;

    }

    else {

        sh = img.width / boxRatio;

        sy = (img.height - sh) / 2;

    }

    ctx.drawImage(
        img,
        sx,
        sy,
        sw,
        sh,
        x,
        y,
        width,
        height
    );

}


// ===================================
// DOWNLOAD MOBILE-FRIENDLY PHOTO STRIP
// ===================================

downloadStrip.addEventListener("click", async function () {

    if (photos.length !== 4) {

        alert("Please capture all 4 photos first!");

        return;
    }

    try {

        const stripCanvas = document.createElement("canvas");

        stripCanvas.width = 500;

        stripCanvas.height = 1600;

        const ctx = stripCanvas.getContext("2d");


        // BACKGROUND

        ctx.fillStyle = "#f5e8dc";

        ctx.fillRect(0, 0, 500, 1600);


        // LOAD ALL FOUR PHOTOS

        const images = await Promise.all(

            photos.map(function (data) {

                return loadImage(data);

            })

        );


        // DRAW PHOTOS WITH SMALL GAPS

        images.forEach(function (img, index) {

            const x = 35;

            const y = 30 + index * 370;

            const width = 430;

            const height = 330;

            drawCover(
                ctx,
                img,
                x,
                y,
                width,
                height
            );

        });


        // STUDIO BRANDING

        ctx.fillStyle = "#650d1b";

        ctx.font = "bold 25px Georgia";

        ctx.textAlign = "center";

        ctx.fillText(
            "BY IFRAA STUDIO",
            250,
            1550
        );


        // DOWNLOAD

        const link = document.createElement("a");

        link.href = stripCanvas.toDataURL("image/png");

        link.download = "By-Ifraa-Photo-Strip.png";

        document.body.appendChild(link);

        link.click();

        link.remove();

    }

    catch (error) {

        console.log("Strip Error:", error);

        alert("Unable to create photo strip!");

    }

});


// ===================================
// STOP CAMERA WHEN LEAVING WEBSITE
// ===================================

window.addEventListener("beforeunload", function () {

    if (stream) {

        stream.getTracks().forEach(function (track) {

            track.stop();

        });

    }

});


// ===================================
// INITIALIZE WEBSITE
// ===================================

updateStrip();

applyFilter();

console.log("BY IFRAA STUDIO READY ♡");
