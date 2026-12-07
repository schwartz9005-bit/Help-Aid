
// ==========================================
// 1. DATA AND INITIAL SETTINGS
// ==========================================

// List of medical specialties available in the application.
// Each specialty contains its name, doctor type, and an emoji.

const SP = [
    ["Skin Health", "Dermatologist", "🧴"],
    ["General Care", "General Physician", "🩺"],
    ["Child Health", "Pediatrician", "🧸"],
    ["Heart Health", "Cardiologist", "❤️"],
    ["Mental Health", "Psychiatrist", "🧠"],
    ["Women’s Health", "OB-Gynecologist", "🌸"],
    ["Eye Care", "Ophthalmologist", "👁️"],
    ["Dental Care", "Dentist", "🦷"]
];


// List of doctors and their information.
// The numbers represent:
// ID, Name, Specialty Index, Rating, Fee, Availability.

const D = [
    [1, "Dr. Marc Gabriel Romero", 0, 5, 500, 1],
    [2, "Dr. Lea Mercado", 0, 4, 450, 0],
    [3, "Dr. Paolo Dizon", 1, 5, 350, 1],
    [4, "Dr. Ana Villanueva", 1, 4, 300, 1],
    [5, "Dr. Rica Fernandez", 2, 5, 400, 1],
    [6, "Dr. Jun Castillo", 2, 4, 380, 0],
    [7, "Dr. Elena Cruz", 3, 5, 800, 1],
    [8, "Dr. Miguel Ramos", 4, 5, 700, 0],
    [9, "Dr. Sofia Aquino", 5, 5, 600, 1],
    [10, "Dr. Ben Lopez", 6, 4, 550, 1],
    [11, "Dr. Tess Navarro", 7, 5, 450, 1]
].map(x => ({
    id: x[0],
    n: x[1],
    sp: x[2],
    r: x[3],
    f: x[4],
    av: x[5]
}));


// Available appointment time slots.

const T = [
    "9:00 AM - 10:30 AM",
    "10:30 AM - 12:00 PM",
    "1:00 PM - 2:30 PM",
    "2:30 PM - 4:00 PM",
    "4:00 PM - 5:30 PM"
];


// ==========================================
// 2. HELPER FUNCTIONS AND VARIABLES
// ==========================================

// Shortcut for finding an HTML element using its ID.

const $ = id => document.getElementById(id);


// Loads saved information from localStorage.
// If no saved information exists, it returns the default value.

const ld = (k, d) => {
    try {
        return JSON.parse(localStorage.getItem(k)) || d;
    } catch (e) {
        return d;
    }
};


// Saves information into localStorage.

const sv = (k, v) => {
    try {
        localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
};


// Loads the currently logged-in user and saved appointments.

let U = ld("ha_user", null);
let A = ld("ha_appts", []);


// Stores the current state of the application.
// This determines which screen is displayed and what information is selected.

let S = {
    scr: U ? "home" : "login",
    mode: "in",
    sp: -1,
    only: false,
    doc: null,
    d: null,
    t: null,
    err: "",
    info: ""
};


// ==========================================
// 3. DATE AND TIME FUNCTIONS
// ==========================================

// Converts a date into YYYY-MM-DD format.

const dk = d =>
    d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0");


// Generates the next seven available dates,
// starting from tomorrow.

const days = [...Array(7)].map((_, i) => {
    const d = new Date();

    d.setDate(d.getDate() + i + 1);

    return d;
});


// Converts a date string into a readable date format.
// Example: December 8, 2026.

const long = k =>
    new Date(k + "T00:00").toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric"
    });


// Converts a date into a shorter readable format.
// Example: Tue, Dec 8.

const short = d =>
    d.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric"
    });


// Checks whether a doctor's appointment slot is already occupied.
// It also generates some unavailable slots for demonstration purposes.

const busy = (id, k, i) =>
    (id * 7 + Number(k.slice(-2)) * 5 + i * 3) % 5 < 2 ||
    A.some(a => a.id == id && a.d == k && a.t == T[i]);


// ==========================================
// 4. PAYMENT AND DISPLAY FUNCTIONS
// ==========================================

// Converts a number into Philippine peso currency format.

const peso = n => n.toFixed(2) + "₱";


// Calculates the insurance coverage.
// The insurance covers approximately 9.4% of the consultation fee.

