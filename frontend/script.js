// =================================
// SOS EMERGENCY BUTTON
// =================================
/// SOS EMERGENCY BUTTON (real location + backend Queue)

const sosButton = document.getElementById("sosButton");

function getPosition() {
    return new Promise(function(resolve) {
        if (!navigator.geolocation) { resolve(null); return; }
        navigator.geolocation.getCurrentPosition(
            function(pos) { resolve(pos.coords); },
            function() { resolve(null); },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    });
}

if (sosButton) {
    sosButton.addEventListener("click", async function () {
        if (!confirm("Are you sure you need emergency assistance?")) return;

        sosButton.disabled = true;
        const coords = await getPosition();

        const payload = coords
            ? { latitude: coords.latitude, longitude: coords.longitude }
            : { location: "Location unavailable" };

        const res = await fetch("/api/sos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        sosButton.disabled = false;

        if (res.status === 401) {
            alert("Please login first.");
            window.location.href = "login.html";
            return;
        }

        alert((data.message || "SOS sent") + ". Your request is in the emergency queue.");
        showSosActions(data.maps_link);
    });
    
}
// =================================
// LIVE LOCATION TRACKING
// =================================

const locationButton = document.getElementById("locationButton");
const locationResult = document.getElementById("locationResult");

if (locationButton && locationResult) {

    locationButton.addEventListener("click", function () {

        if (!navigator.geolocation) {
            alert("Location is not supported by your browser.");
            return;
        }

        locationButton.textContent = "Getting Location...";

        navigator.geolocation.getCurrentPosition(

            function (position) {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;
locationResult.innerHTML = `
    <h4>📍 Your Current Location</h4>
    <p><strong>Latitude:</strong> ${latitude}</p>
    <p><strong>Longitude:</strong> ${longitude}</p>
    <a href="https://www.google.com/maps?q=${latitude},${longitude}"
       target="_blank" rel="noopener noreferrer">
       Open in Google Maps ↗
    </a>
`;
                locationButton.textContent = "Update Location →";
            },

            function () {
                alert("Unable to access location. Please check browser permission.");
                locationButton.textContent = "Explore →";
            }
        );
    });
}
// =================================
// EMERGENCY CONTACTS
// =================================

const contactsButton = document.getElementById("contactsButton");
const contactsResult = document.getElementById("contactsResult");

// Load previously saved contacts
let emergencyContacts = JSON.parse(
    localStorage.getItem("emergencyContacts") || "[]"
);

// Save contacts in browser storage
function saveContacts() {
    localStorage.setItem(
        "emergencyContacts",
        JSON.stringify(emergencyContacts)
    );
}

if (contactsButton && contactsResult) {

    contactsButton.addEventListener("click", function () {

        contactsResult.innerHTML = `
            <div class="contacts-box">
                <h3>Emergency Contacts</h3>

                <input type="text" id="contactName"
                    placeholder="Enter Contact Name">

                <input type="tel" id="contactNumber"
                    placeholder="Enter Mobile Number"
                    maxlength="15">

                <button type="button" id="addContactButton">
                    + Add Contact
                </button>

                <div id="contactsList"></div>
            </div>
        `;

        contactsButton.disabled = true;

        const addButton = document.getElementById("addContactButton");

        addButton.addEventListener("click", function () {

            const name = document.getElementById("contactName").value.trim();
            const number = document.getElementById("contactNumber").value.trim();

            if (name === "" || number === "") {
                alert("Please enter name and mobile number.");
                return;
            }

            if (!/^\+?[0-9]{7,15}$/.test(number)) {
                alert("Please enter a valid mobile number.");
                return;
            }

            emergencyContacts.push({
                name: name,
                number: number
            });

            saveContacts();

            document.getElementById("contactName").value = "";
            document.getElementById("contactNumber").value = "";

            displayContacts();
        });

        displayContacts();
    });

    function displayContacts() {

        const contactsList = document.getElementById("contactsList");

        if (!contactsList) return;

        if (emergencyContacts.length === 0) {
            contactsList.innerHTML = "<p>No contacts added yet.</p>";
            return;
        }

        contactsList.innerHTML = emergencyContacts.map((contact, index) => `
            <div class="contact-item">
                <div>
                    <strong>${contact.name.replace(/[&<>"']/g, "")}</strong>
                    <p>${contact.number}</p>
                </div>

                <button type="button" data-index="${index}"
                    class="delete-contact">Delete</button>
            </div>
        `).join("");

        contactsList.querySelectorAll(".delete-contact").forEach(button => {

            button.addEventListener("click", function () {

                const index = Number(this.dataset.index);

                emergencyContacts.splice(index, 1);

                saveContacts();

                displayContacts();
            });
        });
    }
}

// COMMON DASHBOARD & FEATURE NAVIGATION

const sidebarLinks = document.querySelectorAll(".sidebar-nav a");
const welcomeSection = document.getElementById("home");
const sosSection = document.querySelector(".sos-section");
const pageSections = document.querySelectorAll(".content-section");

function showPage(pageName) {
    if (welcomeSection) welcomeSection.style.display = "none";
    if (sosSection) sosSection.style.display = "none";

    pageSections.forEach(section => {
        section.style.display = "none";
    });

    if (pageName === "home") {
        if (welcomeSection) welcomeSection.style.display = "block";
        if (sosSection) sosSection.style.display = "block";
    } else {
        const selectedSection = document.getElementById(pageName);
        if (selectedSection) selectedSection.style.display = "block";
    }

    sidebarLinks.forEach(link => {
        link.classList.toggle("active", link.dataset.page === pageName);
    });
}

// SIDEBAR NAVIGATION
sidebarLinks.forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();
        showPage(this.dataset.page);
    });
});

