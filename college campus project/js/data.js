/* ==========================================================================
   CAMPUS ERP — Sample data + LocalStorage seeding
   No backend: everything lives in localStorage under the "erp_" namespace.
   ========================================================================== */

const DEPARTMENTS = [
  { id: "D1", name: "Computer Science & Engineering", code: "CSE", head: "Dr. Ananya Rao", students: 312, faculty: 18 },
  { id: "D2", name: "Electronics & Communication", code: "ECE", head: "Dr. Rakesh Menon", students: 248, faculty: 14 },
  { id: "D3", name: "Mechanical Engineering", code: "MECH", head: "Dr. Vinod Sharma", students: 201, faculty: 12 },
  { id: "D4", name: "Civil Engineering", code: "CIVIL", head: "Dr. Priya Nair", students: 156, faculty: 9 },
  { id: "D5", name: "Business Administration", code: "MBA", head: "Dr. Kavita Iyer", students: 189, faculty: 11 },
];

const COURSES = [
  { id: "C1", name: "B.Tech Computer Science", dept: "CSE", duration: "4 Years", seats: 120 },
  { id: "C2", name: "B.Tech Electronics", dept: "ECE", duration: "4 Years", seats: 90 },
  { id: "C3", name: "B.Tech Mechanical", dept: "MECH", duration: "4 Years", seats: 80 },
  { id: "C4", name: "B.Tech Civil", dept: "CIVIL", duration: "4 Years", seats: 60 },
  { id: "C5", name: "MBA — General Management", dept: "MBA", duration: "2 Years", seats: 90 },
];

const SUBJECTS = [
  { id: "S1", name: "Data Structures & Algorithms", code: "CS201", dept: "CSE", credits: 4, faculty: "F1" },
  { id: "S2", name: "Database Management Systems", code: "CS204", dept: "CSE", credits: 4, faculty: "F1" },
  { id: "S3", name: "Operating Systems", code: "CS301", dept: "CSE", credits: 3, faculty: "F2" },
  { id: "S4", name: "Digital Signal Processing", code: "EC302", dept: "ECE", credits: 3, faculty: "F3" },
  { id: "S5", name: "Thermodynamics", code: "ME202", dept: "MECH", credits: 4, faculty: "F4" },
];

const FACULTY = [
  { id: "F1", name: "Dr. Ananya Rao", email: "ananya.rao@campus.edu", dept: "CSE", designation: "Professor", subjects: ["CS201", "CS204"], status: "Active", joined: "2016-06-12", phone: "+91 98450 11223" },
  { id: "F2", name: "Prof. Sameer Kulkarni", email: "sameer.k@campus.edu", dept: "CSE", designation: "Associate Professor", subjects: ["CS301"], status: "Active", joined: "2018-01-09", phone: "+91 98450 22114" },
  { id: "F3", name: "Dr. Rakesh Menon", email: "rakesh.menon@campus.edu", dept: "ECE", designation: "Professor", subjects: ["EC302"], status: "Active", joined: "2014-08-21", phone: "+91 98450 33552" },
  { id: "F4", name: "Dr. Vinod Sharma", email: "vinod.sharma@campus.edu", dept: "MECH", designation: "HOD", subjects: ["ME202"], status: "Active", joined: "2012-03-15", phone: "+91 98450 44778" },
  { id: "F5", name: "Ms. Neha Verma", email: "neha.verma@campus.edu", dept: "CIVIL", designation: "Assistant Professor", subjects: [], status: "On Leave", joined: "2020-07-01", phone: "+91 98450 55990" },
];

const FIRST = ["Aarav","Vivaan","Aditya","Ishaan","Reyansh","Sai","Krishna","Arjun","Ananya","Diya","Saanvi","Myra","Aadhya","Kiara","Meera","Rohan","Kabir","Aryan","Zara","Anika"];
const LAST = ["Sharma","Verma","Iyer","Nair","Gupta","Rao","Patel","Reddy","Menon","Singh","Kapoor","Bose","Chatterjee","Joshi","Malhotra"];

