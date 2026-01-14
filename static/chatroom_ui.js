var myVideo;

document.addEventListener("DOMContentLoaded", (event) => {
    myVideo = document.getElementById("local_vid");
    myVideo.onloadeddata = () => { console.log("W,H: ", myVideo.videoWidth, ", ", myVideo.videoHeight); };
    
    // Setup button listeners safely
    var muteBttn = document.getElementById("bttn_mute");
    var muteVidBttn = document.getElementById("bttn_vid_mute");
    var callEndBttn = document.getElementById("call_end");

    if(muteBttn) {
        muteBttn.addEventListener("click", (event)=>{
            audioMuted = !audioMuted;
            setAudioMuteState(audioMuted);        
        });    
    }
    if(muteVidBttn) {
        muteVidBttn.addEventListener("click", (event)=>{
            videoMuted = !videoMuted;
            setVideoMuteState(videoMuted);        
        });    
    }
    if(callEndBttn) {
        callEndBttn.addEventListener("click", (event)=>{
            window.location.replace("/");
        });
    }
});

function makeVideoElementCustom(element_id, display_name) {
    let vid = document.createElement("video");
    vid.id = "vid_" + element_id;
    vid.autoplay = true;
    return vid;
}

function addVideoElement(peer_id, display_name) {
    // 1. Create the container div
    let video_item = document.createElement("div");
    video_item.id = "div_" + peer_id;
    video_item.classList.add("video-item"); 

    // 2. Create the Name Label
    let name_label = document.createElement("div");
    name_label.innerText = display_name;
    name_label.style.position = "absolute";
    name_label.style.bottom = "10px";
    name_label.style.left = "10px";
    name_label.style.color = "white";
    name_label.style.backgroundColor = "rgba(0,0,0,0.5)";
    name_label.style.padding = "2px 5px";
    name_label.style.zIndex = "1000"; // Ensure name is on top

    // 3. Create the VIDEO element
    let video_element = document.createElement("video");
    video_element.id = "vid_" + peer_id;
    video_element.autoplay = true;
    video_element.playsInline = true; 
    
    // --- FIX FOR WHITE SCREEN ---
    video_element.muted = true; // Essential for autoplay!
    // ----------------------------

    // 4. Style the video 
    video_element.style.width = "100%";
    video_element.style.height = "100%";
    video_element.style.objectFit = "contain"; // "contain" fits the whole screen sharing nicely
    
    // 5. Click to Unmute
    video_element.addEventListener("click", () => {
        video_element.muted = !video_element.muted;
        console.log("Video muted:", video_element.muted);
    });

    // 6. Assemble
    video_item.appendChild(video_element);
    video_item.appendChild(name_label);

    // 7. Add to grid
    document.getElementById("video_grid").appendChild(video_item);
    
    checkVideoLayout();
} 

function removeVideoElement(element_id) {
    let v = getVideoObj(element_id);
    if (v && v.srcObject) {
        v.srcObject.getTracks().forEach(track => track.stop());
    }
    if (v) {
        v.removeAttribute("srcObject");
        v.removeAttribute("src");
    }

    // Remove the CONTAINER div
    let video_item = document.getElementById("div_" + element_id);
    if (video_item) {
        video_item.remove();
    } else {
        if(v) v.remove();
    }

    checkVideoLayout();
}

function getVideoObj(element_id) {
    return document.getElementById("vid_" + element_id);
}

function setAudioMuteState(flag) {
    if (!myVideo || !myVideo.srcObject) return;

    let local_stream = myVideo.srcObject;
    local_stream.getAudioTracks().forEach((track) => { track.enabled = !flag; });
    
    let btn = document.getElementById("bttn_mute"); 
    if (!btn) return; 

    if(flag){
        btn.innerText = "Unmute Audio";
        btn.classList.remove("btn-primary");
        btn.classList.add("btn-danger");
    } else {
        btn.innerText = "Mute Audio";
        btn.classList.remove("btn-danger");
        btn.classList.add("btn-primary");
    }
}

function setVideoMuteState(flag) {
    if (!myVideo || !myVideo.srcObject) return;

    let local_stream = myVideo.srcObject;
    local_stream.getVideoTracks().forEach((track) => { track.enabled = !flag; });
    
    let btn = document.getElementById("bttn_vid_mute"); 
    if (!btn) return;

    if(flag){
        btn.innerText = "Unmute Video";
        btn.classList.remove("btn-primary");
        btn.classList.add("btn-danger");
    } else {
        btn.innerText = "Mute Video";
        btn.classList.remove("btn-danger");
        btn.classList.add("btn-primary");
    }
}

function checkVideoLayout() {
    // 1. HANDLE LOCAL VIDEO (You/Host)
    let localVideo = document.getElementById("local_vid");
    if (localVideo) {
        // Default: Hide it
        localVideo.style.display = "none";
        
        // If you are sharing, Show it FULL SCREEN
        if (localVideo.srcObject) {
            localVideo.style.display = "block";
            localVideo.style.width = "100%";
            localVideo.style.height = "100vh";
            localVideo.style.objectFit = "contain";
            localVideo.style.position = "fixed";
            localVideo.style.top = "0";
            localVideo.style.left = "0";
            localVideo.style.zIndex = "998"; // Behind remote videos if they exist
            localVideo.style.backgroundColor = "black";
        }
    }

    // 2. HANDLE REMOTE VIDEOS (Peers/Manager)
    let video_grid = document.getElementById("video_grid");
    let items = video_grid.getElementsByClassName("video-item");

    for (let i = 0; i < items.length; i++) {
        let item = items[i];
        let video = item.querySelector("video");

        // Default: Hide everyone (Clears empty black boxes)
        item.style.display = "none"; 

        // Check: Does this video have a stream?
        if (video && video.srcObject) {
            let vidTracks = video.srcObject.getVideoTracks();
            
            // IF IT HAS VIDEO -> SHOW IT FULL SCREEN
            if (vidTracks.length > 0 && vidTracks[0].enabled) {
                item.style.display = "block";
                item.style.width = "100%";
                item.style.height = "100vh"; 
                item.style.position = "fixed"; 
                item.style.top = "0";
                item.style.left = "0";
                item.style.zIndex = "999"; // Sit on top of local video
                item.style.backgroundColor = "black"; 
            }
        }
    }
}