// FEATURE SCREEN NAVIGATION
const featureButtons = {
    locationButton: "featureScreen",
    contactsButton: "contactsFeatureScreen",
    smsExploreButton: "smsFeatureScreen",
    callExploreButton: "callFeatureScreen",
    voiceExploreButton: "voiceFeatureScreen",
    routeExploreButton: "routeFeatureScreen",
    policeExploreButton: "policeFeatureScreen",
    hospitalExploreButton: "hospitalFeatureScreen",
    batteryExploreButton: "batteryFeatureScreen",
    journeyExploreButton: "journeyFeatureScreen",
    medicalExploreButton: "medicalFeatureScreen",
    chatbotExploreButton: "chatbotFeatureScreen",
    communityExploreButton: "communityFeatureScreen"
};

Object.entries(featureButtons).forEach(([buttonId, screenId]) => {
    const button = document.getElementById(buttonId);

    if (button) {
        button.addEventListener("click", function(event) {
            event.preventDefault();
            event.stopImmediatePropagation();
            showPage(screenId);
        }, true);
    }
});

const callButton = document.getElementById("callExploreButton");

if (callButton) {
    callButton.addEventListener("click", function() {
        showPage("callFeatureScreen");
    });
}

// BACK BUTTONS
document.querySelectorAll(".back-feature-button, #backToSafety")
.forEach(button => {
    button.addEventListener("click", function() {
        showPage("safety");
    });
});

// DEFAULT PAGE
showPage("home");

// LIVE LOCATION - OPEN SEPARATE SCREEN

const locationExploreButton = document.getElementById("locationButton");
const featureScreen = document.getElementById("featureScreen");
const backToSafetyButton = document.getElementById("backToSafety");

if (locationExploreButton && featureScreen && backToSafetyButton) {

    locationExploreButton.addEventListener("click", function(event) {
        event.preventDefault();
        event.stopImmediatePropagation();

        showPage("safety");

        document.getElementById("safety").style.display = "none";
        featureScreen.style.display = "block";
    }, true);

    backToSafetyButton.addEventListener("click", function() {
        showPage("safety");
    });

}
// LIVE LOCATION FEATURE

const getLocationButton = document.getElementById("getLocationButton");
const featureLocationResult = document.getElementById("featureLocationResult");