const ins = f => Math.round(f * 0.094);


// Prevents special HTML characters from being interpreted as HTML.

const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;"
    }[c]));


// Finds the next available appointment for a doctor.

function nxt(x) {

    // If the doctor is unavailable, return an empty string.

    if (!x.av) return "";

    // Check each available date and time slot.

    for (const d of days) {

        for (let i = 0; i < T.length; i++) {

            // Return the first available appointment.

            if (!busy(x.id, dk(d), i)) {
                return short(d) + ", " + T[i].split(" - ")[0];
            }
        }
    }

    return "";
}


// Generates the doctor's star rating.

const stars = r =>
    `<span class="star">${"★".repeat(r)}<i>${"★".repeat(6 - r)}</i></span>`;


// Generates a page heading.
// If a back button is provided, it will also be displayed.

const hd = (t, b) =>
    `<div class="hd">
        ${b ? `<button data-a="go" data-v="${b}">←</button>` : ""}
        ${t}
    </div>`;


// Generates the bottom navigation bar.

const nav = c =>
    `<div class="nv">
        ${[
            ["home", "🏠", "Home"],
            ["book", "📅", "Book"],
            ["appts", "📋", "Appointments"]
        ].map(n =>
            `<button class="${c == n[0] ? "on" : ""}"
                data-a="go"
                data-v="${n[0]}">
                <span>${n[1]}</span>
                ${n[2]}
            </button>`
        ).join("")}
    </div>`;


// Generates a doctor's information card.

const card = x =>
    `<div class="dc">
        <div class="av"></div>

        <div class="in">
            <div class="nm">${x.n}</div>

            <div class="mu">
                ${SP[x.sp][1].toUpperCase()}
            </div>

            <div>
                ${x.r}/6 ${stars(x.r)}
            </div>
        </div>
    </div>`;


// Returns the user's upcoming appointments.
// Past appointments are excluded and the remaining appointments are sorted by date.

const mine = () =>
    A.filter(a => a.d >= dk(new Date()))
     .sort((a, b) => a.d.localeCompare(b.d));


// ==========================================
// 5. LOGIN AND REGISTRATION SCREEN
// ==========================================

function login() {

    // Checks whether the user is creating an account or logging in.

    const up = S.mode == "up";

    return `
        <div class="lg">

            <div class="logo">
                help-<b>AID</b>
            </div>

            <h2>WELCOME!</h2>

            ${up ? `
                <label>Full name</label>
                <input id="fn" autocomplete="name">
            ` : ""}

            <label>Email / Phone</label>
            <input id="ct" autocomplete="username">

            <label>Password</label>
            <input id="pw" type="password" autocomplete="current-password">

            <div class="lk">
                <a data-a="mode">
                    ${up ? "Have an account?" : "New Account?"}
                </a>

                <a data-a="forgot">
                    Forgot Password?
                </a>
            </div>

            <button class="go" data-a="login" style="max-width:260px">
                ${up ? "Create account" : "Login"}
            </button>

            <div class="er">${S.err}</div>

            <div style="font-weight:600">
                ${S.info}
            </div>

        </div>
    `;
}


// ==========================================
// 6. HOME / DASHBOARD SCREEN
// ==========================================

function home() {

    // Gets the user's next appointment.

    const n = mine()[0];

    // Finds the doctor connected to that appointment.

    const x = n && D.find(z => z.id == n.id);

    return hd("Hi, " + esc(U.name.split(" ")[0]) + " 👋")

        + `<h3>Your next appointment</h3>`

        // Displays the next appointment if one exists.

        + (n ? `
            <div class="bx">

                ${card(x)}

                <div class="row">
                    <span class="pill">${long(n.d)}</span>
                    <span class="pill">${n.t}</span>
                </div>

                <div class="mu">
                    Video Call · help-AID virtual platform
                </div>

            </div>
        ` : `
            <div class="bx em" style="margin-top:8px">
                No upcoming appointments.
            </div>
        `)

        // Buttons for navigating to other sections.

        + `
            <div class="tl">

                <button data-a="go" data-v="book">
                    <span>📅</span>
                    Book Appointment
                </button>

                <button data-a="go" data-v="appts">
                    <span>📋</span>
                    My Appointments
                </button>

            </div>

            <h3>Choose a specialty</h3>

            <div class="sg">

                ${SP.map((s, i) => `
                    <button data-a="sp" data-v="${i}">
                        <span>${s[2]}</span>
                        ${s[0]}
                    </button>
                `).join("")}

            </div>

            <div style="text-align:center;margin-top:22px">
                <button class="x" data-a="out">
                    Log out
                </button>
            </div>
        `

        // Displays the bottom navigation bar.

        + nav("home");
}


