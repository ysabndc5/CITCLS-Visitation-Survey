document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("surveyForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);

    const now = new Date();
    const submissionDateTime = now.toLocaleString();

    const staffRating = form.querySelector('input[name="staffRating"]:checked');
    const overallRating = form.querySelector('input[name="overallRating"]:checked');

    const data = {
      visitorType: formData.get("visitorType"),
      name: formData.get("name"),
      purpose: formData.get("purpose"),
      date: submissionDateTime,
      staffRating: staffRating ? staffRating.value : "",
      concernAddressed: formData.get("concernAddressed"),
      overallRating: overallRating ? overallRating.value : "",
      recommend: formData.get("recommend"),
      comments: formData.get("comments"),
      email: formData.get("email")?.trim() || "",
    };

    // ✅ Validate email (skip if it's obviously fake or left as a placeholder)
    const isValidEmail = (email) => {
      const fakeEmails = ["your_email@gmail.com", "test@example.com"];
      return email && email.includes("@") && !fakeEmails.includes(email.toLowerCase());
    };

    // ✅ Save to localStorage
    let surveyList = JSON.parse(localStorage.getItem("surveyList")) || [];
    surveyList.push(data);
    localStorage.setItem("surveyList", JSON.stringify(surveyList));

    // ✅ Shared Email Parameters for EmailJS
    const sharedParams = {
      visitor_name: data.name || "Visitor",
      visitor_type: data.visitorType,
      purpose: data.purpose,
      staff_rating: data.staffRating || "None",
      concern_addressed: data.concernAddressed,
      overall_rating: data.overallRating || "None",
      recommend: data.recommend,
      comments: data.comments || "None",
      date_time: data.date,
      visitor_email: data.email || "None"
    };

    // ✅ Send to visitor if email is valid
    if (isValidEmail(data.email)) {
      emailjs.send("service_6966ctp", "template_qmc43lt", {
        ...sharedParams,
        to_email: data.email // this must match {{to_email}} in the template
      }).then(() => {
        console.log("📩 Email sent to visitor!");
      }).catch((error) => {
        console.error("❌ Email to visitor failed:", error);
      });
    } else {
      console.warn("⚠️ Skipping visitor email: Invalid or placeholder email.");
    }

    // ✅ Always send to admin
    emailjs.send("service_6966ctp", "template_qmc43lt", {
      ...sharedParams,
      to_email: "citcls.office@gmail.com"
    }).then(() => {
      console.log("📩 Email sent to admin!");
    }).catch((error) => {
      console.error("❌ Email to admin failed:", error);
    });

    // ✅ Redirect to thank you page
    const queryParams = new URLSearchParams(data).toString();
    window.location.href = `thankyou.html?${queryParams}`;
  });
});