if (getLocationButton && featureLocationResult) {

    getLocationButton.addEventListener("click", function() {

        if (!navigator.geolocation) {
            featureLocationResult.innerHTML =
                "<p>Your browser does not support location tracking.</p>";
            return;
        }

        featureLocationResult.innerHTML =
            "<p>Getting your location...</p>";

        navigator.geolocation.getCurrentPosition(

            function(position) {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                featureLocationResult.innerHTML = `
                    <h4>📍 Location Found!</h4>
                    <p>Latitude: ${latitude}</p>
                    <p>Longitude: ${longitude}</p>
                    <a href="https://www.google.com/maps?q=${latitude},${longitude}" target="_blank">
                        View on Google Maps →
                    </a>
                `;
            },

            function(error) {
                featureLocationResult.innerHTML =
                    "<p>Location permission denied or unavailable. Please allow location access.</p>";
            },

            { enableHighAccuracy: true, timeout: 15000 }
        );
    });
}
// EMERGENCY CONTACTS - OPEN SEPARATE SCREEN

const contactsExploreButton = document.getElementById("contactsButton");
const contactsFeatureScreen = document.getElementById("contactsFeatureScreen");
const backFeatureButtons = document.querySelectorAll(".back-feature-button");

if (contactsExploreButton && contactsFeatureScreen) {

    contactsExploreButton.addEventListener("click", function(event) {
        event.preventDefault();
        event.stopImmediatePropagation();

        showPage("safety");

        document.getElementById("safety").style.display = "none";
        contactsFeatureScreen.style.display = "block";
    }, true);
}

backFeatureButtons.forEach(button => {
    button.addEventListener("click", function() {
        contactsFeatureScreen.style.display = "none";
        showPage("safety");
    });
});
// EMERGENCY CONTACTS - ADD AND DELETE
// EMERGENCY CONTACTS - ADD AND DELETE (connected to backend)

async function api(path, method = "GET", body = null) {
    const opts = {
        method: method,
        headers: { "Content-Type": "application/json" },
        credentials: "include"
    };
    if (body) opts.body = JSON.stringify(body);
    const res = await fetch(path, opts);
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data: data };
}

let featureContacts = [];

const addFeatureContact = document.getElementById("featureAddContact");
const featureContactName = document.getElementById("featureContactName");
const featureContactNumber = document.getElementById("featureContactNumber");
const featureContactsList = document.getElementById("featureContactsList");

async function loadFeatureContacts() {
    if (!featureContactsList) return;
    const r = await api("/api/contacts");
    if (r.status === 401) {
        window.location.href = "login.html";
        return;
    }
    featureContacts = r.ok ? r.data : [];
    displayFeatureContacts();
}

if (addFeatureContact) {
    addFeatureContact.addEventListener("click", async function() {
        const name = featureContactName.value.trim();
        const number = featureContactNumber.value.trim();

        if (name === "" || number === "") {
            alert("Please enter both name and mobile number.");
            return;
        }
        if (!/^\d{10}$/.test(number)) {
            alert("Please enter a valid 10-digit mobile number.");
            return;
        }

        const r = await api("/api/contacts", "POST", { name: name, phone: number });
        if (!r.ok) {
            alert(r.data.error || "Could not add contact.");
            return;
        }

        featureContactName.value = "";
        featureContactNumber.value = "";
        loadFeatureContacts();
    });
}

function displayFeatureContacts() {
    if (!featureContactsList) return;
    featureContactsList.innerHTML = "";

    featureContacts.forEach(function(contact) {
        const item = document.createElement("div");
        item.className = "contact-item";

        const details = document.createElement("div");
        const nameElement = document.createElement("strong");
        nameElement.textContent = contact.name;
        const numberElement = document.createElement("p");
        numberElement.textContent = contact.phone;
        details.appendChild(nameElement);
        details.appendChild(numberElement);

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-contact";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", async function() {
            await api("/api/contacts/" + contact.id, "DELETE");
            loadFeatureContacts();
        });

        item.appendChild(details);
        item.appendChild(deleteButton);
        featureContactsList.appendChild(item);
    });
}

loadFeatureContacts();
// SMS ALERT SYSTEM

const prepareSMSButton = document.getElementById("prepareSMSButton");
const emergencyMessage = document.getElementById("emergencyMessage");
const smsResult = document.getElementById("smsResult");