// ==========================================
// 7. DOCTOR BOOKING SCREEN
// ==========================================

function book() {

    // Filters the doctors based on the selected specialty
    // and whether the user wants available doctors only.

    const l = D.filter(x =>
        (S.sp < 0 || x.sp == S.sp) &&
        (!S.only || x.av)
    ).sort((a, b) => b.av - a.av);


    return hd("Book a Doctor", "home")

        // Displays the specialty filter buttons.

        + `
            <div class="ch">

                <button class="c ${S.sp < 0 ? "on" : ""}"
                    data-a="sp" data-v="-1">
                    All
                </button>

                ${SP.map((s, i) => `
                    <button class="c ${S.sp == i ? "on" : ""}"
                        data-a="sp" data-v="${i}">
                        ${s[2]} ${s[0]}
                    </button>
                `).join("")}

            </div>

            <div class="ch" style="padding-top:2px">

                <button class="c ${S.only ? "on" : ""}" data-a="only">
                    ${S.only ? "✓ " : ""}
                    Available only
                </button>

            </div>
        `

        // Displays the filtered doctors.
        // If no doctors match the filters, an appropriate message appears.

        + (l.length ? l.map(x => `
            <div class="bx">

                <div class="dc">

                    <div class="av"></div>

                    <div class="in">

                        <div class="nm">${x.n}</div>

                        <div class="mu">
                            ${SP[x.sp][0]} · ${peso(x.f)}
                        </div>

                        <div>
                            ${x.r}/6 ${stars(x.r)}
                        </div>

                        <div class="mu">
                            ${x.av
                                ? "Next: " + nxt(x)
                                : "Not taking bookings this week"}
                        </div>

                    </div>

                    <div style="text-align:right">

                        <span class="st ${x.av ? "a" : "u"}">
                            ${x.av ? "Available" : "Unavailable"}
                        </span>

                        <br>

                        <button class="sel"
                            style="margin-top:8px"
                            data-a="pick"
                            data-v="${x.id}"
                            ${x.av ? "" : "disabled"}>
                            Select
                        </button>

                    </div>

                </div>

            </div>
        `).join("") : `
            <div class="em">
                No doctors match.
            </div>
        `)

        + nav("book");
}


// ==========================================
// 8. APPOINTMENT SCHEDULING SCREEN
// ==========================================

function sched() {

    // Finds the doctor selected by the user.

    const x = D.find(z => z.id == S.doc);

    return hd("Pick Date &amp; Time", "book")

        + `<div class="bx">${card(x)}</div>`

        // Displays the available dates.

        + `
            <h3>Date</h3>

            <div class="ch">

                ${days.map(d => `
                    <button class="c ${S.d == dk(d) ? "on" : ""}"
                        data-a="day"
                        data-v="${dk(d)}">
                        ${short(d)}
                    </button>
                `).join("")}

            </div>

            <h3>Time</h3>

            <div class="ch" style="flex-wrap:wrap">

                ${S.d ? T.map((t, i) => `
                    <button class="c ${S.t == t ? "on" : ""}"
                        data-a="time"
                        data-v="${i}"
                        ${busy(x.id, S.d, i) ? "disabled" : ""}>
                        ${t}
                    </button>
                `).join("") : `
                    <span class="mu">
                        Choose a day first
                    </span>
                `}

            </div>

            <div class="er" style="padding:0 14px">
                ${S.err}
            </div>

            <div style="padding:8px 14px">
                <button class="go" data-a="next">
                    Continue
                </button>
            </div>
        `;
}


// ==========================================
// 9. APPOINTMENT CONFIRMATION SCREEN
// ==========================================

