(function () {
  var KEY = "caseclear.waitlist.v1";
  var form = document.getElementById("waitlist-form");
  if (!form) return;

  var errorBox = document.getElementById("wait-error");
  var confirmBox = document.getElementById("wait-confirm");

  function readList() {
    try {
      var raw = localStorage.getItem(KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function show(box, message) {
    errorBox.hidden = box !== errorBox;
    confirmBox.hidden = box !== confirmBox;
    box.hidden = false;
    box.textContent = message;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = document.getElementById("wait-name").value.trim();
    var email = document.getElementById("wait-email").value.trim();
    var practice = document.getElementById("wait-practice").value.trim();
    var role = document.getElementById("wait-role").value.trim();
    var dentists = document.getElementById("wait-dentists").value.trim();
    var problems = [];
    if (name.length < 2) problems.push("Enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push("Enter a valid email address.");
    if (practice.length < 2) problems.push("Enter the practice name.");
    if (!role) problems.push("Select a role.");
    var count = Number(dentists);
    if (!/^\d+$/.test(dentists) || count < 1 || count > 10) problems.push("Enter a dentist count from 1 to 10.");
    if (problems.length) {
      show(errorBox, problems.join(" "));
      return;
    }
    var entry = {
      name: name,
      email: email,
      practice: practice,
      role: role,
      dentists: count,
      createdAt: new Date().toISOString()
    };
    var list = readList();
    var updated = false;
    list = list.map(function (item) {
      if (String(item.email || "").toLowerCase() === email.toLowerCase()) {
        updated = true;
        return entry;
      }
      return item;
    });
    if (!updated) list.push(entry);
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch (err) {
      show(errorBox, "This browser blocked local storage, so the waitlist entry was not saved.");
      return;
    }
    var lead = updated
      ? "Updated the entry already saved in this browser for " + email + "."
      : "You're on the waitlist.";
    show(confirmBox, lead + " Saved in this browser only — nothing was sent to a server. This browser now has " + list.length + " waitlist " + (list.length === 1 ? "entry" : "entries") + ".");
    form.reset();
  });
})();