if (prepareSMSButton) {

    prepareSMSButton.addEventListener("click", function() {

        const message = emergencyMessage.value.trim();

        if (message === "") {
            alert("Please enter an emergency message.");
            return;
        }

        const contacts = (featureContacts || []).map(c => ({ name: c.name, number: c.phone }));

        if (contacts.length === 0) {
            alert("Please add an emergency contact first.");
            return;
        }

        const phoneNumber = contacts[0].number;

        smsResult.innerHTML = "";

        const smsLink = document.createElement("a");
        smsLink.href = "sms:" + phoneNumber +
            "?body=" + encodeURIComponent(message);

        smsLink.textContent = "Open SMS App →";
        smsLink.style.color = "#c45c91";
        smsLink.style.fontWeight = "bold";

        smsResult.appendChild(smsLink);
        smsResult.insertAdjacentHTML(
            "afterbegin",
            "<p>Emergency message prepared for " +
            contacts[0].name + ".</p>"
        );
    });
}

// EMERGENCY CALL CONFIRMATION

const emergencyCallButton = document.querySelector(".emergency-call-button");

if (emergencyCallButton) {
    emergencyCallButton.addEventListener("click", function(event) {

        event.preventDefault();

        const confirmCall = confirm(
            "Are you sure you want to open the emergency dialer?"
        );

        if (confirmCall) {
            window.location.href = "tel:112";
        }

    });
}


// FEATURE 6: VOICE RECORDING

const startRecordingButton = document.getElementById("startRecordingButton");
const stopRecordingButton = document.getElementById("stopRecordingButton");
const recordingStatus = document.getElementById("recordingStatus");
const recordedAudio = document.getElementById("recordedAudio");
const downloadRecording = document.getElementById("downloadRecording");

let mediaRecorder;
let audioChunks = [];
let audioURL = null;
let audioStream = null;

if (startRecordingButton && stopRecordingButton) {

    startRecordingButton.addEventListener("click", async function() {

        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                recordingStatus.textContent =
                    "Please open website using Live Server (localhost).";
                return;
            }

            if (typeof MediaRecorder === "undefined") {
                recordingStatus.textContent =
                    "Your browser does not support audio recording.";
                return;
            }

            audioStream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            audioChunks = [];

            let options = {};

            const formats = [
                "audio/webm;codecs=opus",
                "audio/webm",
                "audio/mp4"
            ];

            const supportedFormat = formats.find(format =>
                MediaRecorder.isTypeSupported(format)
            );

            if (supportedFormat) {
                options.mimeType = supportedFormat;
            }

            mediaRecorder = new MediaRecorder(audioStream, options);

            mediaRecorder.ondataavailable = function(event) {
                if (event.data && event.data.size > 0) {
                    audioChunks.push(event.data);
                }
            };

            mediaRecorder.onstop = function() {

                const audioBlob = new Blob(audioChunks, {
                    type: mediaRecorder.mimeType || "audio/webm"
                });

                audioStream.getTracks().forEach(track => track.stop());

                if (audioBlob.size === 0) {
                    recordingStatus.textContent =
                        "No audio recorded. Please try again.";
                    return;
                }

                if (audioURL) {
                    URL.revokeObjectURL(audioURL);
                }

                audioURL = URL.createObjectURL(audioBlob);

                recordedAudio.src = audioURL;
                recordedAudio.style.display = "block";
                recordedAudio.load();

                downloadRecording.href = audioURL;
                downloadRecording.style.display = "inline-block";

                recordingStatus.textContent =
                    "Recording completed! Press Play to listen.";

                startRecordingButton.disabled = false;
                stopRecordingButton.disabled = true;
            };

            mediaRecorder.onerror = function(event) {
                recordingStatus.textContent =
                    "Recording error: " + event.error.name;
            };

            mediaRecorder.start(1000);

            recordingStatus.textContent = "Recording in progress...";

            startRecordingButton.disabled = true;
            stopRecordingButton.disabled = false;

        } catch(error) {

            recordingStatus.textContent =
                "Error: " + error.name + " - " + error.message;

            if (audioStream) {
                audioStream.getTracks().forEach(track => track.stop());
            }

            startRecordingButton.disabled = false;
            stopRecordingButton.disabled = true;
        }
    });

    stopRecordingButton.addEventListener("click", function() {

        if (mediaRecorder && mediaRecorder.state === "recording") {
            mediaRecorder.stop();
        }

    });
}


// FEATURE 7: SAFE ROUTE NAVIGATION