function conf() {

    // Gets the selected doctor's information.

    const x = D.find(z => z.id == S.doc);

    // Calculates the insurance coverage.

    const i = ins(x.f);

    return hd("Appointment Confirmation", "sched")

        + `
            <h3 style="text-align:center">
                Your Appointment is almost set!
            </h3>

            <div class="bx">
                ${card(x)}
            </div>

            <div class="bx">

                <b style="font-size:1.1rem">
                    Specialty
                </b>

                <span class="pill">
                    ${SP[x.sp][0]}
                </span>

            </div>

            <div class="bx">

                <b style="font-size:1.1rem">
                    Date and Time
                </b>

                <div class="dt" style="margin-top:8px">

                    <span>${long(S.d)}</span>
                    <span>📅</span>

                </div>

                <div class="row">
                    <span class="pill" style="width:100%">
                        ${S.t}
                    </span>
                </div>

                <div class="row">
                    <b>Consultation Type</b>
                    <span class="pill">Video Call</span>
                </div>

                <div class="row">
                    <b>Patient Name</b>
                    <span class="pill">${esc(U.name)}</span>
                </div>

                <div class="row">
                    <b>Location</b>
                    <span class="pill">help-AID virtual platform</span>
                </div>

            </div>

            <div class="bx">

                <b style="font-size:1.1rem">
                    Payment Details
                </b>

                <div class="sr">
                    <span>Consultation Fee</span>
                    <b>${peso(x.f)}</b>
                </div>

                <div class="sr">
                    <span>Insurance Coverage</span>
                    <b>${peso(i)}</b>
                </div>

                <div class="sr">
                    <span>Total Due</span>
                    <b>${peso(x.f - i)}</b>
                </div>

                <button class="go" style="margin-top:12px"
                    data-a="pay">
                    Confirm and Pay
                </button>

            </div>
        `;
}


// ==========================================
// 10. APPOINTMENT SUCCESS SCREEN
// ==========================================

function done() {

    // Displays a success message after an appointment is booked.

    return `
        <div class="ok">

            <div class="big">✅</div>

            <h2>Appointment booked!</h2>

            <p>
                We’ll remind you before your video consultation.
            </p>

            <button class="go" data-a="go" data-v="home">
                Back to dashboard
            </button>

        </div>
    `;
}


// ==========================================
// 11. MY APPOINTMENTS SCREEN
// ==========================================

function appts() {

    // Sorts all appointments by date.

    const l = [...A].sort((a, b) => a.d.localeCompare(b.d));

    return hd("My Appointments", "home")

        // Displays all saved appointments.

        + (l.length ? l.map(a => {

            // Finds the doctor for each appointment.

            const x = D.find(z => z.id == a.id);

            return `
                <div class="bx">

                    ${card(x)}

                    <div class="row">

                        <span class="pill">
                            ${long(a.d)}
                        </span>

                        <span class="pill">
                            ${a.t}
                        </span>

                    </div>

                    <div class="sr">

                        <span class="mu">
                            Video Call · Paid ${peso(a.paid)}
                        </span>

                        <button class="x"
                            data-a="cancel"
                            data-v="${a.k}">
                            Cancel
                        </button>

                    </div>

                </div>
            `;

        }).join("") : `
            <div class="em">
                No appointments yet.<br>
                Tap Book to find a doctor.
            </div>
        `)

        + nav("appts");
}


// ==========================================
// 12. SCREEN RENDERING FUNCTION
// ==========================================

function R() {

    // Connects the current screen name to its corresponding function.

    const m = {
        login,
        home,
        book,
        sched,
        conf,
        done,
        appts
    };

    // Displays the selected screen inside the HTML element with ID "app".

    $("app").innerHTML = m[S.scr]();

    // Automatically scrolls the page back to the top.

    window.scrollTo(0, 0);
}


// ==========================================
// 13. BUTTON CLICK EVENTS
// ==========================================

// Listens for clicks anywhere in the document.
// This allows buttons to perform actions based on their data-a attribute.