function genStudents(n) {
  const list = [];
  for (let i = 1; i <= n; i++) {
    const dept = DEPARTMENTS[i % DEPARTMENTS.length];
    const first = FIRST[i % FIRST.length];
    const last = LAST[(i * 3) % LAST.length];
    const sem = (i % 8) + 1;
    const attendance = 62 + ((i * 7) % 38);
    const gpa = (6 + ((i * 13) % 40) / 10).toFixed(1);
    list.push({
      id: "STU" + String(1000 + i),
      rollNo: dept.code + "-" + String(21000 + i),
      name: `${first} ${last}`,
      email: `${first}.${last}${i}@campus.edu`.toLowerCase(),
      dept: dept.code,
      semester: sem,
      gpa: parseFloat(gpa),
      attendance,
      status: attendance < 70 ? "At Risk" : "Active",
      fee: i % 5 === 0 ? "Pending" : "Paid",
      phone: `+91 9${String(700000000 + i * 37).slice(0, 9)}`,
      joined: `${2021 + (i % 4)}-0${(i % 8) + 1}-1${i % 9}`,
    });
  }
  return list;
}

const STUDENTS = genStudents(48);

const NOTICES = [
  { id: "N1", title: "Mid-Semester Examination Schedule Released", category: "Exams", audience: "All", date: "2026-07-08", body: "The mid-semester examination timetable for all departments has been published on the portal. Students are advised to check their respective slots and report 15 minutes early." },
  { id: "N2", title: "Annual Tech Fest — Registrations Open", category: "Event", audience: "All", date: "2026-07-05", body: "Registrations for the annual technical festival are now open. Teams of up to 4 members can register through the student portal before July 20." },
  { id: "N3", title: "Fee Payment Deadline Extended", category: "Fees", audience: "Students", date: "2026-07-02", body: "The last date for semester fee payment has been extended to July 25 in view of the recent payment gateway downtime." },
  { id: "N4", title: "Faculty Development Program — AI in Education", category: "Faculty", audience: "Faculty", date: "2026-06-28", body: "A three-day faculty development program on integrating AI tools in classroom teaching will be held in the seminar hall." },
  { id: "N5", title: "Library Extended Hours During Exams", category: "General", audience: "All", date: "2026-06-25", body: "The central library will remain open until midnight starting next week to support exam preparation." },
];

const ASSIGNMENTS = [
  { id: "A1", title: "Binary Search Tree Implementation", subject: "Data Structures & Algorithms", due: "2026-07-15", submissions: 34, total: 48, status: "Open" },
  { id: "A2", title: "Normalization Case Study", subject: "Database Management Systems", due: "2026-07-18", submissions: 20, total: 48, status: "Open" },
  { id: "A3", title: "Process Scheduling Report", subject: "Operating Systems", due: "2026-07-10", submissions: 45, total: 48, status: "Closing Soon" },
];

const TIMETABLE = [
  { day: "Monday", slots: ["Data Structures", "Database Systems", "—", "Operating Systems", "Lab", "—"] },
  { day: "Tuesday", slots: ["Database Systems", "—", "Data Structures", "—", "Operating Systems", "Lab"] },
  { day: "Wednesday", slots: ["Operating Systems", "Data Structures", "—", "Database Systems", "—", "Seminar"] },
  { day: "Thursday", slots: ["—", "Lab", "Data Structures", "Operating Systems", "Database Systems", "—"] },
  { day: "Friday", slots: ["Database Systems", "Operating Systems", "Lab", "—", "Data Structures", "—"] },
];

const TIME_SLOTS = ["9:00", "10:00", "11:15", "12:15", "2:00", "3:00"];

function seedData() {
  const seedIfEmpty = (key, value) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(value));
  };
  seedIfEmpty("erp_departments", DEPARTMENTS);
  seedIfEmpty("erp_courses", COURSES);
  seedIfEmpty("erp_subjects", SUBJECTS);
  seedIfEmpty("erp_faculty", FACULTY);
  seedIfEmpty("erp_students", STUDENTS);
  seedIfEmpty("erp_notices", NOTICES);
  seedIfEmpty("erp_assignments", ASSIGNMENTS);
  seedIfEmpty("erp_timetable", TIMETABLE);
  seedIfEmpty("erp_theme", "light");
}

function getData(key) {
  return JSON.parse(localStorage.getItem("erp_" + key) || "[]");
}
function setData(key, value) {
  localStorage.setItem("erp_" + key, JSON.stringify(value));
}

seedData();