const findRouteButton = document.getElementById("findRouteButton");
const routeDestination = document.getElementById("routeDestination");
const routeResult = document.getElementById("routeResult");

if (findRouteButton) {
    findRouteButton.addEventListener("click", function() {

        const destination = routeDestination.value.trim();

        if (!destination) {
            alert("Please enter your destination.");
            return;
        }

        const mapsURL =
            "https://www.google.com/maps/dir/?api=1&origin=Current+Location&destination="
            + encodeURIComponent(destination)
            + "&travelmode=walking";

        routeResult.innerHTML = "";

        const routeLink = document.createElement("a");
        routeLink.href = mapsURL;
        routeLink.target = "_blank";
        routeLink.rel = "noopener noreferrer";
        routeLink.textContent = "Open Walking Directions in Google Maps →";

        routeResult.appendChild(routeLink);
    });
}


// FEATURE 8: NEARBY POLICE STATIONS

const findPoliceButton = document.getElementById("findPoliceButton");
const policeResult = document.getElementById("policeResult");

if (findPoliceButton) {
    findPoliceButton.addEventListener("click", function() {

        if (!navigator.geolocation) {
            alert("Location is not supported by this browser.");
            return;
        }

        policeResult.textContent = "Finding your location...";

        navigator.geolocation.getCurrentPosition(

            function(position) {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                const mapsURL =
                    `https://www.google.com/maps/search/police+stations/@${latitude},${longitude},14z`;

                policeResult.innerHTML = "";

                const policeLink = document.createElement("a");
                policeLink.href = mapsURL;
                policeLink.target = "_blank";
                policeLink.rel = "noopener noreferrer";
                policeLink.textContent = "View Nearby Police Stations →";

                policeResult.appendChild(policeLink);
            },

            function() {
                policeResult.textContent =
                    "Unable to access your location. Please allow location permission.";
            }
        );
    });
}
// FEATURE: NEARBY HOSPITALS

const findHospitalButton =
    document.getElementById("findHospitalButton");

const hospitalResult =
    document.getElementById("hospitalResult");

if (findHospitalButton) {

    findHospitalButton.addEventListener("click", function() {

        if (!navigator.geolocation) {
            alert("Location is not supported by this browser.");
            return;
        }

        hospitalResult.textContent = "Finding your location...";

        navigator.geolocation.getCurrentPosition(

            function(position) {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                const mapsURL =
                    `https://www.google.com/maps/search/hospitals/@${latitude},${longitude},14z`;

                hospitalResult.innerHTML = "";

                const hospitalLink = document.createElement("a");

                hospitalLink.href = mapsURL;
                hospitalLink.target = "_blank";
                hospitalLink.rel = "noopener noreferrer";
                hospitalLink.textContent =
                    "View Nearby Hospitals on Google Maps →";

                hospitalResult.appendChild(hospitalLink);
            },

            function() {
                hospitalResult.textContent =
                    "Unable to access location. Please allow location permission.";
            }
        );
    });
}
// FEATURE 9: LOW BATTERY ALERT

const batteryLevel = document.getElementById("batteryLevel");
const batteryStatus = document.getElementById("batteryStatus");
const checkBatteryButton = document.getElementById("checkBatteryButton");

let deviceBattery = null;
let batteryAlertShown = false;

async function checkDeviceBattery() {
    if (!navigator.getBattery) {
        batteryLevel.textContent = "Battery information unavailable.";
        batteryStatus.textContent =
            "Your browser does not support battery monitoring.";
        return;
    }

    try {
        deviceBattery = deviceBattery || await navigator.getBattery();

        function updateBattery() {
            const level = Math.round(deviceBattery.level * 100);

            batteryLevel.textContent = "Battery Level: " + level + "%";

            if (deviceBattery.charging) {
                batteryStatus.textContent = "Device is charging.";
                batteryAlertShown = false;
            } else if (level <= 20) {
                batteryStatus.textContent = "⚠️ Low battery! Please charge your device.";

                if (!batteryAlertShown) {
                    alert("Low Battery Warning! Please charge your device.");
                    batteryAlertShown = true;
                }
            } else {
                batteryStatus.textContent = "Battery level is sufficient.";
                batteryAlertShown = false;
            }
        }

        updateBattery();

        deviceBattery.addEventListener("levelchange", updateBattery);
        deviceBattery.addEventListener("chargingchange", updateBattery);

    } catch (error) {
        batteryStatus.textContent = "Unable to check battery information.";
    }
}