document.addEventListener("click", e => {

    // Finds the closest element containing the data-a attribute.

    const b = e.target.closest("[data-a]");

    // Stops the function if the clicked element has no assigned action.

    if (!b) return;

    // Gets the action and its corresponding value.

    const a = b.dataset.a;
    const v = b.dataset.v;


    // --------------------------------------
    // NAVIGATION BETWEEN SCREENS
    // --------------------------------------

    if (a == "go") {

        // Changes the current screen.

        S.scr = v;
        S.err = "";

        R();
    }


    // --------------------------------------
    // SWITCH BETWEEN LOGIN AND REGISTRATION
    // --------------------------------------

    else if (a == "mode") {

        // Switches between login and account creation.

        S.mode = S.mode == "in" ? "up" : "in";

        S.err = "";
        S.info = "";

        R();
    }


    // --------------------------------------
    // FORGOT PASSWORD
    // --------------------------------------

    else if (a == "forgot") {

        // Displays a demonstration password reset message.

        S.err = "";
        S.info = "Password reset link sent (demo).";

        $("app").querySelector(".lg").lastChild.textContent = S.info;
    }


    // --------------------------------------
    // LOGIN AND ACCOUNT CREATION
    // --------------------------------------

    else if (a == "login") {

        // Gets the user's input values.

        const c = $("ct").value.trim();
        const p = $("pw").value;

        // Gets the user's name when creating an account.

        const n = S.mode == "up" ? $("fn").value.trim() : "";


        // Checks if the user entered a name during registration.

        if (S.mode == "up" && !n) {

            S.err = "Please enter your name.";

        }

        // Checks if the email/phone and password are valid.

        else if (!c || p.length < 4) {

            S.err = "Enter your email/phone and a password (4+ characters).";

        }

        // Saves the user information if the inputs are valid.

        else {

            U = {
                name: n || ld("ha_user", {
                    name: c.split("@")[0]
                }).name,

                c
            };

            sv("ha_user", U);

            S.scr = "home";
            S.err = "";
        }

        R();
    }


    // --------------------------------------
    // LOG OUT
    // --------------------------------------

    else if (a == "out") {

        // Removes the saved user information.

        U = null;

        try {
            localStorage.removeItem("ha_user");
        } catch (x) {}

        // Resets the application to the login screen.

        S = {
            ...S,
            scr: "login",
            mode: "in",
            err: "",
            info: ""
        };

        R();
    }


    // --------------------------------------
    // SELECT A MEDICAL SPECIALTY
    // --------------------------------------

    else if (a == "sp") {

        // Updates the selected specialty.

        S.sp = +v;

        // Opens the doctor booking screen.

        S.scr = "book";

        R();
    }


    // --------------------------------------
    // FILTER AVAILABLE DOCTORS
    // --------------------------------------

    else if (a == "only") {

        // Turns the availability filter on or off.

        S.only = !S.only;

        R();
    }


    // --------------------------------------
    // SELECT A DOCTOR
    // --------------------------------------

    else if (a == "pick") {

        // Saves the selected doctor's ID.

        S.doc = +v;

        // Resets the previously selected date and time.

        S.d = S.t = null;
        S.err = "";

        // Opens the scheduling screen.

        S.scr = "sched";

        R();
    }


    // --------------------------------------
    // SELECT AN APPOINTMENT DATE
    // --------------------------------------

    else if (a == "day") {

        // Saves the selected date.

        S.d = v;

        // Resets the previously selected time.

        S.t = null;

        R();
    }


    // --------------------------------------
    // SELECT AN APPOINTMENT TIME
    // --------------------------------------

    else if (a == "time") {

        // Saves the selected time slot.

        S.t = T[+v];

        R();
    }


    // --------------------------------------
    // CONTINUE TO APPOINTMENT CONFIRMATION
    // --------------------------------------

    else if (a == "next") {

        // Checks whether the user selected both a date and time.

        if (!S.d || !S.t) {

            S.err = "Please choose a date and time.";

        } else {

            // Opens the confirmation screen.

            S.err = "";
            S.scr = "conf";
        }

        R();
    }


    // --------------------------------------
    // CONFIRM AND PAY
    // --------------------------------------

    else if (a == "pay") {

        // Gets the selected doctor's information.

        const x = D.find(z => z.id == S.doc);

        // Saves the appointment details.

        A.push({
            k: Date.now() + "",
            id: x.id,
            d: S.d,
            t: S.t,
            paid: x.f - ins(x.f)
        });

        // Updates the saved appointments.

        sv("ha_appts", A);

        // Opens the success screen.

        S.scr = "done";

        R();
    }


    // --------------------------------------
    // CANCEL AN APPOINTMENT
    // --------------------------------------

    else if (a == "cancel") {

        // Removes the appointment matching the selected ID.

        A = A.filter(z => z.k != v);

        // Saves the updated appointment list.

        sv("ha_appts", A);

        R();
    }

});


// ==========================================
// 14. INITIALIZE THE APPLICATION
// ==========================================

// Displays the appropriate screen when the application starts.

R();