if (checkBatteryButton) {
    checkBatteryButton.addEventListener("click", checkDeviceBattery);
}


// FEATURE 10: SAFE JOURNEY TIMER

const journeyMinutes = document.getElementById("journeyMinutes");
const journeyCountdown = document.getElementById("journeyCountdown");
const journeyStatus = document.getElementById("journeyStatus");
const startJourneyButton = document.getElementById("startJourneyButton");
const stopJourneyButton = document.getElementById("stopJourneyButton");

let journeyInterval = null;
let remainingSeconds = 0;

function updateJourneyDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    journeyCountdown.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

if (startJourneyButton) {
    startJourneyButton.addEventListener("click", function() {

        const minutes = Number(journeyMinutes.value);

        if (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) {
            alert("Please enter a duration between 1 and 1440 minutes.");
            return;
        }

        clearInterval(journeyInterval);

        remainingSeconds = minutes * 60;
        updateJourneyDisplay();

        journeyStatus.textContent = "Your journey timer is running.";

        startJourneyButton.disabled = true;
        stopJourneyButton.disabled = false;

        journeyInterval = setInterval(function() {

            remainingSeconds--;
            updateJourneyDisplay();

            if (remainingSeconds <= 0) {
                clearInterval(journeyInterval);

                journeyStatus.textContent = "Journey timer completed.";

                startJourneyButton.disabled = false;
                stopJourneyButton.disabled = true;

                alert("Your Safe Journey Timer has completed. Please check your safety.");
            }

        }, 1000);
    });
}

if (stopJourneyButton) {
    stopJourneyButton.addEventListener("click", function() {

        clearInterval(journeyInterval);

        journeyStatus.textContent = "Journey timer stopped.";

        startJourneyButton.disabled = false;
        stopJourneyButton.disabled = true;
    });
}


// FEATURE 11: MEDICAL INFORMATION

const saveMedicalButton = document.getElementById("saveMedicalButton");

const medicalBloodGroup = document.getElementById("medicalBloodGroup");
const medicalAllergies = document.getElementById("medicalAllergies");
const medicalConditions = document.getElementById("medicalConditions");
const medicalNotes = document.getElementById("medicalNotes");
const medicalResult = document.getElementById("medicalResult");
const savedMedicalDisplay =
    document.getElementById("savedMedicalDisplay");

function showSavedMedicalInfo(data) {

    savedMedicalDisplay.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = "Saved Medical Information";

    const details = [
        ["Blood Group", data.bloodGroup],
        ["Allergies", data.allergies],
        ["Medical Conditions", data.conditions],
        ["Additional Notes", data.notes]
    ];

    savedMedicalDisplay.appendChild(heading);

    details.forEach(function(detail) {
        const paragraph = document.createElement("p");
        paragraph.textContent =
            detail[0] + ": " + (detail[1] || "Not provided");

        savedMedicalDisplay.appendChild(paragraph);
    });
}

function loadMedicalInformation() {
    const savedData = localStorage.getItem("safeHerMedicalInfo");

    if (savedData) {
        const data = JSON.parse(savedData);

        medicalBloodGroup.value = data.bloodGroup || "";
        medicalAllergies.value = data.allergies || "";
        medicalConditions.value = data.conditions || "";
        medicalNotes.value = data.notes || "";

        showSavedMedicalInfo(data)

        medicalResult.textContent = "Previously saved information loaded.";
    }
}

if (saveMedicalButton) {

    loadMedicalInformation();

    saveMedicalButton.addEventListener("click", function() {

        const medicalData = {
            bloodGroup: medicalBloodGroup.value,
            allergies: medicalAllergies.value.trim(),
            conditions: medicalConditions.value.trim(),
            notes: medicalNotes.value.trim()
        };

        try {
            localStorage.setItem(
                "safeHerMedicalInfo",
                JSON.stringify(medicalData)
            );
            showSavedMedicalInfo(medicalData);

            medicalResult.textContent =
                "Medical information saved successfully!";

        } catch (error) {
            medicalResult.textContent =
                "Unable to save medical information.";
        }
    });
}
// FEATURE 12: AI SAFETY CHATBOT

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

if (chatForm) {
    chatForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const question = chatInput.value.trim();

        if (!question) return;

        addChatMessage(question, "user-message");

        const message = question.toLowerCase();
        let reply = "Please stay calm, move to a safer public place and contact someone you trust.";

        if (message.includes("emergency") || message.includes("danger")) {
            reply = "If you are in immediate danger in India, call 112. Move towards a safe public place and contact a trusted person.";
        }
        else if (message.includes("police")) {
            reply = "You can contact the police through emergency number 112 in India. Share your location with someone you trust.";
        }
        else if (message.includes("harassment") || message.includes("unsafe")) {
            reply = "Your safety matters. Move away from the unsafe situation if possible, contact someone you trust and seek help.";
        }
        else if (message.includes("location") || message.includes("track")) {
            reply = "You can use the Live Tracking feature in SafeHer to view your current location. Share it only with trusted people.";
        }
        else if (message.includes("hospital") || message.includes("medical")) {
            reply = "If someone needs urgent medical help, contact emergency services or go to the nearest hospital.";
        }
        else if (message.includes("hello") || message.includes("hi")) {
            reply = "Hello! Welcome to SafeHer. You can ask me about emergency help, police, hospitals or personal safety.";
        }

        setTimeout(function() {
            addChatMessage(reply, "bot-message");
        }, 400);

        chatInput.value = "";
    });
}

function addChatMessage(message, className) {
    const messageElement = document.createElement("div");
    messageElement.className = "chat-bubble " + className;
    messageElement.textContent = message;

    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
// FEATURE 13: COMMUNITY SAFETY ALERT

const communityAlertForm = document.getElementById("communityAlertForm");
const communityAlertsList = document.getElementById("communityAlertsList");

function displayCommunityAlerts() {

    if (!communityAlertsList) return;

    const alerts = JSON.parse(
        localStorage.getItem("safeHerCommunityAlerts") || "[]"
    );

    communityAlertsList.innerHTML = "";

    if (alerts.length === 0) {
        communityAlertsList.textContent = "No community alerts available yet.";
        return;
    }

    alerts.forEach(function(alert) {

        const card = document.createElement("div");
        card.className = "community-alert-card";

        const heading = document.createElement("h4");
        heading.textContent = "📢 " + alert.category;

        const area = document.createElement("p");
        area.textContent = "📍 Area: " + alert.area;

        const description = document.createElement("p");
        description.textContent = alert.description;

        const date = document.createElement("p");
        date.className = "community-alert-date";
        date.textContent = alert.date;

        card.appendChild(heading);
        card.appendChild(area);
        card.appendChild(description);
        card.appendChild(date);

        communityAlertsList.appendChild(card);
    });
}

if (communityAlertForm) {

    communityAlertForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const area = document.getElementById("communityArea").value.trim();
        const category = document.getElementById("communityCategory").value;
        const description = document.getElementById("communityDescription").value.trim();

        if (!area || !category || !description) {
            alert("Please fill all fields.");
            return;
        }

        const alerts = JSON.parse(
            localStorage.getItem("safeHerCommunityAlerts") || "[]"
        );

        alerts.unshift({
            area: area,
            category: category,
            description: description,
            date: new Date().toLocaleString()
        });

        localStorage.setItem(
            "safeHerCommunityAlerts",
            JSON.stringify(alerts)
        );

        communityAlertForm.reset();

        displayCommunityAlerts();

        alert("Community alert posted successfully!");
    });

    displayCommunityAlerts();
}
// LOGOUT (sidebar link and top bar link)
document.querySelectorAll("#logoutButton, .logout-btn").forEach(function(btn) {
    btn.addEventListener("click", async function(event) {
        event.preventDefault();
        event.stopImmediatePropagation();
        await fetch("/api/logout", { method: "POST", credentials: "include" });
        window.location.href = "login.html";
    }, true);
});
// EMERGENCY HISTORY (from backend)
async function loadHistory() {
    const section = document.getElementById("history");
    if (!section) return;

    let box = document.getElementById("historyList");
    if (!box) {
        box = document.createElement("div");
        box.id = "historyList";
        section.appendChild(box);
    }
    box.textContent = "Loading...";

    const res = await fetch("/api/history", { credentials: "include" });
    if (res.status === 401) {
        window.location.href = "login.html";
        return;
    }
    const rows = await res.json().catch(() => []);
    box.innerHTML = "";

    if (rows.length === 0) {
        box.textContent = "No emergency history yet.";
        return;
    }

    rows.forEach(function(r) {
        const card = document.createElement("div");
        card.className = "contact-item";
        const details = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = r.location + " - " + r.status;
        const time = document.createElement("p");
        time.textContent = r.event_time;
        details.appendChild(title);
        details.appendChild(time);
        card.appendChild(details);
        box.appendChild(card);
    });
}

document.querySelectorAll('.sidebar-nav a[data-page="history"]').forEach(function(a) {
    a.addEventListener("click", loadHistory);
});
// NEAREST SAFE PLACE (Graph + Dijkstra from backend)
async function setupNearestSafe() {
    const section = document.getElementById("services");
    if (!section || document.getElementById("nearestBox")) return;

    const box = document.createElement("div");
    box.id = "nearestBox";
    box.innerHTML =
        "<h3>Nearest Safe Place (Dijkstra)</h3>" +
        '<select id="startPlace"></select> ' +
        '<button type="button" id="nearestButton">Find Nearest Safe Place</button>' +
        '<div id="nearestResult"></div>';
    section.appendChild(box);

    const res = await fetch("/api/locations");
    const places = await res.json().catch(() => []);
    const select = document.getElementById("startPlace");
    places.forEach(function(p) {
        const option = document.createElement("option");
        option.value = p.id;
        option.textContent = p.name + " (" + p.type + ")";
        select.appendChild(option);
    });

    document.getElementById("nearestButton").addEventListener("click", async function() {
        const out = document.getElementById("nearestResult");
        const r = await fetch("/api/nearest-safe/" + select.value);
        const d = await r.json().catch(() => ({}));
        out.textContent = r.ok
            ? "Nearest: " + d.destination + " | Distance: " + d.distance +
              " | Route: " + d.path.join(" > ")
            : (d.error || "Something went wrong.");
    });
}
setupNearestSafe();
// SOS ACTIONS: WhatsApp / SMS / Call for each emergency contact
async function showSosActions(mapsLink) {
    const sos = document.getElementById("sosButton");
    if (!sos) return;

    let box = document.getElementById("sosActions");
    if (!box) {
        box = document.createElement("div");
        box.id = "sosActions";
        sos.parentNode.appendChild(box);
    }
    box.innerHTML = "";

    if (mapsLink) {
        const map = document.createElement("a");
        map.href = mapsLink;
        map.target = "_blank";
        map.rel = "noopener noreferrer";
        map.textContent = "📍 Open my location in Google Maps →";
        box.appendChild(map);
    }

    const res = await fetch("/api/contacts", { credentials: "include" });
    const contacts = res.ok ? await res.json().catch(() => []) : [];

    if (contacts.length === 0) {
        const p = document.createElement("p");
        p.textContent = "Add an emergency contact to send alerts.";
        box.appendChild(p);
        return;
    }

    const text = "EMERGENCY! I need help." +
        (mapsLink ? " My location: " + mapsLink : "");

    contacts.forEach(function(c) {
        const number = /^\d{10}$/.test(c.phone) ? "91" + c.phone : c.phone.replace(/\D/g, "");

        const row = document.createElement("div");
        row.className = "contact-item";

        const label = document.createElement("strong");
        label.textContent = c.name + " (" + c.phone + ")";
        row.appendChild(label);

        const links = [
            ["WhatsApp", "https://wa.me/" + number + "?text=" + encodeURIComponent(text), true],
            ["SMS", "sms:+" + number + "?body=" + encodeURIComponent(text), false],
            ["Call", "tel:+" + number, false]
        ];

        links.forEach(function(item) {
            const a = document.createElement("a");
            a.href = item[1];
            a.textContent = " " + item[0] + " ";
            if (item[2]) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
            row.appendChild(a);
        });

        box.appendChild(row);
    });
}